/**
 * dsh-lifiui — 风格范本数据（单一真源）
 *
 * 六套风格共享同一组语义 token 键，所以「配置器」只改少量变量就能实时换肤：
 *   --lifi-accent / --lifi-on-accent / --lifi-radius-scale / --lifi-density
 * 所有颜色均已按 WCAG 对比度挑选（正文 ≥ 4.5:1，大字号 ≥ 3:1）。
 */

const FONT_SYSTEM = '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif'
const FONT_MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", "Courier New", monospace'
const FONT_RETRO = 'Georgia, "Songti SC", "STSong", "Noto Serif CJK SC", "SimSun", serif'
const FONT_RETRO_MONO = '"Courier New", ui-monospace, "Songti SC", monospace'
// 像素风：优先本机已装的像素字体（Zpix / Fusion Pixel / Silkscreen），没有就落到等宽字体，保证中英文都可读。
const FONT_PIXEL = '"Zpix", "Fusion Pixel 12px Proportional SC", "Fusion Pixel 10px Proportional SC", "Silkscreen", "Press Start 2P", ui-monospace, "SFMono-Regular", Menlo, Consolas, "Courier New", monospace'

/** 把一套主题的颜色/阴影/字体展开成完整 token 表。 */
function theme(base, t) {
  return {
    bg: t.bg,
    bgImage: t.bgImage || 'none',
    bgSize: t.bgSize || 'auto',
    surface: t.surface,
    surface2: t.surface2,
    border: t.border,
    borderStrong: t.borderStrong,
    text: t.text,
    text2: t.text2,
    text3: t.text3,
    accent: t.accent,
    accent2: t.accent2,
    onAccent: t.onAccent,
    ok: t.ok,
    okBg: t.okBg,
    warn: t.warn,
    warnBg: t.warnBg,
    danger: t.danger,
    dangerBg: t.dangerBg,
    shadowSm: t.shadowSm,
    shadowMd: t.shadowMd,
    shadowLg: t.shadowLg,
    surfaceBlur: t.surfaceBlur || 'none',
    focusRing: t.focusRing,
    ...base,
  }
}

const RADIUS_PRESETS = {
  modern: { sm: 8, md: 12, lg: 16, xl: 22 },
  retro: { sm: 2, md: 3, lg: 4, xl: 6 },
  minimal: { sm: 4, md: 6, lg: 8, xl: 10 },
  glass: { sm: 12, md: 16, lg: 20, xl: 26 },
  terminal: { sm: 0, md: 2, lg: 2, xl: 4 },
  pixel: { sm: 0, md: 0, lg: 0, xl: 0 },
}

function kit(def) {
  const rad = RADIUS_PRESETS[def.id]
  const shared = {
    fontSans: def.fonts.sans,
    fontDisplay: def.fonts.display || def.fonts.sans,
    fontMono: def.fonts.mono,
    radiusSm: rad.sm + 'px',
    radiusMd: rad.md + 'px',
    radiusLg: rad.lg + 'px',
    radiusXl: rad.xl + 'px',
    motionMs: def.motionMs + 'ms',
    motionEase: def.motionEase,
    labelTransform: def.labelTransform || 'none',
    labelTracking: def.labelTracking || '0em',
    controlH: def.controlH || '36px',
    headingWeight: def.headingWeight || '650',
    borderWidth: def.borderWidth || '1px',
    cardRadiusToken: def.cardRadiusToken || 'var(--lifi-radius-lg)',
  }
  return {
    id: def.id,
    name: def.name,
    en: def.en,
    tagline: def.tagline,
    desc: def.desc,
    tags: def.tags,
    bestFor: def.bestFor,
    avoid: def.avoid,
    swatch: def.swatch,
    defaultTheme: def.defaultTheme || 'light',
    fonts: def.fonts,
    radius: rad,
    motionMs: def.motionMs,
    light: theme(shared, def.light),
    dark: theme(shared, def.dark),
  }
}

