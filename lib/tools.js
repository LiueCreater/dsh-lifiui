/**
 * dsh-lifiui — 宿主工具（Node 半）
 *   lifiui_kit       给模型按需取用：风格概览 / token / 交互规范 / 自检清单 / 插槽速查 / 代码骨架 /
 *                          当前启用方案 / 控件目录（80 个）/ 样式接口指南
 *   lifiui_scaffold  按用户启用方案（主题 + 控件级覆盖 + 样式接口声明）在指定目录生成一个最小可安装的 DSH 插件脚手架
 * 不 import 任何 @deepseek-ai/* 运行时模块：工具以原始 JSON Schema 定义注册，零依赖。
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { KITS, STYLE_IDS } from './kits.js'
import { CONTROLS, CONTROL_GROUPS } from './controls.js'
import { RULES, CHECKLIST, SLOTS, CLIENT_SKELETON, HOST_SKELETON, rulesToText, checklistToText } from './content.js'
import { buildScaffoldFiles, craftHasSchemeOverrides, craftSchemeSummary } from './scaffold.js'
import { readPreset, tuningFor, describePreset, tunedKit } from './preset.js'
import { readWorkshop, activeScheme, controlsText, skinGuideText, CRAFT_MODE_LABEL } from './workshop.js'

const STYLE_ENUM = [...STYLE_IDS, 'all']
const PART_ENUM = ['overview', 'tokens', 'rules', 'checklist', 'slots', 'snippets', 'preset', 'scheme', 'controls', 'skin', 'all']

function styleTitle(k) {
  return `${k.name}（${k.id} / ${k.en}）`
}

function schemeOf() {
  try {
    return activeScheme()
  } catch {
    return null
  }
}

function presetLine(scheme, preset) {
  if (scheme) {
    const kit = KITS.find((k) => k.id === scheme.baseStyleId)
    return (
      `当前启用方案：「${scheme.name}」（${CRAFT_MODE_LABEL[scheme.mode] || scheme.mode}）· 风格 ${scheme.baseStyleId}（${kit ? kit.name : ''}）` +
      `，主色 ${scheme.accent || '风格默认'}，圆角 ×${scheme.radiusScale}，密度 ×${scheme.density}` +
      (scheme.mode !== 'default' ? `，边框 ×${scheme.borderScale}，字体 ×${scheme.fontScale}` : '') +
      (scheme.mode === 'full' && scheme.bgImage ? '，含页面背景图' : '') +
      (scheme.mode !== 'default' ? `，控件覆盖 ${Object.keys(scheme.controls || {}).length} 项` : '') +
      '。不传 style 时默认按它来；控件级覆盖会写进 controls.css 与 client.js。'
    )
  }
  if (!preset) return ''
  const kit = KITS.find((k) => k.id === preset.styleId)
  return `当前用户预设：风格 ${preset.styleId}（${kit ? kit.name : ''}），主色 ${preset.accent || '风格默认'}，圆角 ×${preset.radiusScale}，密度 ×${preset.density}。不传 style 时默认按它来。`
}

function overviewText(style, scheme, preset) {
  const list = style === 'all' ? KITS : KITS.filter((k) => k.id === style)
  const lines = ['# DSH 插件 UI 风格范本（dsh-lifiui）', '']
  const pl = presetLine(scheme, preset)
  if (pl) lines.push('> ' + pl, '')
  lines.push(
    `> 控件目录共 ${CONTROLS.length} 个（${CONTROL_GROUPS.length} 组）；四种方案模式：插件默认 / 简单自定义 / 完全自定义 / 创意工坊；样式接口：根元素加 data-lifi-skin + 控件加 lifi-ctl lifi-ctl-<id>。`,
    '',
  )
  for (const k of list) {
    lines.push(`## ${styleTitle(k)} · 默认${k.defaultTheme === 'dark' ? '深色' : '浅色'}`)
    lines.push(k.tagline)
    lines.push(`- 关键词：${k.tags.join('、')}`)
    lines.push(`- 适合：${k.bestFor.join('、')}`)
    lines.push(`- 慎用：${k.avoid}`)
    lines.push(`- 主色：浅色 ${k.light.accent} / 深色 ${k.dark.accent}；圆角：${k.radius.md}（中）；动效：${k.motionMs}ms`)
    lines.push('')
  }
  lines.push(
    '下一步：part=scheme 看用户启用方案（控件覆盖明细）；part=controls 取 ${CONTROLS.length} 个控件目录与类名；part=tokens 取某套风格的完整 tokens.css（不传 style 时取启用方案主题，已套用主色/圆角/密度）；part=skin 取样式接口接入指南；part=preset 看 v0.2 预设视图；part=rules / checklist 取交互规范与自检清单；part=snippets 取 client.js / index.js 骨架。',
  )
  return lines.join('\n')
}

function tuneNote(tune) {
  if (!tune) return ''
  const bits = []
  if (tune.accent) bits.push('主色 ' + tune.accent)
  if (tune.radiusScale !== 1) bits.push('圆角 ×' + tune.radiusScale)
  if (tune.density !== 1) bits.push('密度 ×' + tune.density)
  return bits.length ? '（已套用用户方案：' + bits.join('，') + '）' : '（用户方案风格）'
}

function tokensText(style, scheme, preset) {
  const list = style === 'all' ? KITS : KITS.filter((k) => k.id === style)
  return list
    .map((k) => {
      // 主题级调参：启用方案主题与当前风格一致时用方案值，否则退回 v0.2 预设
      const schemeTune = scheme && scheme.baseStyleId === k.id ? { accent: scheme.accent || null, radiusScale: scheme.radiusScale, density: scheme.density } : null
      const tune = schemeTune || tuningFor(preset, k.id)
      const lines = [`# ${styleTitle(k)}${tune ? tuneNote(tune) : ''}`, k.desc, `- 适合：${k.bestFor.join('、')}`, `- 慎用：${k.avoid}`, '', '```css', generateCss(k, tune), '```', '']
      lines.push('用法：把上面的规则拷进你的 client.js 注入的 <style>，把选择器里的 `.lifi[data-style="…"]` 换成你自己的根类（保留 [data-theme="light"]/[data-theme="dark"]），所有选择器限定在自己的类名前缀下；页面根元素设置 data-theme（light/dark），组件全部使用 var(--lifi-*) token。')
      if (tune) lines.push('注意：这个风格正是用户启用的方案，上面的主色/圆角已替换为用户调好的值；圆角写进 token 数值，密度（间距 ×' + tune.density + '）需要你自己在 padding/gap 上按倍率换算或用 calc(... * ' + tune.density + ')。')
      if (scheme && scheme.baseStyleId === k.id && scheme.mode !== 'default') {
        lines.push('另外：用户还调了控件级覆盖与（可能的）边框/字体/颜色扩展 —— 用 lifiui_scaffold 生成即可自动写进 controls.css 与 client.js，或让插件声明样式接口（part=skin）由运行时皮肤覆盖。')
      }
      return lines.join('\n')
    })
    .join('\n\n')
}

function generateCss(kit, tune) {
  const k = tunedKit(kit, tune)
  const keys = Object.keys(k.light)
  const varName = (key) => {
    if (key === 'fontSans') return '--lifi-font-sans'
    if (key === 'fontDisplay') return '--lifi-font-display'
    if (key === 'fontMono') return '--lifi-font-mono'
    return '--lifi-' + key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
  }
  const out = [`/* dsh-lifiui · ${kit.id} (${kit.name}) */`]
  for (const theme of ['light', 'dark']) {
    out.push(`.lifi[data-style="${kit.id}"][data-theme="${theme}"] {`)
    for (const key of keys) out.push(`  ${varName(key)}: ${k[theme][key]};`)
    out.push('}')
  }
  return out.join('\n')
}

function slotsText() {
  const lines = ['# DSH 客户端插槽速查（0.3.x 实测）', '', '| 插槽 | 位置 | 说明 |', '| --- | --- | --- |']
  for (const s of SLOTS) lines.push(`| \`${s.name}\` | ${s.where} | ${s.note} |`)
  lines.push('', '注册方式：', '```js', 'ctx.slots.inject(\'settings.section\', () => ctx.slots.register({ name: \'settings.section\', id: \'my-plugin\', order: 80, label: () => \'我的插件\', inject: () => ({}) }, Page))', '```', '', '注意：id 要带自己的前缀；label 是返回字符串的函数；组件收到 props（含注册时 inject 返回的键）。')
  return lines.join('\n')
}

