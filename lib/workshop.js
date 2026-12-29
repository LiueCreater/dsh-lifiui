/**
 * dsh-lifiui — 方案库（宿主侧存储，v0.3.0）
 *
 * 文件：$DSH_HOME/dsh-lifiui/workshop.json（DSH_HOME 缺省 ~/.dsh）
 *   { version: 1, activeId, updatedAt, schemes: [scheme...] }
 * 兼容：v0.2 的 preset.json 继续写入（作为「启用方案的主题投影」：styleId/theme/accent/radiusScale/density）；
 *       首次读取时若没有 workshop.json，则把 preset.json 迁移为名为「我的预设」的 default 方案。
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { KITS } from './kits.js'
import { CONTROLS, groupedControls } from './controls.js'
import { GALLERY } from './gallery.js'
import { readPreset, writePreset, presetFilePath } from './preset.js'
import {
  craftNormalizeScheme,
  craftNormalizeWorkshop,
  craftActiveScheme,
  craftHasSchemeOverrides,
  craftRuntimeSkinCss,
  craftHostSkinCss,
  craftSchemeSummary,
  craftAppliedOverride,
  craftScaffoldControlsCss,
  craftSkinId,
  CRAFT_SCHEME_MODES,
  CRAFT_MODE_LABEL,
  CRAFT_CTL_EXTRAS,
} from './skin.js'

export const WORKSHOP_VERSION = 1

const NORM = { kits: KITS, controls: CONTROLS }

export function workshopFilePath() {
  return path.join(path.dirname(presetFilePath()), 'workshop.json')
}

function writeFileAtomic(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const tmp = file + '.' + process.pid + '.' + Date.now() + '.tmp'
  fs.writeFileSync(tmp, content, 'utf8')
  fs.renameSync(tmp, file)
}

function writeCurrent() {
  return { id: 'default', name: '默认方案', mode: 'default', baseStyleId: 'modern', theme: 'light' }
}

/** 首次兜底：没有 workshop.json 时由 preset.json（可能也没有）构造一个默认方案库。 */
export function defaultWorkshop() {
  const preset = readPreset()
  let raw = writeCurrent()
  if (preset) {
    raw = {
      id: 'default',
      name: '我的预设',
      mode: 'default',
      baseStyleId: preset.styleId,
      theme: preset.theme,
      accent: preset.accent || null,
      radiusScale: preset.radiusScale,
      density: preset.density,
      createdAt: preset.savedAt,
    }
  }
  return craftNormalizeWorkshop({ activeId: 'default', schemes: [raw] }, NORM)
}

/** 读取方案库（始终返回至少一套方案的合法文档）。 */
export function readWorkshop() {
  try {
    const raw = JSON.parse(fs.readFileSync(workshopFilePath(), 'utf8'))
    const doc = craftNormalizeWorkshop(raw, NORM)
    if (doc && doc.schemes.length) return doc
  } catch {
    /* 不存在或损坏 → 走兜底 */
  }
  return defaultWorkshop()
}

/** 把启用方案投影回 preset.json（v0.2 兼容：旧工具/旧文档仍读 preset.json）。 */
function syncPresetFromActive(doc) {
  const s = craftActiveScheme(doc)
  if (!s) return
  try {
    const cur = readPreset()
    const next = { styleId: s.baseStyleId, theme: s.theme, accent: s.accent || null, radiusScale: s.radiusScale, density: s.density }
    if (cur && cur.styleId === next.styleId && cur.theme === next.theme && (cur.accent || null) === next.accent && cur.radiusScale === next.radiusScale && cur.density === next.density) return
    writePreset(next)
  } catch {
    /* 投影失败不影响方案库保存 */
  }
}

