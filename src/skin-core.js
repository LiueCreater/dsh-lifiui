/**
 * dsh-lifiui — 皮肤方案核心（同源文本：Node 生成器 lib/skin.js 与浏览器 client.js 共用）
 * 不依赖任何模块；只使用传入的 kits / controls。
 *
 * 方案（scheme）字段：
 *   id, name, mode('default'|'simple'|'full'), baseStyleId, theme('light'|'dark'),
 *   accent, radiusScale, density, borderScale, fontScale,
 *   surfaceColor, bgColor, textColor, bgImage{src,fit},
 *   controls{ [controlId]: { radius, borderWidth, borderColor, shadow, fontScale, fontSize, textColor, bgColor, accentColor, textOpacity, opacity, bgImage, image, ...专属选项（CRAFT_CTL_EXTRAS） } }
 *
 * 模式语义：
 *   default  「插件默认」：只用主题（含 v0.2 的主题级调参 accent/radiusScale/density），控件覆盖与主题扩展项不生效
 *   simple   「简单自定义」：+ 方案级 borderScale/fontScale，+ 控件级 radius/borderWidth/fontScale
 *   full     「完全自定义」：+ 方案级 surfaceColor/bgColor/textColor/bgImage，+ 控件级 borderColor/shadow/fontSize/颜色/透明度/背景图/图片 + 控件专属选项
 */

var CRAFT_SCHEME_VERSION = 1
var CRAFT_SCHEME_MODES = ['default', 'simple', 'full']
var CRAFT_CTL_MAX_RADIUS = 48
var CRAFT_CTL_MAX_BORDER = 8
var CRAFT_CTL_FONT_SCALE = [0.7, 1.5]
var CRAFT_CTL_FONT_SIZE = [9, 28]
var CRAFT_IMAGE_MAX_CHARS = 1400000
var CRAFT_IMAGE_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/
var CRAFT_CTL_SHADOWS = ['none', 'soft', 'hard']

/* ============================================================================
 * 0. 控件专属选项（完全自定义 · 「专属样式」分组）
 *
 * 每个控件可在完全自定义里开放自己独有的旋钮（CRAFT_CTL_EXTRAS[ctrlId]），
 * 统一由 craftControlExtraCss() 翻译成 CSS。descriptor 字段：
 *   key, label, type('select'|'range'|'color'|'image'|'bool'), options / min / max / step / def / unit,
 *   hint（说明）, when { key, value }（依赖另一个选项时才显示/生效）
 * ========================================================================== */

var CRAFT_CTL_EXTRAS = {
  /* ---------- 图表（9） ---------- */
  heatmap: [
    { key: 'pattern', label: '点阵形态', type: 'select', def: 'solid', options: [{ value: 'solid', label: '纯色点阵' }, { value: 'image', label: '图片点阵' }], hint: '把纯色方块换成图片：每个点铺同一张图，仍按强度调透明度' },
    { key: 'patternImage', label: '点阵图片', type: 'image', when: { key: 'pattern', value: 'image' }, hint: '选择「图片点阵」后生效，按 1:1 裁剪一张小图' },
    { key: 'cellShape', label: '点的形状', type: 'select', def: 'rounded', options: [{ value: 'rounded', label: '圆角' }, { value: 'square', label: '方形' }, { value: 'circle', label: '圆形' }, { value: 'diamond', label: '菱形' }] },
    { key: 'cellSize', label: '点大小', type: 'range', min: 10, max: 28, step: 1, def: 16, unit: 'px' },
    { key: 'cellGap', label: '点间距', type: 'range', min: 0, max: 10, step: 1, def: 4, unit: 'px' },
    { key: 'chartBg', label: '图表底色', type: 'color' },
  ],
  'bar-chart': [
    { key: 'barShape', label: '柱体形状', type: 'select', def: 'rounded', options: [{ value: 'rounded', label: '圆角顶' }, { value: 'flat', label: '平顶' }, { value: 'pill', label: '药丸顶' }] },
    { key: 'barGap', label: '柱间距', type: 'range', min: 2, max: 18, step: 1, def: 8, unit: 'px' },
    { key: 'chartBg', label: '图表底色', type: 'color' },
  ],
  'hbar-chart': [
    { key: 'barShape', label: '条体形状', type: 'select', def: 'pill', options: [{ value: 'pill', label: '药丸' }, { value: 'rounded', label: '圆角' }, { value: 'square', label: '方形' }] },
    { key: 'barThickness', label: '条体粗细', type: 'range', min: 4, max: 20, step: 1, def: 10, unit: 'px' },
    { key: 'barGap', label: '条间距', type: 'range', min: 2, max: 16, step: 1, def: 6, unit: 'px' },
  ],
  'line-chart': [
    { key: 'lineWidth', label: '线宽', type: 'range', min: 1, max: 5, step: 0.5, def: 2, unit: 'px' },
    { key: 'lineStyle', label: '线型', type: 'select', def: 'solid', options: [{ value: 'solid', label: '实线' }, { value: 'dashed', label: '虚线' }, { value: 'dotted', label: '点线' }] },
    { key: 'lineJoin', label: '拐角与端点', type: 'select', def: 'round', options: [{ value: 'round', label: '圆角' }, { value: 'miter', label: '直角' }] },
    { key: 'showPoints', label: '显示数据点', type: 'bool', def: true },
    { key: 'chartBg', label: '图表底色', type: 'color' },
  ],
  'area-chart': [
    { key: 'lineWidth', label: '线宽', type: 'range', min: 1, max: 5, step: 0.5, def: 2, unit: 'px' },
    { key: 'lineStyle', label: '线型', type: 'select', def: 'solid', options: [{ value: 'solid', label: '实线' }, { value: 'dashed', label: '虚线' }, { value: 'dotted', label: '点线' }] },
    { key: 'areaFill', label: '面积填充不透明度', type: 'range', min: 0, max: 100, step: 5, def: 26, unit: '%' },
    { key: 'chartBg', label: '图表底色', type: 'color' },
  ],
  'pie-chart': [
    { key: 'pieSize', label: '饼图直径', type: 'range', min: 40, max: 110, step: 2, def: 64, unit: 'px' },
    { key: 'palette', label: '配色方案', type: 'select', def: 'theme', options: [{ value: 'theme', label: '主题三色' }, { value: 'vivid', label: '鲜明四色' }, { value: 'mono', label: '同色阶' }] },
  ],
  'donut-chart': [
    { key: 'donutSize', label: '环形直径', type: 'range', min: 44, max: 120, step: 2, def: 68, unit: 'px' },
    { key: 'donutHole', label: '内环大小', type: 'range', min: 40, max: 80, step: 2, def: 67, unit: '%' },
    { key: 'palette', label: '配色方案', type: 'select', def: 'theme', options: [{ value: 'theme', label: '主题三色' }, { value: 'vivid', label: '鲜明四色' }, { value: 'mono', label: '同色阶' }] },
  ],
  gauge: [
    { key: 'gaugeWidth', label: '弧线粗细', type: 'range', min: 4, max: 18, step: 1, def: 10, unit: 'px' },
    { key: 'gaugeCap', label: '端点', type: 'select', def: 'round', options: [{ value: 'round', label: '圆头' }, { value: 'flat', label: '平头' }] },
  ],
  sparkline: [
    { key: 'sparkWidth', label: '线宽', type: 'range', min: 1, max: 5, step: 0.5, def: 1.6, unit: 'px' },
    { key: 'sparkJoin', label: '拐角与端点', type: 'select', def: 'round', options: [{ value: 'round', label: '圆角' }, { value: 'miter', label: '直角' }] },
  ],

  /* ---------- 进度 / 滑块 ---------- */
  'progress-linear': [
    { key: 'barThickness', label: '进度条粗细', type: 'range', min: 2, max: 16, step: 1, def: 6, unit: 'px' },
    { key: 'barCap', label: '端头', type: 'select', def: 'round', options: [{ value: 'round', label: '圆头' }, { value: 'square', label: '平头' }] },
  ],
  'progress-circle': [
    { key: 'ringSize', label: '环形直径', type: 'range', min: 48, max: 120, step: 2, def: 72, unit: 'px' },
    { key: 'ringShape', label: '环的形状', type: 'select', def: 'circle', options: [{ value: 'circle', label: '圆形' }, { value: 'square', label: '方形' }] },
  ],
  slider: [
    { key: 'trackHeight', label: '轨道粗细', type: 'range', min: 2, max: 14, step: 1, def: 6, unit: 'px' },
    { key: 'thumbSize', label: '滑块大小', type: 'range', min: 10, max: 28, step: 1, def: 16, unit: 'px' },
    { key: 'thumbShape', label: '滑块形状', type: 'select', def: 'circle', options: [{ value: 'circle', label: '圆形' }, { value: 'square', label: '方形' }, { value: 'diamond', label: '菱形' }] },
  ],
  'range-slider': [
    { key: 'trackHeight', label: '轨道粗细', type: 'range', min: 2, max: 14, step: 1, def: 6, unit: 'px' },
    { key: 'thumbSize', label: '滑块大小', type: 'range', min: 10, max: 28, step: 1, def: 16, unit: 'px' },
    { key: 'thumbShape', label: '滑块形状', type: 'select', def: 'circle', options: [{ value: 'circle', label: '圆形' }, { value: 'square', label: '方形' }, { value: 'diamond', label: '菱形' }] },
  ],

  /* ---------- 选择 ---------- */
  switch: [
    { key: 'trackW', label: '轨道宽度', type: 'range', min: 32, max: 72, step: 2, def: 40, unit: 'px' },
    { key: 'trackH', label: '轨道高度', type: 'range', min: 16, max: 36, step: 2, def: 22, unit: 'px' },
    { key: 'knobShape', label: '拨钮形状', type: 'select', def: 'circle', options: [{ value: 'circle', label: '圆形' }, { value: 'square', label: '方形' }] },
  ],
  checkbox: [
    { key: 'boxSize', label: '勾选框大小', type: 'range', min: 12, max: 28, step: 1, def: 16, unit: 'px' },
    { key: 'boxShape', label: '勾选框形状', type: 'select', def: 'rounded', options: [{ value: 'rounded', label: '小圆角' }, { value: 'square', label: '直角' }, { value: 'circle', label: '圆形' }] },
  ],
  radio: [
    { key: 'boxSize', label: '单选圈大小', type: 'range', min: 12, max: 28, step: 1, def: 16, unit: 'px' },
  ],

  /* ---------- 容器与展示 ---------- */
  avatar: [
    { key: 'avatarShape', label: '头像形状', type: 'select', def: 'circle', options: [{ value: 'circle', label: '圆形' }, { value: 'rounded', label: '圆角方形' }, { value: 'square', label: '方形' }] },
    { key: 'avatarSize', label: '头像尺寸', type: 'range', min: 28, max: 96, step: 2, def: 44, unit: 'px' },
  ],
  tabs: [
    { key: 'tabStyle', label: '选中样式', type: 'select', def: 'underline', options: [{ value: 'underline', label: '下划线' }, { value: 'pill', label: '主色药丸' }, { value: 'block', label: '粗底线' }] },
  ],
  table: [
    { key: 'tableDensity', label: '表格密度', type: 'select', def: 'normal', options: [{ value: 'normal', label: '标准' }, { value: 'compact', label: '紧凑' }, { value: 'roomy', label: '宽松' }] },
    { key: 'zebra', label: '斑马纹', type: 'bool', def: false },
  ],
  steps: [
    { key: 'stepShape', label: '序号形状', type: 'select', def: 'circle', options: [{ value: 'circle', label: '圆形' }, { value: 'square', label: '圆角方形' }] },
    { key: 'stepSize', label: '序号大小', type: 'range', min: 18, max: 32, step: 1, def: 22, unit: 'px' },
  ],
  timeline: [
    { key: 'lineWidth', label: '轴线粗细', type: 'range', min: 1, max: 6, step: 1, def: 1, unit: 'px' },
    { key: 'dotSize', label: '节点大小', type: 'range', min: 6, max: 20, step: 1, def: 8, unit: 'px' },
    { key: 'dotShape', label: '节点形状', type: 'select', def: 'circle', options: [{ value: 'circle', label: '圆形' }, { value: 'square', label: '方形' }] },
  ],
  divider: [
    { key: 'lineThickness', label: '分割线粗细', type: 'range', min: 1, max: 8, step: 1, def: 1, unit: 'px' },
    { key: 'lineStyle', label: '线型', type: 'select', def: 'solid', options: [{ value: 'solid', label: '实线' }, { value: 'dashed', label: '虚线' }, { value: 'dotted', label: '点线' }] },
  ],
  carousel: [
    { key: 'slideHeight', label: '轮播高度', type: 'range', min: 70, max: 220, step: 2, def: 110, unit: 'px' },
    { key: 'dotShape', label: '指示点形状', type: 'select', def: 'circle', options: [{ value: 'circle', label: '圆形' }, { value: 'square', label: '方形' }] },
  ],

  /* ---------- 反馈 ---------- */
  skeleton: [
    { key: 'skelSpeed', label: '闪烁速度', type: 'select', def: 'normal', options: [{ value: 'normal', label: '标准' }, { value: 'slow', label: '慢' }, { value: 'fast', label: '快' }, { value: 'off', label: '关闭动效' }] },
  ],
  loading: [
    { key: 'spinSize', label: '加载圈大小', type: 'range', min: 10, max: 40, step: 1, def: 16, unit: 'px' },
    { key: 'spinSpeed', label: '旋转周期', type: 'range', min: 0.3, max: 2, step: 0.1, def: 0.8, unit: 's' },
  ],
  notification: [
    { key: 'accentBar', label: '强调条位置', type: 'select', def: 'left', options: [{ value: 'left', label: '左侧' }, { value: 'top', label: '顶部' }, { value: 'none', label: '不要强调条' }] },
  ],

  /* ---------- 操作 ---------- */
  link: [
    { key: 'underline', label: '下划线', type: 'select', def: 'always', options: [{ value: 'always', label: '始终显示' }, { value: 'hover', label: '悬停时显示' }, { value: 'none', label: '不显示' }] },
  ],
  upload: [
    { key: 'uploadBorder', label: '虚线框样式', type: 'select', def: 'dashed', options: [{ value: 'dashed', label: '虚线框' }, { value: 'solid', label: '实线框' }, { value: 'none', label: '无边框' }] },
  ],
}