function snippetsText() {
  return ['# 代码骨架', '', '## client.js（客户端半 · settings.section 页面）', '```js', CLIENT_SKELETON.trim(), '```', '', '## index.js（宿主半 · 注册一个工具）', '```js', HOST_SKELETON.trim(), '```'].join('\n')
}

function schemeText(scheme) {
  const lines = ['# 当前启用方案（用户预设）', '', craftSchemeSummary(scheme, CONTROLS, KITS), '']
  lines.push(
    '模式说明：',
    '- 插件默认：只用主题（含主色 / 圆角倍率 / 密度），控件覆盖不生效。',
    '- 简单自定义：+ 方案级边框倍率 / 字体等比，+ 控件级 圆角 / 边框厚度 / 字体等比。',
    '- 完全自定义：+ 控件级 专属样式（各控件专属选项，如热力图点阵可换图片）/ 边框色 / 阴影 / 字号 / 文字色 / 底色 / 主色 / 文字透明度 / 整体透明度 / 背景图 / 图片；+ 方案级页面底色 / 卡片底色 / 文字色 / 页面背景图。',
    '',
    '让 DSH 做插件时严格按它走：',
    '1. 调 `lifiui_scaffold` 且不传 style —— 自动用启用方案的风格 + 控件级覆盖生成（controls.css、client.js 的 lifi-ctl 类、data-lifi-skin、package.json 的 lifiui.skin）。',
    '2. 自行写代码时：控件一律用 `lifi-ctl lifi-ctl-<id>` 类名（见 part=controls），根元素加 `data-lifi-skin` + `data-theme`，并保留运行时皮肤（不需要自己写覆盖；工坊里用户再改会自动同步）。',
    '3. 需要逐项对照时看 part=controls 与 part=skin。',
  )
  return lines.join('\n')
}