/** 校验、保存方案库并投影 preset.json。非法输入抛错（HTTP 层转 400）。 */
export function saveWorkshop(raw) {
  let doc
  try {
    doc = craftNormalizeWorkshop(raw, { ...NORM, strict: true })
  } catch (err) {
    throw new Error('方案库不合法：' + String((err && err.message) || err))
  }
  if (!doc || !doc.schemes.length) throw new Error('方案库不合法：至少保留一套方案（schemes 不能为空）')
  doc.version = WORKSHOP_VERSION
  doc.updatedAt = new Date().toISOString()
  writeFileAtomic(workshopFilePath(), JSON.stringify(doc, null, 2) + '\n')
  syncPresetFromActive(doc)
  return doc
}

export function activeScheme() {
  return craftActiveScheme(readWorkshop())
}

/** 当前启用方案 → 主题级调参（供脚手架/token 工具沿用） */
export function activeTune() {
  const s = activeScheme()
  if (!s) return null
  return { accent: s.accent || null, radiusScale: s.radiusScale, density: s.density, theme: s.theme }
}

/** 运行时皮肤 CSS（给声明了 data-lifi-skin 的其它插件用） */
export function runtimeSkinCss() {
  return craftRuntimeSkinCss(readWorkshop(), KITS, CONTROLS, { scope: '[data-lifi-skin]' })
}

/** 宿主换肤 CSS（v0.6.0-test · 实验）：开启 hostSkin 时把启用方案映射为 DSH 宿主 --dsw-* token；关闭返回空串。 */
export function hostSkinCss(workshopDoc) {
  const doc = workshopDoc || readWorkshop()
  if (!doc || !doc.hostSkin || !doc.hostSkin.enabled) return ''
  return craftHostSkinCss(craftActiveScheme(doc), KITS, {})
}

/** 宿主换肤状态（给 /skin.json 与健康检查） */
export function hostSkinState() {
  const doc = readWorkshop()
  const enabled = !!(doc.hostSkin && doc.hostSkin.enabled)
  return { enabled, bytes: enabled ? Buffer.byteLength(hostSkinCss(doc)) : 0 }
}

export function schemeSummary() {
  return craftSchemeSummary(activeScheme(), CONTROLS, KITS)
}

export { craftHasSchemeOverrides, craftAppliedOverride, craftScaffoldControlsCss, craftSchemeSummary, craftRuntimeSkinCss, craftHostSkinCss, craftActiveScheme, craftNormalizeScheme }

/* ------------------------------ 文本（给工具/Skill 用） ------------------------------ */

export function controlsText() {
  const lines = [
    '# dsh-lifiui 控件目录（' + CONTROLS.length + ' 个 · ' + groupedControls().length + ' 组）',
    '',
    '每个控件对应一个类名 `lifi-ctl-<id>`（与 `lifi-ctl` 一起写在根元素上），颜色/圆角/动效只用 `--lifi-*` token；',
    '把同样的类名写进你的插件，用户在插件工坊里对控件的自定义（圆角/边框/字体/颜色/透明度/阴影/背景图/图片/专属选项）就会自动覆盖上来。',
    '有框（框架）控件才能设底色与背景图；带图片槽（`.lifi-ctl-img`）的控件才能用上传裁剪的图片。',
    '6 套主题（modern / minimal / retro / glass / terminal / pixel）各有一层「主题 × 控件」适配层（craftThemeControlsCss），同一控件在每套主题下都有该主题的专属观感；运行时皮肤与脚手架会按方案 baseStyleId 自动带上。',
    '',
  ]
  for (const g of groupedControls()) {
    lines.push('## ' + g.name + ' ' + g.en + '（' + g.controls.length + '）— ' + g.desc)
    for (const c of g.controls) {
      const flags = []
      if (c.framed) flags.push('有框')
      if (c.imageCapable) flags.push('可换图片')
      if (c.framed && c.allowBgImage === false) flags.push('不可设背景图')
      const ex = CRAFT_CTL_EXTRAS[c.id] || []
      if (ex.length) flags.push('完全自定义专属选项 ' + ex.length + ' 项：' + ex.map((d) => d.key + '（' + d.label + '）').join('、'))
      lines.push('- `' + c.id + '` ' + c.name + '（' + c.en + '）· 目标：' + c.usage + (flags.length ? ' · ' + flags.join(' / ') : ''))
    }
    lines.push('')
  }
  lines.push('用法示例（接入后自动跟随用户方案）：')
  lines.push('```html')
  lines.push('<div class="my-plugin" data-theme="light" data-lifi-skin>')
  lines.push('  <button class="lifi-ctl lifi-ctl-button is-primary" type="button">保存更改</button>')
  lines.push('  <input class="lifi-ctl lifi-ctl-input" value="今天要看的三件事">')
  lines.push('</div>')
  lines.push('```')
  lines.push('任意控件都可以在不变更标记的前提下被覆盖；预览 HTML 与用法见工坊「控件定制」页签，或 lifiui_kit(part=controls)。')
  return lines.join('\n')
}