/** 取某控件的专属选项定义（没有则空数组）。 */
function craftExtraDefs(ctrlId) {
  return CRAFT_CTL_EXTRAS[ctrlId] || []
}

/** 校验单个专属选项值；不合法返回 undefined。 */
function craftNormalizeExtra(def, v) {
  if (v === null || v === undefined) return undefined
  if (def.type === 'range') {
    var digits = def.step >= 1 ? 0 : 2
    var n = craftClampNum(v, def.min, def.max, digits)
    return n === null ? undefined : n
  }
  if (def.type === 'select') {
    for (var i = 0; i < def.options.length; i++) if (def.options[i].value === v) return v
    return undefined
  }
  if (def.type === 'image') {
    var img = craftCleanImage(v)
    return img || undefined
  }
  if (def.type === 'color') {
    var hex = craftCleanHex(v)
    return hex || undefined
  }
  if (def.type === 'bool') {
    return typeof v === 'boolean' ? v : undefined
  }
  return undefined
}

/** 校验并归一化某控件的全部专属选项（返回对象，可能为空）。 */
function craftNormalizeExtras(raw, ctrlId) {
  var defs = craftExtraDefs(ctrlId)
  var out = {}
  if (!defs.length || !raw || typeof raw !== 'object') return out
  for (var i = 0; i < defs.length; i++) {
    var d = defs[i]
    var v = craftNormalizeExtra(d, raw[d.key])
    if (v !== undefined) out[d.key] = v
  }
  return out
}

/* ============================================================================
 * 1. 校验与归一化
 * ========================================================================== */

function craftSkinId(prefix) {
  return (prefix || 's') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

function craftCleanHex(v) {
  if (typeof v !== 'string') return null
  var t = v.trim().toLowerCase()
  return /^#[0-9a-f]{6}$/.test(t) ? t : null
}

function craftClampNum(v, lo, hi, digits) {
  if (typeof v !== 'number' || !isFinite(v)) return null
  var c = Math.min(hi, Math.max(lo, v))
  var p = Math.pow(10, digits === undefined ? 2 : digits)
  return Math.round(c * p) / p
}

function craftCleanImage(v) {
  if (!v || typeof v !== 'object') return null
  var src = typeof v.src === 'string' ? v.src : ''
  if (src.length > CRAFT_IMAGE_MAX_CHARS || !CRAFT_IMAGE_RE.test(src)) return null
  return { src: src, fit: v.fit === 'contain' ? 'contain' : 'cover' }
}

function craftHexRgb(hex) {
  var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''))
  if (!m) return null
  var n = parseInt(m[1], 16)
  return [n >> 16 & 255, n >> 8 & 255, n & 255]
}

function craftHexToRgba(hex, alpha) {
  var rgb = craftHexRgb(hex)
  if (!rgb) return hex
  var a = craftClampNum(alpha, 0, 1, 2)
  return 'rgba(' + rgb[0] + ', ' + rgb[1] + ', ' + rgb[2] + ', ' + (a === null ? 1 : a) + ')'
}

/** 校验并归一化单个控件覆盖；不合法/空返回 null。ctrl 可为 null（宽松模式，不校验 framed/imageCapable）。 */
function craftNormalizeOverride(raw, ctrl) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  var o = {}
  var v
  v = craftClampNum(raw.radius, 0, CRAFT_CTL_MAX_RADIUS, 1); if (v !== null) o.radius = v
  v = craftClampNum(raw.borderWidth, 0, CRAFT_CTL_MAX_BORDER, 1); if (v !== null) o.borderWidth = v
  v = craftClampNum(raw.fontScale, CRAFT_CTL_FONT_SCALE[0], CRAFT_CTL_FONT_SCALE[1], 2); if (v !== null) o.fontScale = v
  v = craftClampNum(raw.fontSize, CRAFT_CTL_FONT_SIZE[0], CRAFT_CTL_FONT_SIZE[1], 0); if (v !== null) o.fontSize = v
  v = craftCleanHex(raw.textColor); if (v) o.textColor = v
  v = craftCleanHex(raw.bgColor); if (v) o.bgColor = v
  v = craftCleanHex(raw.borderColor); if (v) o.borderColor = v
  v = craftCleanHex(raw.accentColor); if (v) o.accentColor = v
  if (typeof raw.shadow === 'string' && CRAFT_CTL_SHADOWS.indexOf(raw.shadow) >= 0) o.shadow = raw.shadow
  v = craftClampNum(raw.textOpacity, 0, 1, 2); if (v !== null) o.textOpacity = v
  v = craftClampNum(raw.opacity, 0, 1, 2); if (v !== null) o.opacity = v
  if (!ctrl || (ctrl.framed && ctrl.allowBgImage !== false)) {
    v = craftCleanImage(raw.bgImage); if (v) o.bgImage = v
  }
  if (!ctrl || ctrl.imageCapable) {
    v = craftCleanImage(raw.image); if (v) o.image = v
  }
  if (ctrl) {
    var ex = craftNormalizeExtras(raw, ctrl.id)
    for (var ek in ex) { if (Object.prototype.hasOwnProperty.call(ex, ek)) o[ek] = ex[ek] }
  }
  for (var k in o) { if (Object.prototype.hasOwnProperty.call(o, k)) return o }
  return null
}

function craftSchemeModeOf(v) {
  return CRAFT_SCHEME_MODES.indexOf(v) >= 0 ? v : 'default'
}

function craftNormalizeScheme(raw, opts) {
  opts = opts || {}
  var strict = !!opts.strict
  var kits = opts.kits || []
  var controls = opts.controls || []
  var kitIds = kits.map(function (k) { return k.id })
  if (!kitIds.length) kitIds = ['modern', 'retro', 'minimal', 'glass', 'terminal', 'pixel']
  function fail(msg) {
    if (strict) throw new Error(msg)
    return null
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return fail('方案必须是对象')
  var styleId = raw.baseStyleId !== undefined ? raw.baseStyleId : raw.styleId
  if (kitIds.indexOf(styleId) < 0) return fail('baseStyleId 必须是 ' + kitIds.join('/') + ' 之一')
  var name = typeof raw.name === 'string' ? raw.name.replace(/\s+/g, ' ').trim().slice(0, 40) : ''
  if (!name) name = '我的方案'
  var now = (opts.now instanceof Date ? opts.now : new Date()).toISOString()
  var id = typeof raw.id === 'string' && /^[a-z0-9][a-z0-9_-]{0,48}$/i.test(raw.id) ? raw.id : (opts.noGenId ? '' : craftSkinId('s'))
  var scheme = {
    id: id,
    name: name,
    builtin: !!raw.builtin,
    mode: craftSchemeModeOf(raw.mode),
    baseStyleId: styleId,
    theme: raw.theme === 'dark' ? 'dark' : 'light',
    accent: craftCleanHex(raw.accent),
    radiusScale: (function () { var v = craftClampNum(raw.radiusScale, 0, 1.8, 2); return v === null ? 1 : v })(),
    borderScale: (function () { var v = craftClampNum(raw.borderScale, 0, 3, 2); return v === null ? 1 : v })(),
    fontScale: (function () { var v = craftClampNum(raw.fontScale, 0.75, 1.4, 2); return v === null ? 1 : v })(),
    density: (function () { var v = craftClampNum(raw.density, 0.75, 1.25, 2); return v === null ? 1 : v })(),
    surfaceColor: craftCleanHex(raw.surfaceColor),
    bgColor: craftCleanHex(raw.bgColor),
    textColor: craftCleanHex(raw.textColor),
    bgImage: craftCleanImage(raw.bgImage),
    controls: {},
    createdAt: typeof raw.createdAt === 'string' && raw.createdAt ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : now,
  }
  if (raw.controls && typeof raw.controls === 'object' && !Array.isArray(raw.controls)) {
    for (var i = 0; i < controls.length; i++) {
      var ctrl = controls[i]
      var ovRaw = raw.controls[ctrl.id]
      if (ovRaw === undefined) continue
      var ov = craftNormalizeOverride(ovRaw, ctrl)
      if (ov) scheme.controls[ctrl.id] = ov
    }
  }
  return scheme
}

/** 主色上的文字色（与 preset.js onAccentFor / 工坊配置器同一公式）：相对亮度 > 0.42 用深色字，否则白字。 */
function craftOnAccent(hex) {
  var rgb = craftHexRgb(hex)
  if (!rgb) return '#ffffff'
  var a = [0, 0, 0]
  for (var i = 0; i < 3; i++) { var v = rgb[i] / 255; a[i] = v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }
  var lum = 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]
  return lum > 0.42 ? '#0b1020' : '#ffffff'
}

/** 把值里出现的旧主色（#rrggbb 或等值的 rgb()/rgba()）换成新主色——用于 focusRing 这类派生值。 */
function craftSwapAccent(value, oldHex, newHex) {
  if (typeof value !== 'string') return value
  var oldRgb = craftHexRgb(oldHex)
  var newRgb = craftHexRgb(newHex)
  if (!oldRgb || !newRgb) return value
  var oldPlain = String(oldHex).replace('#', '')
  var newPlain = String(newHex).replace('#', '')
  var out = value.replace(new RegExp(oldPlain, 'ig'), newPlain)
  out = out.replace(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([0-9.]+)\s*)?\)/g, function (m, r, g, b, alpha) {
    if (parseInt(r, 10) === oldRgb[0] && parseInt(g, 10) === oldRgb[1] && parseInt(b, 10) === oldRgb[2]) {
      return alpha === undefined
        ? 'rgb(' + newRgb[0] + ', ' + newRgb[1] + ', ' + newRgb[2] + ')'
        : 'rgba(' + newRgb[0] + ', ' + newRgb[1] + ', ' + newRgb[2] + ', ' + alpha + ')'
    }
    return m
  })
  return out
}

function craftScalePx(value, scale) {
  var m = /^(-?\d+(?:\.\d+)?)px$/.exec(String(value).trim())
  if (!m) return value
  return Math.round(parseFloat(m[1]) * scale) + 'px'
}

function craftNormalizeWorkshop(raw, opts) {
  opts = opts || {}
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.schemes)) {
    if (opts.strict) throw new Error('方案库必须是 { schemes: [...] }')
    return null
  }
  var out = []
  var seen = {}
  var list = raw.schemes.slice(0, 40)
  for (var i = 0; i < list.length; i++) {
    var s = craftNormalizeScheme(list[i], opts)
    if (!s) continue
    if (seen[s.id]) {
      if (opts.noGenId) s.id = s.id + '-' + (i + 1)
      else s.id = craftSkinId('s')
    }
    seen[s.id] = true
    out.push(s)
  }
  var activeId = typeof raw.activeId === 'string' && seen[raw.activeId] ? raw.activeId : (out[0] ? out[0].id : '')
  /* v0.6.0-test：宿主换肤开关（默认关；旧方案库没有这个字段时按关闭处理） */
  var hsRaw = raw.hostSkin
  var hostSkin = { enabled: hsRaw === true || !!(hsRaw && typeof hsRaw === 'object' && hsRaw.enabled === true) }
  return {
    version: CRAFT_SCHEME_VERSION,
    activeId: activeId,
    updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : new Date().toISOString(),
    hostSkin: hostSkin,
    schemes: out,
  }
}

function craftActiveScheme(workshop) {
  if (!workshop || !Array.isArray(workshop.schemes) || !workshop.schemes.length) return null
  for (var i = 0; i < workshop.schemes.length; i++) if (workshop.schemes[i].id === workshop.activeId) return workshop.schemes[i]
  return workshop.schemes[0]
}

/** 产出一个默认方案（用于「没有保存任何方案」时的兜底：modern / 插件默认） */
function craftDefaultScheme(kitId, theme) {
  return {
    id: 'default', name: '默认方案', builtin: false, mode: 'default',
    baseStyleId: kitId || 'modern', theme: theme === 'dark' ? 'dark' : 'light',
    accent: null, radiusScale: 1, borderScale: 1, fontScale: 1, density: 1,
    surfaceColor: null, bgColor: null, textColor: null, bgImage: null, controls: {},
    createdAt: '', updatedAt: '',
  }
}

/** v0.2 preset → v0.3 scheme（用于旧数据迁移） */
function craftSchemeFromPreset(preset) {
  if (!preset || typeof preset !== 'object') return null
  return {
    id: 'default',
    name: '我的预设',
    builtin: false,
    mode: 'default',
    baseStyleId: preset.styleId,
    theme: preset.theme === 'dark' ? 'dark' : 'light',
    accent: craftCleanHex(preset.accent),
    radiusScale: typeof preset.radiusScale === 'number' ? preset.radiusScale : 1,
    borderScale: 1,
    fontScale: 1,
    density: typeof preset.density === 'number' ? preset.density : 1,
    surfaceColor: null, bgColor: null, textColor: null, bgImage: null, controls: {},
    createdAt: typeof preset.savedAt === 'string' ? preset.savedAt : '',
    updatedAt: typeof preset.savedAt === 'string' ? preset.savedAt : '',
  }
}

/* ============================================================================
 * 2. 模式 → 生效字段
 * ========================================================================== */

/** 按方案模式过滤控件覆盖：default → null；simple → 仅 3 项；full → 全部（含专属选项） */
function craftAppliedOverride(ov, mode) {
  if (!ov || mode === 'default') return null
  var out = {}
  var has = false
  if (mode === 'simple') {
    var keys = ['radius', 'borderWidth', 'fontScale']
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i]
      if (ov[k] !== null && ov[k] !== undefined) { out[k] = ov[k]; has = true }
    }
    return has ? out : null
  }
  for (var key in ov) {
    if (!Object.prototype.hasOwnProperty.call(ov, key)) continue
    if (ov[key] !== null && ov[key] !== undefined) { out[key] = ov[key]; has = true }
  }
  return has ? out : null
}

function craftHasSchemeOverrides(scheme) {
  if (!scheme) return false
  if (scheme.mode !== 'default') {
    if (scheme.borderScale !== 1 || scheme.fontScale !== 1) return true
    if (scheme.mode === 'full' && (scheme.surfaceColor || scheme.bgColor || scheme.textColor || scheme.bgImage)) return true
    for (var id in scheme.controls) {
      if (craftAppliedOverride(scheme.controls[id], scheme.mode)) return true
    }
  }
  return false
}

