/**
 * dsh-lifiui — 用户预设（宿主侧存储）
 *
 * 工坊页面「保存为我的预设」→ POST /dsh-lifiui/preset → 写入
 *   $DSH_HOME/dsh-lifiui/preset.json   （DSH_HOME 缺省为 ~/.dsh）
 * 宿主工具 lifiui_kit / lifiui_scaffold 读取它，让「DSH 里做插件」默认沿用用户选好的风格与调参。
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { KITS, STYLE_IDS } from './kits.js'

export const PRESET_VERSION = 1

/** 预设文件路径：优先 DSH_HOME，其次 ~/.dsh。每次调用时读取环境变量，便于测试隔离。 */
export function presetFilePath() {
  const env = process.env.DSH_HOME
  const home = env && String(env).trim() ? String(env).trim() : path.join(os.homedir(), '.dsh')
  return path.join(home, 'dsh-lifiui', 'preset.json')
}

function hexRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''))
  if (!m) return null
  const n = parseInt(m[1], 16)
  return [n >> 16 & 255, n >> 8 & 255, n & 255]
}

/** 主色上的文字色：相对亮度 > 0.42 用深色字，否则白字（与工坊配置器同一公式）。 */
export function onAccentFor(hex) {
  const rgb = hexRgb(hex)
  if (!rgb) return '#ffffff'
  const a = rgb.map((v) => {
    v /= 255
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  })
  const lum = 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]
  return lum > 0.42 ? '#0b1020' : '#ffffff'
}

/** 把任意输入规范成合法预设；非法返回 null。 */
export function normalizePreset(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  if (!STYLE_IDS.includes(raw.styleId)) return null
  let accent = null
  if (raw.accent === null || raw.accent === undefined || raw.accent === '') accent = null
  else if (typeof raw.accent === 'string' && /^#[0-9a-f]{6}$/i.test(raw.accent)) accent = raw.accent.toLowerCase()
  else return null
  const num = (v, fallback, lo, hi) => (typeof v === 'number' && isFinite(v) ? Math.round(Math.min(hi, Math.max(lo, v)) * 100) / 100 : fallback)
  return {
    version: PRESET_VERSION,
    styleId: raw.styleId,
    theme: raw.theme === 'dark' ? 'dark' : 'light',
    accent,
    radiusScale: num(raw.radiusScale, 1, 0, 1.8),
    density: num(raw.density, 1, 0.75, 1.25),
    savedAt: typeof raw.savedAt === 'string' && raw.savedAt ? raw.savedAt : new Date().toISOString(),
  }
}

export function readPreset() {
  try {
    const raw = JSON.parse(fs.readFileSync(presetFilePath(), 'utf8'))
    return normalizePreset(raw)
  } catch {
    return null
  }
}

/** 校验并原子写入；非法输入抛错（HTTP 层转 400）。 */
export function writePreset(raw) {
  const preset = normalizePreset(raw)
  if (!preset) throw new Error('invalid preset（需要 styleId=modern|retro|minimal|glass|terminal；accent 为 #rrggbb 或 null）')
  const file = presetFilePath()
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const tmp = file + '.' + process.pid + '.' + Date.now() + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(preset, null, 2) + '\n', 'utf8')
  fs.renameSync(tmp, file)
  return preset
}

export function clearPreset() {
  try {
    fs.rmSync(presetFilePath(), { force: true })
  } catch {
    /* ignore */
  }
}

/**
 * 预设对某套风格的调参：只有风格一致才返回（风格不同视为用户想要别的风格，不套调参）。
 * @returns {{accent: string|null, radiusScale: number, density: number, theme: string} | null}
 */
export function tuningFor(preset, styleId) {
  if (!preset || preset.styleId !== styleId) return null
  return { accent: preset.accent || null, radiusScale: preset.radiusScale, density: preset.density, theme: preset.theme }
}

/** 给模型/用户看的预设摘要文本。 */
export function describePreset(preset) {
  if (!preset) {
    return [
      '当前没有保存的预设。',
      '让用户在 DSH 里打开 Settings → 插件工坊 → 风格范本，选好风格/主色/圆角/密度后点「保存为我的预设（DSH 里生效）」。',
      '在用户保存预设之前：lifiui_scaffold 不传 style 时仍用 modern；也可以按用户口述的风格与配色临时用参数指定。',
    ].join('\n')
  }
  const kit = KITS.find((k) => k.id === preset.styleId)
  const lines = [
    '当前用户预设（在插件工坊里保存，DSH 里做插件时默认沿用）：',
    `- 风格：${preset.styleId}（${kit ? kit.name + ' / ' + kit.en : ''}）`,
    preset.accent
      ? `- 主色：自定义 ${preset.accent}（on-accent 自动为 ${onAccentFor(preset.accent)}；浅色、深色两套都替换）`
      : `- 主色：风格默认（浅 ${kit ? kit.light.accent : ''} / 深 ${kit ? kit.dark.accent : ''}）`,
    `- 圆角倍率：×${preset.radiusScale}（0–1.8）`,
    `- 密度：×${preset.density}（0.75–1.25）`,
    `- 预览默认主题：${preset.theme === 'dark' ? '深色' : '浅色'}`,
    `- 保存时间：${preset.savedAt}`,
    '',
    `用法：lifiui_scaffold 不传 style 即按预设生成（style 自动为 ${preset.styleId}，并把主色/圆角/密度写进 tokens.css 与 client.js）；明确传其他 style 时按该风格默认值生成。`,
    'lifiui_kit(part=tokens) 不传 style 时会返回预设风格的 token（已套用调参）。',
  ]
  return lines.join('\n')
}
/** 返回套用调参后的 kit 副本（浅/深两套：主色、on-accent、focusRing 派生色、圆角按倍率取整）。 */
export function tunedKit(kit, tune) {
  if (!tune) return kit
  const swap = (value, oldHex, newHex) => {
    if (typeof value !== 'string') return value
    const o = hexRgb(oldHex), n = hexRgb(newHex)
    if (!o || !n) return value
    let out = value.replace(new RegExp(String(oldHex).replace('#', ''), 'ig'), String(newHex).replace('#', ''))
    out = out.replace(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([0-9.]+)\s*)?\)/g, (m, r, g, b, a) => {
      if (+r === o[0] && +g === o[1] && +b === o[2]) return a === undefined ? `rgb(${n[0]}, ${n[1]}, ${n[2]})` : `rgba(${n[0]}, ${n[1]}, ${n[2]}, ${a})`
      return m
    })
    return out
  }
  const scalePx = (value, scale) => {
    const m = /^(-?\d+(?:\.\d+)?)px$/.exec(String(value).trim())
    return m ? Math.round(parseFloat(m[1]) * scale) + 'px' : value
  }
  const out = { ...kit }
  for (const theme of ['light', 'dark']) {
    const src = kit[theme]
    const t = { ...src }
    if (tune.accent) {
      t.focusRing = swap(src.focusRing, src.accent, tune.accent)
      t.accent = tune.accent
      t.onAccent = onAccentFor(tune.accent)
    }
    if (tune.radiusScale && tune.radiusScale !== 1) {
      for (const k of ['radiusSm', 'radiusMd', 'radiusLg', 'radiusXl']) t[k] = scalePx(src[k], tune.radiusScale)
    }
    out[theme] = t
  }
  return out
}