export const KITS = [
  kit({
    id: 'modern',
    name: '现代风',
    en: 'Modern',
    tagline: '清楚的分层、柔和的圆角与克制的阴影。',
    desc: '最稳妥的默认选项。用一张主色加中性灰构建层级，卡片有轻微的浮起感，适合大多数工具型插件：表单、列表、设置面板。',
    tags: ['卡片分层', '柔和阴影', '蓝紫强调', '中等圆角'],
    bestFor: ['设置页', '数据面板', '表单工具'],
    avoid: '不适合强调个性或「手工感」的场景；大量使用会和其他蓝色插件撞脸，记得换主色。',
    swatch: ['#f4f6fb', '#2563eb', '#7c3aed', '#0f172a'],
    fonts: { sans: FONT_SYSTEM, mono: FONT_MONO },
    motionMs: 160,
    motionEase: 'cubic-bezier(.2,.8,.2,1)',
    light: {
      bg: '#f4f6fb', surface: '#ffffff', surface2: '#eef2f9',
      border: '#e3e8f0', borderStrong: '#c4cedc',
      text: '#0f172a', text2: '#44546b', text3: '#7b8aa1',
      accent: '#2563eb', accent2: '#7c3aed', onAccent: '#ffffff',
      ok: '#15803d', okBg: '#dcfce7', warn: '#b45309', warnBg: '#fef3c7',
      danger: '#dc2626', dangerBg: '#fee2e2',
      shadowSm: '0 1px 2px rgba(15,23,42,.07)',
      shadowMd: '0 8px 22px -8px rgba(15,23,42,.16)',
      shadowLg: '0 24px 48px -16px rgba(15,23,42,.24)',
      focusRing: '0 0 0 3px rgba(37,99,235,.35)',
    },
    dark: {
      bg: '#0b1120', surface: '#111a2e', surface2: '#18243c',
      border: '#24324f', borderStrong: '#3a4f78',
      text: '#e6edf7', text2: '#a3b2c9', text3: '#7285a0',
      accent: '#60a5fa', accent2: '#a78bfa', onAccent: '#07101f',
      ok: '#4ade80', okBg: 'rgba(74,222,128,.14)', warn: '#fbbf24', warnBg: 'rgba(251,191,36,.14)',
      danger: '#f87171', dangerBg: 'rgba(248,113,113,.15)',
      shadowSm: '0 1px 2px rgba(0,0,0,.45)',
      shadowMd: '0 10px 26px -10px rgba(0,0,0,.6)',
      shadowLg: '0 24px 56px -18px rgba(0,0,0,.75)',
      focusRing: '0 0 0 3px rgba(96,165,250,.45)',
    },
  }),
  kit({
    id: 'retro',
    name: '复古风',
    en: 'Retro',
    tagline: '米黄纸面、墨绿砖红、硬阴影与衬线标题。',
    desc: '像一本 1970 年代的工具手册：纸张底色带一点印刷网点，标题用衬线字，按钮和卡片投下硬边的墨色阴影，标签一律大写加宽字距。',
    tags: ['纸感底色', '硬阴影', '衬线标题', '大写标签'],
    bestFor: ['阅读/笔记类', '档案与收藏', '带故事感的小工具'],
    avoid: '信息密度很高的表格或实时监控面板，硬阴影和衬线字会拖慢扫读。',
    swatch: ['#f3ead4', '#b45309', '#1f6f5c', '#2a2417'],
    fonts: { sans: FONT_RETRO, display: FONT_RETRO, mono: FONT_RETRO_MONO },
    motionMs: 110,
    motionEase: 'steps(2, end)',
    labelTransform: 'uppercase',
    labelTracking: '.08em',
    headingWeight: '700',
    borderWidth: '1.5px',
    light: {
      bg: '#f3ead4', bgImage: 'radial-gradient(rgba(120,90,40,.12) 1px, transparent 1.2px)', bgSize: '14px 14px',
      surface: '#fbf4e2', surface2: '#efe3c6',
      border: '#c7b48a', borderStrong: '#7a6640',
      text: '#2a2417', text2: '#5a4d32', text3: '#857553',
      accent: '#b45309', accent2: '#1f6f5c', onAccent: '#fff8e6',
      ok: '#2f6b2a', okBg: '#dce8c8', warn: '#8a5a00', warnBg: '#f3dfae',
      danger: '#a02c2c', dangerBg: '#f0d0c4',
      shadowSm: '2px 2px 0 #2a2417',
      shadowMd: '4px 4px 0 #2a2417',
      shadowLg: '6px 6px 0 rgba(42,36,23,.85)',
      focusRing: '0 0 0 2px #fbf4e2, 0 0 0 4px #b45309',
    },
    dark: {
      bg: '#1e1a13', bgImage: 'radial-gradient(rgba(240,220,170,.07) 1px, transparent 1.2px)', bgSize: '14px 14px',
      surface: '#2a251b', surface2: '#342e22',
      border: '#524632', borderStrong: '#8a7750',
      text: '#f2e7cb', text2: '#cfc09b', text3: '#9c8c6d',
      accent: '#e3a857', accent2: '#63b8a3', onAccent: '#1e1a13',
      ok: '#8fcf6f', okBg: '#24361e', warn: '#e3a857', warnBg: '#3b2f16',
      danger: '#f08a7a', dangerBg: '#3e1f1a',
      shadowSm: '2px 2px 0 #0b0905',
      shadowMd: '4px 4px 0 #0b0905',
      shadowLg: '6px 6px 0 rgba(0,0,0,.7)',
      focusRing: '0 0 0 2px #2a251b, 0 0 0 4px #e3a857',
    },
  }),
  kit({
    id: 'minimal',
    name: '简洁风',
    en: 'Minimal',
    tagline: '黑白灰、细描边、几乎没有阴影。',
    desc: '把一切装饰拿掉，只留下文字、留白和一条 1px 的线。默认主色是纯黑（深色下纯白），适合内容优先、强调可读性和速度的工具。',
    tags: ['黑白灰', '细描边', '高留白', '无阴影'],
    bestFor: ['文本处理', '效率工具', '需要长时间专注的界面'],
    avoid: '需要靠色彩区分大量状态或分类的界面（可给主色换个强调色弥补）。',
    swatch: ['#ffffff', '#0a0a0a', '#8f8f8f', '#e6e6e6'],
    fonts: { sans: FONT_SYSTEM, mono: FONT_MONO },
    motionMs: 120,
    motionEase: 'ease-out',
    controlH: '34px',
    light: {
      bg: '#ffffff', surface: '#ffffff', surface2: '#fafafa',
      border: '#e6e6e6', borderStrong: '#111111',
      text: '#0a0a0a', text2: '#525252', text3: '#808080',
      accent: '#0a0a0a', accent2: '#525252', onAccent: '#ffffff',
      ok: '#15803d', okBg: '#f0fdf4', warn: '#a16207', warnBg: '#fefce8',
      danger: '#b91c1c', dangerBg: '#fef2f2',
      shadowSm: 'none', shadowMd: '0 1px 0 rgba(0,0,0,.05)', shadowLg: '0 10px 30px -18px rgba(0,0,0,.22)',
      focusRing: '0 0 0 2px #ffffff, 0 0 0 4px #0a0a0a',
    },
    dark: {
      bg: '#0a0a0a', surface: '#111111', surface2: '#181818',
      border: '#272727', borderStrong: '#5c5c5c',
      text: '#fafafa', text2: '#a3a3a3', text3: '#737373',
      accent: '#fafafa', accent2: '#a3a3a3', onAccent: '#0a0a0a',
      ok: '#4ade80', okBg: '#0f2417', warn: '#fbbf24', warnBg: '#2a1f0a',
      danger: '#f87171', dangerBg: '#2a1010',
      shadowSm: 'none', shadowMd: '0 1px 0 rgba(255,255,255,.04)', shadowLg: '0 10px 30px -14px rgba(0,0,0,.8)',
      focusRing: '0 0 0 2px #0a0a0a, 0 0 0 4px #fafafa',
    },
  }),
  kit({
    id: 'glass',
    name: '玻璃拟态',
    en: 'Glass',
    tagline: '半透明磨砂卡片浮在渐变光晕之上。',
    desc: '背景是柔和的多色光晕，卡片用半透明底加 backdrop-filter 模糊，边框是一圈亮线。若宿主装有 lifi 外观插件，可优先读取 --lifi-* 变量融入壁纸。',
    tags: ['半透明', '背景模糊', '渐变光晕', '大圆角'],
    bestFor: ['桌面小组件', '外观/主题类插件', '展示型面板'],
    avoid: '低性能设备或长时间阅读文字的页面；模糊层叠多了会掉帧、也会降低对比度。',
    swatch: ['#cfe0ff', '#0ea5e9', '#8b5cf6', '#0b1730'],
    fonts: { sans: FONT_SYSTEM, mono: FONT_MONO },
    motionMs: 200,
    motionEase: 'cubic-bezier(.2,.7,.2,1)',
    controlH: '38px',
    light: {
      bg: '#e8f0ff',
      bgImage:
        'radial-gradient(120% 90% at 10% 0%, #cfe0ff 0%, transparent 55%), radial-gradient(100% 80% at 95% 10%, #ffd9f7 0%, transparent 50%), radial-gradient(120% 100% at 50% 100%, #ccfff1 0%, transparent 55%)',
      surface: 'rgba(255,255,255,.58)', surface2: 'rgba(255,255,255,.4)',
      border: 'rgba(255,255,255,.8)', borderStrong: 'rgba(100,116,139,.5)',
      text: '#0b1730', text2: '#3a4a66', text3: '#62738f',
      accent: '#0369a1', accent2: '#7c3aed', onAccent: '#ffffff',
      ok: '#0f766e', okBg: 'rgba(16,185,129,.18)', warn: '#b45309', warnBg: 'rgba(245,158,11,.22)',
      danger: '#dc2626', dangerBg: 'rgba(239,68,68,.16)',
      shadowSm: 'inset 0 1px 0 rgba(255,255,255,.7)',
      shadowMd: '0 12px 32px -12px rgba(30,64,175,.3)',
      shadowLg: '0 28px 64px -20px rgba(30,64,175,.38)',
      surfaceBlur: 'blur(18px) saturate(1.35)',
      focusRing: '0 0 0 3px rgba(3,105,161,.4)',
    },
    dark: {
      bg: '#0a1124',
      bgImage:
        'radial-gradient(120% 90% at 10% 0%, #1e3a8a 0%, transparent 55%), radial-gradient(100% 80% at 95% 10%, #6d28d9 0%, transparent 50%), radial-gradient(120% 100% at 50% 100%, #0f766e 0%, transparent 55%)',
      surface: 'rgba(17,26,52,.55)', surface2: 'rgba(255,255,255,.06)',
      border: 'rgba(255,255,255,.18)', borderStrong: 'rgba(255,255,255,.34)',
      text: '#eef2ff', text2: '#b9c5e4', text3: '#8a98bd',
      accent: '#38bdf8', accent2: '#a78bfa', onAccent: '#06121f',
      ok: '#34d399', okBg: 'rgba(52,211,153,.16)', warn: '#fbbf24', warnBg: 'rgba(251,191,36,.16)',
      danger: '#fb7185', dangerBg: 'rgba(251,113,133,.18)',
      shadowSm: 'inset 0 1px 0 rgba(255,255,255,.14)',
      shadowMd: '0 12px 36px -12px rgba(0,0,0,.6)',
      shadowLg: '0 30px 70px -20px rgba(0,0,0,.7)',
      surfaceBlur: 'blur(18px) saturate(1.35)',
      focusRing: '0 0 0 3px rgba(56,189,248,.5)',
    },
  }),
  kit({
    id: 'terminal',
    name: '终端极客',
    en: 'Terminal',
    tagline: '等宽字体、扫描线、荧光绿与直角描边。',
    desc: '把插件页面做成一块终端：全等宽字体、扫描线底纹、标签大写带 $ 提示符、边框和焦点都带一点荧光。适合命令行工具、开发调试类插件的控制台。',
    tags: ['全等宽', '扫描线', '荧光绿', '直角'],
    bestFor: ['开发/调试工具', '日志与监控', '命令行增强'],
    avoid: '面向非技术用户的产品页面；扫描线在浅色屏上可能显脏（可切「纸质终端」浅色主题）。',
    swatch: ['#060a08', '#34d399', '#fbbf24', '#d7ffe9'],
    fonts: { sans: FONT_MONO, display: FONT_MONO, mono: FONT_MONO },
    motionMs: 90,
    motionEase: 'steps(2, end)',
    labelTransform: 'uppercase',
    labelTracking: '.06em',
    headingWeight: '700',
    borderWidth: '1px',
    defaultTheme: 'dark',
    light: {
      bg: '#eef5ef', bgImage: 'repeating-linear-gradient(0deg, rgba(15,118,110,.07) 0 1px, transparent 1px 3px)', bgSize: 'auto',
      surface: '#f8fcf8', surface2: '#e3efe7',
      border: '#b7d3c4', borderStrong: '#0f766e',
      text: '#0f2a22', text2: '#2f5a4a', text3: '#56816f',
      accent: '#0f766e', accent2: '#b45309', onAccent: '#f0fff8',
      ok: '#0f766e', okBg: 'rgba(15,118,110,.1)', warn: '#b45309', warnBg: 'rgba(180,83,9,.12)',
      danger: '#be123c', dangerBg: 'rgba(190,18,60,.1)',
      shadowSm: '0 0 0 1px rgba(15,118,110,.22)',
      shadowMd: '0 0 0 1px rgba(15,118,110,.28), 0 0 18px -6px rgba(15,118,110,.35)',
      shadowLg: '0 0 0 1px rgba(15,118,110,.35), 0 0 36px -8px rgba(15,118,110,.45)',
      focusRing: '0 0 0 2px #f8fcf8, 0 0 0 4px #0f766e',
    },
    dark: {
      bg: '#060a08', bgImage: 'repeating-linear-gradient(0deg, rgba(52,211,153,.05) 0 1px, transparent 1px 3px)', bgSize: 'auto',
      surface: '#0a110e', surface2: '#0e1814',
      border: '#1d3a2e', borderStrong: '#2f6b53',
      text: '#d7ffe9', text2: '#8fd0b0', text3: '#5c9a80',
      accent: '#34d399', accent2: '#fbbf24', onAccent: '#03130c',
      ok: '#34d399', okBg: 'rgba(52,211,153,.12)', warn: '#fbbf24', warnBg: 'rgba(251,191,36,.12)',
      danger: '#fb7185', dangerBg: 'rgba(251,113,133,.14)',
      shadowSm: '0 0 0 1px rgba(52,211,153,.18)',
      shadowMd: '0 0 0 1px rgba(52,211,153,.22), 0 0 22px -6px rgba(52,211,153,.35)',
      shadowLg: '0 0 0 1px rgba(52,211,153,.28), 0 0 44px -10px rgba(52,211,153,.45)',
      focusRing: '0 0 0 2px #0a110e, 0 0 0 4px #34d399',
    },
  }),
  kit({
    id: 'pixel',
    name: '像素风',
    en: 'Pixel',
    tagline: '8-bit 硬边像素、阶梯硬投影、点阵网格与霓虹金。',
    desc: '把插件页面做成一块 8-bit 游戏界面：直角零圆角、2px 粗描边、统一的硬投影，按下时按钮整体位移一格（像真的被按下去）；深色是街机夜屏，浅色是掌机 LCD。控件另有像素风适配层——方角开关、方块单选、阶梯柱状图、点阵热力图。',
    tags: ['8-bit', '硬边像素', '方角粗描边', '阶梯硬投影'],
    bestFor: ['游戏 / 娱乐类插件', '像素风设置页', '创意小工具与演示页'],
    avoid: '长文阅读或高密度数据表格：等宽像素字在大段正文里会拖慢扫读（可提高字号或换回现代风）。',
    swatch: ['#0d0b1e', '#ffd23f', '#4fe3ff', '#f2f0ff'],
    fonts: { sans: FONT_PIXEL, display: FONT_PIXEL, mono: FONT_PIXEL },
    motionMs: 90,
    motionEase: 'steps(2, end)',
    labelTransform: 'uppercase',
    labelTracking: '.08em',
    headingWeight: '800',
    borderWidth: '2px',
    controlH: '38px',
    defaultTheme: 'dark',
    light: {
      bg: '#e7efd8', bgImage: 'linear-gradient(rgba(47,74,38,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(47,74,38,.07) 1px, transparent 1px)', bgSize: '16px 16px',
      surface: '#f7fbe6', surface2: '#dce6c2',
      border: '#7d9b63', borderStrong: '#2f4a26',
      text: '#14240f', text2: '#3c5631', text3: '#566f4a',
      accent: '#2e7d32', accent2: '#c2571a', onAccent: '#ffffff',
      ok: '#2f6b2a', okBg: '#cee6bd', warn: '#7a5100', warnBg: '#f5e0a8',
      danger: '#b3261e', dangerBg: '#f3cbc4',
      shadowSm: '2px 2px 0 #2f4a26',
      shadowMd: '4px 4px 0 #2f4a26',
      shadowLg: '6px 6px 0 #2f4a26',
      focusRing: '0 0 0 2px #f7fbe6, 0 0 0 4px #2e7d32',
    },
    dark: {
      bg: '#0d0b1e', bgImage: 'linear-gradient(rgba(120,110,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(120,110,255,.07) 1px, transparent 1px)', bgSize: '16px 16px',
      surface: '#17152f', surface2: '#232046',
      border: '#4b46a8', borderStrong: '#8d86ff',
      text: '#f2f0ff', text2: '#c0bcf0', text3: '#8f8ad0',
      accent: '#ffd23f', accent2: '#4fe3ff', onAccent: '#1a1400',
      ok: '#5ef08a', okBg: 'rgba(94,240,138,.16)', warn: '#ffb84d', warnBg: 'rgba(255,184,77,.16)',
      danger: '#ff6b8a', dangerBg: 'rgba(255,107,138,.18)',
      shadowSm: '2px 2px 0 #05040d',
      shadowMd: '4px 4px 0 #05040d',
      shadowLg: '8px 8px 0 #05040d',
      focusRing: '0 0 0 2px #0d0b1e, 0 0 0 4px #ffd23f',
    },
  }),
]