/* ============================================================================
 * 3. 控件基础皮肤 CSS（所有选择器以 .lifi-ctl 开头；可被 craftScopeCss 加上作用域）
 * ========================================================================== */

var CRAFT_CONTROLS_BASE_CSS = `
.lifi-ctl { box-sizing: border-box; font-family: var(--lifi-font-sans); font-size: var(--lifi-ctl-font, 13px); line-height: 1.45; color: var(--lifi-text); -webkit-font-smoothing: antialiased; }
.lifi-ctl *, .lifi-ctl *::before, .lifi-ctl *::after { box-sizing: border-box; }
.lifi-ctl button, .lifi-ctl input, .lifi-ctl textarea { font-family: inherit; }
.lifi-ctl-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.lifi-ctl-ico { display: inline-flex; align-items: center; justify-content: center; font-size: 1.1em; opacity: .72; flex: none; }
.lifi-ctl-val { color: inherit; }
.lifi-ctl-sep { opacity: .5; }
.lifi-ctl-sub { opacity: .62; font-size: .92em; }
.lifi-ctl-img { display: none; position: absolute; inset: 0; background-position: center; background-repeat: no-repeat; background-size: cover; border-radius: inherit; pointer-events: none; z-index: 1; }
.lifi-ctl-tag { display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 8px; border-radius: var(--lifi-radius-sm); border: var(--lifi-border-width) solid var(--lifi-border); background: var(--lifi-surface2); color: var(--lifi-text2); font-size: .88em; white-space: nowrap; }
.lifi-ctl-button:focus-visible, .lifi-ctl-icon-button:focus-visible, .lifi-ctl-link:focus-visible, .lifi-ctl-fab:focus-visible, .lifi-ctl-chip:focus-visible, .lifi-ctl-switch:focus-visible { outline: none; box-shadow: var(--lifi-focus-ring); }

/* action */
.lifi-ctl-button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: var(--lifi-control-h); padding: 0 16px; border: var(--lifi-border-width) solid var(--lifi-border-strong); border-radius: var(--lifi-radius-md); background: var(--lifi-surface); color: var(--lifi-text); font-weight: 600; font-size: 1em; letter-spacing: var(--lifi-label-tracking); text-transform: var(--lifi-label-transform); cursor: pointer; transition: transform var(--lifi-motion-ms) var(--lifi-motion-ease), background var(--lifi-motion-ms) var(--lifi-motion-ease); box-shadow: var(--lifi-shadow-sm); white-space: nowrap; }
.lifi-ctl-button:hover { background: var(--lifi-surface2); }
.lifi-ctl-button:active { transform: translateY(1px); }
.lifi-ctl-button.is-primary { background: var(--lifi-accent); border-color: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-button.is-primary:hover { background: color-mix(in srgb, var(--lifi-accent) 88%, #000); }
.lifi-ctl-button.is-danger { color: var(--lifi-danger); border-color: color-mix(in srgb, var(--lifi-danger) 45%, var(--lifi-border-strong)); background: var(--lifi-danger-bg); }
.lifi-ctl-button.is-quiet { box-shadow: none; border-color: transparent; background: transparent; color: var(--lifi-text2); }
.lifi-ctl-button[disabled], .lifi-ctl-button.is-disabled { opacity: .45; cursor: not-allowed; box-shadow: none; }
.lifi-ctl-icon-button { position: relative; display: inline-flex; align-items: center; justify-content: center; width: var(--lifi-control-h); height: var(--lifi-control-h); padding: 0; border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); background: var(--lifi-surface); color: var(--lifi-text); font-size: 1.1em; cursor: pointer; overflow: hidden; }
.lifi-ctl-icon-button:hover { background: var(--lifi-surface2); }
.lifi-ctl-icon-button.is-primary { background: var(--lifi-accent); border-color: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-icon-button.is-quiet { border-color: transparent; background: transparent; color: var(--lifi-text2); }
.lifi-ctl-link { color: var(--lifi-accent); text-decoration: underline; text-underline-offset: 2px; cursor: pointer; }
.lifi-ctl-link.is-muted { color: var(--lifi-text2); }
.lifi-ctl-fab { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 40px; min-width: 40px; padding: 0 16px; border: var(--lifi-border-width) solid var(--lifi-border-strong); border-radius: 999px; background: var(--lifi-surface); color: var(--lifi-text); font-weight: 600; cursor: pointer; box-shadow: var(--lifi-shadow-md); }
.lifi-ctl-fab.is-primary { background: var(--lifi-accent); border-color: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-button-group { display: inline-flex; border: var(--lifi-border-width) solid var(--lifi-border-strong); border-radius: var(--lifi-radius-md); overflow: hidden; background: var(--lifi-surface); }
.lifi-ctl-button-group button { height: var(--lifi-control-h); padding: 0 14px; border: 0; border-right: var(--lifi-border-width) solid var(--lifi-border); background: transparent; color: var(--lifi-text2); font: inherit; font-size: 1em; cursor: pointer; }
.lifi-ctl-button-group button:last-child { border-right: 0; }
.lifi-ctl-button-group button.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); font-weight: 600; }

/* input */
.lifi-ctl-input, .lifi-ctl-textarea { display: block; width: 100%; max-width: 360px; padding: 0 12px; height: var(--lifi-control-h); font-size: 1em; color: var(--lifi-text); background: var(--lifi-surface2); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); outline: none; }
.lifi-ctl-textarea { height: auto; min-height: 64px; padding: 8px 12px; line-height: 1.5; resize: vertical; }
.lifi-ctl-input:focus-visible, .lifi-ctl-textarea:focus-visible, .lifi-ctl-search:focus-within, .lifi-ctl-password:focus-within, .lifi-ctl-tag-input:focus-within, .lifi-ctl-input-number:focus-within, .lifi-ctl-stepper:focus-within { box-shadow: var(--lifi-focus-ring); }
.lifi-ctl-input::placeholder, .lifi-ctl-textarea::placeholder, .lifi-ctl-search input::placeholder, .lifi-ctl-password input::placeholder { color: var(--lifi-text3); }
.lifi-ctl-search, .lifi-ctl-password { display: inline-flex; align-items: center; gap: 6px; height: var(--lifi-control-h); min-width: 220px; padding: 0 10px; background: var(--lifi-surface2); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); }
.lifi-ctl-search input, .lifi-ctl-password input { flex: 1 1 60px; min-width: 40px; height: 100%; border: 0; outline: none; background: transparent; color: inherit; font: inherit; font-size: 1em; }
.lifi-ctl-password button { border: 0; background: transparent; color: var(--lifi-accent); font: inherit; font-size: .92em; cursor: pointer; }
.lifi-ctl-tag-input { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px; min-height: var(--lifi-control-h); min-width: 220px; padding: 4px 8px; background: var(--lifi-surface2); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); }
.lifi-ctl-tag-input input { flex: 1 1 60px; min-width: 50px; height: 24px; border: 0; outline: none; background: transparent; color: inherit; font: inherit; font-size: 1em; }
.lifi-ctl-input-number, .lifi-ctl-stepper { display: inline-flex; align-items: center; height: var(--lifi-control-h); background: var(--lifi-surface2); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); overflow: hidden; }
.lifi-ctl-input-number button, .lifi-ctl-stepper button { width: 32px; height: 100%; border: 0; background: transparent; color: var(--lifi-text2); font: inherit; font-size: 1.1em; cursor: pointer; }
.lifi-ctl-input-number button:hover, .lifi-ctl-stepper button:hover { background: var(--lifi-surface); }
.lifi-ctl-input-number input { width: 56px; height: 100%; border: 0; border-left: var(--lifi-border-width) solid var(--lifi-border); border-right: var(--lifi-border-width) solid var(--lifi-border); background: transparent; color: inherit; text-align: center; font: inherit; font-size: 1em; outline: none; }
.lifi-ctl-stepper { padding: 0 4px; gap: 2px; }
.lifi-ctl-stepper .lifi-ctl-val { min-width: 24px; text-align: center; font-weight: 600; }
.lifi-ctl-otp { display: inline-flex; gap: 6px; }
.lifi-ctl-otp i { display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 40px; border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-sm); background: var(--lifi-surface2); font-style: normal; font-weight: 600; font-family: var(--lifi-font-mono); }
.lifi-ctl-otp i.is-active { border-color: var(--lifi-accent); box-shadow: var(--lifi-focus-ring); }
.lifi-ctl-slider, .lifi-ctl-range-slider { display: inline-flex; align-items: center; gap: 10px; min-width: 220px; }
.lifi-ctl-slider .track, .lifi-ctl-range-slider .track, .lifi-ctl-progress-linear .track { position: relative; flex: 1; height: 6px; border-radius: 999px; background: var(--lifi-surface2); }
.lifi-ctl-slider .track i, .lifi-ctl-range-slider .track i, .lifi-ctl-progress-linear .track i { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 999px; background: var(--lifi-accent); }
.lifi-ctl-range-slider .track i.is-range { opacity: .42; }
.lifi-ctl-slider .track b, .lifi-ctl-range-slider .track b { position: absolute; top: 50%; width: 16px; height: 16px; margin: -8px 0 0 -8px; border-radius: 50%; background: var(--lifi-surface); border: 2px solid var(--lifi-accent); box-shadow: var(--lifi-shadow-sm); }
.lifi-ctl-date-picker, .lifi-ctl-time-picker, .lifi-ctl-date-range, .lifi-ctl-select, .lifi-ctl-cascader, .lifi-ctl-tree-select, .lifi-ctl-color-picker, .lifi-ctl-multi-select { display: inline-flex; align-items: center; justify-content: space-between; gap: 8px; min-height: var(--lifi-control-h); min-width: 160px; padding: 4px 10px; background: var(--lifi-surface2); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); cursor: pointer; }
.lifi-ctl-color-picker { justify-content: flex-start; }
.lifi-ctl-color-picker i { width: 16px; height: 16px; border-radius: 4px; border: 1px solid rgba(0, 0, 0, .12); }
.lifi-ctl-upload { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; min-width: 220px; min-height: 84px; padding: 12px; border: var(--lifi-border-width) dashed var(--lifi-border-strong); border-radius: var(--lifi-radius-md); background: var(--lifi-surface2); color: var(--lifi-text2); text-align: center; cursor: pointer; }
.lifi-ctl-upload .lifi-ctl-ico { font-size: 1.4em; }
.lifi-ctl-rate { display: inline-flex; gap: 2px; font-size: 1.5em; line-height: 1; color: var(--lifi-accent); }
.lifi-ctl-rate .is-off { color: var(--lifi-border-strong); opacity: .55; }

/* selection */
.lifi-ctl-radio, .lifi-ctl-checkbox { display: flex; flex-wrap: wrap; gap: 8px 16px; }
.lifi-ctl-radio label, .lifi-ctl-checkbox label { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; }
.lifi-ctl-radio i, .lifi-ctl-checkbox i { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; border: var(--lifi-border-width) solid var(--lifi-border-strong); background: var(--lifi-surface); font-style: normal; font-size: 11px; line-height: 1; color: var(--lifi-on-accent); flex: none; }
.lifi-ctl-radio i { border-radius: 50%; }
.lifi-ctl-checkbox i { border-radius: 4px; }
.lifi-ctl-radio i.is-on { border-color: var(--lifi-accent); box-shadow: inset 0 0 0 4px var(--lifi-surface), inset 0 0 0 9px var(--lifi-accent); }
.lifi-ctl-checkbox i.is-on, .lifi-ctl-checkbox i.is-half { background: var(--lifi-accent); border-color: var(--lifi-accent); }
.lifi-ctl-switch-row { display: inline-flex; align-items: center; gap: 10px; }
.lifi-ctl-switch { position: relative; display: inline-flex; align-items: center; width: 40px; height: 22px; padding: 2px; border: 0; border-radius: 999px; background: var(--lifi-border-strong); cursor: pointer; transition: background var(--lifi-motion-ms) var(--lifi-motion-ease); flex: none; }
.lifi-ctl-switch i { width: 18px; height: 18px; border-radius: 50%; background: var(--lifi-surface); transition: transform var(--lifi-motion-ms) var(--lifi-motion-ease); display: block; }
.lifi-ctl-switch.is-on { background: var(--lifi-accent); }
.lifi-ctl-switch.is-on i { transform: translateX(18px); }
.lifi-ctl-segmented { display: inline-flex; padding: 3px; gap: 2px; background: var(--lifi-surface2); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); }
.lifi-ctl-segmented button { height: calc(var(--lifi-control-h) - 8px); padding: 0 12px; border: 0; border-radius: calc(var(--lifi-radius-md) - 2px); background: transparent; color: var(--lifi-text2); font: inherit; font-size: 1em; font-weight: 600; cursor: pointer; white-space: nowrap; }
.lifi-ctl-segmented button.is-active { background: var(--lifi-surface); color: var(--lifi-text); box-shadow: var(--lifi-shadow-sm); }
.lifi-ctl-chip { display: inline-flex; align-items: center; height: 28px; padding: 0 12px; border-radius: 999px; border: var(--lifi-border-width) solid var(--lifi-border); background: var(--lifi-surface); color: var(--lifi-text2); font: inherit; font-size: .92em; cursor: pointer; white-space: nowrap; }
.lifi-ctl-chip.is-active { background: var(--lifi-accent); border-color: var(--lifi-accent); color: var(--lifi-on-accent); font-weight: 600; }
.lifi-ctl-transfer { display: inline-flex; align-items: center; gap: 8px; }
.lifi-ctl-transfer .side { display: flex; flex-direction: column; gap: 4px; min-width: 110px; padding: 8px; background: var(--lifi-surface2); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); }
.lifi-ctl-transfer .side b { font-size: .85em; color: var(--lifi-text2); font-weight: 600; }
.lifi-ctl-transfer .side span { padding: 4px 6px; border-radius: var(--lifi-radius-sm); background: var(--lifi-surface); }
.lifi-ctl-transfer .arrow { width: 30px; height: 30px; border-radius: 50%; border: var(--lifi-border-width) solid var(--lifi-border-strong); background: var(--lifi-surface); color: var(--lifi-text); cursor: pointer; }
.lifi-ctl-autocomplete { position: relative; display: inline-flex; flex-direction: column; width: 220px; gap: 4px; }
.lifi-ctl-autocomplete input { height: var(--lifi-control-h); padding: 0 10px; background: var(--lifi-surface2); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); color: inherit; font: inherit; font-size: 1em; outline: none; }
.lifi-ctl-autocomplete .menu { display: flex; flex-direction: column; padding: 4px; background: var(--lifi-surface); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); box-shadow: var(--lifi-shadow-md); }
.lifi-ctl-autocomplete .menu span { padding: 6px 8px; border-radius: var(--lifi-radius-sm); font-size: .95em; }
.lifi-ctl-autocomplete .menu .is-active { background: var(--lifi-surface2); color: var(--lifi-accent); font-weight: 600; }

/* navigation */
.lifi-ctl-tabs { display: flex; gap: 2px; border-bottom: var(--lifi-border-width) solid var(--lifi-border); }
.lifi-ctl-tabs button { padding: 8px 12px; border: 0; border-bottom: 2px solid transparent; margin-bottom: -1px; background: transparent; color: var(--lifi-text2); font: inherit; font-size: 1em; cursor: pointer; }
.lifi-ctl-tabs button.is-active { color: var(--lifi-text); font-weight: 600; border-bottom-color: var(--lifi-accent); }
.lifi-ctl-breadcrumb { display: inline-flex; align-items: center; gap: 6px; color: var(--lifi-text2); }
.lifi-ctl-breadcrumb i { font-style: normal; opacity: .45; }
.lifi-ctl-breadcrumb b { color: var(--lifi-text); font-weight: 600; }
.lifi-ctl-pagination { display: inline-flex; gap: 4px; }
.lifi-ctl-pagination button { min-width: 30px; height: 30px; padding: 0 8px; border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-sm); background: var(--lifi-surface); color: var(--lifi-text2); font: inherit; font-size: 1em; cursor: pointer; }
.lifi-ctl-pagination button.is-active { background: var(--lifi-accent); border-color: var(--lifi-accent); color: var(--lifi-on-accent); font-weight: 600; }
.lifi-ctl-steps { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; }
.lifi-ctl-steps span { display: inline-flex; align-items: center; gap: 6px; color: var(--lifi-text2); }
.lifi-ctl-steps i { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; border: var(--lifi-border-width) solid var(--lifi-border-strong); font-style: normal; font-size: .85em; font-weight: 600; }
.lifi-ctl-steps .is-done i { background: var(--lifi-accent); border-color: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-steps .is-active { color: var(--lifi-text); font-weight: 600; }
.lifi-ctl-steps .is-active i { border-color: var(--lifi-accent); color: var(--lifi-accent); }
.lifi-ctl-menu, .lifi-ctl-sidebar { display: flex; flex-direction: column; gap: 2px; min-width: 140px; padding: 6px; background: var(--lifi-surface); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); }
.lifi-ctl-menu span, .lifi-ctl-sidebar span { padding: 7px 10px; border-radius: var(--lifi-radius-sm); color: var(--lifi-text2); cursor: pointer; }
.lifi-ctl-menu span.is-active, .lifi-ctl-sidebar span.is-active { background: var(--lifi-surface2); color: var(--lifi-accent); font-weight: 600; }
.lifi-ctl-top-nav { display: inline-flex; align-items: center; gap: 4px; padding: 6px 10px; background: var(--lifi-surface); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); }
.lifi-ctl-top-nav b { margin-right: 8px; font-family: var(--lifi-font-display); }
.lifi-ctl-top-nav span { padding: 4px 10px; border-radius: var(--lifi-radius-sm); color: var(--lifi-text2); white-space: nowrap; }
.lifi-ctl-top-nav span.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); font-weight: 600; }
.lifi-ctl-bottom-nav { display: flex; justify-content: space-around; gap: 4px; min-width: 220px; padding: 6px 8px; background: var(--lifi-surface); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-lg); box-shadow: var(--lifi-shadow-md); }
.lifi-ctl-bottom-nav span { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 4px 10px; color: var(--lifi-text2); font-size: .78em; border-radius: var(--lifi-radius-sm); }
.lifi-ctl-bottom-nav span i { font-style: normal; font-size: 1.45em; line-height: 1; }
.lifi-ctl-bottom-nav span em { font-style: normal; }
.lifi-ctl-bottom-nav span.is-active { color: var(--lifi-accent); font-weight: 600; }
.lifi-ctl-drawer { position: relative; display: flex; width: 100%; max-width: 340px; height: 120px; border-radius: var(--lifi-radius-md); overflow: hidden; border: var(--lifi-border-width) solid var(--lifi-border); background: var(--lifi-surface2); }
.lifi-ctl-drawer .panel { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 6px; width: 62%; padding: 10px; background: var(--lifi-surface); box-shadow: var(--lifi-shadow-lg); border-radius: var(--lifi-radius-md); }
.lifi-ctl-drawer .panel span { color: var(--lifi-text2); }
.lifi-ctl-drawer .scrim { flex: 1; background: color-mix(in srgb, var(--lifi-text) 26%, transparent); }
.lifi-ctl-dropdown { display: inline-flex; flex-direction: column; align-items: flex-start; gap: 4px; }
.lifi-ctl-dropdown .trigger { height: var(--lifi-control-h); padding: 0 12px; border: var(--lifi-border-width) solid var(--lifi-border-strong); border-radius: var(--lifi-radius-md); background: var(--lifi-surface); color: var(--lifi-text); font: inherit; font-size: 1em; cursor: pointer; }
.lifi-ctl-dropdown .menu { display: flex; flex-direction: column; min-width: 120px; padding: 4px; background: var(--lifi-surface); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); box-shadow: var(--lifi-shadow-md); }
.lifi-ctl-dropdown .menu span { padding: 6px 10px; border-radius: var(--lifi-radius-sm); font-size: .95em; }
.lifi-ctl-dropdown .menu .is-danger { color: var(--lifi-danger); }
.lifi-ctl-context-menu { display: inline-flex; flex-direction: column; min-width: 130px; padding: 4px; background: var(--lifi-surface); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); box-shadow: var(--lifi-shadow-md); }
.lifi-ctl-context-menu span { padding: 6px 10px; border-radius: var(--lifi-radius-sm); font-size: .95em; }
.lifi-ctl-context-menu i { height: var(--lifi-border-width); margin: 4px 6px; background: var(--lifi-border); }
.lifi-ctl-context-menu .is-danger { color: var(--lifi-danger); }
.lifi-ctl-anchor { display: inline-flex; flex-direction: column; gap: 2px; padding-left: 10px; border-left: var(--lifi-border-width) solid var(--lifi-border); }
.lifi-ctl-anchor span { padding: 4px 8px; color: var(--lifi-text2); font-size: .95em; }
.lifi-ctl-anchor span.is-active { color: var(--lifi-accent); font-weight: 600; }

/* container */
.lifi-ctl-card { display: flex; flex-direction: column; gap: 6px; width: 100%; max-width: 360px; padding: 16px; background: var(--lifi-surface); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-lg); box-shadow: var(--lifi-shadow-md); backdrop-filter: var(--lifi-surface-blur); -webkit-backdrop-filter: var(--lifi-surface-blur); }
.lifi-ctl-card b { font-family: var(--lifi-font-display); font-size: 1.1em; }
.lifi-ctl-card span { color: var(--lifi-text2); }
.lifi-ctl-dialog { display: flex; flex-direction: column; gap: 8px; width: 100%; max-width: 340px; padding: 18px; background: var(--lifi-surface); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-xl); box-shadow: var(--lifi-shadow-lg); }
.lifi-ctl-dialog b { font-family: var(--lifi-font-display); font-size: 1.08em; }
.lifi-ctl-dialog span { color: var(--lifi-text2); }
.lifi-ctl-dialog .actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 6px; }
.lifi-ctl-dialog .actions button { height: var(--lifi-control-h); padding: 0 14px; border: var(--lifi-border-width) solid var(--lifi-border-strong); border-radius: var(--lifi-radius-md); background: var(--lifi-surface); color: var(--lifi-text); font: inherit; font-size: 1em; font-weight: 600; cursor: pointer; }
.lifi-ctl-dialog .actions button.is-primary { background: var(--lifi-accent); border-color: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-bottom-sheet { display: flex; flex-direction: column; align-items: center; gap: 8px; width: 100%; max-width: 320px; padding: 10px 16px 18px; background: var(--lifi-surface); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-xl) var(--lifi-radius-xl) var(--lifi-radius-md) var(--lifi-radius-md); box-shadow: var(--lifi-shadow-lg); }
.lifi-ctl-bottom-sheet .handle { width: 36px; height: 4px; border-radius: 999px; background: var(--lifi-border-strong); opacity: .6; }
.lifi-ctl-bottom-sheet span { width: 100%; padding: 8px 10px; border-radius: var(--lifi-radius-md); background: var(--lifi-surface2); text-align: center; }
.lifi-ctl-popover { display: inline-flex; flex-direction: column; gap: 4px; max-width: 240px; padding: 10px 12px; background: var(--lifi-surface); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); box-shadow: var(--lifi-shadow-md); }
.lifi-ctl-popover span { color: var(--lifi-text2); font-size: .95em; }
.lifi-ctl-accordion { width: 100%; max-width: 360px; background: var(--lifi-surface); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); overflow: hidden; }
.lifi-ctl-accordion .head { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; font-weight: 600; }
.lifi-ctl-accordion p { margin: 0; padding: 10px 12px; border-top: var(--lifi-border-width) solid var(--lifi-border); color: var(--lifi-text2); }
.lifi-ctl-list { display: flex; flex-direction: column; width: 100%; max-width: 360px; background: var(--lifi-surface); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); overflow: hidden; }
.lifi-ctl-list div { display: flex; align-items: center; gap: 8px; padding: 9px 12px; border-top: var(--lifi-border-width) solid var(--lifi-border); }
.lifi-ctl-list div:first-child { border-top: 0; }
.lifi-ctl-list .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--lifi-border-strong); flex: none; }
.lifi-ctl-list .dot.is-ok { background: var(--lifi-ok); }
.lifi-ctl-list em { margin-left: auto; font-style: normal; color: var(--lifi-text3); font-size: .9em; }
.lifi-ctl-table { width: 100%; max-width: 380px; background: var(--lifi-surface); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); overflow: hidden; }
.lifi-ctl-table table { width: 100%; border-collapse: collapse; }
.lifi-ctl-table th { padding: 8px 10px; text-align: left; font-size: .88em; font-weight: 600; color: var(--lifi-text2); background: var(--lifi-surface2); border-bottom: var(--lifi-border-width) solid var(--lifi-border); letter-spacing: var(--lifi-label-tracking); text-transform: var(--lifi-label-transform); }
.lifi-ctl-table td { padding: 8px 10px; border-top: var(--lifi-border-width) solid var(--lifi-border); }
.lifi-ctl-table tbody tr:first-child td { border-top: 0; }
.lifi-ctl-table em { font-style: normal; font-size: .85em; padding: 1px 6px; border-radius: var(--lifi-radius-sm); background: var(--lifi-surface2); color: var(--lifi-text2); }
.lifi-ctl-table em.ok { background: var(--lifi-ok-bg); color: var(--lifi-ok); }
.lifi-ctl-tree { display: flex; flex-direction: column; gap: 2px; min-width: 180px; padding: 8px; background: var(--lifi-surface); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); }
.lifi-ctl-tree .lv1 { padding-left: 18px; color: var(--lifi-text2); }
.lifi-ctl-timeline { display: flex; flex-direction: column; gap: 8px; padding-left: 4px; }
.lifi-ctl-timeline div { position: relative; padding-left: 16px; }
.lifi-ctl-timeline div i { position: absolute; left: 0; top: 4px; width: 8px; height: 8px; border-radius: 50%; background: var(--lifi-accent); }
.lifi-ctl-timeline div::before { content: ''; position: absolute; left: 3px; top: 14px; bottom: -10px; width: 1px; background: var(--lifi-border); }
.lifi-ctl-timeline div:last-child::before { display: none; }
.lifi-ctl-carousel { width: 240px; }
.lifi-ctl-carousel .slide { position: relative; display: flex; align-items: flex-end; justify-content: flex-end; height: 110px; padding: 8px; border-radius: var(--lifi-radius-lg); background: linear-gradient(135deg, color-mix(in srgb, var(--lifi-accent) 38%, var(--lifi-surface)), var(--lifi-surface2)); border: var(--lifi-border-width) solid var(--lifi-border); overflow: hidden; color: var(--lifi-text); font-size: .85em; }
.lifi-ctl-carousel .slide span { position: relative; z-index: 2; }
.lifi-ctl-carousel .dots { display: flex; justify-content: center; gap: 5px; margin-top: 6px; }
.lifi-ctl-carousel .dots i { width: 6px; height: 6px; border-radius: 50%; background: var(--lifi-border-strong); opacity: .5; }
.lifi-ctl-carousel .dots i.is-active { background: var(--lifi-accent); opacity: 1; width: 14px; border-radius: 999px; }
.lifi-ctl-divider { display: flex; align-items: center; gap: 10px; width: 100%; max-width: 320px; color: var(--lifi-text3); font-size: .88em; }
.lifi-ctl-divider i { flex: 1; height: var(--lifi-border-width); background: var(--lifi-border); }
.lifi-ctl-descriptions { display: flex; flex-direction: column; width: 100%; max-width: 320px; background: var(--lifi-surface); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-md); }
.lifi-ctl-descriptions div { display: flex; gap: 12px; padding: 7px 10px; border-top: var(--lifi-border-width) solid var(--lifi-border); }
.lifi-ctl-descriptions div:first-child { border-top: 0; }
.lifi-ctl-descriptions b { width: 72px; flex: none; color: var(--lifi-text2); font-weight: 600; }
.lifi-ctl-avatar { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; background: var(--lifi-accent); color: var(--lifi-on-accent); border: var(--lifi-border-width) solid var(--lifi-border); font-weight: 600; overflow: hidden; }
.lifi-ctl-avatar span { position: relative; z-index: 0; }
.lifi-ctl-badge { display: inline-flex; align-items: center; gap: 4px; height: 22px; padding: 0 8px; border-radius: 999px; font-size: .82em; font-weight: 600; background: var(--lifi-surface2); color: var(--lifi-text2); border: var(--lifi-border-width) solid var(--lifi-border); white-space: nowrap; }
.lifi-ctl-badge.is-ok { background: var(--lifi-ok-bg); color: var(--lifi-ok); border-color: transparent; }
.lifi-ctl-badge.is-warn { background: var(--lifi-warn-bg); color: var(--lifi-warn); border-color: transparent; }
.lifi-ctl-badge.is-danger { background: var(--lifi-danger-bg); color: var(--lifi-danger); border-color: transparent; }
.lifi-ctl-tag.is-accent { background: color-mix(in srgb, var(--lifi-accent) 16%, transparent); border-color: var(--lifi-accent); color: var(--lifi-accent); font-weight: 600; }
.lifi-ctl-statistic { display: inline-flex; flex-direction: column; gap: 2px; }
.lifi-ctl-statistic span { font-size: .88em; color: var(--lifi-text2); }
.lifi-ctl-statistic b { font-family: var(--lifi-font-display); font-size: 1.9em; line-height: 1.15; letter-spacing: 0; }
.lifi-ctl-statistic em { font-style: normal; font-size: .85em; color: var(--lifi-ok); }

/* feedback */
.lifi-ctl-alert { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; width: 100%; max-width: 360px; padding: 10px 12px; background: var(--lifi-danger-bg); color: var(--lifi-danger); border: var(--lifi-border-width) solid color-mix(in srgb, var(--lifi-danger) 35%, transparent); border-radius: var(--lifi-radius-md); }
.lifi-ctl-alert b { font-weight: 600; }
.lifi-ctl-alert span { flex: 1 1 160px; color: var(--lifi-text); font-size: .95em; }
.lifi-ctl-alert button { height: 28px; padding: 0 10px; border: var(--lifi-border-width) solid currentColor; border-radius: var(--lifi-radius-sm); background: transparent; color: inherit; font: inherit; font-size: .92em; cursor: pointer; }
.lifi-ctl-toast { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: var(--lifi-radius-md); background: var(--lifi-text); color: var(--lifi-bg); font-weight: 600; box-shadow: var(--lifi-shadow-lg); }
.lifi-ctl-toast.is-error { background: var(--lifi-danger); color: #ffffff; }
.lifi-ctl-progress-linear { display: inline-flex; align-items: center; gap: 10px; min-width: 200px; }
.lifi-ctl-progress-linear .track { flex: 1; }
.lifi-ctl-progress-linear span { font-variant-numeric: tabular-nums; color: var(--lifi-text2); font-size: .92em; }
.lifi-ctl-progress-circle { display: inline-flex; align-items: center; gap: 10px; }
.lifi-ctl-progress-circle .ring { display: flex; align-items: center; justify-content: center; width: 72px; height: 72px; border-radius: 50%; background: conic-gradient(var(--lifi-accent) 0 72%, var(--lifi-surface2) 72% 100%); }
.lifi-ctl-progress-circle .ring b { display: flex; align-items: center; justify-content: center; width: 54px; height: 54px; border-radius: 50%; background: var(--lifi-surface); font-size: .85em; font-variant-numeric: tabular-nums; }
.lifi-ctl-skeleton { display: flex; flex-direction: column; gap: 8px; width: 100%; max-width: 300px; }
.lifi-ctl-skeleton i { height: 12px; border-radius: var(--lifi-radius-sm); background: linear-gradient(90deg, var(--lifi-surface2) 25%, var(--lifi-border) 37%, var(--lifi-surface2) 63%); background-size: 400% 100%; opacity: .8; }
.lifi-ctl-skeleton i:nth-child(1) { width: 42%; height: 16px; }
.lifi-ctl-skeleton i:nth-child(3) { width: 72%; }
.lifi-ctl-empty, .lifi-ctl-error { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 100%; max-width: 320px; padding: 18px 16px; text-align: center; background: var(--lifi-surface); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-lg); }
.lifi-ctl-empty .ico, .lifi-ctl-error .ico { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; background: var(--lifi-surface2); color: var(--lifi-text3); font-size: 1.4em; overflow: hidden; }
.lifi-ctl-error .ico { background: var(--lifi-danger-bg); color: var(--lifi-danger); }
.lifi-ctl-empty b, .lifi-ctl-error b { font-family: var(--lifi-font-display); }
.lifi-ctl-empty > span:not(.ico), .lifi-ctl-error > span:not(.ico) { color: var(--lifi-text2); font-size: .95em; }
.lifi-ctl-empty button, .lifi-ctl-error button { height: var(--lifi-control-h); margin-top: 4px; padding: 0 14px; border: var(--lifi-border-width) solid var(--lifi-border-strong); border-radius: var(--lifi-radius-md); background: var(--lifi-surface); color: var(--lifi-text); font: inherit; font-size: 1em; font-weight: 600; cursor: pointer; }
.lifi-ctl-empty button.is-primary { background: var(--lifi-accent); border-color: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-loading { display: inline-flex; align-items: center; gap: 8px; color: var(--lifi-text2); }
.lifi-ctl-loading .spin { width: 16px; height: 16px; border-radius: 50%; border: 2px solid var(--lifi-border); border-top-color: var(--lifi-accent); animation: lifi-ctl-spin .8s linear infinite; }
@keyframes lifi-ctl-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .lifi-ctl-loading .spin { animation: none; } }
.lifi-ctl-tooltip { display: inline-flex; align-items: center; max-width: 240px; padding: 5px 10px; border-radius: var(--lifi-radius-sm); background: var(--lifi-text); color: var(--lifi-bg); font-size: .88em; box-shadow: var(--lifi-shadow-md); }
.lifi-ctl-notification { position: relative; display: flex; flex-direction: column; gap: 2px; width: 100%; max-width: 300px; padding: 12px 28px 12px 14px; background: var(--lifi-surface); border: var(--lifi-border-width) solid var(--lifi-border); border-left: 3px solid var(--lifi-accent); border-radius: var(--lifi-radius-md); box-shadow: var(--lifi-shadow-md); }
.lifi-ctl-notification span { color: var(--lifi-text2); font-size: .95em; }
.lifi-ctl-notification i { position: absolute; right: 8px; top: 8px; font-style: normal; color: var(--lifi-text3); cursor: pointer; }
.lifi-ctl-tour { display: flex; flex-direction: column; gap: 6px; width: 100%; max-width: 300px; padding: 12px 14px; background: var(--lifi-surface); border: var(--lifi-border-width) solid var(--lifi-border); border-radius: var(--lifi-radius-lg); box-shadow: var(--lifi-shadow-lg); }
.lifi-ctl-tour span { color: var(--lifi-text2); }
.lifi-ctl-tour div { display: flex; justify-content: flex-end; align-items: center; gap: 10px; }
.lifi-ctl-tour div i { font-style: normal; color: var(--lifi-text2); cursor: pointer; }
.lifi-ctl-tour div button { height: 30px; padding: 0 12px; border-radius: var(--lifi-radius-md); border: var(--lifi-border-width) solid var(--lifi-border-strong); background: var(--lifi-surface); color: var(--lifi-text); font: inherit; font-size: .92em; font-weight: 600; cursor: pointer; }
.lifi-ctl-tour div button.is-primary { background: var(--lifi-accent); border-color: var(--lifi-accent); color: var(--lifi-on-accent); }

/* chart */
.lifi-ctl-bar-chart { display: flex; align-items: flex-end; gap: 8px; height: 90px; width: 220px; padding: 10px 12px 8px; border-radius: var(--lifi-radius-md); background: var(--lifi-surface2); }
.lifi-ctl-bar-chart i { flex: 1; border-radius: var(--lifi-radius-sm) var(--lifi-radius-sm) 0 0; background: color-mix(in srgb, var(--lifi-accent) 42%, var(--lifi-surface)); }
.lifi-ctl-bar-chart i.is-accent { background: var(--lifi-accent); }
.lifi-ctl-hbar-chart { display: flex; flex-direction: column; gap: 6px; min-width: 220px; }
.lifi-ctl-hbar-chart div { display: flex; align-items: center; gap: 8px; font-size: .9em; }
.lifi-ctl-hbar-chart span { width: 54px; flex: none; color: var(--lifi-text2); }
.lifi-ctl-hbar-chart i { height: 10px; border-radius: 999px; background: var(--lifi-accent); }
.lifi-ctl-line-chart, .lifi-ctl-area-chart { width: 220px; height: 90px; padding: 8px; border-radius: var(--lifi-radius-md); background: var(--lifi-surface2); }
.lifi-ctl-line-chart svg, .lifi-ctl-area-chart svg { display: block; width: 100%; height: 100%; }
.lifi-ctl-line-chart polyline { fill: none; stroke: var(--lifi-accent); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.lifi-ctl-line-chart circle { fill: var(--lifi-accent); }
.lifi-ctl-area-chart polygon { fill: color-mix(in srgb, var(--lifi-accent) 26%, transparent); }
.lifi-ctl-area-chart polyline { fill: none; stroke: var(--lifi-accent); stroke-width: 2; vector-effect: non-scaling-stroke; }
.lifi-ctl-pie-chart, .lifi-ctl-donut-chart { display: inline-flex; align-items: center; gap: 10px; }
.lifi-ctl-pie-chart i { width: 64px; height: 64px; border-radius: 50%; background: conic-gradient(var(--lifi-accent) 0 62%, var(--lifi-accent2) 62% 86%, var(--lifi-border-strong) 86% 100%); display: block; flex: none; }
.lifi-ctl-donut-chart i { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 68px; height: 68px; border-radius: 50%; background: conic-gradient(var(--lifi-accent) 0 60%, var(--lifi-accent2) 60% 80%, var(--lifi-border-strong) 80% 100%); font-style: normal; flex: none; }
.lifi-ctl-donut-chart i b { display: flex; align-items: center; justify-content: center; width: 46px; height: 46px; border-radius: 50%; background: var(--lifi-surface); font-size: .85em; }
.lifi-ctl-pie-chart span, .lifi-ctl-donut-chart span { color: var(--lifi-text2); font-size: .9em; }
.lifi-ctl-heatmap { display: grid; grid-template-columns: repeat(5, 16px); gap: 4px; padding: 10px; border-radius: var(--lifi-radius-md); background: var(--lifi-surface2); }
.lifi-ctl-heatmap i { width: 16px; height: 16px; border-radius: 4px; background: var(--lifi-accent); }
.lifi-ctl-heatmap .l1 { opacity: .15; }
.lifi-ctl-heatmap .l2 { opacity: .34; }
.lifi-ctl-heatmap .l3 { opacity: .58; }
.lifi-ctl-heatmap .l4 { opacity: .86; }
.lifi-ctl-gauge { position: relative; display: inline-flex; align-items: flex-end; justify-content: center; width: 112px; height: 66px; }
.lifi-ctl-gauge svg { width: 112px; height: 62px; }
.lifi-ctl-gauge path { fill: none; stroke-width: 10; stroke-linecap: round; }
.lifi-ctl-gauge .track { stroke: var(--lifi-surface2); }
.lifi-ctl-gauge .arc { stroke: var(--lifi-accent); }
.lifi-ctl-gauge b { position: absolute; bottom: 4px; font-size: 1.05em; }
.lifi-ctl-sparkline { display: inline-flex; align-items: center; gap: 8px; }
.lifi-ctl-sparkline svg { width: 64px; height: 20px; display: block; }
.lifi-ctl-sparkline polyline { fill: none; stroke: var(--lifi-accent); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.lifi-ctl-sparkline b { color: var(--lifi-ok); font-size: .92em; }
`

