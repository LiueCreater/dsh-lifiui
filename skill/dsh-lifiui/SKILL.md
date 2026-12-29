---
name: dsh-lifiui
description: 为 DeepSeek Harness（dsh）制作或修改插件时的 UI、控件与交互规范。提供插件形态决策树、双面插件（宿主 Node + 客户端浏览器）解剖、客户端插槽速查、六套主题（现代/复古/简洁/玻璃拟态/终端极客/像素风）的 token 表与主题 × 控件适配层、80 个控件的皮肤目录与用户方案（插件默认/简单自定义/完全自定义含控件专属选项/创意工坊）、样式接口（data-lifi-skin + lifi-ctl-* 类名自动同步用户自定义）、交互规范、自检清单与脚手架生成方法。用于任何涉及 dsh 插件、插件设置页、插件 UI、插件控件、插件交互逻辑、插件打包与安装的任务。
whenToUse: 当用户要求为 DeepSeek Harness（dsh）制作/修改插件、插件页面、设置页、插件 UI 或交互逻辑，询问 DSH 插件怎么写、怎么选风格、怎么用用户的主题/控件方案、怎么声明样式接口、怎么注册插槽、怎么打包安装，或要把一个想法做成 dsh 插件时加载。AnTools Harness（antools）插件不适用本技能。
---

# dsh-lifiui — DeepSeek Harness 插件 UI 与交互规范

把「做一个 DSH 插件」从拍脑袋变成一条可复现的流水线：**先看用户方案 → 定形态 → 选主题与控件 → 定布局与插槽 → 定交互状态 → 写代码（声明样式接口）→ 过清单 → 实机验证**。

> 事实基线：DSH 0.3.0-rc.4（Cordis 4.x，「一切皆插件」）。若宿主版本不同，先 `dsh --version` 并在结论里标注差异。

## 0. 开工第一步：读用户方案（最重要）

用户（用 AI 做插件的开发者）会先在「设置 → 插件工坊」里选好主题、圆角、配色、控件细节，点**保存并启用**。方案库在 `$DSH_HOME/dsh-lifiui/workshop.json`（旧版 `preset.json` 仍兼容读取）。

**开工前必须调用 `lifiui_kit(part='scheme')`**（拿不到工具时读 `workshop.json` 或用 `lifiui_scaffold` 的返回）：

| 返回字段 | 含义 | 你该怎么做 |
| --- | --- | --- |
| `name` / `mode` | 启用方案名与模式 | 回复里写明「按你的方案『X』（模式）」 |
| `baseStyleId` | 主题 id（modern/retro/minimal/glass/terminal/pixel） | `lifiui_scaffold` **不传 `style`** 即自动套用；传了就按你传的走 |
| `accent` / `radiusScale` / `density` | 主题级调参（**任何模式都生效**） | 写进 `tokens.css`；密度在 padding/gap 上按倍率换算 |
| `borderScale` / `fontScale` | 方案级边框/字体倍率（simple/full 生效） | 已由 `config.ctlOverrides` / 运行时 CSS 处理，不要手写 |
| `surfaceColor` / `bgColor` / `textColor` / `bgImage` | 页面级扩展色与背景图（full 生效） | 已同步进方案；`client.js` 根元素带 `data-lifi-skin` 就会生效 |
| `controls` | 每个控件的覆盖（`{button:{radius:24,shadow:'hard'}, heatmap:{pattern:'image',cellShape:'circle'}, ...}`：通用项 + 专属选项，见 `references/control-catalog.md` 的专属选项表） | 生成 `controls.css` + `.lifi-ctl-*` 类名；**不要覆盖这些类名的外观**；专属选项只影响对应控件 |

**铁律**：
1. 用户有启用方案且没有明确说「换风格 / 不要方案」→ **一律按方案走**，不要在六套主题里重新让用户选，也不要「美化」回主题默认值。
2. 用户方案里定好的圆角 / 配色 / 控件样式，不要在插件自己的 CSS 里写死（`border-radius: 8px`、`#7c3aed` 之类）；外观交给我们给的 token 与 `.lifi-ctl-*` 类，插件只写布局（宽高、间距、flex/grid）。
3. 页面上每个可见控件都挂 `lifi-ctl lifi-ctl-<id>` 类名，并在页面根节点加 `data-lifi-skin`；这样用户在工坊**再次保存新自定义后，已装好的插件会自动同步新样式**（无需重装、无需改代码）。写法见 `references/style-interface.md`。
4. 用户的方案只改外观（颜色/圆角/字号/透明度/阴影/背景图/图片/控件专属选项），不改你的布局与文案；`插件默认` 模式下控件覆盖不生效，只保留主题级调参；专属选项只在 `完全自定义` 生效。

