#!/usr/bin/env node
/**
 * dsh-lifiui — 交付前静态校验（零依赖）
 *   node scripts/validate.mjs
 * 检查：清单字段、入口与导出、客户端工厂格式与零外链、Skill frontmatter、构建产物齐全、zip 条目。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { CONTROLS, CONTROL_GROUPS } from '../lib/controls.js'
import { GALLERY } from '../lib/gallery.js'
import { KITS, STYLE_IDS } from '../lib/kits.js'
import { CRAFT_THEME_CTRL_CSS, CRAFT_THEME_PREVIEW_CSS, CRAFT_CTL_EXTRAS, CRAFT_CTL_IDS, craftThemeControlsCss } from '../lib/skin.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const errors = []
const warns = []
const ok = []
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8')
const exists = (p) => fs.existsSync(path.join(ROOT, p))
const check = (cond, okMsg, errMsg) => (cond ? ok.push(okMsg) : errors.push(errMsg))

const pkg = JSON.parse(read('package.json'))
const VERSION = pkg.version

/* 1. manifest */
check(/^[a-z0-9][a-z0-9._-]*$/.test(pkg.name) && pkg.name.startsWith('dsh-'), 'package.json name is kebab-case dsh-*', 'package.json name invalid: ' + pkg.name)
check(pkg.type === 'module', 'type: module', 'package.json must set "type": "module"')
check(pkg.main === './index.js' && exists('index.js'), 'main -> index.js', 'main missing or index.js not found')
check(pkg.exports?.['.']?.default === './index.js' && pkg.exports?.['./client']?.default === './client.js', 'exports . and ./client', 'exports . / ./client wrong')
check(pkg.exports?.['./package.json'] === './package.json', 'exports ./package.json', 'exports ./package.json missing')
check(pkg.dsh?.bundle?.patch === './cordis.patch.yml' && exists('cordis.patch.yml'), 'dsh.bundle.patch declared', 'dsh.bundle.patch missing')
check(pkg.dsh?.client?.platform === 'web', 'dsh.client.platform = web', 'dsh.client.platform must be "web"')
check(!!pkg.engines?.dsh, 'engines.dsh declared', 'engines.dsh missing')
check(pkg.icon === './icon.png' && exists('icon.png'), 'icon.png present', 'icon.png missing')
for (const f of ['index.js', 'lib', 'client.js', 'cordis.patch.yml', 'icon.png', 'locale', 'skill', 'templates', 'README.md']) {
  check(pkg.files.includes(f), `files includes ${f}`, `package.json files[] missing ${f}`)
}
for (const f of pkg.files) check(exists(f), `files entry exists: ${f}`, `files entry missing on disk: ${f}`)

/* 2. patch layer */
const patch = read('cordis.patch.yml')
check(patch.includes('- insert:') && patch.includes(`id: ${pkg.name}`) && new RegExp(`name: ${pkg.name}\\s*$`, 'm').test(patch), 'cordis.patch.yml rows use bare package name', 'cordis.patch.yml must insert a row whose id and name are the bare package name')

