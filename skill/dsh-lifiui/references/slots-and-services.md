# 客户端插槽 & 宿主服务速查

> 基线：DSH 0.3.0-rc.4（`@deepseek-ai/dsh-client-ui-slots` 文档实读）。插槽表以宿主 `docs/subsystems/slots.zh.md` 与各 `dsh-client-ui-*/README.zh.md` 为准；旧版本可能少几个，注册不确定的插槽时用 `try/catch` 软注册。

## 1. 客户端插槽（`ctx.slots`）

### 1.1 常用插槽

| 插槽 | 位置 | 说明 |
| --- | --- | --- |
| `settings.section` | 设置 → 左侧导航 | 注册一个设置分区（最常用）。`label` 返回导航文案，`order` 控制排序（内置 models=10、plugins=15 等，建议自定义 ≥ 20） |
| `settings.section.icon` | 设置导航图标 | 与 `settings.section` 同 `id` 注册；组件收到 `{ size, active }`，返回一个 SVG 元素 |
| `sidebar.footer.action` | 侧栏底部（设置按钮上方） | 放状态小组件或快捷入口（余额、计数等） |
| `shell.overlay` | 应用外壳浮层 | 输入框附近的覆盖层控件；旧宿主可能没有 |
| `plugins.detail.actions` | 插件详情页页头 | 追加操作按钮；组件按 `subject` 判断是否属于自己 |
| `plugins.detail.badge` | 插件详情页标题旁 | 渲染一个标签（Tag），如「有更新」 |
| `plugins.detail.section` | 插件详情页正文下方 | 追加自定义内容区块 |
| `settings.general.group` | 设置 → 通用 → 分组 | 通用设置分组；组内条目挂 `settings.general.group.<id>.item` |

### 1.2 注册签名

```js
ctx.slots.inject('settings.section', () =>
  ctx.slots.register(
    {
      name: 'settings.section',
      id: 'my-plugin',                 // 唯一，带前缀防冲突
      order: 80,                       // 排序，数字小靠前
      label: () => '我的插件',          // 函数：返回导航文案（可以是 i18n 的 t(...)）
      inject: () => ({ t, version }),   // 可选：注入给组件的 props
      // children: { icon: { … } }      // 可选：同时声明子插槽（如 settings.section.icon）
    },
    Page,                              // React 组件
  ),
)
```

- **必须**包在 `ctx.slots.inject(slot, cb)` 里：这是声明式等待，插槽就绪/热更新时会自动重注册并在卸载时清理；直接 `ctx.slots.register` 会在重载后留下僵尸条目。
- 组件收到的 props：`{ …你的 inject() 返回值, …插槽上下文（如 subject、close 等，随插槽而定） }`。
- 图标插槽组件签名：`function Icon({ size, active }) { return React.createElement('svg', { width: size, height: size, … }, …) }`，用 `stroke="currentColor"` 自动跟随主题。
- 分区页面宽度：设置页内容列约 720–1040px；自己的根元素写 `max-width` 与 `min-width: 0`，窄屏（≤560px）下按钮换行。

## 2. 客户端服务

| 服务 | 获取 | 用途 |
| --- | --- | --- |
| `slots` | `inject: ['slots']` | 插槽注册（见上） |
| `locale` | `ctx.get('locale')` 或注入 | `locale.register(ns, dict)` / `locale.bind(ns)`；没有时回退中文硬编码 |
| `theme` | `ctx.get('theme')` 或 CSS 变量 | 宿主配色；优先使用 `--dsw-*` 变量自动跟随深浅色 |
| 宿主连接（`connection`） | 仅宿主半 | HTTP 路由的登录围栏（见 §3.4） |

> 原则：任何「可有可无」的客户端服务都用 `ctx.get('xxx')` 判空后再用；`module.exports.inject` 里只写**不写就无法工作**的服务（通常只有 `slots`）。

## 3. 宿主服务（`index.js`）

### 3.1 `tools` — 注册工具

```js
ctx.inject(['tools'], (c) => {
  c.effect(() => c.tools.register({
    name: 'my_tool',
    description: '…',
    parameters: { type: 'object', additionalProperties: false, properties: {}, required: [] },
    output: {
      schema: { type: 'object', properties: { ok: { type: 'boolean' } }, required: ['ok'], additionalProperties: false },
      render: (_args, value) => [{ type: 'text', text: value.ok ? 'done' : 'failed' }],
    },
    async execute(args, exec) { return { ok: true } },
  }), 'my-plugin: tool')
})
```