function buildKitText(part, style, scheme, preset) {
  switch (part) {
    case 'preset':
      return describePreset(preset)
    case 'scheme':
      return schemeText(scheme)
    case 'controls':
      return controlsText()
    case 'skin':
      return skinGuideText()
    case 'tokens':
      return tokensText(style, scheme, preset)
    case 'rules':
      return rulesToText()
    case 'checklist':
      return checklistToText()
    case 'slots':
      return slotsText()
    case 'snippets':
      return snippetsText()
    case 'all':
      return [
        overviewText(style, scheme, preset),
        '---',
        schemeText(scheme),
        '---',
        tokensText(style, scheme, preset),
        '---',
        rulesToText(),
        '---',
        checklistToText(),
        '---',
        slotsText(),
        '---',
        snippetsText(),
        '---',
        '（控件目录 ' + CONTROLS.length + ' 项与样式接口指南较长，请分别用 part=controls / part=skin 获取。）',
      ].join('\n\n')
    default:
      return overviewText(style, scheme, preset)
  }
}

function resolveCwd(exec) {
  try {
    if (exec && exec.agent && typeof exec.agent.cwd === 'string' && exec.agent.cwd) return exec.agent.cwd
  } catch {
    /* ignore */
  }
  return process.cwd()
}

async function writeScaffold(dir, files, signal) {
  const written = []
  const skipped = []
  for (const f of files) {
    if (signal && signal.aborted) throw new Error('aborted')
    const abs = path.join(dir, f.path)
    await fs.mkdir(path.dirname(abs), { recursive: true })
    try {
      await fs.writeFile(abs, f.content, { encoding: 'utf8', flag: 'wx' })
      written.push(f.path)
    } catch (err) {
      if (err && err.code === 'EEXIST') skipped.push(f.path)
      else throw err
    }
  }
  return { written, skipped }
}