export function skinGuideText() {
  const lines = [
    '# 样式接口（dsh-lifiui Style Interface）',
    '',
    '让别的插件自动跟随用户在插件工坊里调好的方案（主题 + 全部控件覆盖），并在用户再次保存方案后实时同步。',
    '',
    '## 三步接入',
    '1. 在 package.json 声明接入：`"lifiui": { "skin": true }`',
    '2. 页面根元素加两个属性：`data-lifi-skin` 与 `data-theme="light|dark"`（主题属性已有就复用）',
    '3. 控件根元素加 `lifi-ctl lifi-ctl-<id>` 类名（如 `class="lifi-ctl lifi-ctl-button is-primary"`）；可选：引入脚手架生成的 controls.css（离线兜底，被运行时皮肤自动覆盖）',
    '',
    '## 运行时皮肤（宿主自动注入，无需你写任何请求）',
    '- 本插件在 DSH 客户端常驻一个 `<style data-dsh-lifiui-runtime>`，内容以 `[data-lifi-skin]` 为作用域：主题变量 + 控件基础皮肤 + 当前 baseStyleId 的「主题 × 控件」适配层（全部 80 个控件）+ 当前启用方案的控件级覆盖（通用项 + 专属选项，`!important`）。',
    '- 只影响带 `data-lifi-skin` 的根元素；没有声明接入的插件完全不受影响。',
    '- 用户保存方案后：同页立即刷新；其它标签页通过 BroadcastChannel 同步；页面重新加载时重新拉取。',
    '- 控件级覆盖字段：简单自定义 `radius / borderWidth / fontScale`；完全自定义追加 `borderColor / shadow(none|soft|hard) / fontSize / textColor / bgColor / accentColor / textOpacity / opacity / bgImage / image`，以及 `CRAFT_CTL_EXTRAS` 中每个控件的专属选项（如 heatmap 的 pattern/patternImage/cellShape/cellSize/cellGap/chartBg）。',
    '',
    '## 只读 HTTP（可选，给非 DSH 前端 / 脚本用）',
    '- `GET /dsh-lifiui/skin.json` → `{ ok, version, activeId, scheme, cssBytes }`',
    '- `GET /dsh-lifiui/skin.css` → 当前启用方案的运行时 CSS（text/css，作用域 `[data-lifi-skin]`）',
    '- `GET /dsh-lifiui/workshop` → 完整方案库（只读）',
    '',
    '## JS API（同一页内）',
    '- `window.LifiUI.getScheme()` → 当前启用方案对象（只读副本）',
    '- `window.LifiUI.getCss()` → 当前运行时 CSS 文本',
    '- `window.LifiUI.apply(el)` → 给元素加 `data-lifi-skin`，推荐同时设好 `data-theme`（未设则用方案主题）',
    '- `window.LifiUI.subscribe(fn)` → 方案更新时回调 `fn(scheme)`，返回取消订阅函数',
    '- `window.LifiUI.refresh()` → 立即重新拉取并应用',
    '',
    '## 当前启用方案',
    schemeSummary(),
    '',
    '## 控件类名词表',
    '共 ' + CONTROLS.length + ' 个：' + CONTROLS.map((c) => c.id).join(', '),
  ]
  return lines.join('\n')
}

export { GALLERY, CONTROLS, CRAFT_SCHEME_MODES, CRAFT_MODE_LABEL, craftSkinId }