- `exec` 里常用：`exec.signal`（AbortSignal）、`exec.agent?.cwd`（当前工作区）。
- 返回值必须严格符合 `output.schema`；`render` 返回内容块数组（通常 `[{ type: 'text', text }]`）。
- 名字冲突会抛 `ToolCompositionError`；用 `<插件前缀>_<动作>` 降低概率。

### 3.2 `skills` — 注册 Skill

```js
ctx.inject(['skills'], (c) => {
  c.effect(() => c.skills.register({
    name: 'my-skill', description: '…', whenToUse: '…',
    source: 'bundled', resourceBase: { kind: 'directory', path: skillDir }, content: markdownBody,
  }), 'my-plugin: skill')
})
```

### 3.3 `webServer` — 只读 HTTP 路由

```js
ctx.inject(['webServer'], (c) => {
  c.effect(() => c.webServer.register({
    kind: 'prefix', path: '/my-plugin',                 // 路径必须带包名前缀，绝对路径、无尾斜杠
    handler(req, res) { /* 见 §3.4 守卫；auth 默认 required，不要改成 anonymous */ },
  }), 'my-plugin: routes')
})
```

- 返回 disposer，交给 `ctx.effect` 托管。
- 能不开路由就不开：页面要的数据尽量随 `client.js` 内联，避免额外依赖宿主登录态。

### 3.4 路由守卫（同源 + 登录围栏）

```js
function sameOrigin(req) {
  const host = String(req.headers.host || '')
  if (!host) return false
  const site = String(req.headers['sec-fetch-site'] || '')
  if (site && site !== 'same-origin' && site !== 'same-site' && site !== 'none') return false
  const origin = req.headers.origin
  if (origin) { try { if (new URL(origin).host !== host) return false } catch { return false } }
  return true
}
// 处理请求前：
if (!sameOrigin(req)) return sendJson(res, 403, { error: '拒绝跨源请求' })
const connection = ctx.get('connection')
const rejection = connection?.requestRejection?.(req)   // 401 需登录 / 403 策略拒绝
if (rejection) return sendJson(res, rejection, { error: '请求被拒绝' })
```

只读路由（GET/HEAD）也走守卫；写操作额外要求 POST + 同源（`sec-fetch-site: cross-site` 一律拒）。

### 3.5 `fs` — 沙箱文件读写

```js
const target = await ctx.fs.resolve(absPath, { cwd })        // async，返回 FsTarget
const info = await ctx.fs.stat(target)                       // FsInfo | undefined
await ctx.fs.writeText(target, content, undefined, signal)   // 不传 expected 即无条件写
```

- 路径相对解析用 `resolve(path, { cwd })`，不要自己拼字符串绕过沙箱。
- 不需要沙箱的纯本地生成器（如脚手架导出工具）可用 `node:fs` 并加 `flag: 'wx'` 防覆盖。

### 3.6 日志与提示词

- `ctx.logger.info / warn / error`（前缀写上 `[包名]`）。
- `ctx.systemPrompt.section({ name, order, text })` 可加一段系统提示（谨慎使用；优先工具描述与 Skill）。

## 4. 生命周期与清理对照

| 资源 | 登记方式 |
| --- | --- |
| `<style>` 标签 | `ctx.effect(() => { const s = …; document.head.appendChild(s); return () => s.remove() })` |
| 定时器 / 轮询 | `ctx.effect(() => { const t = setInterval(…); return () => clearInterval(t) })` |
| window / matchMedia 监听 | `ctx.effect` 返回 `removeEventListener` |
| 插槽注册 | `ctx.slots.inject(slot, () => ctx.slots.register(...))`（自动） |
| 工具注册 | `ctx.effect(() => ctx.tools.register(def), label)` |
| HTTP 路由 | `ctx.effect(() => installRoutes(ctx, …), label)` |
| 进行中的请求 | `AbortController`，在 effect 清理里 `abort()`；execute 里转发 `exec.signal` |

反例（都会在热重载/禁用后留下残留或报 `INACTIVE_EFFECT`）：在 `setTimeout` / `fetch.then` 回调里直接 `ctx.slots.register`、`document.body.appendChild`、`window.addEventListener` 不返回清理函数。