/** 给一段「平铺 CSS」里的每条选择器加上作用域前缀（@keyframes / @media 等 at-rule 原样保留） */
function craftScopeCss(css, scope) {
  if (!scope) return css
  var out = []
  var i = 0
  var n = css.length
  while (i < n) {
    while (i < n && /\s/.test(css.charAt(i))) i++
    if (i >= n) break
    if (css.substr(i, 2) === '/*') {
      var ce = css.indexOf('*/', i + 2)
      i = ce < 0 ? n : ce + 2
      continue
    }
    var brace = css.indexOf('{', i)
    if (brace < 0) break
    var prelude = css.slice(i, brace).trim()
    var depth = 0
    var j = brace
    for (; j < n; j++) {
      var ch = css.charAt(j)
      if (ch === '{') depth++
      else if (ch === '}') { depth--; if (depth === 0) break }
    }
    var body = css.slice(brace + 1, j)
    i = j + 1
    if (prelude.charAt(0) === '@') { out.push(prelude + ' {' + body + '}'); continue }
    var sels = prelude.split(',').map(function (s) { return s.trim() }).filter(function (s) { return !!s }).map(function (s) { return scope + ' ' + s })
    out.push(sels.join(', ') + ' {' + body + '}')
  }
  return out.join('\n')
}