## 1. 配套工具（宿主装了本插件时可用）

- `lifiui_kit`：`part=overview|tokens|rules|checklist|slots|snippets|preset|scheme|controls|skin|all`，`style=modern|retro|minimal|glass|terminal|pixel|all`。
  - 写代码前：`part='scheme'`（看启用方案）→ `part='tokens'`（不传 style 自动用方案主题与主色/圆角）→ `part='controls'`（命中的 `.lifi-ctl-*` 类名与控件覆盖摘要）→ `part='skin'`（样式接口写法）→ `part='rules'` / `'checklist'`。
  - 不确定插槽名时 `part='slots'`。
- `lifiui_scaffold`：`targetDir`（必填）、`packageName`、`displayName`、`pageTitle`、`style`（缺省=用户方案主题，没有方案才 modern；**传了与方案不同的 style 则不套方案**）、`withHostTool`、`dryRun`。
  生成 `package.json / cordis.patch.yml / index.js / client.js / tokens.css / controls.css / README.md`，已存在文件不覆盖；返回值里的 `schemeApplied`（是否写入了方案覆盖）、`schemeName`、`mode`、`presetApplied` 要用在回复里。
  生成的 `client.js` 已经做好两件事：根元素带 `data-lifi-skin`、控件挂 `lifi-ctl lifi-ctl-*`（外加一份静态 `controls.css` 兜底）。运行时同步不用插件自己写——工坊常驻的 `<style data-dsh-lifiui-runtime>` 会自动覆盖声明了 `data-lifi-skin` 的插件，用户保存方案即热更新。
- 如果宿主没有这两个工具（技能被单独拷贝到 `~/.dsh/skills/`），直接读本目录下的 `references/` 与 `assets/`。
- HTTP 只读接口（其它插件 / 脚本可用）：`GET /dsh-lifiui/skin.json`（当前方案 + 摘要）、`GET /dsh-lifiui/skin.css`（当前运行时皮肤 CSS）、`GET /dsh-lifiui/workshop`（整套方案库）。

## 2. 决策树：这次到底要做什么形态？

| 用户想要 | 形态 | 落点 |
| --- | --- | --- |
| 给模型加一个动作（查、算、调接口、改文件） | 宿主工具 tool | `index.js` → `ctx.tools.register()` |
| 给用户加一条 `/xxx` 指令 | 宿主命令 command | `ctx.commands`（见宿主版本；不确定时改成工具 + 提示词） |
| 教模型一套做法（不写代码） | Skill | `SKILL.md` + `references/` |
| 一个配置/管理界面 | 客户端页面 | `client.js` → `ctx.slots.register('settings.section', …)` |
| 界面 + 能力 | 双面插件（推荐） | 宿主 `index.js` + 客户端 `client.js`（同一包，`dsh.bundle.patch` + `dsh.client`） |
| 只加样式/覆盖层 | 纯客户端插件 | 只有 `client.js`，宿主半留空 `apply(){}` |
| 已有插件只想换 UI 皮肤 | 给现有页面挂 `data-lifi-skin` + 把控件换成 `lifi-ctl-*` 类，或在根节点挂 `window.LifiUI` | 见 `references/style-interface.md` |

**判断口诀**：模型要「做」→ 宿主；用户要「看/点/改」→ 客户端；两者都要 → 双面；只是换外观 → 挂样式接口，不要重写页面。能只改客户端就不要动宿主。

## 3. 七步流程

### 第 1 步 · 需求澄清（只问缺了就做不下去的）
- 插件给谁用？在哪个界面出现（设置分区 / 侧栏 / 插件详情页 / 覆盖层）？
- 要展示/编辑什么数据？数据从哪来（本地配置 / 宿主服务 / 网络）？
- 有没有会「删除/覆盖/发送」的动作？有 → 必须做确认流。

