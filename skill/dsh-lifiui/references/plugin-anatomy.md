# DSH 插件解剖（包 / 组合包 / 行 / 宿主半 / 客户端半）

> 基线：DSH 0.3.0-rc.4 · Cordis 4.x。DSH「一切皆插件」：profile 是入口；bundle 是声明了 `dsh.bundle.patch` 的 npm 包；bundle 的 patch 层再插入真正的 plugin（行）。

## 1. 三层模型

```
$DSH_HOME/profiles/<profile>/
├── package.json        # dsh.profile.bundles: ["@deepseek-ai/dsh-base", "@deepseek-ai/dsh-web-app", "dsh-my-plugin"]
├── cordis.patch.yml    # 用户自己的覆盖层
├── cordis.yml          # 组合后的结果（勿手改）
└── node_modules/       # 插件包实体
```

| 层 | 是什么 | 谁写 |
| --- | --- | --- |
| **profile** | 一套独立配置（`web` / `cli` / 自定义），决定装哪些 bundle 与配置 | 用户 / `dsh plugin add` |
| **bundle** | npm 包，`package.json` 声明 `dsh.bundle.patch: "./cordis.patch.yml"`；patch 文件里用 `- insert:` 加行 | 插件作者 |
| **行（plugin）** | cordis.yml 里的一条 `{ id, name, config }`；`name` 指向 npm 包或相对路径的入口模块 | bundle patch / 用户覆盖 |
| **插件模块** | 导出 `name` / `inject` / `Config` / `apply(ctx)` 的 ESM 模块 | 插件作者 |
| **组合包（bundle + 客户端半）** | 带 `dsh.client` 的包：同一包的宿主半 + 浏览器半，由 loader 分派 | 双面插件作者 |

## 2. package.json（双面插件模板）

```json
{
  "name": "dsh-my-plugin",
  "version": "0.1.0",
  "type": "module",
  "main": "./index.js",
  "exports": {
    ".": { "default": "./index.js" },
    "./client": { "default": "./client.js" },
    "./cordis.patch.yml": "./cordis.patch.yml",
    "./package.json": "./package.json",
    "./icon": "./icon.png"
  },
  "files": ["index.js", "lib", "client.js", "cordis.patch.yml", "icon.png", "locale", "README.md"],
  "engines": { "dsh": ">=0.3.0-rc.1" },
  "keywords": ["dsh", "dsh-plugin", "deepseek-harness"],
  "dsh": {
    "bundle": { "patch": "./cordis.patch.yml" },
    "client": { "platform": "web" }
  }
}
```

- `exports["./client"]` 是客户端半入口；`dsh.client.platform` 必须是 `"web"`。
- `dsh.client.immediately: true` 表示「第一阶段预取模块」，只给需要尽早注入全局 CSS/脚本的插件用；设置页不需要。
- 包名 kebab-case，建议 `dsh-` 前缀；npm 上重名时换成 `dsh-<你的前缀>-<功能>`。

## 3. cordis.patch.yml

```yaml
- insert:
    - id: dsh-my-plugin       # 行 id：profile 内唯一，建议 = 包名
      name: dsh-my-plugin     # 必须是「裸包名」：客户端半只挂在 name 恰等于包名的行
```

- 需要默认配置就写 `config:` 子块（会被 `Config` schema 校验）。
- 不要给 `name` 写 `./node_modules/.../index.js` 之类的路径——客户端半不会挂上去（这是最常见的「页面不出现」原因）。

## 4. 宿主半 `index.js`（Node）

```js
export const name = 'dsh-my-plugin'      // 建议等于包名
export const inject = []                  // 静态必需依赖；非必需的一律别写这里
export function apply(ctx) { /* 同步注册；耗时初始化放 ctx.effect 的异步回调里 */ }
```

- **硬依赖 vs 软依赖**：`export const inject = ['tools']` 表示没有 tools 服务插件就整体 inactive；想「缺了也能跑」用 `ctx.inject(['tools'], (c) => { … })`。
- **`ctx.effect(fn, label)`**：fn 里注册东西并返回 disposer（或 async generator）。插件停用/重载时自动逆序回收，不会留下僵尸监听器。
- `Config`：需要配置时 `export const Config = Schema.object({...})`（schemastery）；不给默认值会在缺字段时抛 `ValidationError` 让插件 inactive。
- 日志：`ctx.logger.info / warn / error`。
- 常用宿主服务：`tools`（注册工具）、`skills`（注册 Skill）、`webServer`（HTTP 路由）、`fs`（沙箱文件读写）、`connection`（登录围栏）、`systemPrompt`（提示词段）。详见 `slots-and-services.md`。

### 4.1 工具（原始 JSON Schema 定义，零依赖注册）