/* 3. client bundle */
const client = read('client.js')
check(client.startsWith('// dsh-lifiui') && client.includes('window.__ModuleLoader__.load('), 'client.js uses __ModuleLoader__.load factory', 'client.js missing __ModuleLoader__.load')
check(client.includes(`id: '${pkg.name}'`), 'client module id matches package name', 'client module id mismatch')
check(client.includes('settings.section'), 'client registers settings.section', 'client missing settings.section registration')
check(!/https?:\/\//.test(client), 'client.js has no external URLs', 'client.js references external URL')
check(!/\bimport\s+.*from\s+['"](?!react)/.test(client), 'client.js has no bare imports', 'client.js contains unexpected import statement')
const cssCount = (client.match(/--lifi-shell-brand/g) || []).length
check(cssCount >= 1, 'studio CSS inlined in client.js', 'studio CSS not found in client.js')

/* 3.5 v0.3.0：方案 / 控件皮肤 / 样式接口 */
check(CONTROLS.length >= 60 && CONTROLS.length <= 120, `control catalog has ${CONTROLS.length} controls`, `control catalog size unexpected: ${CONTROLS.length}`)
check(CONTROL_GROUPS.length >= 6, `control catalog has ${CONTROL_GROUPS.length} groups`, 'control groups too few')
check(GALLERY.length >= 7, `built-in workshop gallery has ${GALLERY.length} schemes`, 'gallery too small')
{
  const ids = new Set()
  for (const c of CONTROLS) {
    if (ids.has(c.id)) errors.push('duplicate control id: ' + c.id)
    ids.add(c.id)
    if (!/^[a-z0-9][a-z0-9-]*$/.test(c.id)) errors.push('bad control id: ' + c.id)
    if (!CONTROL_GROUPS.some((g) => g.id === c.group)) errors.push(`control ${c.id} has unknown group ${c.group}`)
    if (!c.html || !c.usage || !c.desc) errors.push(`control ${c.id} missing html/usage/desc`)
  }
  ok.push(`control ids unique & well-formed (${ids.size})`)
}
for (const marker of ['data-lifi-skin', 'window.LifiUI', '.lifi-ctl-', 'dsh-lifiui-runtime', '/dsh-lifiui/workshop', 'workshop-updated']) {
  check(client.includes(marker), `client.js contains skin/workshop marker: ${marker}`, `client.js missing v0.3 marker: ${marker}`)
}
for (const f of ['lib/controls.js', 'lib/gallery.js', 'lib/workshop.js', 'lib/skin.js', 'lib/scaffold.js', 'src/skin-core.js']) {
  check(exists(f), `source/generated present: ${f}`, `missing ${f}`)
}
{
  const skin = read('lib/skin.js')
  for (const fn of ['craftNormalizeWorkshop', 'craftRuntimeSkinCss', 'craftScaffoldControlsCss', 'CRAFT_CONTROLS_BASE_CSS', 'craftScopeCss']) {
    check(skin.includes(fn), `lib/skin.js exports ${fn}`, `lib/skin.js missing ${fn}`)
  }
  const ws = read('lib/workshop.js')
  for (const fn of ['defaultWorkshop', 'readWorkshop', 'saveWorkshop', 'runtimeSkinCss', 'activeScheme', 'controlsText', 'skinGuideText']) {
    check(ws.includes(fn), `lib/workshop.js has ${fn}`, `lib/workshop.js missing ${fn}`)
  }
  const base = read('src/skin-core.js')
  const missingCtl = CONTROLS.filter((c) => !base.includes('.lifi-ctl-' + c.id)).map((c) => c.id)
  check(missingCtl.length === 0, 'every control has a .lifi-ctl-* rule in skin-core', 'controls without base CSS: ' + missingCtl.slice(0, 8).join(', '))

  /* v0.5.0：6 套主题 × 80 控件适配层 + 专属选项注册表 */
  check(STYLE_IDS.length === 6 && STYLE_IDS.includes('pixel'), 'six themes registered (incl. pixel)', 'theme list should be 6 with pixel: ' + STYLE_IDS.join(','))
  check(KITS.length === STYLE_IDS.length && new Set(STYLE_IDS).size === STYLE_IDS.length, 'kit ids unique and complete', 'kits / STYLE_IDS mismatch')
  check(CRAFT_CTL_IDS.length === CONTROLS.length && CONTROLS.every((c) => CRAFT_CTL_IDS.includes(c.id)), 'adapter control id list matches lib/controls.js', 'CRAFT_CTL_IDS differs from lib/controls.js ids')
  for (const sid of STYLE_IDS) {
    const css = CRAFT_THEME_CTRL_CSS[sid] || ''
    const missing = CONTROLS.filter((c) => !new RegExp('\\.lifi-ctl-' + c.id + '(?![a-z0-9-])').test(css)).map((c) => c.id)
    check(css.length > 2000 && missing.length === 0, `theme adapter ${sid} covers all ${CONTROLS.length} controls`, `theme adapter ${sid} missing: ${missing.slice(0, 6).join(', ')}`)
    check((CRAFT_THEME_PREVIEW_CSS[sid] || '').includes('.lifi-s-btn'), `theme preview adapter ${sid} present`, `theme preview adapter missing: ${sid}`)
    const scoped = craftThemeControlsCss(sid, '#probe')
    check(scoped.includes('#probe .lifi-ctl-button') && scoped.includes('#probe .lifi-ctl-heatmap'), `craftThemeControlsCss(${sid}) scopes rules`, `craftThemeControlsCss(${sid}) scoping broken`)
  }
  {
    const ctlIds = new Set(CONTROLS.map((c) => c.id))
    const badKeys = Object.keys(CRAFT_CTL_EXTRAS).filter((k) => !ctlIds.has(k))
    check(badKeys.length === 0, `control extras registry keys valid (${Object.keys(CRAFT_CTL_EXTRAS).length} controls)`, 'extras registry has unknown control ids: ' + badKeys.join(', '))
    const badDefs = []
    let fieldCount = 0
    for (const [cid, defs] of Object.entries(CRAFT_CTL_EXTRAS)) {
      if (!Array.isArray(defs) || !defs.length) badDefs.push(cid + ':empty')
      const seenKeys = new Set()
      for (const d of defs || []) {
        fieldCount++
        if (!d.key || !d.label || !['select', 'range', 'color', 'image', 'bool'].includes(d.type)) badDefs.push(cid + '.' + d.key + ':shape')
        if (seenKeys.has(d.key)) badDefs.push(cid + '.' + d.key + ':dup')
        seenKeys.add(d.key)
        if (d.type === 'select' && (!Array.isArray(d.options) || d.options.length < 2 || !d.options.some((o) => o.value === d.def))) badDefs.push(cid + '.' + d.key + ':options')
        if (d.type === 'range' && !(typeof d.min === 'number' && typeof d.max === 'number' && d.max > d.min && typeof d.step === 'number' && d.def >= d.min && d.def <= d.max)) badDefs.push(cid + '.' + d.key + ':range')
        if (d.type === 'bool' && typeof d.def !== 'boolean') badDefs.push(cid + '.' + d.key + ':bool')
        if (d.when && (!seenKeys.has(d.when.key) || !(d.when.key) || d.when.key === d.key)) badDefs.push(cid + '.' + d.key + ':when')
      }
    }
    check(badDefs.length === 0, `control extras registry well-formed (${Object.keys(CRAFT_CTL_EXTRAS).length} controls / ${fieldCount} options)`, 'bad extras defs: ' + badDefs.slice(0, 6).join(', '))
    const hm = (CRAFT_CTL_EXTRAS.heatmap || []).map((d) => d.key)
    check(['pattern', 'patternImage', 'cellShape', 'cellSize', 'cellGap'].every((k) => hm.includes(k)), 'heatmap offers image dot-matrix options', 'heatmap extras incomplete: ' + hm.join(','))
  }
}
{
  const tools = read('lib/tools.js')
  for (const part of ['scheme', 'controls', 'skin']) check(tools.includes(`'${part}'`), `tools expose part=${part}`, `tools missing part=${part}`)
  const http = read('lib/http.js')
  for (const route of ["'/skin.json'", "'/skin.css'", "'/workshop'", "'/workshop/import'", "'/health'"]) {
    check(http.includes(route), `http.js handles ${route}`, `http.js missing route ${route}`)
  }
}

/* 4. single-file html & previews */
const singlePath = `dist/${pkg.name}-${VERSION}-studio.html`
if (exists(singlePath)) {
  const html = read(singlePath)
  check(html.includes('var LIFI_DATA = ') && html.includes('mountStudio(root'), 'single html contains data + mount call', 'single html incomplete')
  check(!/(src|href)\s*=\s*["']https?:\/\//.test(html) && !/<link[^>]+stylesheet/i.test(html) && !/<script[^>]+src=/i.test(html), 'single html is zero-external-link (inline css/js)', 'single html has external reference')
  const kb = Math.round(Buffer.byteLength(html) / 1024)
  ok.push(`single html size ≈ ${kb} KB`)
  if (kb > 900) warns.push(`single html is ${kb} KB (> 900 KB)`)
} else errors.push('missing ' + singlePath + ' — run node scripts/build.mjs')

for (const id of STYLE_IDS) {
  const p = `templates/${id}/preview.html`
  check(exists(p), `preview exists: ${id}`, 'missing ' + p)
  if (exists(p)) {
    const h = read(p)
    check(!/(src|href)\s*=\s*["']https?:\/\//.test(h), `preview ${id} zero external links`, `preview ${id} has external reference`)
    check(h.includes(`"initialStyle":"${id}"`), `preview ${id} pre-selects its style`, `preview ${id} initialStyle mismatch`)
  }
  check(exists(`skill/dsh-lifiui/assets/tokens/${id}.css`), `skill asset tokens/${id}.css`, `missing skill asset tokens/${id}.css`)
  check(exists(`skill/dsh-lifiui/assets/preview/${id}.html`), `skill asset preview/${id}.html`, `missing skill asset preview/${id}.html`)
}

/* 5. skill */
const skillRaw = read('skill/dsh-lifiui/SKILL.md')
const fm = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(skillRaw)
check(!!fm, 'SKILL.md has frontmatter', 'SKILL.md frontmatter missing')
if (fm) {
  const fields = Object.fromEntries(fm[1].split(/\r?\n/).map((l) => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()] }))
  check(fields.name === 'dsh-lifiui', 'skill name = dsh-lifiui', 'skill name mismatch: ' + fields.name)
  check((fields.description || '').length >= 60, 'skill description present', 'skill description too short')
  check((fields.whenToUse || '').length >= 20, 'skill whenToUse present', 'skill whenToUse missing')
}
const REFS = ['plugin-anatomy.md', 'slots-and-services.md', 'ui-styles.md', 'interaction-spec.md', 'checklists.md', 'style-interface.md', 'control-catalog.md']
for (const ref of REFS) {
  check(exists('skill/dsh-lifiui/references/' + ref), `skill reference ${ref}`, 'missing skill reference ' + ref)
}
check((skillRaw.match(/references\/([a-z-]+\.md)/g) || []).length >= REFS.length, 'SKILL.md links all references', 'SKILL.md does not link all references')
for (const ref of REFS) {
  check(skillRaw.includes('references/' + ref), `SKILL.md mentions references/${ref}`, `SKILL.md missing mention of references/${ref}`)
}
{
  const cat = read('skill/dsh-lifiui/references/control-catalog.md')
  check(cat.includes(`# 控件目录（${CONTROLS.length} 个`), 'control-catalog.md is up to date with lib/controls.js', 'control-catalog.md out of date — run node scripts/build.mjs')
  const miss = CONTROLS.filter((c) => !cat.includes('`lifi-ctl-' + c.id + '`') && !cat.includes('`.lifi-ctl-' + c.id + '`'))
  check(miss.length === 0, 'control-catalog.md lists every control', 'control-catalog.md missing controls: ' + miss.slice(0, 6).map((c) => c.id).join(', '))
  for (const marker of ['borderColor', '`shadow`', '专属选项', 'patternImage', 'craftThemeControlsCss']) {
    check(cat.includes(marker), `control-catalog.md documents ${marker}`, `control-catalog.md missing ${marker}`)
  }
  const guide = read('skill/dsh-lifiui/references/style-interface.md')
  for (const marker of ['data-lifi-skin', 'lifi-ctl-', 'LifiUI', 'workshop-updated', '/skin.css', '/skin.json', 'borderColor', 'patternImage', 'pixel']) {
    check(guide.includes(marker), `style-interface.md documents ${marker}`, `style-interface.md missing ${marker}`)
  }
}

/* 6. zips */
/* 6b. v0.3.0 回归护栏（真实 DSH 宿主沙箱实测暴露的三处问题） */
check(read('src/studio-dom.js').includes('data-ctl-save'), '控件定制页自带「保存并启用」按钮 (data-ctl-save)', 'controls tab save button missing')
check(/@container \(max-width: 900px\)[\s\S]*?\.lifi-ctl-group \{[^}]*max-height: 188px/.test(read('src/studio.css')), '窄容器（宿主设置弹窗）下控件目录限高、内部滚动', 'narrow-container catalog max-height rule missing')
check(exists('test/e2e_dsh_host.py'), '真实 DSH 宿主沙箱验收脚本存在', 'test/e2e_dsh_host.py missing')
check(exists('test/e2e_dsh_host.py') && read('test/e2e_dsh_host.py').includes('[data-ctl-save]'), '宿主验收脚本通过控件页保存按钮保存', 'e2e_dsh_host.py not using [data-ctl-save]')

const zipPath = `dist/${pkg.name}-${VERSION}.zip`
const skillZipPath = `dist/${pkg.name}-${VERSION}-skill.zip`
check(exists(zipPath), 'plugin zip exists', 'missing ' + zipPath)
check(exists(skillZipPath), 'skill zip exists', 'missing ' + skillZipPath)
for (const zp of [zipPath, skillZipPath]) {
  if (!exists(zp)) continue
  try {
    const out = execFileSync('unzip', ['-t', path.join(ROOT, zp)], { encoding: 'utf8' })
    check(/No errors detected/.test(out), `zip integrity ok: ${zp}`, `zip integrity failed: ${zp}`)
    const list = execFileSync('unzip', ['-Z1', path.join(ROOT, zp)], { encoding: 'utf8' }).trim().split('\n')
    if (zp === zipPath) {
      for (const need of ['package.json', 'client.js', 'index.js', 'cordis.patch.yml', 'lib/controls.js', 'lib/workshop.js', 'lib/skin.js', 'lib/gallery.js', 'skill/dsh-lifiui/SKILL.md', 'skill/dsh-lifiui/references/style-interface.md', 'skill/dsh-lifiui/references/control-catalog.md']) {
        check(list.some((n) => n.endsWith('dsh-lifiui/' + need)), `plugin zip contains ${need}`, `plugin zip missing ${need}`)
      }
      check(!list.some((n) => n.includes('node_modules/') || n.includes('/dist/')), 'plugin zip excludes node_modules & dist', 'plugin zip contains node_modules or dist')
    } else {
      check(list.includes('skill/dsh-lifiui/SKILL.md'), 'skill zip root is skill/dsh-lifiui/', 'skill zip layout unexpected')
    }
  } catch (err) {
    if (err && err.code === 'ENOENT') warns.push('unzip not found — skipped zip integrity for ' + zp)
    else errors.push('zip check failed: ' + zp + ' ' + String(err.message).slice(0, 120))
  }
}

/* 7. version consistency */
check(pkg.version === VERSION && read('client.js').includes(`"version":"${VERSION}"`), 'version consistent across package.json / client.js', 'version mismatch between package.json and generated client.js')
if (exists('README.md')) check(read('README.md').includes(VERSION), 'README mentions version ' + VERSION, 'README does not mention version ' + VERSION)
else errors.push('README.md missing')

/* summary */
console.log(`dsh-lifiui v${VERSION} — validate\n`)
console.log(`✓ ${ok.length} checks passed`)
for (const w of warns) console.log('! ' + w)
if (errors.length) {
  console.log(`\n✗ ${errors.length} problem(s):`)
  for (const e of errors) console.log('  - ' + e)
  process.exit(1)
}
console.log('\nAll static checks passed.')