export const KIT_TOOL = {
  name: 'lifiui_kit',
  description:
    'DeepSeek Harness (dsh) 插件 UI 规范、风格范本、控件目录与样式接口。按需返回：六套 UI 风格概览（modern/retro/minimal/glass/terminal/pixel）、当前启用方案（含控件级覆盖明细）、80 个控件目录与类名（lifi-ctl-<id>）、样式接口接入指南、某套风格的 tokens.css、交互规范、自检清单、客户端插槽速查、client.js/index.js 代码骨架。为 DSH 制作或修改插件页面、设置页、交互逻辑前先调用：先取 part=scheme（或 part=overview）看用户启用的方案，控件一律用 part=controls 的类名，按 part=skin 声明样式接口，DSH 里就会自动按用户预设的主题与控件样式走。',
  parameters: {
    type: 'object',
    additionalProperties: false,
    properties: {
      part: {
        type: 'string',
        enum: PART_ENUM,
        description:
          '要取的内容：overview(风格概览，默认) / scheme(当前启用方案与控件覆盖明细) / controls(80 个控件目录与类名) / skin(样式接口接入指南) / tokens(风格 token CSS) / rules(交互规范) / checklist(自检清单) / slots(插槽速查) / snippets(代码骨架) / preset(v0.2 预设视图) / all(除控件与皮肤外的全部)',
      },
      style: { type: 'string', enum: STYLE_ENUM, description: '风格 id；缺省时：part=tokens|overview 优先用启用方案的风格（没有则 all 全部六套），其它 part 忽略。' },
    },
  },
  output: {
    schema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        part: { type: 'string' },
        style: { type: 'string' },
        text: { type: 'string' },
      },
      required: ['part', 'style', 'text'],
    },
    render: (_args, value) => [{ type: 'text', text: value.text }],
  },
  async execute(args) {
    const part = PART_ENUM.includes(args && args.part) ? args.part : 'overview'
    const preset = readPreset()
    const scheme = schemeOf()
    let style
    if (STYLE_ENUM.includes(args && args.style)) style = args.style
    else if (part === 'preset') style = preset ? preset.styleId : 'all'
    else if (scheme && (part === 'tokens' || part === 'overview' || part === 'scheme')) style = scheme.baseStyleId
    else if (preset && (part === 'tokens' || part === 'overview')) style = preset.styleId
    else style = 'all'
    return { part, style, text: buildKitText(part, style, scheme, preset) }
  },
}

