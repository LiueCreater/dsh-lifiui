/**
 * dsh-lifiui — 插件工坊 UI 逻辑（纯 DOM，无 React、无依赖）
 * 同一份代码同时用于：DSH 客户端插件页面（client.js 内联）与独立单文件 HTML。
 *
 * 注入到本作用域的全局：DATA（kits/rules/checklist/tokenKeys/snippets/controls/gallery/modes/version）、
 *   skin-core（craft* 函数）、buildScaffoldFiles、makeStoreZip。
 *
 * tabs: styles(风格范本) / controls(控件定制) / workshop(创意工坊) / rules(交互规范) / checklist(自检清单) / export(导出脚手架)
 */

function mountStudio(root, options) {
  options = options || {}
  var DATA = options.data
  var storageKey = options.storageKey || 'dsh-lifiui:v1'
  var kitList = DATA.kits
  var tokenKeys = DATA.tokenKeys
  var ctlList = (DATA.controls && DATA.controls.list) || []
  var ctlGroups = (DATA.controls && DATA.controls.groups) || []
  var gallery = DATA.gallery || []
  var modes = DATA.modes || [{ id: 'default', name: '插件默认' }, { id: 'simple', name: '简单自定义' }, { id: 'full', name: '完全自定义' }]
  var MODE_LABEL = {}
  modes.forEach(function (m) { MODE_LABEL[m.id] = m.name })
  var timers = []
  var hostMode = !!options.host           // 在 DSH 里运行（client.js）时为 true：方案库读写宿主
  var API_BASE = '/dsh-lifiui'
  var WORKSHOP_STORAGE_KEY = 'dsh-lifiui:workshop'
  var workshop = { version: 1, activeId: '', updatedAt: '', schemes: [] }
  var wsNote = ''
  var schemeMsg = ''
  var schemeMsgKind = ''
  var wsDeleteArm = ''

  function later(fn, ms) {
    var id = setTimeout(fn, ms)
    timers.push(id)
    return id
  }
  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)) }
  function kitOf(id) {
    for (var i = 0; i < kitList.length; i++) if (kitList[i].id === id) return kitList[i]
    return kitList[0]
  }
  function ctlOf(id) {
    for (var i = 0; i < ctlList.length; i++) if (ctlList[i].id === id) return ctlList[i]
    return ctlList[0] || null
  }
  function cssVar(key) {
    if (key === 'fontSans') return '--lifi-font-sans'
    if (key === 'fontDisplay') return '--lifi-font-display'
    if (key === 'fontMono') return '--lifi-font-mono'
    return '--lifi-' + key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
  }
  function parseHex(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''))
    if (!m) return null
    var n = parseInt(m[1], 16)
    return [n >> 16 & 255, n >> 8 & 255, n & 255]
  }
  function luminance(rgb) {
    var a = rgb.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) })
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]
  }
  function onAccentFor(hex) {
    var rgb = parseHex(hex)
    if (!rgb) return '#ffffff'
    return luminance(rgb) > 0.42 ? '#0b1020' : '#ffffff'
  }
  function accentOf(kit, theme) {
    return state.accent || kit[theme].accent
  }

  /* ------------------------------ state ------------------------------ */
  var state = {
    tab: options.initialTab || 'styles',
    // 当前编辑方案（主题级 + 扩展）
    schemeId: 'default',
    schemeName: '我的预设',
    schemeCreatedAt: '',
    mode: 'default',
    styleId: options.initialStyle || 'modern',
    theme: 'light',
    accent: null,
    radiusScale: 1,
    density: 1,
    borderScale: 1,
    fontScale: 1,
    surfaceColor: null,
    bgColor: null,
    textColor: null,
    bgImage: null,
    controls: {},
    // 控件定制页
    ctlSelected: 'button',
    ctlQuery: '',
    ctlTheme: 'light',
    // 其它
    codeTab: 'css',
    checklist: {},
    exp: { pkgName: 'dsh-my-plugin', displayName: '我的插件', pageTitle: '我的插件设置', styleId: '', withHostTool: true },
  }
  try {
    var saved = JSON.parse((options.storage && options.storage.getItem(storageKey)) || 'null')
    if (saved && typeof saved === 'object') {
      if (saved.styleId && DATA.kits.some(function (k) { return k.id === saved.styleId })) state.styleId = saved.styleId
      if (saved.theme === 'dark' || saved.theme === 'light') state.theme = saved.theme
      if (typeof saved.accent === 'string' || saved.accent === null) state.accent = saved.accent || null
      if (typeof saved.radiusScale === 'number' && isFinite(saved.radiusScale)) state.radiusScale = saved.radiusScale
      if (typeof saved.density === 'number' && isFinite(saved.density)) state.density = saved.density
      if (typeof saved.borderScale === 'number' && isFinite(saved.borderScale)) state.borderScale = saved.borderScale
      if (typeof saved.fontScale === 'number' && isFinite(saved.fontScale)) state.fontScale = saved.fontScale
      if (saved.surfaceColor !== undefined) state.surfaceColor = saved.surfaceColor || null
      if (saved.bgColor !== undefined) state.bgColor = saved.bgColor || null
      if (saved.textColor !== undefined) state.textColor = saved.textColor || null
      if (saved.bgImage !== undefined) state.bgImage = saved.bgImage || null
      if (saved.mode && MODE_LABEL[saved.mode]) state.mode = saved.mode
      if (typeof saved.schemeId === 'string' && saved.schemeId) state.schemeId = saved.schemeId
      if (typeof saved.schemeName === 'string' && saved.schemeName) state.schemeName = saved.schemeName
      if (typeof saved.schemeCreatedAt === 'string') state.schemeCreatedAt = saved.schemeCreatedAt
      if (saved.controls && typeof saved.controls === 'object') state.controls = saved.controls
      if (typeof saved.ctlSelected === 'string' && ctlOf(saved.ctlSelected)) state.ctlSelected = saved.ctlSelected
      if (saved.ctlTheme === 'dark' || saved.ctlTheme === 'light') state.ctlTheme = saved.ctlTheme
      if (saved.checklist && typeof saved.checklist === 'object') state.checklist = saved.checklist
      if (saved.exp && typeof saved.exp === 'object') {
        for (var k in state.exp) if (saved.exp[k] !== undefined) state.exp[k] = saved.exp[k]
      }
    }
  } catch (e) { /* ignore corrupt storage */ }
  if (!state.exp.styleId) state.exp.styleId = state.styleId
  if (!ctlOf(state.ctlSelected)) state.ctlSelected = ctlList[0] ? ctlList[0].id : ''

  function persist() {
    try { options.storage && options.storage.setItem(storageKey, JSON.stringify(state)) } catch (e) {}
  }

  /* ------------------------------ scheme helpers ------------------------------ */
  function currentScheme() {
    return {
      id: state.schemeId || 'default',
      name: state.schemeName || '我的预设',
      mode: state.mode,
      baseStyleId: state.styleId,
      theme: state.theme,
      accent: state.accent || null,
      radiusScale: state.radiusScale,
      borderScale: state.borderScale,
      fontScale: state.fontScale,
      density: state.density,
      surfaceColor: state.surfaceColor || null,
      bgColor: state.bgColor || null,
      textColor: state.textColor || null,
      bgImage: state.bgImage ? { src: state.bgImage.src, fit: state.bgImage.fit === 'contain' ? 'contain' : 'cover' } : null,
      controls: clone(state.controls || {}),
      createdAt: state.schemeCreatedAt || '',
      updatedAt: new Date().toISOString(),
    }
  }
  function applySchemeToState(s) {
    if (!s) return
    state.schemeId = s.id
    state.schemeName = s.name
    state.schemeCreatedAt = s.createdAt || ''
    state.mode = s.mode || 'default'
    state.styleId = s.baseStyleId || 'modern'
    state.theme = s.theme === 'dark' ? 'dark' : 'light'
    state.accent = s.accent || null
    state.radiusScale = typeof s.radiusScale === 'number' ? s.radiusScale : 1
    state.borderScale = typeof s.borderScale === 'number' ? s.borderScale : 1
    state.fontScale = typeof s.fontScale === 'number' ? s.fontScale : 1
    state.density = typeof s.density === 'number' ? s.density : 1
    state.surfaceColor = s.surfaceColor || null
    state.bgColor = s.bgColor || null
    state.textColor = s.textColor || null
    state.bgImage = s.bgImage ? { src: s.bgImage.src, fit: s.bgImage.fit } : null
    state.controls = clone(s.controls || {})
    state.exp.styleId = state.styleId
  }
  function normOpts() { return { kits: kitList, controls: ctlList } }
  function activeSchemeOf(doc) {
    if (!doc || !doc.schemes || !doc.schemes.length) return null
    for (var i = 0; i < doc.schemes.length; i++) if (doc.schemes[i].id === doc.activeId) return doc.schemes[i]
    return doc.schemes[0]
  }
  function findScheme(doc, id) {
    if (!doc) return null
    for (var i = 0; i < doc.schemes.length; i++) if (doc.schemes[i].id === id) return doc.schemes[i]
    return null
  }
  function uniqueSchemeName(doc, base) {
    var names = {}
    doc.schemes.forEach(function (s) { names[s.name] = true })
    base = String(base || '新方案').slice(0, 40)
    if (!names[base]) return base
    for (var i = 2; i < 200; i++) {
      var n = (base + ' ' + i).slice(0, 40)
      if (!names[n]) return n
    }
    return base.slice(0, 36) + ' ' + Date.now().toString(36).slice(-3)
  }
  function newId() {
    var id = craftSkinId('s')
    var doc = workshop
    for (var i = 0; i < 400; i++) {
      if (!findScheme(doc, id)) break
      id = craftSkinId('s')
    }
    return id
  }
  function schemeLine(s) {
    var kit = kitOf(s.baseStyleId)
    var bits = [kit.name, MODE_LABEL[s.mode] || s.mode, '主色 ' + (s.accent || '默认'), '圆角 ×' + Number(s.radiusScale || 1).toFixed(1), '密度 ×' + Number(s.density || 1).toFixed(2)]
    if (s.mode !== 'default') bits.push('边框 ×' + Number(s.borderScale || 1).toFixed(1), '字体 ×' + Number(s.fontScale || 1).toFixed(2))
    var n = Object.keys(s.controls || {}).length
    if (n) bits.push('控件覆盖 ' + n + ' 项')
    return bits.join(' · ')
  }

  /* ------------------------------ workshop store ------------------------------ */
  function fetchJson(method, url, body) {
    var init = { method: method, credentials: 'same-origin', cache: 'no-store', headers: { accept: 'application/json' } }
    if (body !== undefined) {
      init.headers['content-type'] = 'application/json'
      init.body = JSON.stringify(body)
    }
    return fetch(url, init).then(function (res) {
      return res.json().then(function (json) {
        if (!res.ok || !json || !json.ok) throw new Error((json && json.error) || ('HTTP ' + res.status))
        return json
      })
    })
  }
  function normalizeWorkshopDoc(raw) {
    try {
      var doc = craftNormalizeWorkshop(raw, normOpts())
      if (doc && doc.schemes && doc.schemes.length) return doc
    } catch (e) {}
    return null
  }
  function readLocalWorkshop() {
    try {
      var raw = JSON.parse((options.storage && options.storage.getItem(WORKSHOP_STORAGE_KEY)) || 'null')
      return raw ? normalizeWorkshopDoc(raw) : null
    } catch (e) {
      return null
    }
  }
  function persistWorkshop(doc) {
    var normalized = craftNormalizeWorkshop(doc, normOpts())
    if (!normalized || !normalized.schemes.length) return Promise.reject(new Error('至少保留一套方案'))
    normalized.version = 1
    normalized.updatedAt = new Date().toISOString()
    if (hostMode) {
      return fetchJson('POST', API_BASE + '/workshop', { workshop: normalized }).then(function (json) {
        workshop = json.workshop
        try { if (window.LifiUI && typeof window.LifiUI.notify === 'function') window.LifiUI.notify() } catch (e) {}
        return workshop
      })
    }
    workshop = normalized
    try { options.storage && options.storage.setItem(WORKSHOP_STORAGE_KEY, JSON.stringify(normalized)) } catch (e) {}
    return Promise.resolve(workshop)
  }
  /** 把编辑中的方案写回方案库（upsert）并启用；host 模式会 POST /workshop，standalone 写 localStorage */
  function saveEditedScheme() {
    var scheme = currentScheme()
    var doc = clone(workshop)
    var idx = -1
    for (var i = 0; i < doc.schemes.length; i++) if (doc.schemes[i].id === scheme.id) idx = i
    if (idx >= 0) doc.schemes[idx] = scheme
    else doc.schemes.push(scheme)
    doc.activeId = scheme.id
    return persistWorkshop(doc)
  }

  /* ------------------------------ shell ------------------------------ */
  root.innerHTML = [
    '<div class="lifi-app" data-lifi-app>',
    '  <div class="lifi-head">',
    '    <div>',
    '      <h1 class="lifi-h1">LiFi UI 插件工坊 <span style="font-weight:500;color:var(--lifi-shell-fg3);font-size:13px">dsh-lifiui</span></h1>',
    '      <p class="lifi-sub">给用 AI 做 DeepSeek Harness 插件的开发者：6 套主题（现代 / 复古 / 极简 / 玻璃 / 终端 / 像素）+ ' + ctlList.length + ' 个控件的样式定制（每个控件都适配全部主题），四种模式（插件默认 / 简单自定义 / 完全自定义 / 创意工坊）。保存方案后，DSH 里做插件会按你的方案走；声明了样式接口的插件会自动同步新样式。</p>',
    '    </div>',
    '    <span class="lifi-ver">v' + esc(DATA.version) + '</span>',
    '  </div>',
    '  <div class="lifi-tabs" role="tablist" aria-label="插件工坊">',
    '    <button class="lifi-tab" role="tab" data-tab="styles">风格范本</button>',
    '    <button class="lifi-tab" role="tab" data-tab="controls">控件定制</button>',
    '    <button class="lifi-tab" role="tab" data-tab="workshop">创意工坊</button>',
    '    <button class="lifi-tab" role="tab" data-tab="rules">交互规范</button>',
    '    <button class="lifi-tab" role="tab" data-tab="checklist">自检清单</button>',
    '    <button class="lifi-tab" role="tab" data-tab="export">导出脚手架</button>',
    '  </div>',
    '  <section data-panel="styles"></section>',
    '  <section data-panel="controls" hidden></section>',
    '  <section data-panel="workshop" hidden></section>',
    '  <section data-panel="rules" hidden></section>',
    '  <section data-panel="checklist" hidden></section>',
    '  <section data-panel="export" hidden></section>',
    '  <div class="lifi-crop" data-crop-modal hidden></div>',
    '  <p class="lifi-foot">DSH 插件由「宿主半（Node）+ 客户端半（浏览器工厂）+ 可选 Skill」组成。本工坊生成的页面走 <code>ctx.slots.register(\'settings.section\', …)</code>，不修改任何宿主文件；方案库位于 <code>$DSH_HOME/dsh-lifiui/workshop.json</code>。</p>',
    '</div>',
  ].join('\n')

  var app = root.querySelector('[data-lifi-app]')
  var panels = {
    styles: root.querySelector('[data-panel="styles"]'),
    controls: root.querySelector('[data-panel="controls"]'),
    workshop: root.querySelector('[data-panel="workshop"]'),
    rules: root.querySelector('[data-panel="rules"]'),
    checklist: root.querySelector('[data-panel="checklist"]'),
    export: root.querySelector('[data-panel="export"]'),
  }
  var cropModal = root.querySelector('[data-crop-modal]')

  /* 预览用动态样式（主预览的皮肤覆盖、控件定制舞台的基础皮肤+覆盖） */
  var previewSkinEl = document.createElement('style')
  previewSkinEl.setAttribute('data-lifi-preview-skin', '')
  app.appendChild(previewSkinEl)
  var ctlPreviewEl = document.createElement('style')
  ctlPreviewEl.setAttribute('data-lifi-ctl-preview', '')
  app.appendChild(ctlPreviewEl)

  /* ------------------------------ tabs ------------------------------ */
  var tabButtons = Array.prototype.slice.call(root.querySelectorAll('.lifi-tab'))
  function showTab(id) {
    if (!panels[id]) id = 'styles'
    state.tab = id
    tabButtons.forEach(function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-tab') === id ? 'true' : 'false')
    })
    Object.keys(panels).forEach(function (k) { panels[k].hidden = k !== id })
    if (id === 'controls') { renderCtlStage(); renderCtlEditor() }
    if (id === 'workshop') renderWorkshop()
  }
  tabButtons.forEach(function (b) {
    b.addEventListener('click', function () { showTab(b.getAttribute('data-tab')) })
  })

  /* =====================================================================
   * TAB 1 — 风格范本（主题 + 方案选择器 + 模式 + 配置 + 代码）
   * =================================================================== */
  panels.styles.innerHTML = [
    '<div class="lifi-styles-grid">',
    '  <div>',
    '    <div class="lifi-style-list" data-style-list></div>',
    '  </div>',
    '  <div class="lifi-main">',
    '    <div class="lifi-stage">',
    '      <div class="lifi-stage-bar"><span>实时预览 · <b data-preview-name></b></span><span data-preview-meta></span></div>',
    '      <p class="lifi-desc" data-style-desc></p>',
    '      <div class="lifi-preview lifi" data-preview></div>',
    '    </div>',
    '    <div class="lifi-config" data-config></div>',
    '    <div class="lifi-preset" data-preset-bar></div>',
    '    <div class="lifi-code">',
    '      <div class="lifi-code-bar">',
    '        <div class="lifi-code-tabs" data-code-tabs>',
    '          <button class="lifi-code-tab" data-code="css" role="tab">tokens.css</button>',
    '          <button class="lifi-code-tab" data-code="controls" role="tab">controls.css</button>',
    '          <button class="lifi-code-tab" data-code="json" role="tab">tokens.json</button>',
    '          <button class="lifi-code-tab" data-code="client" role="tab">client.js 骨架</button>',
    '        </div>',
    '        <button class="lifi-btn" data-copy>复制</button>',
    '      </div>',
    '      <pre class="lifi-pre" data-code-pre></pre>',
    '    </div>',
    '  </div>',
    '</div>',
  ].join('\n')

  var styleListEl = panels.styles.querySelector('[data-style-list]')
  var previewEl = panels.styles.querySelector('[data-preview]')
  var configEl = panels.styles.querySelector('[data-config]')
  var schemeBarEl = panels.styles.querySelector('[data-preset-bar]')
  var codePre = panels.styles.querySelector('[data-code-pre]')
  var copyBtn = panels.styles.querySelector('[data-copy]')
  var codeTabs = Array.prototype.slice.call(panels.styles.querySelectorAll('.lifi-code-tab'))

  /* ---------- 方案条：方案选择 + 模式切换 + 保存并启用 + 新建 ---------- */
  function renderSchemeBar(msg, kind) {
    if (msg !== undefined) { schemeMsg = msg; schemeMsgKind = kind || '' }
    if (!schemeBarEl) return
    var editing = findScheme(workshop, state.schemeId)
    var active = activeSchemeOf(workshop)
    var info
    if (hostMode) {
      info = active
        ? '当前启用：<b>' + esc(active.name) + '</b>（' + esc(MODE_LABEL[active.mode] || active.mode) + '）· 正在编辑：<b>' + esc(state.schemeName) + '</b>（' + esc(MODE_LABEL[state.mode] || state.mode) + '）' + (editing ? '' : ' · 新方案（未保存）') + '。保存后 DSH 里的模型做插件会自动按它走。'
        : '还没有启用任何方案。'
    } else {
      info = active
        ? '单文件版：方案保存在浏览器本地。当前启用：<b>' + esc(active.name) + '</b>（' + esc(MODE_LABEL[active.mode] || active.mode) + '）· 正在编辑：<b>' + esc(state.schemeName) + '</b>（' + esc(MODE_LABEL[state.mode] || state.mode) + '）。导出的 ZIP 会带上正在编辑的方案。'
        : '单文件版：方案保存在浏览器本地。'
    }
    var opts = workshop.schemes.map(function (s) {
      return '<option value="' + esc(s.id) + '"' + (s.id === state.schemeId ? ' selected' : '') + '>' + esc(s.name) + ' · ' + esc(MODE_LABEL[s.mode] || s.mode) + (s.id === workshop.activeId ? ' ✓' : '') + '</option>'
    }).join('')
    if (!editing) opts += '<option value="' + esc(state.schemeId) + '" selected>' + esc(state.schemeName) + ' · ' + esc(MODE_LABEL[state.mode] || state.mode) + '（未保存）</option>'
    var hostOn = !!(workshop.hostSkin && workshop.hostSkin.enabled)
    schemeBarEl.innerHTML = '<div class="lifi-preset-row">' +
      '<div class="lifi-preset-info"><b>我的方案</b><span class="lifi-preset-sub">' + info + '</span>' +
      '<p class="lifi-msg' + (schemeMsgKind === 'ok' ? ' is-ok' : schemeMsgKind === 'error' ? ' is-error' : '') + '" data-scheme-msg data-preset-msg role="status">' + esc(schemeMsg || '') + '</p></div>' +
      '<div class="lifi-preset-actions">' +
      '<select class="lifi-ws-select" data-scheme-select aria-label="当前编辑方案">' + opts + '</select>' +
      '<label class="lifi-host-toggle" title="实验功能：把当前启用方案的主题（主色、圆角、字体、阴影、背景纹样）写到 DSH 宿主的 --dsw-* 主题 token 上，连宿主的设置页 / 对话界面一起换肤；深浅色跟随 DSH 自己的外观设置。取消勾选立即还原。"><input type="checkbox" data-host-skin' + (hostOn ? ' checked' : '') + '> <span>DSH 宿主换肤 <span class="lifi-mini-tag">实验</span></span></label>' +
      '<div class="lifi-seg" data-mode-seg role="group" aria-label="方案模式">' +
      modes.map(function (m) {
        return '<button class="lifi-seg-btn" type="button" data-mode-val="' + esc(m.id) + '" aria-pressed="' + (state.mode === m.id) + '">' + esc(m.name) + '</button>'
      }).join('') +
      '</div>' +
      '<button class="lifi-btn is-primary" type="button" data-scheme-save data-preset-save>保存并启用</button>' +
      '<button class="lifi-btn" type="button" data-scheme-new>新建方案</button>' +
      '</div></div>'
  }
  function schemeSelectEl() { return schemeBarEl ? schemeBarEl.querySelector('[data-scheme-select]') : null }
  if (schemeBarEl) {
    schemeBarEl.addEventListener('change', function (ev) {
      var t = ev.target
      if (t && t.hasAttribute && t.hasAttribute('data-host-skin')) {
        var docH = clone(workshop)
        docH.hostSkin = { enabled: !!t.checked }
        persistWorkshop(docH).then(function (saved) {
          workshop = saved
          var act = activeSchemeOf(workshop)
          renderSchemeBar(t.checked
            ? '宿主换肤已开启：DSH 界面已按启用方案「' + ((act && act.name) || '') + '」重绘（深浅色跟随 DSH 自己的外观设置，关闭即一键还原）。'
            : '宿主换肤已关闭：DSH 宿主样式已还原。', 'ok')
        }).catch(function (err) {
          renderSchemeBar('宿主换肤保存失败：' + ((err && err.message) || err), 'error')
        })
        return
      }
      if (t && t.hasAttribute && t.hasAttribute('data-scheme-select')) {
        var s = findScheme(workshop, t.value)
        if (s) { applySchemeToState(s); persist(); refreshAfterSchemeChange(); renderSchemeBar('已切换到方案「' + s.name + '」（未启用；点「保存并启用」后生效）', '') }
      }
    })
    schemeBarEl.addEventListener('click', function (ev) {
      var t = ev.target.closest ? ev.target : null
      if (!t) return
      var modeBtn = t.closest('[data-mode-val]')
      if (modeBtn) {
        state.mode = modeBtn.getAttribute('data-mode-val')
        persist()
        renderStage()
        renderSchemeBar()
        renderCtlEditor()
        renderCtlStage()
        renderExpFiles()
        return
      }
      if (t.closest('[data-scheme-save]')) { saveSchemeAndReport(); return }
      if (t.closest('[data-scheme-new]')) { newScheme(); return }
    })
  }
  function refreshAfterSchemeChange() {
    renderStyleList()
    renderStage()
    renderSchemeBar()
    renderCtlGroups()
    renderCtlStage()
    renderCtlEditor()
    renderWorkshop()
    syncExpInputs()
    renderExpFiles()
  }
  function saveSchemeAndReport() {
    saveEditedScheme().then(function (doc) {
      var s = findScheme(doc, state.schemeId) || activeSchemeOf(doc)
      if (s) { state.schemeName = s.name; state.schemeCreatedAt = s.createdAt }
      persist()
      renderSchemeBar('已保存并启用：「' + state.schemeName + '」' + (hostMode ? '。DSH 里让模型做插件（不指定风格）会自动按它走；声明了样式接口的插件会立即同步。' : '（浏览器本地）。导出的 ZIP 会带上它。'), 'ok')
      ctlMsg('已保存并启用：「' + state.schemeName + '」' + (hostMode ? '，声明了样式接口的插件已同步。' : ''), 'ok')
      renderStyleList()
      renderWorkshop()
      renderExpFiles()
    }).catch(function (err) {
      renderSchemeBar('保存失败：' + ((err && err.message) || err), 'error')
      ctlMsg('保存失败：' + ((err && err.message) || err), 'error')
    })
  }
  function newScheme() {
    var doc = clone(workshop)
    var scheme = currentScheme()
    scheme.id = newId()
    scheme.name = uniqueSchemeName(doc, '新方案')
    scheme.createdAt = new Date().toISOString()
    scheme.updatedAt = scheme.createdAt
    doc.schemes.push(scheme)
    persistWorkshop(doc).then(function (saved) {
      workshop = saved
      applySchemeToState(scheme)
      persist()
      refreshAfterSchemeChange()
      renderSchemeBar('已新建方案「' + scheme.name + '」。调好后点「保存并启用」生效。', 'ok')
    }).catch(function (err) {
      renderSchemeBar('新建失败：' + ((err && err.message) || err), 'error')
    })
  }

  function renderStyleList() {
    styleListEl.innerHTML = kitList.map(function (k) {
      var pressed = k.id === state.styleId
      return [
        '<button class="lifi-style-card" type="button" data-style="' + esc(k.id) + '" aria-pressed="' + (pressed ? 'true' : 'false') + '">',
        '  <span class="lifi-nm">' + esc(k.name) + ' <span class="lifi-en">' + esc(k.en) + '</span></span>',
        '  <span class="lifi-tg">' + esc(k.tagline) + '</span>',
        '  <span class="lifi-tags">' + k.tags.slice(0, 3).map(function (t) { return '<span class="lifi-mini-tag">' + esc(t) + '</span>' }).join('') + '</span>',
        '  <span class="lifi-swatch">' + k.swatch.map(function (c) { return '<i style="background:' + esc(c) + '"></i>' }).join('') + '</span>',
        '</button>',
      ].join('')
    }).join('')
  }
  styleListEl.addEventListener('click', function (ev) {
    var btn = ev.target.closest ? ev.target.closest('[data-style]') : null
    if (!btn) return
    state.styleId = btn.getAttribute('data-style')
    var kit = kitOf(state.styleId)
    state.theme = kit.defaultTheme || 'light'
    state.accent = null
    state.radiusScale = 1
    state.density = 1
    state.borderScale = 1
    state.fontScale = 1
    state.surfaceColor = null
    state.bgColor = null
    state.textColor = null
    state.bgImage = null
    state.exp.styleId = state.styleId
    persist()
    renderStyleList()
    renderStage()
    renderSchemeBar()
    renderCtlStage()
    renderCtlEditor()
    syncExpInputs()
    renderExpFiles()
  })

  function previewHtml() {
    return [
      '<div class="lifi-s-frame">',
      '  <div class="lifi-s-head">',
      '    <div>',
      '      <div class="lifi-s-kicker">示例插件 · 设置</div>',
      '      <h2 class="lifi-s-title">晨间简报</h2>',
      '      <p class="lifi-s-lead">每天早晨把待办、日程和天气合成一条摘要发给你。</p>',
      '    </div>',
      '    <div class="lifi-s-badges"><span class="lifi-s-badge is-ok lifi-ctl lifi-ctl-badge">已启用</span></div>',
      '  </div>',
      '  <div class="lifi-s-card lifi-ctl lifi-ctl-card">',
      '    <div class="lifi-s-col">',
      '      <span class="lifi-s-label">简报标题</span>',
      '      <input class="lifi-s-input lifi-ctl lifi-ctl-input" value="今天要看的三件事" aria-label="简报标题">',
      '      <span class="lifi-s-hint">出现在通知顶部，建议不超过 20 个字。</span>',
      '    </div>',
      '    <div class="lifi-s-row">',
      '      <div class="lifi-s-col" style="flex:0 1 auto">',
      '        <span class="lifi-s-label">发送时间</span>',
      '        <div class="lifi-s-seg lifi-ctl lifi-ctl-segmented" role="group" aria-label="发送时间">',
      '          <button class="lifi-s-seg-item" type="button" aria-pressed="false">07:00</button>',
      '          <button class="lifi-s-seg-item" type="button" aria-pressed="true">08:00</button>',
      '          <button class="lifi-s-seg-item" type="button" aria-pressed="false">09:00</button>',
      '        </div>',
      '      </div>',
      '      <div class="lifi-s-row" style="flex:0 1 auto;flex-wrap:nowrap">',
      '        <div>',
      '          <div class="lifi-s-label">工作日发送</div>',
      '          <div class="lifi-s-hint">周末自动跳过</div>',
      '        </div>',
      '        <button class="lifi-s-switch lifi-ctl lifi-ctl-switch" type="button" role="switch" aria-checked="true" aria-label="工作日发送"><i></i></button>',
      '      </div>',
      '    </div>',
      '    <div class="lifi-s-badges">',
      '      <span class="lifi-s-badge is-ok lifi-ctl lifi-ctl-badge">已同步</span>',
      '      <span class="lifi-s-badge is-warn lifi-ctl lifi-ctl-badge">待确认 2 项</span>',
      '      <span class="lifi-s-badge is-danger lifi-ctl lifi-ctl-badge">1 项失败</span>',
      '    </div>',
      '    <div class="lifi-s-actions">',
      '      <button class="lifi-s-btn is-primary lifi-ctl lifi-ctl-button" type="button">保存更改</button>',
      '      <button class="lifi-s-btn lifi-ctl lifi-ctl-button" type="button">预览摘要</button>',
      '      <button class="lifi-s-btn is-quiet lifi-ctl lifi-ctl-button" type="button" disabled>已停用</button>',
      '      <button class="lifi-s-btn is-danger lifi-ctl lifi-ctl-button" type="button">清空记录</button>',
      '    </div>',
      '  </div>',
      '  <div class="lifi-s-alert lifi-ctl lifi-ctl-alert"><div><b>同步失败</b>无法连接到日历服务，已保留你刚才的修改。</div><button class="lifi-s-btn lifi-ctl lifi-ctl-button" type="button">重试</button></div>',
      '  <div class="lifi-s-empty lifi-ctl lifi-ctl-empty">',
      '    <span class="lifi-s-empty-ico">＋</span>',
      '    <b>还没有任何规则</b>',
      '    <span>新建一条规则后，它会按照你设置的时间自动运行。</span>',
      '    <button class="lifi-s-btn is-primary lifi-ctl lifi-ctl-button" type="button">新建规则</button>',
      '  </div>',
      '  <div class="lifi-s-card lifi-ctl lifi-ctl-card">',
      '    <div class="lifi-s-skel lifi-ctl lifi-ctl-skeleton"><i></i><i></i><i></i></div>',
      '    <span class="lifi-s-hint">加载中：用骨架屏保住布局，避免内容跳动。</span>',
      '  </div>',
      '  <div class="lifi-s-confirm lifi-ctl lifi-ctl-dialog">',
      '    <div><b>删除规则「每日摘要」？</b><span>此操作不可撤销，历史记录也会一并清除。</span></div>',
      '    <div class="lifi-s-actions"><button class="lifi-s-btn lifi-ctl lifi-ctl-button" type="button">取消</button><button class="lifi-s-btn is-danger lifi-ctl lifi-ctl-button" type="button">删除</button></div>',
      '  </div>',
      '  <div class="lifi-s-tokens" data-tokens-row></div>',
      '</div>',
      '<div class="lifi-s-toast lifi-ctl lifi-ctl-toast" role="status">已保存</div>',
    ].join('\n')
  }

  function syncPreviewSkin() {
    var scheme = currentScheme()
    var css = craftSchemeThemeVarsCss(scheme, kitList, '.lifi-app [data-preview]') + '\n' + craftControlOverrideCss(scheme, ctlList, '.lifi-app [data-preview]')
    previewSkinEl.textContent = css
  }

  function renderStage(opts) {
    opts = opts || {}
    var kit = kitOf(state.styleId)
    previewEl.setAttribute('data-style', kit.id)
    previewEl.setAttribute('data-theme', state.theme)
    previewEl.style.setProperty('--lifi-accent', accentOf(kit, state.theme))
    previewEl.style.setProperty('--lifi-on-accent', onAccentFor(accentOf(kit, state.theme)))
    previewEl.style.setProperty('--lifi-radius-scale', String(state.radiusScale))
    previewEl.style.setProperty('--lifi-density', String(state.density))
    if (!opts.keepHtml) previewEl.innerHTML = previewHtml()
    syncPreviewSkin()
    panels.styles.querySelector('[data-preview-name]').textContent = kit.name + ' · ' + kit.en
    var meta = (state.theme === 'dark' ? '深色' : '浅色') + ' · ' + (MODE_LABEL[state.mode] || state.mode) + ' · 圆角 ×' + state.radiusScale.toFixed(1) + ' · 密度 ×' + state.density.toFixed(2)
    if (state.mode !== 'default') meta += ' · 边框 ×' + state.borderScale.toFixed(1) + ' · 字体 ×' + state.fontScale.toFixed(2)
    panels.styles.querySelector('[data-preview-meta]').textContent = meta
    panels.styles.querySelector('[data-style-desc]').innerHTML = '<b>' + esc(kit.name) + '</b>：' + esc(kit.desc) + ' <b>适合</b> ' + esc(kit.bestFor.join('、')) + '；<b>慎用</b> ' + esc(kit.avoid)
    var row = previewEl.querySelector('[data-tokens-row]')
    if (row) {
      var t = kit[state.theme]
      var items = [['accent', accentOf(kit, state.theme)], ['accent-2', t.accent2], ['text', state.textColor || t.text], ['surface', state.surfaceColor || t.surface], ['border', t.border]]
      row.innerHTML = items.map(function (p) {
        return '<span class="lifi-s-token"><i style="background:' + esc(p[1]) + '"></i>--lifi-' + esc(p[0]) + '</span>'
      }).join('')
    }
    if (!opts.keepConfig) renderConfig()
    renderCode()
  }

  previewEl.addEventListener('click', function (ev) {
    var sw = ev.target.closest ? ev.target.closest('.lifi-s-switch') : null
    if (sw) {
      sw.setAttribute('aria-checked', sw.getAttribute('aria-checked') === 'true' ? 'false' : 'true')
      return
    }
    var seg = ev.target.closest ? ev.target.closest('.lifi-s-seg-item') : null
    if (seg) {
      var group = seg.parentNode
      Array.prototype.forEach.call(group.children, function (c) { c.setAttribute('aria-pressed', c === seg ? 'true' : 'false') })
    }
  })

  function renderConfig() {
    var kit = kitOf(state.styleId)
    var theme = state.theme
    var presets = [kit.light.accent, kit.light.accent2, kit.dark.accent, '#0f766e', '#c2410c', '#7c3aed']
    var current = accentOf(kit, theme)
    var html = [
      '<div class="lifi-field"><span class="lifi-fl">预览主题</span>',
      '  <div class="lifi-seg" data-theme-seg>',
      '    <button class="lifi-seg-btn" type="button" data-theme-val="light" aria-pressed="' + (state.theme === 'light') + '">浅色</button>',
      '    <button class="lifi-seg-btn" type="button" data-theme-val="dark" aria-pressed="' + (state.theme === 'dark') + '">深色</button>',
      '  </div>',
      '</div>',
      '<div class="lifi-field"><span class="lifi-fl">主色 <output>' + esc(current) + '</output></span>',
      '  <div class="lifi-chips" data-chips>' + presets.map(function (c) {
        return '<button class="lifi-chip" type="button" title="' + esc(c) + '" data-accent="' + esc(c) + '" aria-pressed="' + (c.toLowerCase() === String(current).toLowerCase()) + '" style="background:' + esc(c) + '"></button>'
      }).join('') + '<input class="lifi-color" type="color" data-accent-picker value="' + esc(/^#[0-9a-f]{6}$/i.test(current) ? current : '#2563eb') + '" aria-label="自定义主色">'
        + ' <button class="lifi-linkbtn" type="button" data-accent-reset>恢复默认</button></div>',
      '</div>',
      '<div class="lifi-field"><label for="lifi-radius">圆角倍率 <output data-out="radius">×' + state.radiusScale.toFixed(1) + '</output></label>',
      '  <input class="lifi-range" id="lifi-radius" type="range" min="0" max="1.8" step="0.1" value="' + state.radiusScale + '" data-radius></div>',
      '<div class="lifi-field"><label for="lifi-density">密度 <output data-out="density">×' + state.density.toFixed(2) + '</output></label>',
      '  <input class="lifi-range" id="lifi-density" type="range" min="0.75" max="1.25" step="0.05" value="' + state.density + '" data-density></div>',
    ]
    if (state.mode !== 'default') {
      html.push(
        '<div class="lifi-field"><label for="lifi-border">边框倍率 <output data-out="border">×' + state.borderScale.toFixed(1) + '</output></label>',
        '  <input class="lifi-range" id="lifi-border" type="range" min="0" max="3" step="0.1" value="' + state.borderScale + '" data-border></div>',
        '<div class="lifi-field"><label for="lifi-font">字体等比 <output data-out="font">×' + state.fontScale.toFixed(2) + '</output></label>',
        '  <input class="lifi-range" id="lifi-font" type="range" min="0.75" max="1.4" step="0.05" value="' + state.fontScale + '" data-font></div>',
      )
    }
    if (state.mode === 'full') {
      function colorRow(key, label) {
        var val = state[key]
        return '<div class="lifi-field"><span class="lifi-fl">' + label + ' <output>' + esc(val || '自动') + '</output></span>' +
          '<div class="lifi-chips"><input class="lifi-color" type="color" data-cfg-color="' + key + '" value="' + esc(val || (key === 'surfaceColor' ? kit[theme].surface : key === 'bgColor' ? kit[theme].bg : kit[theme].text)) + '" aria-label="' + label + '">' +
          (val ? ' <button class="lifi-linkbtn" type="button" data-cfg-reset="' + key + '">恢复自动</button>' : '') + '</div></div>'
      }
      html.push(colorRow('surfaceColor', '卡片底色'), colorRow('bgColor', '页面底色'), colorRow('textColor', '正文色'))
      var bg = state.bgImage
      html.push(
        '<div class="lifi-field lifi-field-wide"><span class="lifi-fl">页面背景图 <output>' + (bg ? (bg.fit === 'contain' ? '完整显示' : '填充') : '无') + '</output></span>',
        '  <div class="lifi-imgrow">' + (bg ? '<span class="lifi-imgthumb" style="background-image:url(' + JSON.stringify(bg.src) + ')"></span>' : '<span class="lifi-imgthumb is-empty">无</span>') +
        '<button class="lifi-btn" type="button" data-bgimage-pick>' + (bg ? '更换图片' : '选择图片') + '</button>' +
        (bg ? '<select class="lifi-mini-select" data-bgimage-fit aria-label="背景图填充方式"><option value="cover"' + (bg.fit !== 'contain' ? ' selected' : '') + '>填充 cover</option><option value="contain"' + (bg.fit === 'contain' ? ' selected' : '') + '>完整 contain</option></select><button class="lifi-btn" type="button" data-bgimage-remove>移除</button>' : '') +
        '</div></div>',
      )
    }
    if (state.mode === 'default') {
      html.push('<p class="lifi-msg lifi-config-note">当前为<b>插件默认</b>模式：只用主题自带样式（主色 / 圆角倍率 / 密度仍可调），控件覆盖与扩展项不生效；已有设置会保留，切到「简单自定义」或「完全自定义」后恢复。</p>')
    } else if (state.mode === 'simple') {
      html.push('<p class="lifi-msg lifi-config-note">简单自定义：方案级可调边框倍率 / 字体等比；每个控件的圆角 / 边框厚度 / 字体等比请到「控件定制」页签调整。切到「完全自定义」可再调字号、颜色、透明度、背景图与图片。</p>')
    } else {
      html.push('<p class="lifi-msg lifi-config-note">完全自定义：方案级可调页面底色 / 卡片底色 / 正文色 / 页面背景图；每个控件的专属样式、字号、文字 / 主色 / 边框 / 底色、透明度、阴影、背景图与图片在「控件定制」页签调整。</p>')
    }
    configEl.innerHTML = html.join('\n')
  }

  configEl.addEventListener('click', function (ev) {
    var t = ev.target
    if (!t || !t.closest) return
    var themeBtn = t.closest('[data-theme-val]')
    if (themeBtn) { state.theme = themeBtn.getAttribute('data-theme-val'); state.ctlTheme = state.theme; persist(); renderStage(); renderCtlStage(); return }
    var chip = t.closest('[data-accent]')
    if (chip) { state.accent = chip.getAttribute('data-accent'); persist(); renderStage(); return }
    if (t.closest('[data-accent-reset]')) { state.accent = null; persist(); renderStage(); return }
    var reset = t.closest('[data-cfg-reset]')
    if (reset) { state[reset.getAttribute('data-cfg-reset')] = null; persist(); renderStage(); return }
    if (t.closest('[data-bgimage-pick]')) { pickImage('scheme-bg'); return }
    if (t.closest('[data-bgimage-remove]')) { state.bgImage = null; persist(); renderStage(); return }
  })
  configEl.addEventListener('change', function (ev) {
    var t = ev.target
    if (t.hasAttribute && t.hasAttribute('data-cfg-color')) {
      var key = t.getAttribute('data-cfg-color')
      state[key] = t.value
      persist()
      renderStage()
      return
    }
    if (t.hasAttribute && t.hasAttribute('data-bgimage-fit')) {
      if (state.bgImage) { state.bgImage.fit = t.value === 'contain' ? 'contain' : 'cover'; persist(); renderStage() }
    }
  })
  configEl.addEventListener('input', function (ev) {
    var t = ev.target
    if (t.hasAttribute && t.hasAttribute('data-accent-picker')) {
      state.accent = t.value
      persist()
      renderStage({ keepConfig: true })
      return
    }
    if (t.hasAttribute && t.hasAttribute('data-radius')) {
      state.radiusScale = parseFloat(t.value) || 0
      persist()
      renderStage({ keepConfig: true })
      return
    }
    if (t.hasAttribute && t.hasAttribute('data-density')) {
      state.density = parseFloat(t.value) || 1
      persist()
      renderStage({ keepConfig: true })
      return
    }
    if (t.hasAttribute && t.hasAttribute('data-border')) {
      state.borderScale = parseFloat(t.value) || 1
      persist()
      renderStage({ keepConfig: true })
      return
    }
    if (t.hasAttribute && t.hasAttribute('data-font')) {
      state.fontScale = parseFloat(t.value) || 1
      persist()
      renderStage({ keepConfig: true })
    }
  })

  /* ---------- code box ---------- */
  function schemeTune() {
    return { accent: state.accent || null, radiusScale: state.radiusScale, density: state.density }
  }
  function tokensCssFor(kit) {
    return craftTokensCss(kit, 'lifi', schemeTune())
  }
  function controlsCssFor() {
    return craftScaffoldControlsCss(currentScheme(), kitList, ctlList, 'lifi')
  }
  function tokensJsonFor(kit) {
    var obj = {
      id: kit.id, name: kit.name, en: kit.en, tagline: kit.tagline,
      tags: kit.tags, bestFor: kit.bestFor, avoid: kit.avoid, defaultTheme: kit.defaultTheme,
      variables: {}, themes: { light: {}, dark: {} },
    }
    tokenKeys.forEach(function (key) {
      var l = kit.light[key]
      var d = kit.dark[key]
      if (key === 'accent' && state.accent) { l = state.accent; d = state.accent }
      if (key === 'onAccent' && state.accent) { l = onAccentFor(state.accent); d = onAccentFor(state.accent) }
      obj.variables[cssVar(key)] = l
      obj.themes.light[cssVar(key)] = l
      obj.themes.dark[cssVar(key)] = d
    })
    return JSON.stringify(obj, null, 2)
  }
  function currentCode() {
    var kit = kitOf(state.styleId)
    if (state.codeTab === 'json') return tokensJsonFor(kit)
    if (state.codeTab === 'client') return DATA.snippets.client
    if (state.codeTab === 'controls') return controlsCssFor()
    return tokensCssFor(kit)
  }
  function renderCode() {
    codeTabs.forEach(function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-code') === state.codeTab ? 'true' : 'false')
    })
    codePre.textContent = currentCode()
  }
  codeTabs.forEach(function (b) {
    b.addEventListener('click', function () { state.codeTab = b.getAttribute('data-code'); renderCode() })
  })
  function flashButton(btn, text) {
    var old = btn.textContent
    btn.textContent = text
    later(function () { btn.textContent = old }, 1200)
  }
  function copyText(text, btn) {
    function fallback() {
      var ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      var ok = false
      try { ok = document.execCommand('copy') } catch (e) {}
      ta.remove()
      flashButton(btn, ok ? '已复制' : '复制失败')
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { flashButton(btn, '已复制') }, fallback)
    } else fallback()
  }
  copyBtn.addEventListener('click', function () { copyText(currentCode(), copyBtn) })

  /* =====================================================================
   * TAB 2 — 控件定制
   * =================================================================== */
  panels.controls.innerHTML = [
    '<div class="lifi-ctlpage">',
    '  <aside class="lifi-ctl-side">',
    '    <input class="lifi-ctl-search" type="search" data-ctl-search placeholder="搜索控件（名称 / id / 用途）" aria-label="搜索控件">',
    '    <div class="lifi-ctl-groups" data-ctl-groups></div>',
    '  </aside>',
    '  <div class="lifi-ctl-main">',
    '    <div class="lifi-ctl-bar">',
    '      <div class="lifi-ctl-bar-title"><b data-ctl-title></b><span data-ctl-sub></span></div>',
    '      <div class="lifi-ctl-bar-actions">',
    '        <div class="lifi-seg" data-ctl-mode-seg role="group" aria-label="方案模式"></div>',
    '        <div class="lifi-seg" data-ctl-theme-seg role="group" aria-label="预览主题">',
    '          <button class="lifi-seg-btn" type="button" data-ctl-theme="light">浅色</button>',
    '          <button class="lifi-seg-btn" type="button" data-ctl-theme="dark">深色</button>',
    '        </div>',
    '        <button class="lifi-btn is-primary" type="button" data-ctl-save>保存并启用</button>',
    '        <button class="lifi-btn" type="button" data-ctl-reset>清除该控件覆盖</button>',
    '      </div>',
    '    </div>',
    '    <div class="lifi-ctl-stage lifi" id="lifi-ctl-stage" data-style="modern" data-theme="light" data-ctl-stage></div>',
    '    <div class="lifi-ctl-editor" data-ctl-editor></div>',
    '    <p class="lifi-msg" data-ctl-msg role="status"></p>',
    '  </div>',
    '</div>',
  ].join('\n')
  var ctlSearchEl = panels.controls.querySelector('[data-ctl-search]')
  var ctlGroupsEl = panels.controls.querySelector('[data-ctl-groups]')
  var ctlStageEl = panels.controls.querySelector('[data-ctl-stage]')
  var ctlEditorEl = panels.controls.querySelector('[data-ctl-editor]')
  var ctlTitleEl = panels.controls.querySelector('[data-ctl-title]')
  var ctlSubEl = panels.controls.querySelector('[data-ctl-sub]')
  var ctlMsgEl = panels.controls.querySelector('[data-ctl-msg]')
  var ctlThemeBtns = Array.prototype.slice.call(panels.controls.querySelectorAll('[data-ctl-theme]'))

  function ctlMsg(text, kind) {
    if (!ctlMsgEl) return
    ctlMsgEl.className = 'lifi-msg' + (kind === 'ok' ? ' is-ok' : kind === 'error' ? ' is-error' : '')
    ctlMsgEl.textContent = text || ''
  }

  function renderCtlGroups() {
    var q = (state.ctlQuery || '').trim().toLowerCase()
    ctlGroupsEl.innerHTML = ctlGroups.map(function (g) {
      var list = ctlList.filter(function (c) { return c.group === g.id })
      if (q) {
        var gText = (g.name + ' ' + g.en + ' ' + (g.desc || '')).toLowerCase()
        list = list.filter(function (c) {
          return ((c.id + ' ' + c.name + ' ' + c.en + ' ' + c.usage + ' ' + c.desc).toLowerCase() + ' ' + gText).indexOf(q) >= 0
        })
      }
      if (!list.length) return ''
      return '<div class="lifi-ctl-group">' +
        '<div class="lifi-ctl-group-head"><span>' + esc(g.name) + ' · ' + esc(g.en) + '</span><em>' + list.length + '</em></div>' +
        '<div class="lifi-ctl-items">' + list.map(function (c) {
          var exN = extraDefsOf(c.id).length
          return '<button class="lifi-ctl-pick' + (c.id === state.ctlSelected ? ' is-active' : '') + '" type="button" data-ctl-pick="' + esc(c.id) + '" title="' + esc(c.desc) + '">' +
            '<span>' + esc(c.name) + '</span><code>' + esc(c.id) + '</code>' +
            (exN ? '<em class="lifi-ctl-xn" title="完全自定义里有 ' + exN + ' 项专属选项">专' + exN + '</em>' : '') +
            (state.controls[c.id] ? '<i class="lifi-ctl-dot" aria-label="已覆盖"></i>' : '') +
            '</button>'
        }).join('') + '</div></div>'
    }).join('') || '<p class="lifi-msg">没有匹配的控件。</p>'
  }
  ctlGroupsEl.addEventListener('click', function (ev) {
    var btn = ev.target.closest ? ev.target.closest('[data-ctl-pick]') : null
    if (!btn) return
    state.ctlSelected = btn.getAttribute('data-ctl-pick')
    persist()
    renderCtlGroups()
    renderCtlStage()
    renderCtlEditor()
    ctlMsg('')
  })
  if (ctlSearchEl) {
    ctlSearchEl.addEventListener('input', function () {
      state.ctlQuery = ctlSearchEl.value || ''
      renderCtlGroups()
    })
  }

  function ovOf(id) { return state.controls[id] || null }
  function setCtlField(field, value) {
    var id = state.ctlSelected
    var ov = state.controls[id] ? clone(state.controls[id]) : {}
    if (value === null || value === undefined) delete ov[field]
    else ov[field] = value
    var empty = true
    for (var k in ov) { if (ov[k] !== null && ov[k] !== undefined) { empty = false; break } }
    if (empty) delete state.controls[id]
    else state.controls[id] = ov
    persist()
  }

  function defaultRadiusPx(ctrl) {
    var kit = kitOf(state.styleId)
    var raw = kit[state.ctlTheme].radiusMd || '12px'
    var n = parseFloat(raw) || 12
    return Math.max(0, Math.round(n * state.radiusScale))
  }
  function defaultBorderPx() {
    var kit = kitOf(state.styleId)
    var n = parseFloat(kit[state.ctlTheme].borderWidth) || 1
    if (state.mode !== 'default') n = n * state.borderScale
    return Math.round(n * 10) / 10
  }

  function syncCtlPreviewSkin() {
    var scheme = currentScheme()
    ctlPreviewEl.textContent = craftScopeCss(CRAFT_CONTROLS_BASE_CSS, '#lifi-ctl-stage') + '\n' +
      craftSchemeThemeVarsCss(scheme, kitList, '#lifi-ctl-stage') + '\n' +
      '/* theme adapter: ' + state.styleId + ' */\n' +
      craftThemeControlsCss(state.styleId, '#lifi-ctl-stage') + '\n' +
      craftControlOverrideCss(scheme, ctlList, '#lifi-ctl-stage')
  }

  function renderCtlModeSeg() {
    var seg = panels.controls.querySelector('[data-ctl-mode-seg]')
    if (!seg) return
    seg.innerHTML = modes.map(function (m) {
      return '<button class="lifi-seg-btn" type="button" data-ctl-mode-val="' + esc(m.id) + '" aria-pressed="' + (state.mode === m.id) + '">' + esc(m.name) + '</button>'
    }).join('')
  }

  function renderCtlStage() {
    var ctrl = ctlOf(state.ctlSelected)
    if (!ctrl) return
    renderCtlModeSeg()
    ctlStageEl.setAttribute('data-style', state.styleId)
    ctlStageEl.setAttribute('data-theme', state.ctlTheme || 'light')
    ctlStageEl.innerHTML = '<div class="lifi-ctl-stage-inner">' + ctrl.html + '</div>'
    ctlTitleEl.textContent = ctrl.name
    var flags = []
    if (ctrl.framed) flags.push('有框')
    if (ctrl.imageCapable) flags.push('可换图片')
    if (ctrl.framed && ctrl.allowBgImage === false) flags.push('不可设背景图')
    var exCount = extraDefsOf(ctrl.id).length
    if (exCount) flags.push('专属选项 ' + exCount + ' 项')
    ctlSubEl.textContent = ctrl.en + ' · lifi-ctl-' + ctrl.id + ' · 目标：' + ctrl.usage + (flags.length ? ' · ' + flags.join(' / ') : '')
    ctlThemeBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-ctl-theme') === (state.ctlTheme || 'light') ? 'true' : 'false')
    })
    syncCtlPreviewSkin()
  }

  function rangeField(field, label, min, max, step, value, autoText) {
    var ov = ovOf(state.ctlSelected) || {}
    var has = ov[field] !== undefined && ov[field] !== null
    var val = has ? ov[field] : value
    return '<div class="lifi-cf"><div class="lifi-cf-head"><label>' + esc(label) + '</label>' +
      '<span class="lifi-cf-right"><output data-ctl-out="' + field + '">' + esc(String(val)) + '</output>' +
      (has ? '<button class="lifi-linkbtn" type="button" data-ctl-auto="' + field + '">改回自动（' + esc(autoText) + '）</button>' : '<em class="lifi-cf-auto">自动 ' + esc(autoText) + '</em>') +
      '</span></div>' +
      '<input class="lifi-range" type="range" data-ctl-field="' + field + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" aria-label="' + esc(label) + '"></div>'
  }
  function colorField(field, label, current) {
    var ov = ovOf(state.ctlSelected) || {}
    var has = ov[field] !== undefined && ov[field] !== null
    var fallback = '#2563eb'
    if (field === 'bgColor') fallback = kitOf(state.styleId)[state.ctlTheme].surface || '#ffffff'
    if (field === 'textColor') fallback = kitOf(state.styleId)[state.ctlTheme].text || '#111111'
    if (field === 'accentColor') fallback = state.accent || kitOf(state.styleId)[state.ctlTheme].accent || '#2563eb'
    if (field === 'borderColor') fallback = kitOf(state.styleId)[state.ctlTheme].borderStrong || kitOf(state.styleId)[state.ctlTheme].border || '#cccccc'
    return '<div class="lifi-cf lifi-cf-inline"><label>' + esc(label) + '</label>' +
      '<input class="lifi-color" type="color" data-ctl-color="' + field + '" value="' + esc(has ? ov[field] : fallback) + '" aria-label="' + esc(label) + '">' +
      '<output>' + esc(has ? ov[field] : '自动') + '</output>' +
      (has ? '<button class="lifi-linkbtn" type="button" data-ctl-auto="' + field + '">恢复自动</button>' : '') + '</div>'
  }
  function imageField(field, label, hint) {
    var ov = ovOf(state.ctlSelected) || {}
    var img = ov[field] || null
    return '<div class="lifi-cf lifi-cf-image"><div class="lifi-cf-head"><label>' + esc(label) + '</label><em class="lifi-cf-auto">' + esc(hint) + '</em></div>' +
      '<div class="lifi-imgrow">' +
      (img ? '<span class="lifi-imgthumb" style="background-image:url(' + JSON.stringify(img.src) + ')"></span>' : '<span class="lifi-imgthumb is-empty">无图</span>') +
      '<button class="lifi-btn" type="button" data-ctl-pick-image="' + field + '">' + (img ? '更换图片' : '选择图片并裁剪') + '</button>' +
      (img ? '<select class="lifi-mini-select" data-ctl-fit="' + field + '" aria-label="' + esc(label) + '填充方式"><option value="cover"' + (img.fit !== 'contain' ? ' selected' : '') + '>填充 cover</option><option value="contain"' + (img.fit === 'contain' ? ' selected' : '') + '>完整 contain</option></select>' +
        '<button class="lifi-btn" type="button" data-ctl-clear-image="' + field + '">移除</button>' : '') +
      '</div></div>'
  }

  /* ---------- 控件专属选项（CRAFT_CTL_EXTRAS） ---------- */
  function extraDefsOf(id) {
    var reg = typeof CRAFT_CTL_EXTRAS !== 'undefined' && CRAFT_CTL_EXTRAS ? CRAFT_CTL_EXTRAS : null
    return reg && reg[id] ? reg[id] : []
  }
  function extraVisible(def, ov) {
    if (!def.when) return true
    return !!ov && ov[def.when.key] === def.when.value
  }
  function optionLabelOf(def, val) {
    for (var i = 0; i < (def.options || []).length; i++) if (def.options[i].value === val) return def.options[i].label
    return String(val)
  }
  function autoTextOf(def) {
    if (def.type === 'bool') return def.def ? '开' : '关'
    if (def.type === 'select') return optionLabelOf(def, def.def)
    if (def.type === 'image') return '与控件图片相同'
    return def.def + (def.unit || '')
  }
  function extraField(def, ov) {
    var has = ov[def.key] !== undefined && ov[def.key] !== null
    var cur = has ? ov[def.key] : ''
    var head = '<div class="lifi-cf-head"><label>' + esc(def.label) + '</label>'
    var autoTxt = autoTextOf(def)
    var reset = has ? '<button class="lifi-linkbtn" type="button" data-ctl-auto="' + esc(def.key) + '">' + (def.type === 'range' ? '改回默认（' + esc(autoTxt) + '）' : '恢复默认') + '</button>' : '<em class="lifi-cf-auto">默认 ' + esc(autoTxt) + '</em>'
    var hint = def.hint ? '<em class="lifi-cf-hint">' + esc(def.hint) + '</em>' : ''
    if (def.type === 'range') {
      return '<div class="lifi-cf lifi-cf-extra" data-extra-wrap="' + esc(def.key) + '">' + head +
        '<span class="lifi-cf-right"><output data-ctl-xout="' + esc(def.key) + '">' + esc(String(has ? ov[def.key] : def.def)) + '</output>' + reset + '</span></div>' +
        '<input class="lifi-range" type="range" data-ctl-extra="' + esc(def.key) + '" min="' + def.min + '" max="' + def.max + '" step="' + def.step + '" value="' + (has ? ov[def.key] : def.def) + '" aria-label="' + esc(def.label) + '">' + hint + '</div>'
    }
    if (def.type === 'select') {
      return '<div class="lifi-cf lifi-cf-extra" data-extra-wrap="' + esc(def.key) + '">' + head + reset + '</div>' +
        '<select class="lifi-mini-select lifi-cf-select" data-ctl-extra="' + esc(def.key) + '" aria-label="' + esc(def.label) + '">' +
        '<option value=""' + (cur === '' ? ' selected' : '') + '>自动（默认：' + esc(autoTxt) + '）</option>' +
        def.options.map(function (o) {
          return '<option value="' + esc(o.value) + '"' + (cur === o.value ? ' selected' : '') + '>' + esc(o.label) + '</option>'
        }).join('') + '</select>' + hint + '</div>'
    }
    if (def.type === 'bool') {
      return '<div class="lifi-cf lifi-cf-extra" data-extra-wrap="' + esc(def.key) + '">' + head + reset + '</div>' +
        '<select class="lifi-mini-select lifi-cf-select" data-ctl-extra="' + esc(def.key) + '" data-ctl-extra-bool="1" aria-label="' + esc(def.label) + '">' +
        '<option value=""' + (cur === '' ? ' selected' : '') + '>自动（默认：' + esc(autoTxt) + '）</option>' +
        '<option value="true"' + (cur === true ? ' selected' : '') + '>开</option>' +
        '<option value="false"' + (cur === false ? ' selected' : '') + '>关</option></select>' + hint + '</div>'
    }
    if (def.type === 'color') {
      var kt = kitOf(state.styleId)[state.ctlTheme || state.theme]
      var fb = def.key === 'chartBg' ? (kt.surface || '#ffffff') : (kt.accent || '#2563eb')
      return '<div class="lifi-cf lifi-cf-inline lifi-cf-extra" data-extra-wrap="' + esc(def.key) + '"><label>' + esc(def.label) + '</label>' +
        '<input class="lifi-color" type="color" data-ctl-color="' + esc(def.key) + '" value="' + esc(has ? ov[def.key] : fb) + '" aria-label="' + esc(def.label) + '">' +
        '<output>' + esc(has ? ov[def.key] : '自动') + '</output>' +
        (has ? '<button class="lifi-linkbtn" type="button" data-ctl-auto="' + esc(def.key) + '">恢复自动</button>' : '') + '</div>'
    }
    if (def.type === 'image') {
      return '<div class="lifi-cf-extra" data-extra-wrap="' + esc(def.key) + '">' + imageField(def.key, def.label, def.hint || '选择图片并裁剪（1:1）') + '</div>'
    }
    return ''
  }
  function shadowField() {
    var ov = ovOf(state.ctlSelected) || {}
    var has = ov.shadow !== undefined && ov.shadow !== null
    return '<div class="lifi-cf lifi-cf-extra lifi-cf-shadow"><div class="lifi-cf-head"><label>控件阴影</label>' +
      (has ? '<button class="lifi-linkbtn" type="button" data-ctl-auto="shadow">恢复自动</button>' : '<em class="lifi-cf-auto">自动（跟随主题）</em>') + '</div>' +
      '<select class="lifi-mini-select lifi-cf-select" data-ctl-extra="shadow" aria-label="控件阴影">' +
      '<option value=""' + (!has ? ' selected' : '') + '>自动（跟随主题）</option>' +
      '<option value="none"' + (ov.shadow === 'none' ? ' selected' : '') + '>无阴影（扁平）</option>' +
      '<option value="soft"' + (ov.shadow === 'soft' ? ' selected' : '') + '>柔和投影</option>' +
      '<option value="hard"' + (ov.shadow === 'hard' ? ' selected' : '') + '>硬投影（阶梯 3px）</option></select>' +
      '<em class="lifi-cf-hint">覆盖主题默认阴影：像素 / 复古风适合硬投影，极简风适合无阴影。</em></div>'
  }
  function cfSection(title, badge, hint, body) {
    return '<section class="lifi-cf-sec"><div class="lifi-cf-sec-head"><b>' + title + '</b>' +
      (badge ? '<em class="lifi-cf-sec-badge">' + esc(badge) + '</em>' : '') +
      (hint ? '<span>' + esc(hint) + '</span>' : '') + '</div>' + body + '</section>'
  }

  function renderCtlEditor() {
    var ctrl = ctlOf(state.ctlSelected)
    if (!ctrl) { ctlEditorEl.innerHTML = ''; return }
    var mode = state.mode
    if (mode === 'default') {
      var ov = ovOf(ctrl.id)
      var n = ov ? Object.keys(ov).length : 0
      ctlEditorEl.innerHTML = '<div class="lifi-ctl-nomode"><b>当前方案是「插件默认」模式</b>' +
        '<p>插件默认模式下不启用控件级覆盖（该控件' + (n ? '已保存 ' + n + ' 项覆盖，切回后恢复' : '尚未设置覆盖') + '）。共三种模式：</p>' +
        '<ul class="lifi-mode-list">' + modes.map(function (m) { return '<li><b>' + esc(m.name) + '</b>' + esc(m.desc || '') + '</li>' }).join('') + '</ul>' +
        '<div class="lifi-ctl-nomode-actions"><button class="lifi-btn is-primary" type="button" data-ctl-switch-mode="simple">切到简单自定义</button>' +
        '<button class="lifi-btn" type="button" data-ctl-switch-mode="full">切到完全自定义</button></div></div>'
      return
    }
    var ovAll = ovOf(ctrl.id) || {}
    var extras = extraDefsOf(ctrl.id)
    var html = []
    if (mode === 'simple') {
      html.push(cfSection('基础尺寸', '简单自定义', '圆角 / 边框厚度 / 字体等比', '<div class="lifi-cf-grid">' +
        rangeField('radius', '圆角', 0, 48, 1, defaultRadiusPx(ctrl), defaultRadiusPx(ctrl) + 'px') +
        rangeField('borderWidth', '边框厚度', 0, 8, 0.5, defaultBorderPx(), defaultBorderPx() + 'px') +
        rangeField('fontScale', '字体等比', 0.7, 1.5, 0.05, 1, '×1') + '</div>'))
      html.push('<p class="lifi-msg lifi-mode-tip">切到「完全自定义」可解锁：' + ctrl.name + ' 的专属样式' + (extras.length ? '（' + extras.length + ' 项）' : '') + '、字号、文字 / 主色 / 边框 / 底色、透明度、阴影、背景图与图片。</p>')
    } else {
      /* 1 · 基础尺寸（所有控件通用） */
      html.push(cfSection('① 基础尺寸', '通用', '所有控件都有的 4 个旋钮', '<div class="lifi-cf-grid">' +
        rangeField('radius', '圆角', 0, 48, 1, defaultRadiusPx(ctrl), defaultRadiusPx(ctrl) + 'px') +
        rangeField('borderWidth', '边框厚度', 0, 8, 0.5, defaultBorderPx(), defaultBorderPx() + 'px') +
        rangeField('fontScale', '字体等比', 0.7, 1.5, 0.05, 1, '×1') +
        rangeField('fontSize', '控件内字号（设置后优先于字体等比）', 9, 28, 1, 13, '13px') + '</div>'))
      /* 2 · 专属样式（仅部分控件） */
      if (extras.length) {
        var vis = extras.filter(function (d) { return extraVisible(d, ovAll) })
        html.push(cfSection('② ' + esc(ctrl.name) + ' 专属样式', extras.length + ' 项专属', '只作用于这个控件；未设置的保持主题默认',
          '<div class="lifi-cf-grid lifi-cf-grid-extra">' + vis.map(function (d) { return extraField(d, ovAll) }).join('') + '</div>'))
      } else {
        html.push('<p class="lifi-msg lifi-mode-tip">「' + esc(ctrl.name) + '」没有专属选项：外观由主题适配层 + 下方通用项（颜色 / 阴影 / 图片）决定。</p>')
      }
      /* 3 · 颜色与透明 */
      var colorBody = '<div class="lifi-cf-grid">' +
        colorField('textColor', '文字颜色') +
        rangeField('textOpacity', '文字透明度', 0, 1, 0.05, 1, '1') +
        colorField('accentColor', '控件主色（强调色）') +
        rangeField('opacity', '整体透明度', 0, 1, 0.05, 1, '1') +
        colorField('borderColor', '边框颜色') +
        (ctrl.framed ? colorField('bgColor', '底色（背景色）') : '<p class="lifi-msg lifi-cf-inline-msg">该控件不是有框控件：不提供底色。</p>') +
        '</div>'
      html.push(cfSection('③ 颜色与透明', '', '文字 / 主色 / 边框 / 底色 / 透明度', colorBody))
      /* 4 · 阴影 */
      html.push(cfSection('④ 阴影', '', '覆盖主题默认投影', '<div class="lifi-cf-grid">' + shadowField() + '</div>'))
      /* 5 · 图片与背景 */
      var imgBody = '<div class="lifi-cf-grid lifi-cf-grid-image">'
      if (ctrl.framed && ctrl.allowBgImage !== false) {
        imgBody += imageField('bgImage', '背景图（有框控件）', '可上传并裁剪图片作为控件背景')
      } else if (ctrl.framed && ctrl.allowBgImage === false) {
        imgBody += '<p class="lifi-msg">该控件属于图表类：图中的「点阵图片 / 配色」等在 ② 专属样式里设置；这里不开放背景图。</p>'
      } else {
        imgBody += '<p class="lifi-msg">该控件不是有框控件：不提供底色与背景图（仍可调圆角 / 边框厚度 / 字体 / 透明度等）。</p>'
      }
      if (ctrl.imageCapable) imgBody += imageField('image', '控件图片（' + ctrl.name + '）', '替换控件里的图片槽 .lifi-ctl-img')
      imgBody += '</div>'
      html.push(cfSection('⑤ 图片与背景', '', '上传后进入裁剪弹窗（控件图片 1:1，背景图 4:3，可切换比例）', imgBody))
    }
    html.push('<div class="lifi-ctl-batch">' +
      '<button class="lifi-btn" type="button" data-ctl-apply-all>把当前控件的「通用项」套用到全部控件</button>' +
      '<button class="lifi-btn" type="button" data-ctl-clear-all>清空全部控件覆盖</button>' +
      '<span class="lifi-msg">修改即时生效并自动暂存；专属选项不会随「套用到全部控件」复制（每个控件专属）；点本页上方「保存并启用」写进宿主方案库。</span></div>')
    ctlEditorEl.innerHTML = html.join('\n')
  }

  ctlEditorEl.addEventListener('click', function (ev) {
    var t = ev.target
    if (!t || !t.closest) return
    var autoBtn = t.closest('[data-ctl-auto]')
    if (autoBtn) { setCtlField(autoBtn.getAttribute('data-ctl-auto'), null); renderCtlGroups(); renderCtlEditor(); renderCtlStage(); return }
    var pick = t.closest('[data-ctl-pick-image]')
    if (pick) { pickImage('ct-' + pick.getAttribute('data-ctl-pick-image')); return }
    var clr = t.closest('[data-ctl-clear-image]')
    if (clr) { setCtlField(clr.getAttribute('data-ctl-clear-image'), null); renderCtlEditor(); renderCtlStage(); return }
    var sw = t.closest('[data-ctl-switch-mode]')
    if (sw) {
      state.mode = sw.getAttribute('data-ctl-switch-mode')
      persist()
      renderSchemeBar()
      renderConfig()
      renderCtlStage()
      renderCtlEditor()
      renderExpFiles()
      ctlMsg('已切到「' + (MODE_LABEL[state.mode] || state.mode) + '」。', 'ok')
      return
    }
    if (t.closest('[data-ctl-apply-all]')) {
      var ov = ovOf(state.ctlSelected)
      if (!ov) { ctlMsg('当前控件还没有任何设置，先在右侧调几项再套用。', 'error'); return }
      /* 只复制通用字段；专属选项（CRAFT_CTL_EXTRAS）每个控件不同，不随套用复制 */
      var GENERIC_APPLY = { radius: 1, borderWidth: 1, borderColor: 1, shadow: 1, fontScale: 1, fontSize: 1, textColor: 1, textOpacity: 1, accentColor: 1, opacity: 1, bgColor: 1, bgImage: 1, image: 1 }
      var next = {}
      var copied = 0
      ctlList.forEach(function (c) {
        var o = {}
        for (var k in ov) {
          if (!GENERIC_APPLY[k]) continue
          if (k === 'bgImage' && !(c.framed && c.allowBgImage !== false)) continue
          if (k === 'image' && !c.imageCapable) continue
          if (k === 'bgColor' && !c.framed) continue
          o[k] = clone(ov[k])
        }
        if (Object.keys(o).length) { next[c.id] = o; copied++ }
      })
      state.controls = next
      persist()
      renderCtlGroups()
      renderCtlEditor()
      renderCtlStage()
      renderSchemeBar()
      renderExpFiles()
      ctlMsg('已把当前控件的通用项（圆角 / 边框 / 字号 / 颜色 / 透明度 / 阴影 / 图片）套用到 ' + copied + ' 个控件；专属选项与不适用字段已自动跳过。', 'ok')
      return
    }
    if (t.closest('[data-ctl-clear-all]')) {
      state.controls = {}
      persist()
      renderCtlGroups()
      renderCtlEditor()
      renderCtlStage()
      renderSchemeBar()
      renderExpFiles()
      ctlMsg('已清空全部控件覆盖。', 'ok')
    }
  })
  ctlEditorEl.addEventListener('input', function (ev) {
    var t = ev.target
    if (!t.hasAttribute) return
    if (t.hasAttribute('data-ctl-extra')) {
      var xf = t.getAttribute('data-ctl-extra')
      var xv = parseFloat(t.value)
      if (!isFinite(xv)) return
      setCtlField(xf, xv)
      var xo = ctlEditorEl.querySelector('[data-ctl-xout="' + xf + '"]')
      if (xo) xo.textContent = String(xv)
      renderCtlStage()
      renderSchemeBar()
      return
    }
    if (!t.hasAttribute('data-ctl-field')) return
    var field = t.getAttribute('data-ctl-field')
    var v = parseFloat(t.value)
    if (!isFinite(v)) return
    setCtlField(field, v)
    var out = ctlEditorEl.querySelector('[data-ctl-out="' + field + '"]')
    if (out) out.textContent = String(v)
    renderCtlStage()
    renderSchemeBar()
  })
  ctlEditorEl.addEventListener('change', function (ev) {
    var t = ev.target
    if (t.hasAttribute && t.hasAttribute('data-ctl-color')) {
      setCtlField(t.getAttribute('data-ctl-color'), t.value)
      renderCtlEditor()
      renderCtlStage()
      renderCtlGroups()
      renderSchemeBar()
      return
    }
    if (t.hasAttribute && t.hasAttribute('data-ctl-extra') && t.tagName === 'SELECT') {
      var xf = t.getAttribute('data-ctl-extra')
      var raw = t.value
      var val = raw === '' ? null : (t.hasAttribute('data-ctl-extra-bool') ? raw === 'true' : raw)
      setCtlField(xf, val)
      renderCtlEditor()
      renderCtlStage()
      renderCtlGroups()
      renderSchemeBar()
      renderExpFiles()
      return
    }
    if (t.hasAttribute && t.hasAttribute('data-ctl-fit')) {
      var field = t.getAttribute('data-ctl-fit')
      var ov = ovOf(state.ctlSelected)
      if (ov && ov[field]) {
        setCtlField(field, { src: ov[field].src, fit: t.value === 'contain' ? 'contain' : 'cover' })
        renderCtlStage()
        renderSchemeBar()
      }
    }
  })
  panels.controls.addEventListener('click', function (ev) {
    var t = ev.target
    if (!t || !t.closest) return
    var th = t.closest('[data-ctl-theme]')
    if (th) { state.ctlTheme = th.getAttribute('data-ctl-theme'); persist(); renderCtlStage(); renderCtlEditor(); return }
    var md = t.closest('[data-ctl-mode-val]')
    if (md) {
      state.mode = md.getAttribute('data-ctl-mode-val')
      persist()
      renderSchemeBar()
      renderConfig()
      renderCtlStage()
      renderCtlEditor()
      renderExpFiles()
      ctlMsg('已切换到「' + (MODE_LABEL[state.mode] || state.mode) + '」模式。', 'ok')
      return
    }
    if (t.closest('[data-ctl-save]')) { saveSchemeAndReport(); return }
    if (t.closest('[data-ctl-reset]')) {
      if (state.controls[state.ctlSelected]) {
        delete state.controls[state.ctlSelected]
        persist()
        renderCtlGroups()
        renderCtlEditor()
        renderCtlStage()
        renderSchemeBar()
        ctlMsg('已清除该控件的覆盖（回到跟随主题）。', 'ok')
      } else {
        ctlMsg('该控件当前没有覆盖。')
      }
    }
  })

  /* ---------- 图片选择 + 裁剪弹窗（Canvas，512px webp 回退 png） ---------- */
  var crop = { img: null, target: null, ratio: 1, zoom: 1, ox: 0, oy: 0, fit: 'cover', dragging: false, lastX: 0, lastY: 0, CW: 480, CH: 360, box: null }
  var cropFileInput = document.createElement('input')
  cropFileInput.type = 'file'
  cropFileInput.accept = 'image/png,image/jpeg,image/webp,image/*'
  cropFileInput.hidden = true
  cropFileInput.setAttribute('data-crop-file', '')
  app.appendChild(cropFileInput)

  function pickImage(target) {
    cropFileInput.value = ''
    cropFileInput.setAttribute('data-crop-target', target)
    cropFileInput.click()
  }
  cropFileInput.addEventListener('change', function () {
    var file = cropFileInput.files && cropFileInput.files[0]
    if (!file) return
    if (!/^image\//.test(file.type || '')) { ctlMsg('请选择图片文件（png / jpeg / webp）。', 'error'); return }
    if (file.size > 8 * 1024 * 1024) { ctlMsg('图片太大（上限 8MB），请换一张小一点的。', 'error'); return }
    var target = cropFileInput.getAttribute('data-crop-target') || ''
    var targetObj = null
    if (target === 'scheme-bg') targetObj = { kind: 'scheme', field: 'bgImage' }
    else if (target.indexOf('ct-') === 0) targetObj = { kind: 'ctl', ctrlId: state.ctlSelected, field: target.slice(3) }
    if (!targetObj) return
    var reader = new FileReader()
    reader.onload = function () {
      var img = new Image()
      img.onload = function () { openCrop(img, targetObj) }
      img.onerror = function () { ctlMsg('图片读取失败，请换一张。', 'error') }
      img.src = String(reader.result)
    }
    reader.onerror = function () { ctlMsg('图片读取失败。', 'error') }
    reader.readAsDataURL(file)
  })

  function openCrop(img, target) {
    crop.img = img
    crop.target = target
    var squareField = target.field === 'image' || target.field === 'patternImage'
    crop.ratio = squareField ? 1 : (target.kind === 'scheme' ? 16 / 9 : 4 / 3)
    crop.zoom = 1
    crop.ox = 0
    crop.oy = 0
    crop.fit = target.kind === 'scheme' || target.field === 'bgImage' || target.field === 'patternImage' ? 'cover' : 'contain'
    cropModal.hidden = false
    renderCropModal()
    layoutCropBox()
    renderCropCanvas()
  }
  function closeCrop() {
    cropModal.hidden = true
    cropModal.innerHTML = ''
    crop.img = null
    crop.target = null
  }
  function renderCropModal() {
    var ratios = [[1, '1:1'], [4 / 3, '4:3'], [16 / 9, '16:9'], [0, '自由']]
    cropModal.innerHTML = '<div class="lifi-crop-panel" role="dialog" aria-modal="true" aria-label="裁剪图片">' +
      '<div class="lifi-crop-head"><b>裁剪图片</b><button class="lifi-btn" type="button" data-crop-cancel>取消</button></div>' +
      '<canvas class="lifi-crop-canvas" data-crop-canvas width="' + crop.CW + '" height="' + crop.CH + '"></canvas>' +
      '<div class="lifi-crop-ctl">' +
      '<div class="lifi-crop-row"><span>比例</span><div class="lifi-seg" data-crop-ratios>' +
      ratios.map(function (r) {
        var active = r[0] === 0 ? crop.ratio === 0 : Math.abs(r[0] - crop.ratio) < 0.01
        return '<button class="lifi-seg-btn" type="button" data-ratio="' + r[0] + '" aria-pressed="' + active + '">' + r[1] + '</button>'
      }).join('') + '</div></div>' +
      '<div class="lifi-crop-row"><label for="lifi-crop-zoom">缩放</label><input class="lifi-range" id="lifi-crop-zoom" type="range" min="1" max="3" step="0.01" value="' + crop.zoom + '" data-crop-zoom><span class="lifi-msg">拖动图片调整位置</span></div>' +
      '<div class="lifi-crop-row"><label for="lifi-crop-fit">使用方式</label><select class="lifi-mini-select" id="lifi-crop-fit" data-crop-fit>' +
      '<option value="cover"' + (crop.fit !== 'contain' ? ' selected' : '') + '>填充（cover）</option>' +
      '<option value="contain"' + (crop.fit === 'contain' ? ' selected' : '') + '>完整显示（contain）</option></select>' +
      '<button class="lifi-btn is-primary" type="button" data-crop-ok>使用这张图片</button></div>' +
      '</div></div>'
  }
  function layoutCropBox() {
    var CW = crop.CW, CH = crop.CH, margin = 16
    var maxW = CW - margin * 2, maxH = CH - margin * 2
    var cw, ch
    if (!crop.ratio) { cw = maxW; ch = maxH * 0.72 }
    else if (crop.ratio >= maxW / maxH) { cw = maxW; ch = Math.round(maxW / crop.ratio) }
    else { ch = maxH; cw = Math.round(maxH * crop.ratio) }
    var x = Math.round((CW - cw) / 2), y = Math.round((CH - ch) / 2)
    crop.box = { x: x, y: y, w: cw, h: ch }
  }
  function cropScale() {
    if (!crop.img) return 1
    var b = crop.box
    var base = Math.max(b.w / crop.img.width, b.h / crop.img.height)
    return base * crop.zoom
  }
  function clampCropOffset() {
    var b = crop.box
    var s = cropScale()
    var maxOx = Math.max(0, (crop.img.width * s - b.w) / 2)
    var maxOy = Math.max(0, (crop.img.height * s - b.h) / 2)
    crop.ox = Math.min(maxOx, Math.max(-maxOx, crop.ox))
    crop.oy = Math.min(maxOy, Math.max(-maxOy, crop.oy))
  }
  function renderCropCanvas() {
    var cvs = cropModal.querySelector('[data-crop-canvas]')
    if (!cvs || !crop.img || !crop.box) return
    var ctx = cvs.getContext('2d')
    var b = crop.box
    ctx.clearRect(0, 0, crop.CW, crop.CH)
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(0, 0, crop.CW, crop.CH)
    var s = cropScale()
    var ix = b.x + b.w / 2 + crop.ox - (crop.img.width * s) / 2
    var iy = b.y + b.h / 2 + crop.oy - (crop.img.height * s) / 2
    ctx.save()
    ctx.beginPath()
    ctx.rect(b.x, b.y, b.w, b.h)
    ctx.clip()
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(b.x, b.y, b.w, b.h)
    ctx.drawImage(crop.img, ix, iy, crop.img.width * s, crop.img.height * s)
    ctx.restore()
    ctx.strokeStyle = 'rgba(255,255,255,.85)'
    ctx.lineWidth = 1.5
    ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1)
    ctx.strokeStyle = 'rgba(255,255,255,.28)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(b.x + b.w / 3, b.y); ctx.lineTo(b.x + b.w / 3, b.y + b.h)
    ctx.moveTo(b.x + (b.w * 2) / 3, b.y); ctx.lineTo(b.x + (b.w * 2) / 3, b.y + b.h)
    ctx.moveTo(b.x, b.y + b.h / 3); ctx.lineTo(b.x + b.w, b.y + b.h / 3)
    ctx.moveTo(b.x, b.y + (b.h * 2) / 3); ctx.lineTo(b.x + b.w, b.y + (b.h * 2) / 3)
    ctx.stroke()
  }
  function canvasPoint(ev) {
    var cvs = cropModal.querySelector('[data-crop-canvas]')
    var rect = cvs.getBoundingClientRect()
    var sx = crop.CW / rect.width
    var sy = crop.CH / rect.height
    return { x: (ev.clientX - rect.left) * sx, y: (ev.clientY - rect.top) * sy }
  }
  function cropPointerDown(ev) {
    if (ev.target && ev.target.hasAttribute && ev.target.hasAttribute('data-crop-canvas')) {
      crop.dragging = true
      var p = canvasPoint(ev)
      crop.lastX = p.x
      crop.lastY = p.y
      try { ev.target.setPointerCapture(ev.pointerId) } catch (e) {}
      ev.preventDefault()
    }
  }
  function cropPointerMove(ev) {
    if (!crop.dragging) return
    var p = canvasPoint(ev)
    crop.ox += p.x - crop.lastX
    crop.oy += p.y - crop.lastY
    crop.lastX = p.x
    crop.lastY = p.y
    clampCropOffset()
    renderCropCanvas()
  }
  function cropPointerUp() { crop.dragging = false }
  cropModal.addEventListener('pointerdown', cropPointerDown)
  cropModal.addEventListener('pointermove', cropPointerMove)
  cropModal.addEventListener('pointerup', cropPointerUp)
  cropModal.addEventListener('pointercancel', cropPointerUp)
  cropModal.addEventListener('click', function (ev) {
    var t = ev.target
    if (!t || !t.closest) return
    var rb = t.closest('[data-ratio]')
    if (rb) {
      crop.ratio = parseFloat(rb.getAttribute('data-ratio')) || 0
      crop.ox = 0
      crop.oy = 0
      Array.prototype.forEach.call(cropModal.querySelectorAll('[data-ratio]'), function (b) { b.setAttribute('aria-pressed', b === rb ? 'true' : 'false') })
      layoutCropBox()
      clampCropOffset()
      renderCropCanvas()
      return
    }
    if (t.closest('[data-crop-cancel]')) { closeCrop(); return }
    if (t.closest('[data-crop-ok]')) { finishCrop(); return }
  })
  cropModal.addEventListener('input', function (ev) {
    var t = ev.target
    if (t.hasAttribute && t.hasAttribute('data-crop-zoom')) {
      crop.zoom = Math.max(1, Math.min(3, parseFloat(t.value) || 1))
      clampCropOffset()
      renderCropCanvas()
    }
  })
  cropModal.addEventListener('change', function (ev) {
    var t = ev.target
    if (t.hasAttribute && t.hasAttribute('data-crop-fit')) crop.fit = t.value === 'contain' ? 'contain' : 'cover'
  })
  function cropOutput() {
    var b = crop.box
    var s = cropScale()
    var outW = 512
    var outH = Math.max(1, Math.round((512 * b.h) / b.w))
    var off = document.createElement('canvas')
    off.width = outW
    off.height = outH
    var ctx = off.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, outW, outH)
    var srcX = crop.img.width / 2 - b.w / 2 / s - crop.ox / s
    var srcY = crop.img.height / 2 - b.h / 2 / s - crop.oy / s
    var srcW = b.w / s
    var srcH = b.h / s
    ctx.drawImage(crop.img, srcX, srcY, srcW, srcH, 0, 0, outW, outH)
    var tries = [['image/webp', 0.86], ['image/webp', 0.72], ['image/webp', 0.6], ['image/png', 1]]
    for (var i = 0; i < tries.length; i++) {
      var url = ''
      try { url = off.toDataURL(tries[i][0], tries[i][1]) } catch (e) { url = '' }
      if (url && url.indexOf('data:image/') === 0 && url.length <= 1200000) return url
      if (url && i === tries.length - 1 && url.indexOf('data:image/') === 0) return url
    }
    return ''
  }
  function finishCrop() {
    var target = crop.target
    if (!target || !crop.img) { closeCrop(); return }
    var src = cropOutput()
    if (!src) { ctlMsg('图片压缩失败，请换一张小一点的图片。', 'error'); return }
    var fit = crop.fit === 'contain' ? 'contain' : 'cover'
    closeCrop()
    if (target.kind === 'scheme') {
      state.bgImage = { src: src, fit: fit }
      persist()
      renderStage()
      return
    }
    setCtlField(target.field, { src: src, fit: fit })
    renderCtlGroups()
    renderCtlEditor()
    renderCtlStage()
    renderSchemeBar()
    ctlMsg('图片已应用（' + Math.round((src.length * 3) / 4 / 1024) + ' KB）。', 'ok')
  }

  /* =====================================================================
   * TAB 3 — 创意工坊（我的方案 + 内置精选 + 导入导出）
   * =================================================================== */
  panels.workshop.innerHTML = [
    '<div class="lifi-ws">',
    '  <div class="lifi-ws-head">',
    '    <div><h3>我的方案</h3><p>多套命名方案，选一套启用。导出 `.lifiskin.json` 分享给别人；或导入别人的 / 内置精选的方案。</p></div>',
    '    <div class="lifi-ws-actions">',
    '      <button class="lifi-btn is-primary" type="button" data-ws-new>新建方案</button>',
    '      <button class="lifi-btn" type="button" data-ws-import>导入 .lifiskin.json</button>',
    '      <button class="lifi-btn" type="button" data-ws-export-active>导出当前启用方案</button>',
    '      <input type="file" accept=".json,application/json" data-ws-file hidden>',
    '    </div>',
    '  </div>',
    '  <div class="lifi-ws-grid" data-ws-mine></div>',
    '  <p class="lifi-msg" data-ws-msg role="status"></p>',
    '  <div class="lifi-ws-head"><div><h3>内置精选方案</h3><p>「复制为我的方案」后即可继续调整、启用或导出；共 ' + gallery.length + ' 套。</p></div></div>',
    '  <div class="lifi-ws-grid" data-ws-gallery></div>',
    '</div>',
  ].join('\n')
  var wsMineEl = panels.workshop.querySelector('[data-ws-mine]')
  var wsGalleryEl = panels.workshop.querySelector('[data-ws-gallery]')
  var wsMsgEl = panels.workshop.querySelector('[data-ws-msg]')
  var wsFileInput = panels.workshop.querySelector('[data-ws-file]')

  function wsMsg(text, kind) {
    wsNote = text || ''
    if (!wsMsgEl) return
    wsMsgEl.className = 'lifi-msg' + (kind === 'ok' ? ' is-ok' : kind === 'error' ? ' is-error' : '')
    wsMsgEl.textContent = wsNote
  }
  function modeBadge(mode) { return '<span class="lifi-ws-badge is-' + esc(mode) + '">' + esc(MODE_LABEL[mode] || mode) + '</span>' }

  function renderWorkshop() {
    var doc = workshop
    wsMineEl.innerHTML = doc.schemes.map(function (s) {
      var isActive = s.id === doc.activeId
      var isEditing = s.id === state.schemeId
      var arming = wsDeleteArm === s.id
      return '<div class="lifi-ws-card' + (isEditing ? ' is-editing' : '') + '" data-ws-id="' + esc(s.id) + '">' +
        '<div class="lifi-ws-card-top">' + modeBadge(s.mode) +
        (isActive ? '<span class="lifi-ws-badge is-active">启用中</span>' : '') +
        (isEditing ? '<span class="lifi-ws-badge is-editing">编辑中</span>' : '') +
        '<span class="lifi-ws-base">' + esc(kitOf(s.baseStyleId).name) + '</span></div>' +
        '<input class="lifi-ws-name" type="text" value="' + esc(s.name) + '" data-ws-rename aria-label="方案名称" maxlength="40">' +
        '<div class="lifi-ws-meta">' + esc(schemeLine(s)) + '</div>' +
        '<div class="lifi-ws-card-actions">' +
        (isActive ? '' : '<button class="lifi-btn is-primary" type="button" data-ws-enable>启用</button>') +
        '<button class="lifi-btn" type="button" data-ws-edit>' + (isEditing ? '正在编辑' : '编辑') + '</button>' +
        '<button class="lifi-btn" type="button" data-ws-export>导出</button>' +
        '<button class="lifi-btn" type="button" data-ws-dup>复制</button>' +
        (arming
          ? '<button class="lifi-btn is-danger" type="button" data-ws-del-confirm>确认删除</button><button class="lifi-btn" type="button" data-ws-del-cancel>取消</button>'
          : '<button class="lifi-btn" type="button" data-ws-del>删除</button>') +
        '</div></div>'
    }).join('')
    wsGalleryEl.innerHTML = gallery.map(function (g, i) {
      return '<div class="lifi-ws-card is-gallery" data-gal-idx="' + i + '">' +
        '<div class="lifi-ws-card-top">' + modeBadge(g.mode || 'default') + '<span class="lifi-ws-badge is-gallery">内置精选</span><span class="lifi-ws-base">' + esc(kitOf(g.baseStyleId).name) + '</span></div>' +
        '<b class="lifi-ws-gname">' + esc(g.name) + '</b>' +
        '<div class="lifi-ws-meta">' + esc(g.blurb || '') + '</div>' +
        '<div class="lifi-ws-meta">' + esc(schemeLine(Object.assign({}, g, { controls: g.controls || {} }))) + '</div>' +
        '<div class="lifi-ws-card-actions">' +
        '<button class="lifi-btn is-primary" type="button" data-gal-copy>复制为我的方案</button>' +
        '<button class="lifi-btn" type="button" data-gal-export>导出</button>' +
        '</div></div>'
    }).join('')
  }

  function downloadJson(filename, obj) {
    var blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' })
    var url = URL.createObjectURL(blob)
    var a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    later(function () { URL.revokeObjectURL(url) }, 4000)
  }
  function exportPack(scheme) {
    var pack = {
      kind: 'dsh-lifiui-skin',
      version: '1',
      plugin: 'dsh-lifiui',
      exportedAt: new Date().toISOString(),
      scheme: scheme,
    }
    var safeName = String(scheme.name || 'scheme').replace(/[^\w\u4e00-\u9fa5-]+/g, '-')
    downloadJson('lifiskin-' + safeName + '.json', pack)
  }
  function importFileText(text) {
    var raw
    try { raw = JSON.parse(text) } catch (e) { wsMsg('导入失败：不是合法的 JSON 文件。', 'error'); return }
    var raws = []
    if (raw && raw.kind === 'dsh-lifiui-skin' && raw.scheme) raws.push(raw.scheme)
    else if (raw && Array.isArray(raw.schemes)) raws.push.apply(raws, raw.schemes)
    else if (raw && raw.scheme && typeof raw.scheme === 'object') raws.push(raw.scheme)
    else if (raw && typeof raw === 'object' && !Array.isArray(raw)) raws.push(raw)
    if (!raws.length) { wsMsg('导入失败：文件里没有方案（需要 .lifiskin.json：{ kind, scheme } 或 { schemes: [...] }）。', 'error'); return }
    var doc = clone(workshop)
    var added = []
    for (var i = 0; i < raws.length && i < 20; i++) {
      var s = craftNormalizeScheme(raws[i], normOpts())
      if (!s) continue
      s.id = newId()
      s.name = uniqueSchemeName(doc, s.name)
      s.builtin = false
      s.createdAt = new Date().toISOString()
      s.updatedAt = s.createdAt
      doc.schemes.push(s)
      added.push(s.name)
    }
    if (!added.length) { wsMsg('导入失败：方案内容不合法（baseStyleId 需为 modern/retro/minimal/glass/terminal/pixel，字段会自动钳制）。', 'error'); return }
    persistWorkshop(doc).then(function (saved) {
      workshop = saved
      renderWorkshop()
      renderSchemeBar()
      wsMsg('已导入 ' + added.length + ' 套方案：' + added.join('、') + '。在卡片上点「编辑」或「启用」即可使用。', 'ok')
    }).catch(function (err) { wsMsg('导入失败：' + ((err && err.message) || err), 'error') })
  }
  wsFileInput.addEventListener('change', function () {
    var file = wsFileInput.files && wsFileInput.files[0]
    wsFileInput.value = ''
    if (!file) return
    if (file.size > 4 * 1024 * 1024) { wsMsg('导入失败：文件过大（上限 4MB）。', 'error'); return }
    var reader = new FileReader()
    reader.onload = function () { importFileText(String(reader.result || '')) }
    reader.onerror = function () { wsMsg('导入失败：文件读取失败。', 'error') }
    reader.readAsText(file)
  })

  panels.workshop.addEventListener('click', function (ev) {
    var t = ev.target
    if (!t || !t.closest) return
    if (t.closest('[data-ws-new]')) { newScheme(); showTab('styles'); return }
    if (t.closest('[data-ws-import]')) { wsFileInput.click(); return }
    if (t.closest('[data-ws-export-active]')) {
      var active = activeSchemeOf(workshop)
      if (active) { exportPack(active); wsMsg('已导出当前启用方案「' + active.name + '」。', 'ok') }
      return
    }
    var mine = t.closest('.lifi-ws-card[data-ws-id]')
    if (mine) {
      var id = mine.getAttribute('data-ws-id')
      var s = findScheme(workshop, id)
      if (!s) return
      if (t.closest('[data-ws-enable]')) {
        var doc = clone(workshop)
        doc.activeId = id
        persistWorkshop(doc).then(function (saved) {
          workshop = saved
          applySchemeToState(findScheme(workshop, id) || saved.schemes[0])
          persist()
          refreshAfterSchemeChange()
          wsMsg('已启用「' + s.name + '」。DSH 里做插件与声明了样式接口的插件都会按它走。', 'ok')
        }).catch(function (err) { wsMsg('启用失败：' + ((err && err.message) || err), 'error') })
        return
      }
      if (t.closest('[data-ws-edit]')) {
        applySchemeToState(s)
        persist()
        refreshAfterSchemeChange()
        wsMsg('正在编辑「' + s.name + '」，到「风格范本 / 控件定制」调整，点「保存并启用」生效。', '')
        return
      }
      if (t.closest('[data-ws-export]')) { exportPack(s); wsMsg('已导出「' + s.name + '」。', 'ok'); return }
      if (t.closest('[data-ws-dup]')) {
        var doc2 = clone(workshop)
        var copy = clone(s)
        copy.id = newId()
        copy.name = uniqueSchemeName(doc2, s.name + ' 副本')
        copy.builtin = false
        copy.createdAt = new Date().toISOString()
        copy.updatedAt = copy.createdAt
        doc2.schemes.push(copy)
        persistWorkshop(doc2).then(function (saved) {
          workshop = saved
          renderWorkshop()
          renderSchemeBar()
          wsMsg('已复制为「' + copy.name + '」。', 'ok')
        }).catch(function (err) { wsMsg('复制失败：' + ((err && err.message) || err), 'error') })
        return
      }
      if (t.closest('[data-ws-del]')) { wsDeleteArm = id; renderWorkshop(); return }
      if (t.closest('[data-ws-del-cancel]')) { wsDeleteArm = ''; renderWorkshop(); return }
      if (t.closest('[data-ws-del-confirm]')) {
        if (workshop.schemes.length <= 1) { wsMsg('至少保留一套方案；可以先「新建方案」再删除。', 'error'); wsDeleteArm = ''; renderWorkshop(); return }
        var doc3 = clone(workshop)
        doc3.schemes = doc3.schemes.filter(function (x) { return x.id !== id })
        if (doc3.activeId === id) doc3.activeId = doc3.schemes[0].id
        wsDeleteArm = ''
        persistWorkshop(doc3).then(function (saved) {
          workshop = saved
          if (!findScheme(workshop, state.schemeId)) applySchemeToState(activeSchemeOf(workshop))
          persist()
          refreshAfterSchemeChange()
          wsMsg('已删除「' + s.name + '」。', 'ok')
        }).catch(function (err) { wsMsg('删除失败：' + ((err && err.message) || err), 'error') })
        return
      }
      return
    }
    var gal = t.closest('.lifi-ws-card[data-gal-idx]')
    if (gal) {
      var g = gallery[parseInt(galleryIdx(gal), 10)]
      if (!g) return
      if (t.closest('[data-gal-copy]')) {
        var scheme = craftNormalizeScheme(g, normOpts())
        if (!scheme) { wsMsg('内置方案数据异常。', 'error'); return }
        var doc4 = clone(workshop)
        scheme.id = newId()
        scheme.name = uniqueSchemeName(doc4, g.name)
        scheme.builtin = false
        scheme.createdAt = new Date().toISOString()
        scheme.updatedAt = scheme.createdAt
        doc4.schemes.push(scheme)
        persistWorkshop(doc4).then(function (saved) {
          workshop = saved
          renderWorkshop()
          renderSchemeBar()
          wsMsg('已把「' + g.name + '」复制为「' + scheme.name + '」。点卡片上的「编辑 / 启用」即可使用。', 'ok')
        }).catch(function (err) { wsMsg('复制失败：' + ((err && err.message) || err), 'error') })
        return
      }
      if (t.closest('[data-gal-export]')) { exportPack(craftNormalizeScheme(g, normOpts()) || g); wsMsg('已导出「' + g.name + '」。', 'ok') }
      return
    }
  })
  function galleryIdx(el) { return el.getAttribute('data-gal-idx') }
  panels.workshop.addEventListener('change', function (ev) {
    var t = ev.target
    if (t.hasAttribute && t.hasAttribute('data-ws-rename')) {
      var card = t.closest('.lifi-ws-card[data-ws-id]')
      if (!card) return
      var id = card.getAttribute('data-ws-id')
      var name = String(t.value || '').replace(/\s+/g, ' ').trim().slice(0, 40) || '未命名方案'
      var doc = clone(workshop)
      var s = findScheme(doc, id)
      if (!s) return
      s.name = name
      if (state.schemeId === id) state.schemeName = name
      persist()
      persistWorkshop(doc).then(function (saved) { workshop = saved; renderSchemeBar(); wsMsg('已重命名为「' + name + '」。', 'ok') }).catch(function (err) { wsMsg('重命名失败：' + ((err && err.message) || err), 'error') })
    }
  })

  /* =====================================================================
   * TAB 4 — 交互规范
   * =================================================================== */
  panels.rules.innerHTML = '<div class="lifi-rules">' + DATA.rules.map(function (sec) {
    return [
      '<div class="lifi-rule-sec">',
      '  <h3>' + esc(sec.title) + '</h3>',
      '  <p>' + esc(sec.intro) + '</p>',
      sec.items.map(function (it) {
        return [
          '<div class="lifi-rule-item">',
          '  <b>' + esc(it.name) + '</b>',
          '  <p class="rule">' + esc(it.rule) + '</p>',
          '  <p class="do">' + esc(it.do) + '</p>',
          '  <p class="dont">' + esc(it.dont) + '</p>',
          '</div>',
        ].join('')
      }).join(''),
      '</div>',
    ].join('')
  }).join('') + '</div>'

  /* =====================================================================
   * TAB 5 — 自检清单
   * =================================================================== */
  var allCheck = []
  DATA.checklist.forEach(function (g) { g.items.forEach(function (it) { allCheck.push(it) }) })

  function checkedCount() {
    var n = 0
    allCheck.forEach(function (it) { if (state.checklist[it.id]) n++ })
    return n
  }
  function renderChecklist() {
    var done = checkedCount()
    panels.checklist.innerHTML = [
      '<div class="lifi-check-head">',
      '  <div class="lifi-progress" role="progressbar" aria-valuemin="0" aria-valuemax="' + allCheck.length + '" aria-valuenow="' + done + '"><i style="width:' + (allCheck.length ? Math.round(done / allCheck.length * 100) : 0) + '%"></i></div>',
      '  <span style="font-family:var(--lifi-shell-mono);font-size:12px;color:var(--lifi-shell-fg2)">已完成 ' + done + ' / ' + allCheck.length + '</span>',
      '  <button class="lifi-btn" type="button" data-check-reset>全部清空</button>',
      '</div>',
      '<div class="lifi-check-groups">',
      DATA.checklist.map(function (g) {
        return [
          '<div class="lifi-check-group">',
          '  <h3>' + esc(g.group) + '</h3>',
          g.items.map(function (it) {
            return '<label class="lifi-check-item"><input type="checkbox" data-check="' + esc(it.id) + '"' + (state.checklist[it.id] ? ' checked' : '') + '><span>' + esc(it.text) + '</span></label>'
          }).join(''),
          '</div>',
        ].join('')
      }).join(''),
      '</div>',
    ].join('\n')
  }
  panels.checklist.addEventListener('change', function (ev) {
    var t = ev.target
    if (!t.hasAttribute || !t.hasAttribute('data-check')) return
    var id = t.getAttribute('data-check')
    if (t.checked) state.checklist[id] = true
    else delete state.checklist[id]
    persist()
    renderChecklist()
  })
  panels.checklist.addEventListener('click', function (ev) {
    var t = ev.target
    if (t.hasAttribute && t.hasAttribute('data-check-reset')) {
      state.checklist = {}
      persist()
      renderChecklist()
    }
  })

  /* =====================================================================
   * TAB 6 — 导出脚手架
   * =================================================================== */
  panels.export.innerHTML = [
    '<div class="lifi-export">',
    '  <div class="lifi-form">',
    '    <div class="lifi-field"><label for="lifi-pkg">包名（npm name）</label><input id="lifi-pkg" type="text" data-exp="pkgName" spellcheck="false" autocomplete="off"></div>',
    '    <div class="lifi-field"><label for="lifi-dn">显示名（设置导航里的名字）</label><input id="lifi-dn" type="text" data-exp="displayName"></div>',
    '    <div class="lifi-field"><label for="lifi-pt">页面标题</label><input id="lifi-pt" type="text" data-exp="pageTitle"></div>',
    '    <div class="lifi-field"><label for="lifi-style">风格</label><select id="lifi-style" data-exp="styleId">' + kitList.map(function (k) { return '<option value="' + esc(k.id) + '">' + esc(k.name) + ' · ' + esc(k.en) + '</option>' }).join('') + '</select></div>',
    '    <p class="lifi-msg" data-exp-scheme></p>',
    '    <label class="lifi-check-item"><input type="checkbox" data-exp="withHostTool" checked><span>在宿主半 index.js 里附带一个示例工具（my_tool）</span></label>',
    '    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">',
    '      <button class="lifi-btn is-primary" type="button" data-export>生成并下载 ZIP</button>',
    '      <button class="lifi-btn" type="button" data-export-reset>恢复默认</button>',
    '    </div>',
    '    <p class="lifi-msg" data-export-msg role="status"></p>',
    '  </div>',
    '  <div class="lifi-files">',
    '    <div class="lifi-files-head"><span>将生成的文件</span><span data-export-pkg></span></div>',
    '    <ul data-export-files></ul>',
    '  </div>',
    '</div>',
  ].join('\n')

  var expForm = panels.export.querySelector('.lifi-form')
  var expMsg = panels.export.querySelector('[data-export-msg]')
  var expFilesEl = panels.export.querySelector('[data-export-files]')
  var expPkgEl = panels.export.querySelector('[data-export-pkg]')
  var expSchemeEl = panels.export.querySelector('[data-exp-scheme]')

  function syncExpInputs() {
    Array.prototype.forEach.call(expForm.querySelectorAll('[data-exp]'), function (el) {
      var key = el.getAttribute('data-exp')
      if (el.type === 'checkbox') el.checked = !!state.exp[key]
      else el.value = state.exp[key] || ''
    })
  }
  function expStyle() { return state.exp.styleId || state.styleId }
  function expInput() {
    var style = expStyle()
    var useScheme = style === state.styleId
    return {
      pkgName: state.exp.pkgName,
      displayName: state.exp.displayName,
      pageTitle: state.exp.pageTitle,
      styleId: style,
      withHostTool: !!state.exp.withHostTool,
      scheme: useScheme ? currentScheme() : null,
    }
  }
  function expTune() {
    var style = expStyle()
    if (style !== state.styleId) return null
    return { accent: state.accent || null, radiusScale: state.radiusScale, density: state.density, theme: state.theme }
  }
  function expSchemeApplied() {
    var style = expStyle()
    if (style !== state.styleId) return false
    return craftHasSchemeOverrides(currentScheme())
  }
  function renderExpFiles() {
    var files = buildScaffoldFiles(expInput(), DATA.kits, expTune(), { controls: ctlList })
    var total = 0
    expFilesEl.innerHTML = files.map(function (f) {
      var size = new TextEncoder().encode(f.content).length
      total += size
      return '<li><span>' + esc(f.path) + '</span><span class="size">' + size + ' B</span></li>'
    }).join('') + '<li><span><b>共 ' + files.length + ' 个文件</b></span><span class="size">' + total + ' B → zip</span></li>'
    var first = files[0] ? files[0].path.split('/')[0] : ''
    expPkgEl.textContent = first
    if (expSchemeEl) {
      if (expStyle() !== state.styleId) {
        expSchemeEl.textContent = '当前选择的风格与正在编辑的方案主题不同：按该风格默认值生成（不带方案覆盖）。把上面的「风格」改回「' + kitOf(state.styleId).name + '」即可带上方案。'
      } else {
        var n = Object.keys(state.controls || {}).length
        expSchemeEl.textContent = '将写入方案：「' + state.schemeName + '」（' + (MODE_LABEL[state.mode] || state.mode) + '，控件覆盖 ' + n + ' 项' + (expSchemeApplied() ? '' : '，仅主题级') + '）→ tokens.css / controls.css / client.js 的 lifi-ctl 类名，并声明 data-lifi-skin 与 package.json lifiui.skin。'
      }
    }
  }
  expForm.addEventListener('input', function (ev) {
    var t = ev.target
    if (!t.hasAttribute || !t.hasAttribute('data-exp')) return
    var key = t.getAttribute('data-exp')
    state.exp[key] = t.type === 'checkbox' ? t.checked : t.value
    persist()
    renderExpFiles()
  })
  expForm.addEventListener('click', function (ev) {
    var t = ev.target
    if (t.hasAttribute && t.hasAttribute('data-export-reset')) {
      state.exp = { pkgName: 'dsh-my-plugin', displayName: '我的插件', pageTitle: '我的插件设置', styleId: state.styleId, withHostTool: true }
      persist()
      syncExpInputs()
      renderExpFiles()
      expMsg.textContent = ''
      expMsg.className = 'lifi-msg'
      return
    }
    if (t.hasAttribute && t.hasAttribute('data-export')) {
      try {
        var files = buildScaffoldFiles(expInput(), DATA.kits, expTune(), { controls: ctlList })
        var zip = makeStoreZip(files)
        var folder = files[0].path.split('/')[0]
        var blob = new Blob([zip], { type: 'application/zip' })
        var url = URL.createObjectURL(blob)
        var a = document.createElement('a')
        a.href = url
        a.download = folder + '-0.1.0.zip'
        document.body.appendChild(a)
        a.click()
        a.remove()
        later(function () { URL.revokeObjectURL(url) }, 4000)
        expMsg.className = 'lifi-msg is-ok'
        expMsg.textContent = '已生成 ' + folder + '-0.1.0.zip（' + files.length + ' 个文件，' + Math.max(1, Math.round(zip.length / 1024)) + ' KB）。解压后在 Profile 目录执行 dsh plugin --profile web add ./' + folder
      } catch (err) {
        expMsg.className = 'lifi-msg is-error'
        expMsg.textContent = '生成失败：' + (err && err.message ? err.message : String(err))
      }
    }
  })

  /* ------------------------------ boot ------------------------------ */
  function renderAll() {
    renderStyleList()
    renderStage()
    renderSchemeBar('')
    renderCtlGroups()
    renderCtlStage()
    renderCtlEditor()
    renderWorkshop()
    renderChecklist()
    syncExpInputs()
    renderExpFiles()
  }

  // 1) 先用本地状态 / 默认方案把界面渲染出来
  if (!workshop.schemes.length) {
    var base = craftNormalizeScheme(currentScheme(), normOpts())
    if (!base) base = craftDefaultScheme(state.styleId)
    workshop = craftNormalizeWorkshop({ activeId: base.id, schemes: [base] }, normOpts())
  }
  renderAll()

  // 2) 载入方案库：host 走 GET /workshop；standalone 走 localStorage
  if (hostMode) {
    fetchJson('GET', API_BASE + '/workshop').then(function (json) {
      var doc = normalizeWorkshopDoc(json.workshop)
      if (!doc) return
      workshop = doc
      var active = activeSchemeOf(doc) || doc.schemes[0]
      applySchemeToState(active)
      state.schemeId = active.id
      persist()
      refreshAfterSchemeChange()
      renderSchemeBar('已载入方案库，当前启用「' + active.name + '」。', '')
    }).catch(function () {
      renderSchemeBar('未能读取宿主方案库（GET /workshop）；当前为本地草稿。保存时若宿主不可用会报错。', 'error')
    })
  } else {
    var local = readLocalWorkshop()
    if (local) {
      workshop = local
      // 若上次正在编辑的方案还在，就保留草稿状态；否则载入启用方案
      if (findScheme(workshop, state.schemeId)) {
        refreshAfterSchemeChange()
      } else {
        applySchemeToState(activeSchemeOf(workshop) || workshop.schemes[0])
        persist()
        refreshAfterSchemeChange()
      }
    } else {
      // 首次：把当前（可能来自 v0.2 草稿 storage 的）状态作为方案存到本地方案库
      var first = craftNormalizeScheme(currentScheme(), normOpts())
      if (first) {
        first.id = 'default'
        first.name = '我的预设'
        first.createdAt = first.createdAt || new Date().toISOString()
        workshop = craftNormalizeWorkshop({ activeId: first.id, schemes: [first] }, normOpts())
        try { options.storage && options.storage.setItem(WORKSHOP_STORAGE_KEY, JSON.stringify(workshop)) } catch (e) {}
        applySchemeToState(first)
        refreshAfterSchemeChange()
      }
    }
  }
  showTab(state.tab)

  return function dispose() {
    timers.forEach(function (id) { clearTimeout(id) })
    timers = []
    root.innerHTML = ''
  }
}