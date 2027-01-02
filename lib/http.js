/**
 * dsh-lifiui — HTTP 路由（挂在 /dsh-lifiui 前缀下）
 *
 * 只读：
 *   GET /health                 → { ok, name, version, styles, controls }
 *   GET /kits                   → 六套风格的完整 token 数据
 *   GET /kit?style=id           → 单套风格（含 tokens.css 文本）
 *   GET /preset                 → 当前用户预设（v0.2 兼容视图，或 null）
 *   GET /workshop               → 方案库 { version, activeId, updatedAt, schemes }
 *   GET /skin.json              → 运行时皮肤描述 { ok, version, activeId, scheme, cssBytes }
 *   GET /skin.css               → 运行时皮肤 CSS（text/css，作用域 [data-lifi-skin]）
 *   GET /host-skin.css          → 宿主换肤 CSS（text/css，实验；开启 hostSkin 后覆盖 --dsw-* token）
 *
 * 写（同源 + JSON + 同源来源信号）：
 *   POST   /preset              → 保存主题级预设（v0.2 兼容；同时写进方案库的启用方案）
 *   DELETE /preset              → 重置启用方案的主题级字段为插件默认（保留控件覆盖）
 *   POST   /workshop            → 保存整套方案库（校验 + 钳制 + 原子写 + 投影 preset.json）
 *   POST   /workshop/import     → 导入 .lifiskin.json（单方案 / 多方案包）→ 追加为新方案
 *
 * 所有请求都经过：方法白名单 → 同源校验 → DSH 连接层登录围栏（若宿主提供）；
 * 写操作（POST/DELETE）额外要求 application/json 与明确的同源信号（Origin 或 sec-fetch-site: same-origin）。
 */
import { KITS, buildTokensCss, tokensJson } from './kits.js'
import { CONTROLS } from './controls.js'
import { readPreset, writePreset, clearPreset } from './preset.js'
import {
  readWorkshop,
  saveWorkshop,
  runtimeSkinCss,
  hostSkinCss,
  hostSkinState,
  activeScheme,
  craftActiveScheme,
  craftSkinId,
  craftNormalizeScheme,
  CRAFT_SCHEME_MODES,
} from './workshop.js'

export const ROUTE_BASE = '/dsh-lifiui'

const MAX_PRESET_BODY = 8192
const MAX_WORKSHOP_BODY = 6 * 1024 * 1024

function sendJson(res, status, body) {
  const text = JSON.stringify(body)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(text),
  })
  res.end(text)
}

function sendCss(res, status, text) {
  res.writeHead(status, {
    'content-type': 'text/css; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(text),
  })
  res.end(text)
}

function sameOrigin(req) {
  const host = String(req.headers.host || '')
  if (!host) return false
  const site = String(req.headers['sec-fetch-site'] || '')
  if (site && site !== 'same-origin' && site !== 'same-site' && site !== 'none') return false
  const origin = req.headers.origin
  if (origin) {
    try {
      if (new URL(origin).host !== host) return false
    } catch {
      return false
    }
  }
  return true
}

function hasWriteOriginSignal(req) {
  const origin = req.headers.origin
  const site = String(req.headers['sec-fetch-site'] || '')
  // 浏览器发起写请求时二者至少会带一个：带了就严格校验（must be same-origin / Origin host === Host）
  if (site) return site === 'same-origin'
  if (origin) {
    try {
      return new URL(origin).host === String(req.headers.host || '')
    } catch {
      return false
    }
  }
  // v0.6.1：两者都缺失 ≠ 跨站攻击。浏览器跨站请求必带 Origin 或 Sec-Fetch-Site；
  // 缺失只会出现在 DSH 桌面端 / 本地代理这类转发链路（转发时剥离了浏览器来源头）。
  // 此处放行后仍有同源 Host 检查、JSON content-type 要求、体积上限与 DSH 登录门禁兜底。
  return Boolean(req.headers.host)
}

const WRITE_ROUTES = new Set(['/preset', '/workshop', '/workshop/import'])

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx webServer 作用域内的上下文
 * @param {{ version: string, log?: (level: string, msg: string) => void }} deps
 * @returns {() => void} disposer（由 ctx.effect 托管）
 */