export const STYLE_IDS = KITS.map((k) => k.id)

/** token 键顺序（也是 tokens.css / tokens.json 的输出顺序）。 */
export const TOKEN_KEYS = [
  'fontSans', 'fontDisplay', 'fontMono',
  'radiusSm', 'radiusMd', 'radiusLg', 'radiusXl',
  'controlH', 'headingWeight', 'borderWidth', 'labelTransform', 'labelTracking',
  'motionMs', 'motionEase',
  'bg', 'bgImage', 'bgSize', 'surface', 'surface2', 'border', 'borderStrong',
  'text', 'text2', 'text3', 'accent', 'accent2', 'onAccent',
  'ok', 'okBg', 'warn', 'warnBg', 'danger', 'dangerBg',
  'shadowSm', 'shadowMd', 'shadowLg', 'surfaceBlur', 'focusRing',
]

/** 把一条 token 键转成 CSS 自定义属性名：radiusMd -> --lifi-radius-md，onAccent -> --lifi-on-accent。 */
export function cssVarName(key) {
  if (key === 'fontSans') return '--lifi-font-sans'
  if (key === 'fontDisplay') return '--lifi-font-display'
  if (key === 'fontMono') return '--lifi-font-mono'
  return '--lifi-' + key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
}

export function getKit(id) {
  return KITS.find((k) => k.id === id)
}