### 第 2 步 · 用用户方案（没有方案才让用户选主题）
**先查方案**（`lifiui_kit(part='scheme')`）：有启用方案、且用户没说要换 → 直接按方案走，并在回复里说明「按你的方案：主题 X · 主色 Y · 圆角 ×a · 密度 ×b · 控件覆盖 N 项（模式）」。
- 用户说「换风格 / 重新选」或没有方案时，才给 2–3 个候选让他选。六套主题（详见 `references/ui-styles.md`，实时看效果用「设置 → 插件工坊 → 风格范本」或 `assets/preview/<style>.html`；任一控件在每套主题下都有该主题专属观感，由主题适配层 `craftThemeControlsCss` 自动带上）：

| id | 名称 | 一句话 | 适合 |
| --- | --- | --- | --- |
| `modern` | 现代风 | 卡片分层、柔和阴影、蓝紫强调 | 设置页、数据面板、表单工具（默认最稳） |
| `retro` | 复古风 | 米黄纸感、硬阴影、衬线标题、大写标签 | 阅读/笔记、档案收藏、有故事感的小工具 |
| `minimal` | 简洁风 | 黑白灰、细描边、高留白、无阴影 | 文本处理、效率工具、长时间专注界面 |
| `glass` | 玻璃拟态 | 半透明磨砂卡片浮在渐变光晕上 | 桌面小组件、外观/主题类插件、展示型面板 |
| `terminal` | 终端极客 | 全等宽、扫描线、荧光绿、直角描边、`[ ]` 方括号按钮 | 开发/调试工具、日志监控、命令行增强 |
| `pixel` | 像素风（v0.5.0） | 零圆角、2px 描边、3px 阶梯硬投影、按下位移一格、等宽像素字、网格底 | 游戏化插件、街机/掌机气质、轻松有趣的工具 |

定了主题后**全程只用该主题的 token**，不要混搭。用户对控件的自定义一律通过 `.lifi-ctl-*` 类承接，不要另起一套样式。

### 第 3 步 · 定布局与控件
- 页面挂哪里：`settings.section`（最常用）→ 配 `settings.section.icon` 给导航图标。
- 一页只讲一件事：**标题 + 一句话说明 + 1~2 张卡片 + 主操作**。
- 列表/详情放同一分区内做切换，不要为每个子页面注册一个新分区。
- 每个控件都从**控件目录**（`references/control-catalog.md`，80 个 / 7 组：操作、输入、选择、导航、容器、反馈、图表）里挑 `lifi-ctl-<id>` 类名挂上，例如输入框 `lifi-ctl lifi-ctl-input`、主按钮 `lifi-ctl lifi-ctl-button is-primary`、有框卡片 `lifi-ctl lifi-ctl-card`。类名只管外观，布局类照旧自己写（如 `dsh-my-plugin-row`）。
- 细节与全部可用插槽见 `references/slots-and-services.md`。

### 第 4 步 · 定交互状态（写代码前先把五种状态画出来）
每个数据区都要回答：加载中？空？出错？成功？禁用为什么？
- 加载 < 300ms 不提示；超过则骨架屏（`lifi-ctl-skeleton`）或按钮内「保存中…」并禁用。
- 空状态（`lifi-ctl-empty`）= 一句说明 + 唯一主操作；错误（`lifi-ctl-alert`）= 人话 + 保留输入 + 重试入口。
- 不可撤销动作 → 二次确认（`lifi-ctl-dialog`），确认按钮写清对象（「删除规则“每日摘要”」），默认焦点在「取消」。
- 动效只用 token 时长（90–200ms）；`prefers-reduced-motion` 时全部关闭。
- 完整规范见 `references/interaction-spec.md`。

### 第 5 步 · 实现（宿主 + 客户端）
最小双面包（4 个文件 + tokens.css，零构建）：

