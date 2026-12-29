// dsh-lifiui — DSH 客户端半（浏览器）· 由 scripts/build.mjs 生成，请勿手改
// 手写懒加载 CJS 工厂，无需构建：window.__ModuleLoader__.load({ id, factory })
window.__ModuleLoader__.load({
  id: 'dsh-lifiui',
  factory(require) {
    var module = { exports: {} }
    var React = require('react')
    var h = React.createElement
    var CSS_TEXT = /*__CRAFT_CSS__*/''
    var DATA = /*__CRAFT_DATA__*/{}

    /* ===================== skin core (inlined) ===================== */
    /*__SKIN_CORE__*/

    /* ===================== scaffold core (inlined) ===================== */
    /*__SCAFFOLD_CORE__*/

    /* ===================== studio ui (inlined) ===================== */
    /*__STUDIO_DOM__*/

    /* ===================== runtime skin host（v0.3.0） =====================
     * 常驻注入 [data-lifi-skin] 作用域的皮肤样式（主题变量 + 控件基础皮肤 + 当前启用方案的控件级覆盖）。
     * 只影响声明了样式接口（根元素带 data-lifi-skin）的其它插件；用户保存方案后同页刷新，其它标签页用 BroadcastChannel 同步。
     * 同时暴露 window.LifiUI = { version, getScheme, getCss, apply, subscribe, refresh, notify }。
     */
    var RUNTIME_API_BASE = '/dsh-lifiui'
    var RUNTIME_SCOPE = '[data-lifi-skin]'

    function installRuntimeSkin() {
      var state = { scheme: null, css: '', hostCss: '', hostEnabled: false, subs: [] }
      var style = document.createElement('style')
      style.setAttribute('data-dsh-lifiui-runtime', '')
      document.head.appendChild(style)
      // v0.6.0-test · 实验：宿主换肤样式（只在方案库开启 hostSkin 时写入内容；关闭即清空，等于一键还原）
      var hostStyle = document.createElement('style')
      hostStyle.setAttribute('data-dsh-lifiui-host-skin', '')
      document.head.appendChild(hostStyle)
      var channel = null
      try { if (typeof BroadcastChannel === 'function') channel = new BroadcastChannel('dsh-lifiui') } catch (e) { channel = null }

      function render(scheme, ws) {
        state.scheme = scheme || null
        var cur = state.scheme || craftDefaultScheme('modern')
        state.css = craftRuntimeSkinCss(cur, DATA.kits, DATA.controls.list, { scope: RUNTIME_SCOPE })
        style.textContent = state.css
        var hostOn = !!(ws && ws.hostSkin && ws.hostSkin.enabled && state.scheme && typeof craftHostSkinCss === 'function')
        state.hostEnabled = hostOn
        state.hostCss = hostOn ? craftHostSkinCss(cur, DATA.kits) : ''
        hostStyle.textContent = state.hostCss
        try {
          document.documentElement.setAttribute('data-dsh-lifiui-runtime', 'v' + DATA.version)
          if (hostOn) document.documentElement.setAttribute('data-lifi-host-skin', 'v' + DATA.version)
          else document.documentElement.removeAttribute('data-lifi-host-skin')
        } catch (e) {}
        for (var i = 0; i < state.subs.length; i++) { try { state.subs[i](state.scheme) } catch (e) {} }
      }
      function fetchWorkshop() {
        if (typeof fetch !== 'function') return Promise.resolve(null)
        return fetch(RUNTIME_API_BASE + '/workshop', { credentials: 'same-origin', headers: { accept: 'application/json' }, cache: 'no-store' })
          .then(function (res) { return res && res.ok ? res.json() : null })
          .then(function (json) { return json && json.workshop ? json.workshop : null })
          .catch(function () { return null })
      }
      function refresh() {
        return fetchWorkshop().then(function (ws) {
          var s = ws ? craftActiveScheme(ws) : null
          render(s || craftDefaultScheme('modern'), ws)
          return state.scheme
        })
      }
      function applyEl(el) {
        if (!el || !el.setAttribute) return
        el.setAttribute('data-lifi-skin', '')
        if (!el.getAttribute('data-theme')) el.setAttribute('data-theme', (state.scheme && state.scheme.theme) || 'light')
      }
      function broadcast() {
        try { if (channel) channel.postMessage({ type: 'workshop-updated', at: Date.now() }) } catch (e) {}
      }
      function notify() {
        broadcast()
        return refresh()
      }
      var api = {
        version: DATA.version,
        getScheme: function () { return state.scheme ? JSON.parse(JSON.stringify(state.scheme)) : null },
        getCss: function () { return state.css },
        getHostCss: function () { return state.hostCss },
        isHostSkinOn: function () { return !!state.hostEnabled },
        apply: applyEl,
        subscribe: function (fn) {
          if (typeof fn !== 'function') return function () {}
          state.subs.push(fn)
          return function () { var i = state.subs.indexOf(fn); if (i >= 0) state.subs.splice(i, 1) }
        },
        refresh: refresh,
        notify: notify,
      }
      render(craftDefaultScheme('modern'))
      var onMessage = function (ev) {
        var msg = ev && ev.data
        if (msg && msg.type === 'workshop-updated') refresh()
      }
      if (channel) {
        try { channel.addEventListener('message', onMessage) } catch (e) { channel.onmessage = onMessage }
      }
      var onVisible = function () { if (document.visibilityState === 'visible') refresh() }
      document.addEventListener('visibilitychange', onVisible)
      window.LifiUI = api
      refresh()
      return {
        refresh: refresh,
        notify: notify,
        dispose: function () {
          try { if (channel) { channel.removeEventListener('message', onMessage); channel.close() } } catch (e) {}
          document.removeEventListener('visibilitychange', onVisible)
          style.remove()
          hostStyle.remove()
          try { document.documentElement.removeAttribute('data-lifi-host-skin') } catch (e) {}
          if (window.LifiUI === api) {
            try { delete window.LifiUI } catch (e) { window.LifiUI = undefined }
          }
        },
      }
    }

    function safeStorage() {
      try {
        var s = window.localStorage
        var k = '__dsh_lifiui_probe__'
        s.setItem(k, '1')
        s.removeItem(k)
        return s
      } catch (e) {
        return undefined
      }
    }

    function Studio() {
      var ref = React.useRef(null)
      React.useEffect(function () {
        if (!ref.current) return undefined
        var dispose = mountStudio(ref.current, {
          data: DATA,
          storage: safeStorage(),
          storageKey: 'dsh-lifiui:v1',
          initialTab: 'styles',
          host: true,
        })
        return dispose
      }, [])
      return h('div', { ref: ref, className: 'lifi-mount' })
    }

    function CraftIcon(props) {
      var size = (props && props.size) || 16
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        h('path', { d: 'M12 3l2.2 5.3L20 9l-4 3.8.9 5.7L12 15.8 7.1 18.5 8 12.8 4 9l5.8-.7z' }),
        h('path', { d: 'M12 9.2v3.2M12 14.6v.2' }),
      )
    }

    function apply(ctx) {
      ctx.effect(function () {
        var style = document.createElement('style')
        style.setAttribute('data-dsh-lifiui', '')
        style.textContent = CSS_TEXT
        document.head.appendChild(style)
        return function () { style.remove() }
      }, 'dsh-lifiui: styles')

      // 运行时皮肤宿主：给声明了样式接口的其它插件用（[data-lifi-skin] 作用域）
      ctx.effect(function () {
        var runtime = installRuntimeSkin()
        return function () { runtime.dispose() }
      }, 'dsh-lifiui: runtime skin')

      ctx.slots.inject('settings.section', function () {
        return ctx.slots.register(
          {
            name: 'settings.section',
            id: 'lifiui',
            order: 90,
            label: function () { return '插件工坊' },
            inject: function () { return {} },
          },
          Studio,
        )
      })

      try {
        ctx.slots.inject('settings.section.icon', function () {
          return ctx.slots.register(
            {
              name: 'settings.section.icon',
              id: 'lifiui',
              order: 90,
              inject: function () { return {} },
            },
            CraftIcon,
          )
        })
      } catch (e) { /* 旧宿主可能没有图标插槽，忽略即可 */ }
    }

    module.exports = { apply: apply, inject: ['slots'] }
    return module.exports
  },
})