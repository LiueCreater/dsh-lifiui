// client.js — DSH 客户端插件（浏览器半）· 手写懒加载 CJS 工厂，无需构建
window.__ModuleLoader__.load({
  id: 'dsh-my-plugin',            // 必须等于 package.json 的 name
  factory(require) {
    const module = { exports: {} }
    const React = require('react')
    const h = React.createElement
    const NS = 'dsh-my-plugin'

    function MyPanel() {
      return h('div', { className: 'my-panel' }, 'Hello from dsh-my-plugin')
    }

    function apply(ctx) {
      ctx.effect(() => {
        const style = document.createElement('style')
        style.setAttribute('data-dsh-my-plugin', '')
        style.textContent = '/* 把 tokens.css 粘到这里，全部选择器限定在 .my- 前缀下 */'
        document.head.appendChild(style)
        return () => style.remove()
      }, 'dsh-my-plugin: styles')

      ctx.slots.inject('settings.section', () =>
        ctx.slots.register(
          { name: 'settings.section', id: 'my-plugin', order: 50, label: () => '我的插件', inject: () => ({}) },
          MyPanel,
        ),
      )
    }

    module.exports = { apply, inject: ['slots'] }
    return module.exports
  },
})