/**
 * 生成一套风格的 tokens.css。
 * @param {string} styleId
 * @param {{ selector?: (theme: 'light'|'dark') => string }} [opts] 默认选择器 `.lifi[data-style="<id>"][data-theme="<theme>"]`
 */
export function buildTokensCss(styleId, opts = {}) {
  const k = getKit(styleId)
  if (!k) throw new Error('unknown style: ' + styleId)
  const selector = opts.selector || ((theme) => `.lifi[data-style="${k.id}"][data-theme="${theme}"]`)
  const lines = []
  lines.push(`/* dsh-lifiui · ${k.id} (${k.name} / ${k.en}) · each color contrast-checked */`)
  for (const theme of ['light', 'dark']) {
    lines.push(`${selector(theme)} {`)
    for (const key of TOKEN_KEYS) {
      lines.push(`  ${cssVarName(key)}: ${k[theme][key]};`)
    }
    lines.push('}')
  }
  return lines.join('\n') + '\n'
}

/** 供模型/工具读取的 tokens JSON（含风格说明）。 */
export function tokensJson(styleId) {
  const k = getKit(styleId)
  if (!k) throw new Error('unknown style: ' + styleId)
  return {
    id: k.id,
    name: k.name,
    en: k.en,
    tagline: k.tagline,
    tags: k.tags,
    bestFor: k.bestFor,
    avoid: k.avoid,
    defaultTheme: k.defaultTheme,
    variables: Object.fromEntries(TOKEN_KEYS.map((key) => [cssVarName(key), k.light[key]])),
    themes: {
      light: Object.fromEntries(TOKEN_KEYS.map((key) => [cssVarName(key), k.light[key]])),
      dark: Object.fromEntries(TOKEN_KEYS.map((key) => [cssVarName(key), k.dark[key]])),
    },
  }
}

/** 工具用：一套风格的文字摘要（给模型看）。 */
export function describeKit(styleId) {
  const k = getKit(styleId)
  if (!k) return ''
  return [
    `## ${k.name}（${k.en} / ${k.id}）`,
    k.tagline,
    k.desc,
    `- 标签：${k.tags.join('、')}`,
    `- 适合：${k.bestFor.join('、')}`,
    `- 慎用：${k.avoid}`,
    `- 默认主题：${k.defaultTheme === 'dark' ? '深色' : '浅色'}`,
    '',
    buildTokensCss(styleId),
  ].join('\n')
}