```js
ctx.inject(['tools'], (c) => {
  c.effect(() => c.tools.register({
    name: 'my_tool',                          // 不能是保留名 run_code
    description: '何时用 + 做什么 + 有无副作用',
    parameters: { type: 'object', additionalProperties: false, properties: { text: { type: 'string' } }, required: ['text'] },
    output: {
      schema: { type: 'object', additionalProperties: false, properties: { ok: { type: 'boolean' }, value: { type: 'string' } }, required: ['ok', 'value'] },
      render: (_args, value) => [{ type: 'text', text: value.value }],
    },
    async execute(args, exec) {
      // exec.signal：AbortSignal；exec.agent?.cwd：当前工作区
      return { ok: true, value: String(args.text) }
    },
  }), 'dsh-my-plugin: tool my_tool')
})
```

- `assertToolDefinition` 只硬性要求 `output.render` 是函数、`output.schema` 是受支持的 JSON Schema、`name !== 'run_code'`；但模型侧会按 `parameters` 校验入参，按 `output.schema` 校验返回值——**多返回一个字段都会报错**。
- 需要权限/审批的敏感工具：保留给宿主用户确认；插件里只做只读或可回滚的写入。

### 4.2 Skill

```js
ctx.inject(['skills'], (c) => {
  c.effect(() => c.skills.register({
    name: 'my-skill',                    // kebab-case
    description: '一句话说明技能何时有用',
    whenToUse: '更具体的触发条件',
    source: 'bundled',
    resourceBase: { kind: 'directory', path: skillDir }, // 让 references/ 相对路径可解析
    content: markdownBody,               // 去掉 frontmatter 的正文
  }), 'dsh-my-plugin: skill')
})
```

- 不放插件里也可以：把 `SKILL.md` + `references/` 放进项目的 `.dsh/skills/<name>/`（仅当前项目）或 `~/.dsh/skills/<name>/`（全局）。
- Skill 正文不要超过必要长度；细节拆到 `references/`，用相对路径引用。

## 5. 客户端半 `client.js`（浏览器）

**格式：手写懒加载 CJS 工厂**（无需打包器；官方指南的 `meta()` / 外部模块表也可用，但简单插件手写最稳）：

```js
window.__ModuleLoader__.load({
  id: 'dsh-my-plugin',            // === package.json.name
  factory(require) {
    var module = { exports: {} }
    var React = require('react')  // 宿主共享模块白名单里可直接 require 的库
    // …组件…
    function apply(ctx) {
      // ctx 是客户端 cordis 作用域：可用服务由 inject 声明
    }
    module.exports = { apply: apply, inject: ['slots'] }
    return module.exports
  },
})
```

- 可选 `meta: () => ({ stylesheets: {...} })` 让加载器托管 CSS；手写方案里更简单的是在 `ctx.effect` 里创建 `<style data-你的包名>` 并在清理时 `remove()`。
- `module.exports` 的 `inject` 是**客户端服务名**（`slots`、`locale`、`theme`…），不是宿主服务名。
- 组件用 `React.createElement`（无 JSX、无编译）。需要 hooks 直接 `React.useState / useEffect / useRef`。
- 样式策略：注入一段带 `data-<包名>` 的 `<style>`；所有规则限定在 `.你的前缀-*` 下；颜色优先 `var(--dsw-*)` 融入宿主，或用自己的 `--lifi-*` token。
- 客户端资源清理同样走 `ctx.effect`。

## 6. 安装、调试与排错

```bash
# 装进 profile（本地目录 → 会被 link/pnpm add）
dsh plugin --profile web add ./dsh-my-plugin
# 或者从 npm
dsh plugin --profile web add dsh-my-plugin

dsh --profile web --dump-config | grep -A3 dsh-my-plugin   # 组合结果里有你的行
dsh --profile web --dump-config > /dev/null               # 校验所有行的 Config
dsh web --port 0 --no-open                                 # 启动，看日志
```

| 现象 | 大概率原因 | 处理 |
| --- | --- | --- |
| 启动报 `ValidationError` / 行 inactive | `Config` 缺默认值、静态 `inject` 写死必需服务 | 删掉硬 `inject` 改用 `ctx.inject`；补 Config 默认值 |
| 宿主半正常，页面没出现 | patch 行 `name` 不是裸包名；`exports["./client"]` 缺失；`dsh.client.platform` 不是 `web` | 对照第 2、3 节 |
| 日志 `INACTIVE_EFFECT` | 在已失活的作用域或异步回调里裸注册 | 把注册移进 `ctx.effect` / `ctx.inject` 回调 |
| 页面渲染报错白屏 | `require` 了白名单之外的模块；组件不是合法 React 元素 | 只用 `react`；`React.createElement` 返回元素 |
| 旧宿主上某插槽报错 | 插槽名在该版本不存在 | `ctx.slots.inject` 包 `try/catch`，或先查 `dsh-client-ui-*` 是否声明该插槽 |
| 卸载后样式还在 | 没在 effect 清理里 `style.remove()` | 在 `ctx.effect` 里返回清理函数 |

## 7. 版本与兼容

- 宿主版本以 `dsh --version` 为准；`package.json` 的 `engines.dsh` 写一个你实测过的最小范围。
- 插槽与客户端服务在不同 rc 间可能增删；对不确定的插槽用 `try/catch` 软注册。
- 升级宿主后重跑第 6 节三连命令，日志干净再交付。