/* ============================================================================
 * 4. CSS 生成
 * ========================================================================== */

function craftKitOf(kits, id) {
  for (var i = 0; i < kits.length; i++) if (kits[i].id === id) return kits[i]
  return kits[0]
}

function craftVarName(key) {
  if (key === 'fontSans') return '--lifi-font-sans'
  if (key === 'fontDisplay') return '--lifi-font-display'
  if (key === 'fontMono') return '--lifi-font-mono'
  return '--lifi-' + key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
}

/**
 * 方案主题级覆盖：以 `scopeSel[data-theme="light|dark"]` 为作用域（+ 一个不带 data-theme 的兜底块）。
 * 覆盖内容：主色（accent/on-accent/focus-ring）、圆角倍率、密度（始终生效）；
 * 模式 ≠ default 时：边框倍率、字体等比；模式 = full 时：surface/bg/text 颜色与页面背景图。
 */
function craftSchemeThemeVarsCss(scheme, kits, scopeSel) {
  var kit = craftKitOf(kits || [], scheme.baseStyleId)
  var scope = scopeSel || '[data-lifi-skin]'
  var mode = scheme.mode || 'default'
  function declsFor(theme) {
    var t = kit[theme]
    var d = []
    if (scheme.accent) {
      d.push('--lifi-accent: ' + scheme.accent)
      d.push('--lifi-on-accent: ' + craftOnAccent(scheme.accent))
      d.push('--lifi-focus-ring: ' + craftSwapAccent(t.focusRing, t.accent, scheme.accent))
    }
    if (scheme.radiusScale !== 1) {
      d.push('--lifi-radius-sm: ' + craftScalePx(t.radiusSm, scheme.radiusScale))
      d.push('--lifi-radius-md: ' + craftScalePx(t.radiusMd, scheme.radiusScale))
      d.push('--lifi-radius-lg: ' + craftScalePx(t.radiusLg, scheme.radiusScale))
      d.push('--lifi-radius-xl: ' + craftScalePx(t.radiusXl, scheme.radiusScale))
    }
    if (scheme.density !== 1) d.push('--lifi-density: ' + scheme.density)
    if (mode !== 'default') {
      if (scheme.borderScale !== 1) d.push('--lifi-border-width: ' + craftScalePx(t.borderWidth, scheme.borderScale))
      if (scheme.fontScale !== 1) d.push('font-size: calc(13px * ' + scheme.fontScale + ')')
    }
    if (mode === 'full') {
      if (scheme.surfaceColor) d.push('--lifi-surface: ' + scheme.surfaceColor)
      if (scheme.bgColor) d.push('--lifi-bg: ' + scheme.bgColor)
      if (scheme.textColor) d.push('--lifi-text: ' + scheme.textColor)
      if (scheme.bgImage) {
        d.push('--lifi-bg-image: url("' + scheme.bgImage.src + '")')
        d.push('--lifi-bg-size: ' + scheme.bgImage.fit)
      }
    }
    return d
  }
  var lines = []
  var l = declsFor('light')
  var dk = declsFor('dark')
  if (l.length) lines.push(scope + '[data-theme="light"] {\n  ' + l.join(';\n  ') + ';\n}')
  if (dk.length) lines.push(scope + '[data-theme="dark"] {\n  ' + dk.join(';\n  ') + ';\n}')
  var fb = scheme.theme === 'dark' ? dk : l
  if (fb.length) lines.push(scope + ' {\n  ' + fb.join(';\n  ') + ';\n}')
  return lines.join('\n')
}