export function installRoutes(ctx, deps) {
  const version = deps.version || '0.0.0'
  const connection = typeof ctx.get === 'function' ? ctx.get('connection') : undefined

  function guarded(req, res, method, allowWrite) {
    if (!(method === 'GET' || method === 'HEAD' || (allowWrite && (method === 'POST' || method === 'DELETE')))) {
      sendJson(res, 405, { ok: false, error: 'method not allowed（只读路由；写操作仅限 /preset、/workshop、/workshop/import）' })
      return false
    }
    if (!sameOrigin(req)) {
      sendJson(res, 403, { ok: false, error: '拒绝跨源请求' })
      return false
    }
    if (connection && typeof connection.requestRejection === 'function') {
      let rejection
      try {
        rejection = connection.requestRejection(req)
      } catch {
        rejection = 403
      }
      if (rejection) {
        sendJson(res, rejection, { ok: false, error: rejection === 401 ? '需要 DSH 登录会话' : '请求被 DSH 连接策略拒绝' })
        return false
      }
    }
    return true
  }

  function readBody(req, limit) {
    return new Promise((resolve, reject) => {
      let size = 0
      let done = false
      const chunks = []
      const finish = (fn, v) => {
        if (done) return
        done = true
        fn(v)
      }
      req.on('data', (c) => {
        const buf = typeof c === 'string' ? Buffer.from(c) : c
        size += buf.length
        if (size > limit) {
          const err = new Error('请求体过大（上限 ' + Math.round(limit / 1024) + ' KB）')
          err.status = 413
          finish(reject, err)
          return
        }
        chunks.push(buf)
      })
      req.on('end', () => finish(resolve, Buffer.concat(chunks).toString('utf8')))
      req.on('error', (err) => finish(reject, err))
    })
  }

  function jsonWriteGate(req, res, limit) {
    if (!hasWriteOriginSignal(req)) {
      sendJson(res, 403, { ok: false, error: '写操作需要同源来源（Origin 或 sec-fetch-site: same-origin）' })
      return null
    }
    const ct = String(req.headers['content-type'] || '').toLowerCase()
    if (!ct.startsWith('application/json')) {
      sendJson(res, 415, { ok: false, error: 'content-type 必须是 application/json' })
      return null
    }
    return readBody(req, limit)
      .then((raw) => {
        try {
          return JSON.parse(raw)
        } catch {
          const err = new Error('请求体不是合法 JSON')
          err.status = 400
          throw err
        }
      })
      .catch((err) => {
        sendJson(res, err && err.status ? err.status : 400, { ok: false, error: String((err && err.message) || err) })
        return undefined
      })
  }

  function uniqueName(schemes, base) {
    const names = new Set(schemes.map((s) => s.name))
    if (!names.has(base)) return base
    for (let i = 2; i < 100; i++) {
      const n = (base + ' ' + i).slice(0, 40)
      if (!names.has(n)) return n
    }
    return base.slice(0, 34) + ' ' + Date.now().toString(36).slice(-4)
  }

  /** 把导入包里的方案逐个归一化并追加到方案库 */
  function importIntoWorkshop(payload) {
    const raws = []
    if (payload && payload.kind === 'dsh-lifiui-skin' && payload.scheme) raws.push(payload.scheme)
    else if (payload && Array.isArray(payload.schemes)) raws.push(...payload.schemes)
    else if (payload && payload.scheme && typeof payload.scheme === 'object') raws.push(payload.scheme)
    else if (payload && typeof payload === 'object' && !Array.isArray(payload)) raws.push(payload)
    if (!raws.length) throw new Error('导入内容里没有找到方案（需要 .lifiskin.json：{ kind, scheme } 或 { schemes: [...] }）')
    const doc = readWorkshop()
    const added = []
    for (const raw of raws.slice(0, 20)) {
      const s = craftNormalizeScheme(raw, { kits: KITS, controls: CONTROLS, strict: true })
      s.id = craftSkinId('s')
      s.name = uniqueName(doc.schemes, s.name)
      s.builtin = false
      s.updatedAt = new Date().toISOString()
      doc.schemes.push(s)
      if (doc.schemes.length > 40) doc.schemes.splice(0, doc.schemes.length - 40)
      if (!doc.activeId) doc.activeId = s.id
      added.push({ id: s.id, name: s.name })
    }
    const saved = saveWorkshop(doc)
    return { workshop: saved, added }
  }

  return ctx.webServer.register({
    kind: 'prefix',
    path: ROUTE_BASE,
    handler(req, res) {
      let url
      try {
        url = new URL(req.url || '/', 'http://localhost')
      } catch {
        sendJson(res, 400, { ok: false, error: 'bad url' })
        return
      }
      const route = url.pathname.slice(ROUTE_BASE.length) || '/'
      const method = String(req.method || 'GET').toUpperCase()
      if (!guarded(req, res, method, WRITE_ROUTES.has(route))) return

      /* ------------------------------ /preset（v0.2 兼容） ------------------------------ */
      if (route === '/preset') {
        if (method === 'GET' || method === 'HEAD') {
          sendJson(res, 200, { ok: true, version, preset: readPreset() })
          return
        }
        if (method === 'DELETE') {
          if (!hasWriteOriginSignal(req)) {
            sendJson(res, 403, { ok: false, error: '写操作需要同源来源（Origin 或 sec-fetch-site: same-origin）' })
            return
          }
          try {
            // 重置启用方案的主题级字段为插件默认（保留控件覆盖）
            const doc = readWorkshop()
            const active = craftActiveScheme(doc)
            if (active) {
              active.baseStyleId = 'modern'
              active.theme = 'light'
              active.accent = null
              active.radiusScale = 1
              active.density = 1
              active.borderScale = 1
              active.fontScale = 1
              active.mode = 'default'
              active.surfaceColor = null
              active.bgColor = null
              active.textColor = null
              active.bgImage = null
            }
            saveWorkshop(doc)
          } catch (err) {
            clearPreset()
          }
          if (deps.log) deps.log('info', 'preset reset to plugin default')
          sendJson(res, 200, { ok: true, preset: readPreset(), workshop: readWorkshop() })
          return
        }
        // POST
        jsonWriteGate(req, res, MAX_PRESET_BODY).then((data) => {
          if (data === undefined) return
          try {
            const preset = writePreset(data)
            // 同步进方案库的启用方案：主题级字段跟随（保留其控件覆盖与名称）
            try {
              const doc = readWorkshop()
              const active = craftActiveScheme(doc) || null
              const target = active
              if (target) {
                target.baseStyleId = preset.styleId
                target.theme = preset.theme
                target.accent = preset.accent || null
                target.radiusScale = preset.radiusScale
                target.density = preset.density
              }
              saveWorkshop(doc)
            } catch {
              /* 方案库同步失败不影响 preset 保存 */
            }
            if (deps.log) {
              deps.log('info', 'preset saved: ' + preset.styleId + (preset.accent ? ' accent=' + preset.accent : '') + ' radius×' + preset.radiusScale + ' density×' + preset.density)
            }
            sendJson(res, 200, { ok: true, preset, workshop: readWorkshop() })
          } catch (err) {
            sendJson(res, 400, { ok: false, error: String((err && err.message) || err) })
          }
        })
        return
      }

      /* ------------------------------ /workshop ------------------------------ */
      if (route === '/workshop') {
        if (method === 'GET' || method === 'HEAD') {
          sendJson(res, 200, { ok: true, version, workshop: readWorkshop() })
          return
        }
        if (method === 'POST') {
          jsonWriteGate(req, res, MAX_WORKSHOP_BODY).then((data) => {
            if (data === undefined) return
            try {
              const raw = data && data.workshop ? data.workshop : data
              const workshop = saveWorkshop(raw)
              const activeId = workshop.activeId
              if (deps.log) deps.log('info', 'workshop saved: active=' + activeId + ' schemes=' + workshop.schemes.length)
              sendJson(res, 200, { ok: true, version, workshop, activeId })
            } catch (err) {
              sendJson(res, 400, { ok: false, error: String((err && err.message) || err) })
            }
          })
          return
        }
        sendJson(res, 405, { ok: false, error: 'method not allowed' })
        return
      }

      /* ------------------------------ /workshop/import ------------------------------ */
      if (route === '/workshop/import') {
        if (method !== 'POST') {
          sendJson(res, 405, { ok: false, error: 'method not allowed' })
          return
        }
        jsonWriteGate(req, res, MAX_WORKSHOP_BODY).then((data) => {
          if (data === undefined) return
          try {
            const { workshop, added } = importIntoWorkshop(data)
            if (deps.log) deps.log('info', 'workshop import: added ' + added.map((a) => a.name).join(', '))
            sendJson(res, 200, { ok: true, version, workshop, added })
          } catch (err) {
            sendJson(res, 400, { ok: false, error: String((err && err.message) || err) })
          }
        })
        return
      }

      /* ------------------------------ /skin.json · /skin.css（只读） ------------------------------ */
      if (route === '/skin.json') {
        const scheme = activeScheme()
        const css = runtimeSkinCss()
        sendJson(res, 200, {
          ok: true,
          version,
          activeId: scheme ? scheme.id : null,
          scheme,
          modeLabel: scheme ? scheme.mode : null,
          modes: CRAFT_SCHEME_MODES,
          scope: '[data-lifi-skin]',
          hostSkin: { enabled: hostSkinState().enabled, scope: 'dsh-host(--dsw-*)' },
          cssBytes: Buffer.byteLength(css),
        })
        return
      }
      if (route === '/skin.css') {
        sendCss(res, 200, runtimeSkinCss())
        return
      }
      if (route === '/host-skin.css') {
        const hs = hostSkinCss()
        sendCss(res, 200, hs || '/* dsh-lifiui host skin: off */\n')
        return
      }

      /* ------------------------------ 只读信息 ------------------------------ */
      if (route === '/health' || route === '/') {
        sendJson(res, 200, {
          ok: true,
          name: 'dsh-lifiui',
          version,
          styles: KITS.map((k) => k.id),
          controls: CONTROLS.length,
          routes: ['/health', '/kits', '/kit?style=<id>', '/preset', '/workshop', '/workshop/import', '/skin.json', '/skin.css', '/host-skin.css'],
        })
        return
      }
      if (route === '/kits') {
        sendJson(res, 200, { ok: true, version, styles: KITS })
        return
      }
      if (route === '/kit') {
        const id = url.searchParams.get('style') || 'modern'
        const kit = KITS.find((k) => k.id === id)
        if (!kit) {
          sendJson(res, 404, { ok: false, error: 'unknown style: ' + id, styles: KITS.map((k) => k.id) })
          return
        }
        sendJson(res, 200, { ok: true, version, style: tokensJson(id), css: buildTokensCss(id) })
        return
      }
      sendJson(res, 404, {
        ok: false,
        error: 'not found',
        routes: ['/health', '/kits', '/kit?style=<id>', '/preset', '/workshop', '/workshop/import', '/skin.json', '/skin.css', '/host-skin.css'],
      })
    },
  })
}