```
dsh-my-plugin/
├── package.json        # dsh.bundle.patch + dsh.client{platform:"web"} + exports("./client") + exports["./controls.css"] + lifiui.skin
├── cordis.patch.yml    # - insert: [{ id: dsh-my-plugin, name: dsh-my-plugin }]  ← name 必须是裸包名
├── index.js            # 宿主半：export const name + export function apply(ctx)
├── client.js           # window.__ModuleLoader__.load({ id:'dsh-my-plugin', factory(require){…} })
├── tokens.css          # 主题 tokens（.lifi[data-style][data-theme]）
├── controls.css        # 控件基础皮肤 + 用户方案覆盖（.lifi-ctl-*）
└── README.md
```

页面骨架（完整版用 `lifiui_scaffold` 生成，**推荐直接用它**）：

```html
<section class="lifi" data-style="modern" data-theme="light" data-lifi-skin>
  <div class="dsh-my-plugin-card lifi-ctl lifi-ctl-card">
    <input class="lifi-ctl lifi-ctl-input" aria-label="标题">
    <button class="lifi-ctl lifi-ctl-button is-primary">保存</button>
  </div>
</section>
```

`client.js` 里要做两件事：① 引入 `tokens.css` 与 `controls.css`（或把内容内联进 `<style>`）；② 页面根节点带 `data-lifi-skin`，这样宿主运行时会自动注入用户在工坊里保存的方案（含**新保存后的热同步**）。其它插件若想程序化读取/订阅，用 `window.LifiUI`（见 `references/style-interface.md`）。

硬约束（违反任何一条都算没做完）：

| 必须 | 禁止 |
| --- | --- |
| 开工先读用户方案；有启用方案且未要求换风格时按方案（主题 + 主色 + 圆角 + 密度 + 控件覆盖）生成，并在回复里说明 | 忽略用户方案擅自换回主题默认；不说明就悄悄换掉用户的调参 |
| 页面根元素带 `data-lifi-skin`，控件挂 `lifi-ctl lifi-ctl-*` 类 | 给 `.lifi-ctl-*` 写死颜色/圆角/字号/边框/阴影；绕开类名自己画按钮；图表类控件自画点阵而不留 `.lifi-ctl-heatmap i` 格子（会丢掉图片点阵能力） |
| 所有样式限定在自己的前缀类（如 `.dsh-my-plugin-*`）下 | `body{}`、`*{}`、`button{}` 等全局选择器；覆盖 `--dsw-*` 变量 |
| 颜色/圆角/阴影/动效全部走 `--lifi-*` token，浅深两套 | 散落的魔法色值；只做一套主题；`filter: invert` 糊弄深色 |
| 用 `ctx.effect` 登记样式标签、定时器、监听器、AbortController 的清理 | `apply` 里裸写 `setInterval` / `addEventListener` / `document.body.appendChild` |
| 可选服务用 `ctx.inject([...])` 软依赖，缺了也照常加载 | 顶层静态 `inject: ['tools']` 让插件在缺服务时整体 inactive |
| 异步操作转发 `exec.signal` / `AbortSignal`，取消后不再写状态 | 忽略取消；取消后还弹 Toast |
| 路由只读为主；任何写操作都要同源校验 + `connection.requestRejection` | 无守卫的 `POST`；把本地路径直接拼进 URL |
| 工具声明 `output.schema` 且 `execute` 只返回 schema 允许的 JSON | 返回 schema 之外的多余字段 |

### 第 6 步 · 过自检清单
逐条对照 `references/checklists.md`（A 包结构 / B 页面与 UI / C 宿主接口与安全 / D 验证与交付），或者让用户在「设置 → 插件工坊 → 自检清单」里勾。**不要跳过 C 与 D。**

### 第 7 步 · 实机验证（交付必须带证据）
```bash
node --check index.js && node --check client.js        # 语法
dsh plugin --profile web add ./dsh-my-plugin           # 装入测试 profile（或 link:）
dsh --profile web --dump-config | grep -A2 dsh-my-plugin   # 组合结果里能看到你的行
dsh web --port 0 --no-open                             # 起服务，看启动日志无 ValidationError / inactive
# 打开设置页确认：条目出现、样式生效、深浅色都对、禁用插件后条目干净消失
# 样式接口回归：在工坊里改一个控件（如把按钮圆角拉到 24）→ 保存并启用 → 不刷新/刷新后该插件页面自动变样
```
实测后把「验证结果 + 已知限制」写进交付，不要只写「已完成」。

## 4. 常见坑（踩过记下的）