export const SCAFFOLD_TOOL = {
  name: 'lifiui_scaffold',
  description:
    '按用户在插件工坊启用的方案，在目标目录生成一个最小可安装的 DeepSeek Harness 插件脚手架（package.json / cordis.patch.yml / index.js / client.js / tokens.css / controls.css / README.md）。不传 style 时自动沿用启用方案（主题 + 控件级覆盖：圆角/边框/字号/颜色/透明度/阴影/背景图/图片/控件专属选项），并写入样式接口声明（data-lifi-skin、lifi-ctl-* 类名、package.json 的 lifiui.skin）——用户在工坊再次改方案后，插件会自动同步新样式。没有方案时用 modern。已存在的文件不会被覆盖；返回写入与跳过的文件清单。生成后按 lifiui_kit(part=checklist) 自检，并用 dsh --profile <name> --dump-config 验证。',
  parameters: {
    type: 'object',
    additionalProperties: false,
    required: ['targetDir'],
    properties: {
      targetDir: { type: 'string', description: '脚手架所在目录（相对路径基于当前工作区 cwd；会在此目录下创建 <packageName>/ 子目录）' },
      packageName: { type: 'string', description: 'npm 包名，kebab-case，会自动补齐 dsh- 前缀；默认 dsh-my-plugin' },
      displayName: { type: 'string', description: '显示名（设置导航里的名字）；默认「我的插件」' },
      pageTitle: { type: 'string', description: '设置页标题；默认等于 displayName' },
      style: { type: 'string', enum: STYLE_IDS, description: 'UI 风格：modern / retro / minimal / glass / terminal / pixel；不传则用启用方案（没有则 modern）。明确传了与启用方案不同的风格时，按该风格默认值生成、不带控件覆盖。' },
      withHostTool: { type: 'boolean', description: '宿主半 index.js 是否附带示例工具（my_tool）；默认 true' },
      dryRun: { type: 'boolean', description: '只列文件清单不落盘；默认 false' },
    },
  },
  output: {
    schema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        ok: { type: 'boolean' },
        dir: { type: 'string' },
        packageName: { type: 'string' },
        style: { type: 'string' },
        presetApplied: { type: 'boolean' },
        schemeApplied: { type: 'boolean' },
        schemeName: { type: 'string' },
        mode: { type: 'string' },
        dryRun: { type: 'boolean' },
        files: { type: 'array', items: { type: 'string' } },
        written: { type: 'array', items: { type: 'string' } },
        skipped: { type: 'array', items: { type: 'string' } },
        error: { type: 'string' },
      },
      required: ['ok', 'dir', 'packageName', 'style', 'presetApplied', 'schemeApplied', 'schemeName', 'mode', 'dryRun', 'files', 'written', 'skipped'],
    },
    render: (_args, value) => {
      if (!value.ok) return [{ type: 'text', text: '脚手架生成失败：' + (value.error || 'unknown error') }]
      const lines = [
        value.dryRun ? '（dryRun，未写入）' : '脚手架已生成：' + value.dir,
        '包名：' + value.packageName + ' · 风格：' + value.style + (value.presetApplied ? ' · 已套用用户方案「' + value.schemeName + '」（' + value.mode + '），主题与控件覆盖已写进 tokens.css / controls.css / client.js' : ' · 未套用方案（风格默认值）'),
        '样式接口：根元素带 data-lifi-skin，控件带 lifi-ctl lifi-ctl-<id>，package.json 已声明 lifiui.skin —— 用户之后在工坊改方案会自动同步。',
        '文件：' + value.files.join(', '),
      ]
      if (value.written.length) lines.push('已写入：' + value.written.join(', '))
      if (value.skipped.length) lines.push('已存在而跳过：' + value.skipped.join(', '))
      lines.push('下一步：dsh plugin --profile web add ' + value.dir + ' && dsh --profile web --dump-config | grep ' + value.packageName)
      return [{ type: 'text', text: lines.join('\n') }]
    },
  },
  async execute(args, exec) {
    const cwd = resolveCwd(exec)
    const targetDir = String((args && args.targetDir) || '').trim()
    const preset = readPreset()
    const scheme = schemeOf()
    const requestedStyle = STYLE_IDS.includes(args && args.style) ? args.style : null
    const style = requestedStyle || (scheme ? scheme.baseStyleId : (preset && preset.styleId) || 'modern')
    const schemeForBuild = scheme && scheme.baseStyleId === style ? scheme : null
    const schemeTune = schemeForBuild
      ? { accent: schemeForBuild.accent || null, radiusScale: schemeForBuild.radiusScale, density: schemeForBuild.density, theme: schemeForBuild.theme }
      : null
    const presetTune = tuningFor(preset, style)
    const tune = schemeTune || presetTune
    const presetApplied = !!(schemeForBuild || presetTune)
    const schemeApplied = !!(schemeForBuild && craftHasSchemeOverrides(schemeForBuild))
    const schemeName = schemeForBuild ? schemeForBuild.name : '—'
    const mode = schemeForBuild ? CRAFT_MODE_LABEL[schemeForBuild.mode] || schemeForBuild.mode : '插件默认'
    if (!targetDir) {
      return { ok: false, dir: '', packageName: '', style, presetApplied, schemeApplied, schemeName, mode, dryRun: false, files: [], written: [], skipped: [], error: 'targetDir 不能为空' }
    }
    const dir = path.resolve(cwd, targetDir)
    if (dir === path.parse(dir).root) {
      return { ok: false, dir, packageName: '', style, presetApplied, schemeApplied, schemeName, mode, dryRun: false, files: [], written: [], skipped: [], error: '拒绝写入文件系统根目录，请指定具体子目录' }
    }
    const files = buildScaffoldFiles(
      {
        pkgName: args.packageName || 'dsh-my-plugin',
        displayName: args.displayName || '我的插件',
        pageTitle: args.pageTitle || args.displayName || '我的插件设置',
        styleId: style,
        withHostTool: args.withHostTool !== false,
        scheme: schemeForBuild,
      },
      KITS,
      tune,
      { controls: CONTROLS },
    )
    const packageName = files[0].path.split('/')[0]
    const baseResult = { ok: true, dir, packageName, style, presetApplied, schemeApplied, schemeName, mode, dryRun: !!args.dryRun, files: files.map((f) => f.path), written: [], skipped: [] }
    if (args.dryRun) return baseResult
    try {
      const { written, skipped } = await writeScaffold(dir, files, exec && exec.signal)
      return { ...baseResult, written, skipped }
    } catch (err) {
      return { ...baseResult, ok: false, error: String((err && err.message) || err) }
    }
  },
}

export function registerTools(ctx, log) {
  ctx.effect(() => ctx.tools.register(KIT_TOOL), 'dsh-lifiui: tool lifiui_kit')
  ctx.effect(() => ctx.tools.register(SCAFFOLD_TOOL), 'dsh-lifiui: tool lifiui_scaffold')
  log('info', 'tools registered: lifiui_kit, lifiui_scaffold')
}

export { RULES, CHECKLIST, SLOTS }