/* ============================================================================
 * 4.5 宿主换肤（v0.6.0-test · 实验）：方案 → DSH 宿主 --dsw-* 主题 token
 *
 * 只覆盖宿主主题 token（@deepseek-ai/dsh-client-ui-theme）：
 *   design-platform.css       body{ --dsw-alias-* } / body[data-ds-dark-theme]{ --dsw-alias-* }
 *   base.css                  :root{ --dsw-radius-* / --dsw-font-family-brand }、body{ --dsw-font-family }
 *   gradient-shadow-text.css  body, body *{ --dsw-elevation-* }（宿主逐元素重算 var()，必须逐元素覆盖）
 *
 * 选择器与宿主同形但多一级（html 前缀），用层叠而非 !important：
 *   浅色   html body:not([data-ds-dark-theme])        （0,1,2 > body 0,0,1）
 *   深色   html body[data-ds-dark-theme]               （0,1,2 > body[data-ds-dark-theme] 0,1,1）
 *   根     html:root                                   （0,1,1 > :root 0,1,0）
 *   逐元素 html body:not([data-ds-dark-theme]), … *    （0,1,2 > body * 0,0,1）
 * 宿主自己的深浅开关（body[data-ds-dark-theme]）自动在 kit.light / kit.dark 之间切换；
 * 不写任何宿主组件 DOM 选择器，匹配不到的组件保持原样，不崩。
 * 方案级：accent / radiusScale 始终生效；full 模式的 bgColor/surfaceColor/textColor
 * 只写进与 scheme.theme 相同的那个色块（避免把深色自定义色写进浅色宿主）。
 * ========================================================================== */

/* 半透明主题（glass）在宿主里需要不透明表面：rgba 表面落在任意内容上会透底 */
var CRAFT_HOST_SOLID = {
  glass: {
    light: { surface: '#f7faff', surface2: '#e4edff', border: '#c8d7f2', borderStrong: '#8fa3c8' },
    dark: { surface: '#121b36', surface2: '#1b2646', border: '#2c3a5c', borderStrong: '#4a5d8c' },
  },
}

/**
 * 生成宿主换肤 CSS（没有任何外部依赖，可重复生成）。
 * @param scheme 启用方案（craftNormalizeScheme 的产物）
 * @param kits   KITS 数组
 */