1. **客户端半不生效**：`cordis.patch.yml` 里那一行的 `name` 不是裸包名（例如写成了相对路径或 `pkg/lib/index.js`）。客户端半只挂在「`name` 恰等于包名」的那一行。
2. **`settings.section` 注册了但导航不显示**：忘了 `ctx.slots.inject(slot, () => ctx.slots.register(...))` 的声明式等待，或 `label` 不是返回字符串的函数。
3. **`ValidationError` / `inactive`**：`Config` 没给默认值、`inject` 写死必需服务、或 `ctx.effect` 回调里抛异常。查 `dsh --profile web --dump-config` 与启动日志。
4. **`INACTIVE_EFFECT`**：在已经失活的 ctx 上注册东西（通常是在异步回调里直接 `ctx.slots.register`），改成在 `ctx.effect` / `ctx.inject` 回调里同步注册。
5. **样式泄漏到宿主**：写了无前缀选择器。所有规则前置 `.your-prefix`，或在 `@scope` 不适用的旧引擎下逐条加前缀。
6. **深色模式下发白**：卡片背景写死 `#fff`；改用 `var(--lifi-surface)`。
7. **字体从外网加载**：DSH 桌面/离线环境会失败；只用系统字体栈（范本里的 `--lifi-font-*` 就是）。
8. **工具返回值被 schema 卡住**：`output.schema` 少写了字段或 `additionalProperties: false` 下多返回了键，会直接报校验错。
9. **用户改了工坊方案，插件没变**：页面根节点没带 `data-lifi-skin`；或控件没挂 `lifi-ctl-*` 类（自定义只作用于这些类名）；或插件 CSS 里用了 `!important` 把外观钉死了。
10. **开了「插件默认」模式却期待控件覆盖**：该模式只保留主题级调参（主色/圆角倍率/密度），控件覆盖不生效、生成脚手架也不写 `controls.css` 覆盖——这是设计行为，回复里要说明。

## 5. 参考文件

| 文件 | 内容 |
| --- | --- |
| `references/style-interface.md` | **样式接口**：`data-lifi-skin` 声明式接入、`lifi-ctl-*` 类名、`window.LifiUI` JS API、`/skin.css` `/skin.json`、热同步机制、四种模式的生效范围、接入检查表 |
| `references/control-catalog.md` | 控件目录（80 个 / 7 组，自动生成）：id、类名、用途、是否支持底色/背景图/换图、专属选项（28 个控件 66 项）与覆盖字段 |
| `references/plugin-anatomy.md` | 包清单、组合包 / bundle / 行、宿主半与客户端半的完整契约、常见报错对照 |
| `references/slots-and-services.md` | 客户端插槽清单与注册签名、宿主服务（tools / skills / webServer / fs / logger）、路由守卫写法 |
| `references/ui-styles.md` | 六套主题的设计要点、token 对照表、主题 × 控件适配层、控件专属选项与四种模式（插件默认/简单自定义/完全自定义/创意工坊） |
| `references/interaction-spec.md` | 交互规范全文（状态、反馈、输入、键盘可访问性、隔离）+ 文案示例 |
| `references/checklists.md` | 自检清单全文（A/B/C/D 四组） |
| `assets/preview/<style>.html` | 六套主题的独立单文件工坊预览（零外链，可直接打开） |
| `assets/tokens/<style>.css` | 六套主题的 tokens.css |
| `assets/scaffold/client.js` · `index.js` | 最小客户端 / 宿主骨架 |

## 6. 交付话术模板（给用户的收尾）

- 做了什么：形态（工具 / 页面 / 双面）+ 用的用户方案（方案名 · 主题 · 模式 · 控件覆盖数）+ 入口位置（设置 → xxx）。
- 样式接口：根元素 `data-lifi-skin`、挂了哪些 `lifi-ctl-*` 类名；用户在工坊再改样式会自动同步。
- 验证：`--dump-config` 结果、启动日志、页面截图/描述、样式接口同步实测结果。
- 已知限制：哪些宿主版本、哪些插槽可能缺失、哪些行为需要重启/重载；「插件默认」模式下控件覆盖不生效等。
- 下一步建议：去工坊调控件、换方案、加确认流、或把 `dsh-lifiui` 清单勾完。