function craftHostSkinCss(scheme, kits, opts) {
  opts = opts || {}
  if (!scheme) scheme = craftDefaultScheme('modern')
  var kit = craftKitOf(kits || [], scheme.baseStyleId)
  var mode = scheme.mode || 'default'
  var rs = Number(scheme.radiusScale)
  if (!(rs > 0)) rs = 1
  var r = kit.radius || { sm: 8, md: 12, lg: 16, xl: 22 }

  function mix(a, pct, b) { return 'color-mix(in srgb, ' + a + ' ' + pct + '%, ' + b + ')' }
  function alpha(a, pct) { return 'color-mix(in srgb, ' + a + ' ' + pct + '%, transparent)' }
  function solid(c, fallback) { return /^#[0-9a-f]{3,8}$/i.test(String(c)) ? c : fallback }
  function rpx(n) { var v = Math.round(n * rs * 100) / 100; return (v < 0 ? 0 : v) + 'px' }

  function fontsFor() {
    var sans = kit.fonts && kit.fonts.sans ? kit.fonts.sans : ''
    var display = (kit.fonts && (kit.fonts.display || kit.fonts.sans)) || ''
    var d = []
    if (sans) d.push(['--dsw-font-family', sans])
    if (display) d.push(['--dsw-font-family-brand', display])
    return d
  }

  function tokensFor(theme) {
    var t = kit[theme]
    var fb = (CRAFT_HOST_SOLID[kit.id] && CRAFT_HOST_SOLID[kit.id][theme]) || {}
    var custom = mode === 'full' && theme === (scheme.theme === 'dark' ? 'dark' : 'light')
    var bg = custom && scheme.bgColor ? scheme.bgColor : t.bg
    var surface = custom && scheme.surfaceColor ? scheme.surfaceColor : solid(t.surface, fb.surface || t.bg)
    var surface2 = solid(t.surface2, fb.surface2 || surface)
    if (custom && scheme.surfaceColor) surface2 = mix(surface, 88, bg)
    var text = custom && scheme.textColor ? scheme.textColor : t.text
    var text2 = custom && scheme.textColor ? mix(text, 78, bg) : t.text2
    var text3 = custom && scheme.textColor ? mix(text, 58, bg) : t.text3
    var borderStrong = solid(t.borderStrong, fb.borderStrong || t.text2)
    var border = solid(t.border, fb.border || borderStrong)
    var accent = scheme.accent || t.accent
    var onAccent = scheme.accent ? craftOnAccent(scheme.accent) : t.onAccent
    var ok = t.ok
    var okBg = solid(t.okBg, mix(ok, 16, surface))
    var warn = t.warn
    var warnBg = solid(t.warnBg, mix(warn, 16, surface))
    var danger = t.danger
    var dangerBg = solid(t.dangerBg, mix(danger, 14, surface))
    var sidebar = String(bg).toLowerCase() === String(surface).toLowerCase() ? surface2 : bg
    var hover = mix(accent, 86, text)

    return [
      /* —— 背景 / 表面（bg / card / markdown / button fill / 侧栏 / 输入 / 菜单） —— */
      ['--dsw-alias-bg-base', bg],
      ['--dsw-alias-bg-module-platform', bg],
      ['--dsw-alias-bg-layer-1', surface],
      ['--dsw-alias-bg-layer-2', surface],
      ['--dsw-alias-bg-layer-3', surface],
      ['--dsw-alias-bg-overlay', surface2],
      ['--dsw-alias-bg-multi-select', surface2],
      ['--dsw-alias-bg-skeleton', surface2],
      ['--dsw-alias-bg-document-preview', surface2],
      ['--dsw-alias-card-fill', surface],
      ['--dsw-alias-card-fill-hover', surface2],
      ['--dsw-alias-card-tile-fill', surface],
      ['--dsw-specific-sidebar-fill', sidebar],
      ['--dsw-specific-sidebar-nav-item-active', mix(accent, 16, surface)],
      ['--dsw-specific-sidebar-nav-item-active-accent', mix(accent, 28, surface)],
      ['--dsw-specific-sidebar-right-flash', accent],
      ['--dsw-specific-selector', surface2],
      ['--dsw-specific-input-major', surface],
      ['--dsw-specific-tip', surface2],
      ['--dsw-specific-login-input', surface2],
      ['--dsw-specific-bubble', mix(accent, 12, surface)],
      ['--dsw-specific-bubble-highlight', mix(accent, 24, surface)],
      ['--dsw-menu-surface-fill', surface],
      ['--dsw-specific-menu', surface],
      ['--dsw-alias-menu-group-header-fill', surface],
      ['--dsw-alias-button-elevated-fill', surface],
      ['--dsw-alias-button-floating-fill', surface],
      ['--dsw-alias-button-floating-hover', surface2],
      ['--dsw-alias-button-ghost-active-fill', surface2],
      ['--dsw-alias-button-ghost-active-hover', border],
      ['--dsw-alias-button-ghost-active-border', borderStrong],
      ['--dsw-alias-appearance-selected-fill', mix(accent, 16, surface)],
      ['--dsw-alias-interactive-bg-hover-solid', surface2],
      ['--dsw-alias-interactive-bg-hover', alpha(text, 6)],
      ['--dsw-alias-interactive-bg-active', alpha(text, 10)],
      ['--dsw-alias-interactive-bg-hover-accent', alpha(accent, 14)],
      ['--dsw-alias-interactive-bg-hover-danger', alpha(danger, 10)],
      ['--dsw-alias-markdown-code-block', surface2],
      ['--dsw-alias-markdown-code-block-banner', surface2],
      ['--dsw-alias-markdown-inline-code', surface2],
      ['--dsw-alias-markdown-tag', surface2],
      ['--dsw-alias-markdown-citation', surface2],
      ['--dsw-alias-markdown-code-segment-selected', surface],
      ['--dsw-alias-markdown-code-segment-unselected', surface2],
      ['--dsw-alias-turn-trigger-bg', surface2],
      ['--dsw-alias-turn-trigger-bg-hover', surface],
      /* —— 文本 —— */
      ['--dsw-alias-label-primary', text],
      ['--dsw-alias-label-primary-dimmed', text2],
      ['--dsw-alias-label-primary-bluish', text],
      ['--dsw-alias-label-secondary', text2],
      ['--dsw-alias-label-tertiary', text2],
      ['--dsw-alias-label-caption', text3],
      ['--dsw-alias-label-dimmed', text3],
      ['--dsw-alias-label-shimmer', alpha(text, 30)],
      ['--dsw-alias-label-on-color', onAccent],
      ['--dsw-alias-label-primary-foreground', onAccent],
      ['--dsw-alias-brand-text', text],
      ['--dsw-alias-menu-icon', text2],
      /* —— 品牌 / 主色 / 链接 —— */
      ['--dsw-alias-brand-primary', accent],
      ['--dsw-alias-brand-primary-invert', onAccent],
      ['--dsw-alias-brand-primary-new-colorprimary-new-color', accent],
      ['--dsw-alias-button-primary-fill', accent],
      ['--dsw-alias-button-primary-hover', hover],
      ['--dsw-alias-button-primary-dimmed', mix(accent, 22, surface)],
      ['--dsw-alias-button-info-fill', accent],
      ['--dsw-alias-button-info-hover', hover],
      ['--dsw-alias-button-contrast-fill', text],
      ['--dsw-alias-link', accent],
      ['--dsw-alias-state-business-primary', accent],
      ['--dsw-alias-state-business-tertiary', mix(accent, 14, surface)],
      ['--dsw-alias-trajectory-accent', accent],
      ['--dsw-alias-chart-messages', accent],
      /* —— 状态色 —— */
      ['--dsw-alias-state-success-primary', ok],
      ['--dsw-alias-state-success-secondary', ok],
      ['--dsw-alias-state-success-tertiary', okBg],
      ['--dsw-alias-state-error-primary', danger],
      ['--dsw-alias-state-error-secondary', danger],
      ['--dsw-alias-state-warn-primary', warn],
      ['--dsw-alias-state-warn-secondary', warn],
      ['--dsw-alias-state-warn-tertiary', warnBg],
      ['--dsw-alias-state-warn-label', warn],
      /* —— 描边 / 滚动条 / 开关 —— */
      ['--dsw-alias-border-l1', alpha(border, 70)],
      ['--dsw-alias-border-l2', border],
      ['--dsw-alias-border-l2-darkmode-thin', border],
      ['--dsw-alias-border-l3', mix(borderStrong, 55, border)],
      ['--dsw-alias-border-l4', borderStrong],
      ['--dsw-alias-border-selected', accent],
      ['--dsw-alias-appearance-selected-border', accent],
      ['--dsw-alias-settings-card-stroke', border],
      ['--dsw-alias-scrollbar-bg-l1', surface2],
      ['--dsw-alias-scrollbar-bg-l2', surface2],
      ['--dsw-alias-scrollbar-hover-l1', borderStrong],
      ['--dsw-alias-scrollbar-hover-l2', borderStrong],
      ['--dsw-alias-switch-thumb', surface],
      /* —— 宿主渐变 / 思考块淡出（否则会和主题底色不搭） —— */
      ['--dsw-linear-gradient-think', 'linear-gradient(180deg, ' + bg + ' 20.19%, transparent 100%)'],
      ['--dsw-linear-think-select', 'linear-gradient(180deg, ' + surface2 + ' 20.19%, transparent 100%)'],
    ]
  }

  function elevationFor(theme) {
    var t = kit[theme]
    var hard = kit.id === 'pixel' || kit.id === 'retro'
    var strokeW = kit.id === 'pixel' ? '2px' : kit.id === 'retro' ? '1.5px' : '1px'
    var strokeColor = hard ? solid(t.borderStrong, t.text2) : solid(t.border, t.borderStrong)
    var stroke = '0 0 0 ' + strokeW + ' ' + strokeColor
    return [
      ['--dsw-elevation-stroke-color', strokeColor],
      ['--dsw-elevation-stroke', stroke],
      ['--dsw-elevation-panel', stroke + ', ' + t.shadowMd],
      ['--dsw-elevation-prominent', stroke + ', ' + t.shadowLg],
      ['--dsw-elevation-soft', stroke + ', ' + t.shadowSm],
      ['--dsw-shadow-lv1', t.shadowSm],
      ['--dsw-shadow-lv2', t.shadowMd],
      ['--dsw-shadow-lv3', t.shadowLg],
    ]
  }

  function rule(sel, pairs, raw) {
    var lines = pairs.map(function (p) { return '  ' + p[0] + ': ' + p[1] + ';' })
    if (raw && raw.length) for (var k = 0; k < raw.length; k++) lines.push('  ' + raw[k])
    return sel + ' {\n' + lines.join('\n') + '\n}'
  }

  var out = []
  out.push('/* dsh-lifiui host skin · ' + kit.id + ' · ' + mode + ' · 实验：只覆盖 --dsw-* 主题 token，深浅跟随宿主 data-ds-dark-theme */')

  /* 根 token：圆角阶梯 + 品牌/正文字族 */
  var rootPairs = [
    ['--dsw-radius-xs', rpx(r.sm * 0.5)],
    ['--dsw-radius-sm', rpx(r.sm)],
    ['--dsw-radius-md', rpx(r.md)],
    ['--dsw-radius-lg', rpx(r.lg)],
    ['--dsw-radius-xl', rpx(r.xl)],
    ['--dsw-radius-panel', rpx(r.xl + (r.xl > 0 ? 6 : 0))],
  ].concat(fontsFor())
  out.push(rule('html:root', rootPairs))

  var themes = [
    { id: 'light', body: 'html body:not([data-ds-dark-theme])' },
    { id: 'dark', body: 'html body[data-ds-dark-theme]' },
  ]
  for (var i = 0; i < themes.length; i++) {
    var th = themes[i]
    var t = kit[th.id]
    var pairs = tokensFor(th.id).concat(fontsFor())
    var raw = []
    if (t.bgImage && t.bgImage !== 'none') {
      raw.push('background-image: ' + t.bgImage + ';')
      raw.push('background-size: ' + (t.bgSize || 'auto') + ';')
      raw.push('background-attachment: fixed;')
    }
    out.push(rule(th.body, pairs, raw))
  }
  /* 逐元素：--dsw-elevation-*（宿主在 body, body * 上各自重算，必须在同样每个元素上覆盖） */
  for (var j = 0; j < themes.length; j++) {
    var th2 = themes[j]
    out.push(rule(th2.body + ',\n' + th2.body + ' *', elevationFor(th2.id)))
  }
  return out.join('\n\n') + '\n'
}

function craftChartPalette(pal, stops) {
  if (pal === 'vivid') return 'conic-gradient(var(--lifi-accent) 0 46%, var(--lifi-accent2) 46% 68%, var(--lifi-ok) 68% 84%, var(--lifi-warn) 84% 100%)'
  if (pal === 'mono') return 'conic-gradient(var(--lifi-accent) 0 50%, color-mix(in srgb, var(--lifi-accent) 46%, var(--lifi-surface)) 50% 78%, var(--lifi-border-strong) 78% 100%)'
  return stops
}

/**
 * 控件专属选项（CRAFT_CTL_EXTRAS）→ CSS。sel 已带作用域 + .lifi-ctl-<id>。
 * 只输出用户显式设置过的项；未设置的保持基础皮肤 / 主题适配层的默认样。
 */
function craftControlExtraCss(ctrlId, eff, sel) {
  var out = []
  function has(k) { return eff[k] !== undefined && eff[k] !== null }
  function push(suffix, decls) { if (decls && decls.length) out.push(sel + suffix + ' {\n  ' + decls.join(';\n  ') + ';\n}') }
  function num(v) { return Math.round(v * 100) / 100 }
  switch (ctrlId) {
    case 'heatmap': {
      if (has('chartBg')) push('', ['background-color: ' + eff.chartBg + ' !important'])
      if (has('cellSize')) {
        push('', ['grid-template-columns: repeat(5, ' + num(eff.cellSize) + 'px) !important'])
        push(' i', ['width: ' + num(eff.cellSize) + 'px !important', 'height: ' + num(eff.cellSize) + 'px !important'])
      }
      if (has('cellGap')) push('', ['gap: ' + num(eff.cellGap) + 'px !important'])
      if (has('cellShape')) {
        if (eff.cellShape === 'square') push(' i', ['border-radius: 0 !important'])
        else if (eff.cellShape === 'rounded') push(' i', ['border-radius: 4px !important'])
        else if (eff.cellShape === 'circle') push(' i', ['border-radius: 50% !important'])
        else if (eff.cellShape === 'diamond') push(' i', ['border-radius: 2px !important', 'transform: rotate(45deg) scale(.84)'])
      }
      if (eff.pattern === 'image' && eff.patternImage) {
        push(' i', ['background-image: url("' + eff.patternImage.src + '") !important', 'background-size: cover !important', 'background-position: center !important', 'background-repeat: no-repeat !important'])
      }
      break
    }
    case 'bar-chart': {
      if (has('chartBg')) push('', ['background-color: ' + eff.chartBg + ' !important'])
      if (has('barGap')) push('', ['gap: ' + num(eff.barGap) + 'px !important'])
      if (has('barShape')) {
        if (eff.barShape === 'flat') push(' i', ['border-radius: 0 !important'])
        else if (eff.barShape === 'pill') push(' i', ['border-radius: 999px 999px 0 0 !important'])
        else push(' i', ['border-radius: 4px 4px 0 0 !important'])
      }
      break
    }
    case 'hbar-chart': {
      if (has('barGap')) push('', ['gap: ' + num(eff.barGap) + 'px !important'])
      if (has('barThickness')) push(' i', ['height: ' + num(eff.barThickness) + 'px !important'])
      if (has('barShape')) {
        if (eff.barShape === 'square') push(' i', ['border-radius: 0 !important'])
        else if (eff.barShape === 'rounded') push(' i', ['border-radius: 4px !important'])
        else push(' i', ['border-radius: 999px !important'])
      }
      break
    }
    case 'line-chart': {
      if (has('chartBg')) push('', ['background-color: ' + eff.chartBg + ' !important'])
      if (has('lineWidth')) push(' polyline', ['stroke-width: ' + num(eff.lineWidth) + ' !important'])
      if (eff.lineStyle === 'dashed') push(' polyline', ['stroke-dasharray: 6 4 !important'])
      else if (eff.lineStyle === 'dotted') push(' polyline', ['stroke-dasharray: 1 4 !important'])
      else if (eff.lineStyle === 'solid') push(' polyline', ['stroke-dasharray: none !important'])
      if (eff.lineJoin === 'miter') push(' polyline', ['stroke-linejoin: miter !important', 'stroke-linecap: square !important'])
      else if (eff.lineJoin === 'round') push(' polyline', ['stroke-linejoin: round !important', 'stroke-linecap: round !important'])
      if (eff.showPoints === false) push(' circle', ['display: none !important'])
      else if (eff.showPoints === true) push(' circle', ['display: block !important'])
      break
    }
    case 'area-chart': {
      if (has('chartBg')) push('', ['background-color: ' + eff.chartBg + ' !important'])
      if (has('lineWidth')) push(' polyline', ['stroke-width: ' + num(eff.lineWidth) + ' !important'])
      if (eff.lineStyle === 'dashed') push(' polyline', ['stroke-dasharray: 6 4 !important'])
      else if (eff.lineStyle === 'dotted') push(' polyline', ['stroke-dasharray: 1 4 !important'])
      else if (eff.lineStyle === 'solid') push(' polyline', ['stroke-dasharray: none !important'])
      if (has('areaFill')) push(' polygon', ['fill: color-mix(in srgb, var(--lifi-accent) ' + Math.round(eff.areaFill) + '%, transparent) !important'])
      break
    }
    case 'pie-chart': {
      if (has('pieSize')) push(' i', ['width: ' + num(eff.pieSize) + 'px !important', 'height: ' + num(eff.pieSize) + 'px !important'])
      if (has('palette')) push(' i', ['background: ' + craftChartPalette(eff.palette, 'conic-gradient(var(--lifi-accent) 0 62%, var(--lifi-accent2) 62% 86%, var(--lifi-border-strong) 86% 100%)') + ' !important'])
      break
    }
    case 'donut-chart': {
      if (has('donutSize')) push(' i', ['width: ' + num(eff.donutSize) + 'px !important', 'height: ' + num(eff.donutSize) + 'px !important'])
      if (has('donutHole')) push(' i b', ['width: ' + num(eff.donutHole) + '% !important', 'height: ' + num(eff.donutHole) + '% !important'])
      if (has('palette')) push(' i', ['background: ' + craftChartPalette(eff.palette, 'conic-gradient(var(--lifi-accent) 0 60%, var(--lifi-accent2) 60% 80%, var(--lifi-border-strong) 80% 100%)') + ' !important'])
      break
    }
    case 'gauge': {
      if (has('gaugeWidth')) push(' path', ['stroke-width: ' + num(eff.gaugeWidth) + ' !important'])
      if (eff.gaugeCap === 'flat') push(' path', ['stroke-linecap: butt !important'])
      else if (eff.gaugeCap === 'round') push(' path', ['stroke-linecap: round !important'])
      break
    }
    case 'sparkline': {
      if (has('sparkWidth')) push(' polyline', ['stroke-width: ' + num(eff.sparkWidth) + ' !important'])
      if (eff.sparkJoin === 'miter') push(' polyline', ['stroke-linejoin: miter !important', 'stroke-linecap: square !important'])
      else if (eff.sparkJoin === 'round') push(' polyline', ['stroke-linejoin: round !important', 'stroke-linecap: round !important'])
      break
    }
    case 'progress-linear': {
      if (has('barThickness')) push(' .track', ['height: ' + num(eff.barThickness) + 'px !important'])
      if (eff.barCap === 'square') push(' .track', ['border-radius: 0 !important'])
      if (eff.barCap === 'square') push(' .track i', ['border-radius: 0 !important'])
      else if (eff.barCap === 'round') push(' .track i', ['border-radius: 999px !important'])
      break
    }
    case 'progress-circle': {
      if (has('ringSize')) {
        push(' .ring', ['width: ' + num(eff.ringSize) + 'px !important', 'height: ' + num(eff.ringSize) + 'px !important'])
        var inner = Math.round(eff.ringSize * 0.75)
        push(' .ring b', ['width: ' + inner + 'px !important', 'height: ' + inner + 'px !important'])
      }
      if (eff.ringShape === 'square') {
        push(' .ring', ['border-radius: 0 !important'])
        push(' .ring b', ['border-radius: 0 !important'])
      } else if (eff.ringShape === 'circle') {
        push(' .ring', ['border-radius: 50% !important'])
        push(' .ring b', ['border-radius: 50% !important'])
      }
      break
    }
    case 'slider':
    case 'range-slider': {
      if (has('trackHeight')) push(' .track', ['height: ' + num(eff.trackHeight) + 'px !important'])
      var thumb = has('thumbSize') ? eff.thumbSize : null
      if (thumb) {
        var half = num(thumb / 2)
        push(' .track b', ['width: ' + num(thumb) + 'px !important', 'height: ' + num(thumb) + 'px !important', 'margin: -' + half + 'px 0 0 -' + half + 'px !important'])
      }
      if (eff.thumbShape === 'square') push(' .track b', ['border-radius: 3px !important'])
      else if (eff.thumbShape === 'diamond') push(' .track b', ['border-radius: 2px !important', 'transform: rotate(45deg)'])
      else if (eff.thumbShape === 'circle') push(' .track b', ['border-radius: 50% !important'])
      break
    }
    case 'switch': {
      var W = has('trackW') ? eff.trackW : 40
      var H = has('trackH') ? eff.trackH : 22
      if (has('trackW')) push('', ['width: ' + num(W) + 'px !important'])
      if (has('trackH')) push('', ['height: ' + num(H) + 'px !important'])
      if (has('trackW') || has('trackH')) {
        var knob = Math.max(6, H - 4)
        push(' i', ['width: ' + num(knob) + 'px !important', 'height: ' + num(knob) + 'px !important'])
        push('.is-on i', ['transform: translateX(' + num(Math.max(0, W - H)) + 'px) !important'])
      }
      if (eff.knobShape === 'square') push(' i', ['border-radius: 2px !important'])
      else if (eff.knobShape === 'circle') push(' i', ['border-radius: 50% !important'])
      break
    }
    case 'checkbox': {
      if (has('boxSize')) push(' i', ['width: ' + num(eff.boxSize) + 'px !important', 'height: ' + num(eff.boxSize) + 'px !important'])
      if (eff.boxShape === 'square') push(' i', ['border-radius: 0 !important'])
      else if (eff.boxShape === 'circle') push(' i', ['border-radius: 50% !important'])
      else if (eff.boxShape === 'rounded') push(' i', ['border-radius: 4px !important'])
      break
    }
    case 'radio': {
      if (has('boxSize')) push(' i', ['width: ' + num(eff.boxSize) + 'px !important', 'height: ' + num(eff.boxSize) + 'px !important'])
      break
    }
    case 'avatar': {
      if (eff.avatarShape === 'rounded') push('', ['border-radius: 12px !important'])
      else if (eff.avatarShape === 'square') push('', ['border-radius: 4px !important'])
      else if (eff.avatarShape === 'circle') push('', ['border-radius: 50% !important'])
      if (has('avatarSize')) push('', ['width: ' + num(eff.avatarSize) + 'px !important', 'height: ' + num(eff.avatarSize) + 'px !important'])
      break
    }
    case 'tabs': {
      if (eff.tabStyle === 'pill') push(' button.is-active', ['background: var(--lifi-accent) !important', 'color: var(--lifi-on-accent) !important', 'border-bottom-color: transparent !important', 'border-radius: var(--lifi-radius-sm) !important'])
      else if (eff.tabStyle === 'block') push(' button.is-active', ['border-bottom-width: 3px !important'])
      break
    }
    case 'table': {
      if (eff.tableDensity === 'compact') { push(' th', ['padding: 4px 8px !important']); push(' td', ['padding: 4px 8px !important']) }
      else if (eff.tableDensity === 'roomy') { push(' th', ['padding: 11px 14px !important']); push(' td', ['padding: 11px 14px !important']) }
      if (eff.zebra === true) push(' tbody tr:nth-child(even) td', ['background: var(--lifi-surface2) !important'])
      break
    }
    case 'steps': {
      if (eff.stepShape === 'square') push(' i', ['border-radius: 4px !important'])
      else if (eff.stepShape === 'circle') push(' i', ['border-radius: 50% !important'])
      if (has('stepSize')) push(' i', ['width: ' + num(eff.stepSize) + 'px !important', 'height: ' + num(eff.stepSize) + 'px !important'])
      break
    }
    case 'timeline': {
      var ds = has('dotSize') ? eff.dotSize : 8
      var lw = has('lineWidth') ? eff.lineWidth : 1
      if (has('dotSize')) push(' div i', ['width: ' + num(ds) + 'px !important', 'height: ' + num(ds) + 'px !important'])
      if (has('lineWidth')) push(' div::before', ['width: ' + num(lw) + 'px !important'])
      if (has('lineWidth') || has('dotSize')) push(' div::before', ['left: ' + Math.max(0, Math.round((ds - lw) / 2)) + 'px !important'])
      if (eff.dotShape === 'square') push(' div i', ['border-radius: 1px !important'])
      else if (eff.dotShape === 'circle') push(' div i', ['border-radius: 50% !important'])
      break
    }
    case 'divider': {
      var lt = has('lineThickness') ? eff.lineThickness : 1
      if (eff.lineStyle === 'dashed') push(' i', ['height: ' + num(lt) + 'px !important', 'background: repeating-linear-gradient(90deg, var(--lifi-border) 0 8px, transparent 8px 14px) !important'])
      else if (eff.lineStyle === 'dotted') push(' i', ['height: ' + num(lt) + 'px !important', 'background: repeating-linear-gradient(90deg, var(--lifi-border) 0 2px, transparent 2px 6px) !important'])
      else if (eff.lineStyle === 'solid') push(' i', ['height: ' + num(lt) + 'px !important', 'background: var(--lifi-border) !important'])
      break
    }
    case 'carousel': {
      if (has('slideHeight')) push(' .slide', ['height: ' + num(eff.slideHeight) + 'px !important'])
      if (eff.dotShape === 'square') push(' .dots i', ['border-radius: 2px !important'])
      if (eff.dotShape === 'square') push(' .dots i.is-active', ['border-radius: 2px !important'])
      else if (eff.dotShape === 'circle') push(' .dots i', ['border-radius: 50% !important'])
      break
    }
    case 'skeleton': {
      if (eff.skelSpeed === 'slow') push(' i', ['animation-duration: 2.4s !important'])
      else if (eff.skelSpeed === 'fast') push(' i', ['animation-duration: .7s !important'])
      else if (eff.skelSpeed === 'off') push(' i', ['animation: none !important'])
      break
    }
    case 'loading': {
      if (has('spinSize')) push(' .spin', ['width: ' + num(eff.spinSize) + 'px !important', 'height: ' + num(eff.spinSize) + 'px !important'])
      if (has('spinSpeed')) push(' .spin', ['animation-duration: ' + num(eff.spinSpeed) + 's !important'])
      break
    }
    case 'notification': {
      if (eff.accentBar === 'top') push('', ['border-left: var(--lifi-border-width) solid var(--lifi-border) !important', 'border-top: 3px solid var(--lifi-accent) !important'])
      else if (eff.accentBar === 'none') push('', ['border-left: var(--lifi-border-width) solid var(--lifi-border) !important'])
      else if (eff.accentBar === 'left') push('', ['border-left: 3px solid var(--lifi-accent) !important'])
      break
    }
    case 'link': {
      if (eff.underline === 'hover') { push('', ['text-decoration: none !important']); push(':hover', ['text-decoration: underline !important']) }
      else if (eff.underline === 'none') push('', ['text-decoration: none !important'])
      else if (eff.underline === 'always') push('', ['text-decoration: underline !important'])
      break
    }
    case 'upload': {
      if (eff.uploadBorder === 'solid') push('', ['border-style: solid !important'])
      else if (eff.uploadBorder === 'none') push('', ['border-style: none !important'])
      else if (eff.uploadBorder === 'dashed') push('', ['border-style: dashed !important'])
      break
    }
  }
  return out.join('\n')
}

/** 控件级覆盖 CSS；作用域 scopeSel（默认 [data-lifi-skin]） */
function craftControlOverrideCss(scheme, controls, scopeSel) {
  var scope = scopeSel || '[data-lifi-skin]'
  var mode = scheme.mode || 'default'
  if (mode === 'default') return ''
  var out = []
  controls = controls || []
  for (var i = 0; i < controls.length; i++) {
    var ctrl = controls[i]
    var ov = scheme.controls && scheme.controls[ctrl.id]
    if (!ov) continue
    var eff = craftAppliedOverride(ov, mode)
    if (!eff) continue
    var sel = scope + ' .lifi-ctl-' + ctrl.id
    var decl = []
    if (eff.radius !== undefined) decl.push('border-radius: ' + eff.radius + 'px !important')
    if (eff.borderWidth !== undefined) decl.push('border-width: ' + eff.borderWidth + 'px !important')
    if (eff.borderColor !== undefined) decl.push('border-color: ' + eff.borderColor + ' !important')
    if (eff.shadow !== undefined) {
      if (eff.shadow === 'none') decl.push('box-shadow: none !important')
      else if (eff.shadow === 'soft') decl.push('box-shadow: 0 8px 24px -10px rgba(0,0,0,.32) !important')
      else if (eff.shadow === 'hard') decl.push('box-shadow: 3px 3px 0 var(--lifi-border-strong) !important')
    }
    var fsize = null
    if (eff.fontSize !== undefined) fsize = eff.fontSize + 'px'
    else if (eff.fontScale !== undefined) fsize = Math.round(13 * eff.fontScale * 100) / 100 + 'px'
    if (fsize) decl.push('font-size: ' + fsize + ' !important')
    if (eff.textColor !== undefined || eff.textOpacity !== undefined) {
      if (eff.textColor !== undefined) {
        decl.push('color: ' + (eff.textOpacity !== undefined && eff.textOpacity < 1 ? craftHexToRgba(eff.textColor, eff.textOpacity) : eff.textColor) + ' !important')
      } else {
        decl.push('color: color-mix(in srgb, var(--lifi-text) ' + Math.round(eff.textOpacity * 100) + '%, transparent) !important')
      }
    }
    if (eff.bgColor !== undefined) decl.push('background-color: ' + eff.bgColor + ' !important')
    if (eff.accentColor !== undefined) {
      decl.push('--lifi-accent: ' + eff.accentColor)
      decl.push('--lifi-on-accent: ' + craftOnAccent(eff.accentColor))
    }
    if (eff.opacity !== undefined) decl.push('opacity: ' + eff.opacity + ' !important')
    if (eff.bgImage) {
      decl.push('background-image: url("' + eff.bgImage.src + '") !important')
      decl.push('background-size: ' + eff.bgImage.fit + ' !important')
      decl.push('background-position: center !important')
      decl.push('background-repeat: no-repeat !important')
    }
    if (decl.length) out.push(sel + ' {\n  ' + decl.join(';\n  ') + ';\n}')
    if (eff.image) {
      out.push(sel + ' .lifi-ctl-img {\n  display: block !important;\n  background-image: url("' + eff.image.src + '") !important;\n  background-size: ' + eff.image.fit + ' !important;\n  background-position: center !important;\n  background-repeat: no-repeat !important;\n}')
    }
    var extra = craftControlExtraCss(ctrl.id, eff, sel)
    if (extra) out.push(extra)
  }
  return out.join('\n')
}

/** 控件基础皮肤（带作用域） */
function craftControlsBaseCss(scope) {
  return craftScopeCss(CRAFT_CONTROLS_BASE_CSS, scope || '')
}

/**
 * 运行时皮肤 CSS（给声明了 data-lifi-skin 的其它插件用）：
 *   主题变量覆盖 + 控件基础皮肤 + 控件级覆盖，全部限定在 scope 下。
 */
function craftRuntimeSkinCss(workshopOrScheme, kits, controls, opts) {
  opts = opts || {}
  var scheme = workshopOrScheme && workshopOrScheme.schemes ? craftActiveScheme(workshopOrScheme) : workshopOrScheme
  if (!scheme) scheme = craftDefaultScheme('modern')
  var scope = opts.scope || '[data-lifi-skin]'
  var parts = ['/* dsh-lifiui runtime skin · ' + String(scheme.name || '').replace(/\*\//g, '') + ' · ' + scheme.baseStyleId + ' · ' + (scheme.mode || 'default') + ' */']
  var tv = craftSchemeThemeVarsCss(scheme, kits, scope)
  if (tv) parts.push(tv)
  parts.push(craftControlsBaseCss(scope))
  var ad = craftThemeControlsCss(scheme.baseStyleId, scope)
  if (ad) parts.push('/* theme control adapter: ' + scheme.baseStyleId + ' */\n' + ad)
  var ov = craftControlOverrideCss(scheme, controls, scope)
  if (ov) parts.push(ov)
  return parts.join('\n\n')
}

/** 写进脚手架 controls.css 的内容：以 `.prefix` 为作用域的 主题覆盖 + 基础皮肤 + 主题控件适配 + 控件级覆盖 */
function craftScaffoldControlsCss(scheme, kits, controls, prefix) {
  var root = '.' + prefix
  var parts = []
  var tv = craftSchemeThemeVarsCss(scheme, kits, root)
  if (tv) parts.push('/* theme-level overrides from the active scheme */\n' + tv)
  parts.push('/* control base skin (lifi-ctl-* vocabulary) */\n' + craftControlsBaseCss(root))
  var ad = craftThemeControlsCss(scheme.baseStyleId, root)
  if (ad) parts.push('/* theme control adapter (' + scheme.baseStyleId + '): every control styled for this theme */\n' + ad)
  var ov = craftControlOverrideCss(scheme, controls, root)
  if (ov) parts.push('/* per-control overrides from the active scheme */\n' + ov)
  return parts.join('\n\n')
}

/* ============================================================================
 * 5. 摘要文本
 * ========================================================================== */

var CRAFT_MODE_LABEL = { default: '插件默认', simple: '简单自定义', full: '完全自定义' }

function craftSchemeSummary(scheme, controls, kits) {
  if (!scheme) return '当前没有启用任何自定义方案（按插件默认 modern 处理）。'
  var kit = craftKitOf(kits || [], scheme.baseStyleId)
  var lines = []
  lines.push('方案：' + scheme.name + '（id: ' + scheme.id + '）· 模式：' + (CRAFT_MODE_LABEL[scheme.mode] || scheme.mode) + ' · 基础主题：' + scheme.baseStyleId + '（' + kit.name + '）· 预览主题：' + (scheme.theme === 'dark' ? '深色' : '浅色'))
  var t = ['主色 ' + (scheme.accent || '主题默认'), '圆角倍率 ×' + scheme.radiusScale, '密度 ×' + scheme.density]
  if (scheme.mode !== 'default') t.push('边框倍率 ×' + scheme.borderScale, '字体等比 ×' + scheme.fontScale)
  if (scheme.mode === 'full') {
    if (scheme.surfaceColor) t.push('卡片底色 ' + scheme.surfaceColor)
    if (scheme.bgColor) t.push('页面底色 ' + scheme.bgColor)
    if (scheme.textColor) t.push('正文色 ' + scheme.textColor)
    if (scheme.bgImage) t.push('页面背景图（' + scheme.bgImage.fit + '）')
  }
  lines.push('- 主题级：' + t.join('，'))
  var names = []
  for (var i = 0; i < (controls || []).length; i++) {
    var ctrl = controls[i]
    var ov = scheme.controls && scheme.controls[ctrl.id]
    if (!ov) continue
    var eff = craftAppliedOverride(ov, scheme.mode)
    if (!eff) continue
    var bits = []
    if (eff.radius !== undefined) bits.push('圆角 ' + eff.radius + 'px')
    if (eff.borderWidth !== undefined) bits.push('边框 ' + eff.borderWidth + 'px')
    if (eff.borderColor !== undefined) bits.push('边框色 ' + eff.borderColor)
    if (eff.shadow !== undefined) bits.push('阴影 ' + (eff.shadow === 'none' ? '无' : eff.shadow === 'soft' ? '柔和' : '硬投影'))
    if (eff.fontScale !== undefined) bits.push('字体 ×' + eff.fontScale)
    if (eff.fontSize !== undefined) bits.push('字号 ' + eff.fontSize + 'px')
    if (eff.textColor !== undefined) bits.push('文字 ' + eff.textColor)
    if (eff.textOpacity !== undefined) bits.push('文字透明度 ' + eff.textOpacity)
    if (eff.bgColor !== undefined) bits.push('底色 ' + eff.bgColor)
    if (eff.accentColor !== undefined) bits.push('主色 ' + eff.accentColor)
    if (eff.opacity !== undefined) bits.push('整体透明度 ' + eff.opacity)
    if (eff.bgImage) bits.push('背景图（' + eff.bgImage.fit + '）')
    if (eff.image) bits.push('图片（' + eff.image.fit + '）')
    var exDefs = craftExtraDefs(ctrl.id)
    for (var d = 0; d < exDefs.length; d++) {
      var dv = eff[exDefs[d].key]
      if (dv === undefined || dv === null) continue
      var label = exDefs[d].label + ' '
      if (exDefs[d].type === 'image') label += '图片'
      else if (exDefs[d].type === 'bool') label += dv ? '开' : '关'
      else if (exDefs[d].type === 'select') {
        var shown = dv
        for (var q = 0; q < exDefs[d].options.length; q++) if (exDefs[d].options[q].value === dv) shown = exDefs[d].options[q].label
        label += shown
      } else label += dv + (exDefs[d].unit || '')
      bits.push(label)
    }
    names.push(ctrl.id + '（' + ctrl.name + '）：' + bits.join('、'))
  }
  if (scheme.mode === 'default') {
    lines.push('- 控件级：插件默认模式，控件覆盖不生效（切到「简单自定义」或「完全自定义」后生效）。')
  } else if (!names.length) {
    lines.push('- 控件级：尚未覆盖任何控件（全部跟随主题默认）。')
  } else {
    lines.push('- 控件级覆盖（' + names.length + ' 项）：')
    for (var n = 0; n < names.length; n++) lines.push('  - ' + names[n])
  }
  return lines.join('\n')
}