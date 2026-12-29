# dsh-lifiui — 设计与验证记录（v0.1.0 → v0.4.0；§11 v0.2、§12 v0.3、§13 v0.4）

## 1. 目标与非目标

**目标**：为 DeepSeek Harness（dsh）插件开发者与 DSH 内的模型，提供一套「可直接执行」的插件 UI/交互规范与风格范本：
1. 在 DSH 设置里有一个「插件工坊」页面：选风格、实时预览、调参、抄 token/骨架、过自检清单、导出一个可安装的脚手架 zip。
2. 模型在 DSH 里写插件时，能通过 Skill 与工具拿到同一套规范与范本（同一份数据源，不漂移）。
3. 不修改任何宿主文件；遵循 DSH 0.3.x 的 bundle / client / slot / skill 契约。

**非目标（本期不做）**：发布到 npm / GitHub；图床上传或云端模板市场；为 DSH 旧版（< 0.3）做兼容层；非中文界面运行时切换；非 DSH 宿主（如 AnTools Harness）的适配。

## 2. 关键决策

| # | 决策 | 理由 |
| --- | --- | --- |
| D1 | **一个包三种形态合一**：客户端页面 + 宿主工具 + 内置 Skill | 人（页面）与模型（Skill/工具）共用同一份 `lib/kits.js` / `lib/content.js`，避免规范文档与「实际可抄的代码」两套口径 |
| D2 | **客户端半零构建手写工厂**（`window.__ModuleLoader__.load({id,factory})`） | 对照本机已装 `dsh-lifiwallpaper@0.2.7` 与 `dsh-lifi-adapters@0.1.0` 的真实写法，手写即可被 0.3.x 正常加载；无需 bundler，仓库 `node_modules` 为零，`node --check` 可全量校验 |
| D3 | **工坊 UI 用纯 DOM（`src/studio-dom.js`），React 只做外壳** | 同一份 UI 逻辑同时服务 DSH 内页面（`client.js` 里 `React.useRef + useEffect` 挂载）与独立单文件 HTML（`dist/...-studio.html`），单文件版就是真实页面本体，不是仿制品 |
| D4 | **5 套风格共享一套语义 token 契约（`--lifi-*`）** | 换风格 = 换 token 值；配置器只需覆盖 4 个变量（accent/on-accent/radius-scale/density）即可实时换肤；用户插件复制 tokens.css 即可用 |
| D5 | **壳层读宿主 `--dsw-*`（带 fallback），预览层用风格 token** | 工坊外壳在 DSH 浅/深主题下自动融入（实测 dark 下 `--lifi-shell-bg` 解析为 `#353638`，字色 `rgb(249,250,251)`）；预览区独立切浅/深，不受宿主影响 |
| D6 | **容器查询（`@container`）而不是视口媒体查询做主响应式** | DSH 的设置是 1440 宽视口里的 ~560px 弹窗，视口断点不触发；实测首版两栏在弹窗里被挤坏，改为容器 ≤900px 时风格卡片横排滚动、预览单列 |
| D7 | **宿主半不 import 任何 `@deepseek-ai/*` 模块** | 工具用原始 JSON Schema 定义（`assertToolDefinition` 只要求 `output.render` 函数 + 支持 JSON Schema + 名字不为 `run_code`）；Skill 用 `ctx.skills.register()`。避免运行时分发/peer 解析问题，包零依赖 |
| D8 | **所有可选服务软依赖**：`ctx.inject(['skills'|'tools'|'webServer'])` + `try/catch` | 宿主缺任一服务时插件仍加载、不 inactive；`registerSkill` 失败也只 warn |
| D9 | **只读 HTTP 路由 + 双重守卫**：GET/HEAD 白名单 → 同源校验 → `connection.requestRejection()`；`auth` 保持默认 required | 页面数据已内联在 `client.js`，路由只是调试/扩展接口，攻击面最小；实测未登录 401、跨源 403、POST 405 |
| D10 | **脚手架 = 6 文件最小双面包**，`flag:'wx'` 写文件（已存在不覆盖），可选 `dryRun` | 与官方最小结构逐字对齐（`cordis.patch.yml` 行 `name` 为裸包名、`exports["./client"]`、`dsh.client.platform="web"`），生成物自带所选风格 token 与可交互演示面板 |
| D11 | **ZIP 用 store（不压缩）纯手写**（CRC32 + 本地头/中央目录/EOCD），宿主与浏览器共用 `src/scaffold-core.js` | 浏览器端不能依赖第三方库；store 模式被所有解压器与 Windows 资源管理器接受；`unzip -t` 通过、Playwright 真实下载解压后 `node --check` 通过 |
| D12 | **两份 zip**：完整插件包 `dsh-lifiui-<ver>.zip` 与仅 Skill `-skill.zip` | 用户可能只想把 Skill 放 `~/.dsh/skills/` |
| D13 | **单一真源 + 构建脚本**：`lib/kits.js`、`lib/content.js` → `scripts/build.mjs` 生成 `client.js`、`lib/scaffold.js`、`templates/*`、`skill/.../assets/*`、`dist/*` | 满足「可用构建脚本重复生成」；`scripts/validate.mjs` 检查生成物与版本一致 |

## 3. Token 契约

- 38 个键：字体 3、圆角 4、控件高度/标题字重/描边宽度/标签大小写/字距 5、动效 2、颜色 16（bg/bgImage/bgSize/surface/surface2/border/borderStrong/text/text2/text3/accent/accent2/onAccent/ok/okBg/warn/warnBg/danger/dangerBg 合并计数）、阴影 3、模糊 1、焦点环 1、密度由 `--lifi-density` 控制。
- 命名：`onAccent → --lifi-on-accent`，`radiusMd → --lifi-radius-md`，`fontSans → --lifi-font-sans`（`lib/kits.js: cssVarName`，测试锁定）。
- 浅/深两组值都逐项手调；正文/次级文字/主按钮/状态徽章对比度由 `test/unit.test.mjs` 校验（玻璃拟态浅色主色首版 `#0284c7` 4.10:1 不达标 → 改为 `#0369a1` 5.93:1）。
- 配置器公式：`--lifi-on-accent` 按相对亮度 > 0.42 取 `#0b1020` 否则 `#ffffff`；圆角 `calc(var(--lifi-radius-md) * var(--lifi-radius-scale,1))`；间距 `calc(16px * var(--lifi-density,1))`。

## 4. 页面信息架构与交互

- 4 个页签：**风格范本 / 交互规范 / 自检清单 / 导出脚手架**（`role=tablist` + `aria-selected`；隐藏面板用 `hidden`）。
- 风格页签：风格卡（名称+英文+一句话+3 个标签+4 色 swatch，`aria-pressed`）→ 预览舞台（栏头元信息「浅色 · 圆角 ×1.0 · 密度 ×1.00」+ 风格说明 + 示例插件面板）→ 配置器（主题分段、6 预设主色+取色器+恢复默认、圆角倍率、密度）→ 代码盒（tokens.css / tokens.json / client.js 骨架 + 复制按钮）。
- 预览面板展示组件：标题/说明、输入框、分段控件、开关、状态徽章（ok/warn/danger）、4 种按钮（主/次/禁用/危险）、错误 Alert、空状态、骨架屏、危险确认条、token 色板、浮动 Toast。所有交互可点（开关、分段切换真实响应）。
- 自检清单：32 条唯一 id、分组、`input[type=checkbox]`、进度条（`role=progressbar` + `aria-valuenow`）、清空按钮；状态持久化到 `localStorage`（键 `dsh-lifiui:v1`，单文件版为独立键）。
- 导出：包名实时归一化（`My Toolkit! → dsh-my-toolkit`）、6 文件实时清单带字节数、下载 `dsh-<name>-0.1.0.zip` 并给出安装命令提示。
- 可访问性：全部控件为原生 `button/input/select`，可见 `:focus-visible` 环，`aria-label` 补齐无文字按钮，语义化标题层级，带 `prefers-reduced-motion` 关闭动效。
- 错误路径：`localStorage` 不可用（隐私模式）静默降级；复制走 `navigator.clipboard` + `execCommand` 回退（带「已复制/复制失败」反馈）；导出异常显示 `is-error` 文案。

## 5. 宿主集成

- `index.js`：`name = 'dsh-lifiui'`；依次软注入 `skills`（registerSkill）、`tools`（registerTools）、`webServer`（installRoutes）；日志前缀 `[dsh-lifiui]`。
- `lib/tools.js`：`lifiui_kit`（part/style 白名单兜底）、`lifiui_scaffold`（`targetDir` 空/根目录拒绝；解析 `exec.agent.cwd`；`flag:'wx'`）；`output.schema` 严格匹配返回键（测试逐一断言）。
- `lib/http.js`：`kind:'prefix', path:'/dsh-lifiui'`；`/health` `/kits` `/kit?style=`；404 列出可用路由。
- `lib/skill.js`：解析 `SKILL.md` frontmatter，`source:'bundled'`，`resourceBase` 指向 `skill/dsh-lifiui`；`ctx.effect` 托管 disposer。
- 清理：样式标签、工具、路由、Skill 全部经 `ctx.effect` 返回 disposer（mock 测试断言 2 工具 / 1 Skill / 1 路由均被撤销）。

## 6. 验证记录（本机实测）

**环境**：Linux VM · Node v22.24.0 · pnpm 11.7.0 · `@deepseek-ai/dsh@0.3.0-rc.4` 安装于 `/tmp/dsh-runtime`（独立沙箱 `DSH_HOME=/tmp/dsh-test-home`，不影响 `~/.dsh`）· Chromium（Playwright 驱动）。

| 验证项 | 命令/方法 | 结果 |
| --- | --- | --- |
| 全量语法 | `node --check` × index/client/lib/src/scripts | 通过 |
| 单元测试 | `node --test test/unit.test.mjs` | **12/12 通过**（含脚手架 CSS 换行回归断言；风格完整性、token CSS、WCAG 对比度、规范/清单完整性、入口注册与清理、路由守卫、脚手架生成 + `node --check`、ZIP 结构 + CRC + `unzip -t`、产物同步与零外链、SKILL.md） |
| 静态校验 | `node scripts/validate.mjs` | 全部通过（见构建输出） |
| 安装 | `DSH_HOME=/tmp/dsh-test-home dsh plugin --profile web add <dir>` | pnpm link 成功，`dsh.profile.bundles` 自动追加 `dsh-lifiui` |
| 组合配置 | `dsh --profile web --dump-config \| grep -A2 dsh-lifiui` | 出现 `# == dsh-lifiui` 行（`id` / `name` 均为包名） |
| 启动 | `dsh web --port 38123 --no-open` + 浏览器（跳过 Get started） | 应用正常；设置导航出现「插件工坊」（带图标）；工坊 4 页签渲染，`console`/`pageerror` 0 条 |
| 宿主主题 | General → Appearance → Dark 后重开 | 外壳跟随宿主变暗（`--lifi-shell-bg: #353638`、文字 `rgb(249,250,251)`）；预览区独立切换正常 |
| 只读路由 | 浏览器内 `fetch('/dsh-lifiui/health')`；`curl` 未登录；跨源、POST | 已登录 200 JSON；未登录 401；跨源 403；POST 405（单元测试） |
| 工具注册 | 真实 `@deepseek-ai/dsh-tools` 的 `assertObjectJsonSchema` / `validateJsonSchemaValue` + Cordis `ToolsService` + `dsh-system-prompt`（桩 `sessionProjections`） | 两个工具 schema 合法；`execute` 输出通过 schema 校验；`tools.registered('lifiui_kit')` 返回定义；二次 scaffold 写入 `written:0, skipped:6` |
| Skill 注册 | 真实 Cordis + `@deepseek-ai/dsh-skill` | `skills.list()` 返回 `dsh-lifiui / bundled / runtime` |
| 单文件版 E2E | `python3 test/e2e_studio.py dist/dsh-lifiui-0.1.0-studio.html /tmp/dsh-shots` | PASS：5 风格 × 2 主题切换截图、配置器（主色/圆角）、代码页签、规则页、清单持久化（刷新后仍勾选）、导出下载 zip 解压 6 文件 + `node --check`、420px 窄屏无横向溢出、0 console 错误 |
| 脚手架实装 | 将导出的 `dsh-my-toolkit` 装进同一沙箱 profile 并重启 web（见 §6.1） | 见下 |

### 6.1 脚手架实装（用本插件导出的插件再跑一遍 DSH）

工坊真实下载的 `dsh-my-toolkit-0.1.0.zip`（6 文件、16932 B）解压后用 `dsh plugin --profile web add` 装入同一沙箱 profile：
`dsh.profile.bundles` 变为 `['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app', 'dsh-lifiui', 'dsh-my-toolkit']`，`--dump-config` 出现 `# == dsh-my-toolkit`。重启 `dsh web` 后，设置导航同时出现「我的工具箱」（order 80，脚手架）与「插件工坊」（order 90）：
- 复古风主题生效：根容器 `rgb(243,234,212)` + 点阵背景图、Georgia 标题、卡片 `rgb(251,244,226)` / 圆角 4px / 1px 描边、主按钮 `rgb(180,83,9)`、开关 `aria-checked true→false` 可切换；保存后按钮变「已保存」并出现 note；「切到深色」后根容器 `rgb(30,26,19)`、卡片 `rgb(42,37,27)`、主按钮 `rgb(227,168,87)`、标题 `rgb(242,231,203)`；宿主深色下页面独立不受影响；`console`/`pageerror` 0 条。
- **本次实装发现并修复**：导出的 `client.js` 内嵌 CSS 在 tokens 与 demo 段之间出现了字面量 `\n`（模板字符串多转义一层），导致首条根规则 `.dsh-my-toolkit { … }` 解析失败、页面背景/内边距/字体全部丢失（在工坊与单测里都看不出来，只有真实装进 DSH 才暴露）。修复 `src/scaffold-core.js` 的拼接转义，并在 `test/unit.test.mjs` 增加回归断言（解码内嵌 CSS 后不含字面量 `\n`、根规则独占一行且含 `background: var(--lifi-bg)`）；重建、重跑 e2e 与实装复检通过。
- 复现脚本：`/tmp/dsh_scaffold_check2.py`（临时）；步骤已固化在 `DESIGN.md` §6 与本段。

## 7. 复查中发现并修复的问题

| 问题 | 发现方式 | 修复 |
| --- | --- | --- |
| 首版单文件版组件完全无样式（预览白底、按钮没边框） | 浏览器截图 | 构建时把五套风格 `buildTokensCss` 注入工坊 CSS（`scripts/build.mjs`）；此前只设置了 4 个入口变量，其余 `--lifi-*` 未定义 |
| 卡片内第一列高度被撑到 180px（空白过大） | 截图 | `.lifi-s-col` 去掉 `flex: 1 1 180px`，改为仅 `.lifi-s-row > .lifi-s-col` 生效 |
| Toast 遮挡确认区按钮 | 截图 | 预览容器底部留 72px（`padding-bottom`） |
| DSH 设置弹窗内（约 560px）两栏被挤扁、徽章竖排换行 | 实机截图 | `.lifi-app` 设 `container-type: inline-size` + `@container (max-width: 900px/520px)` 规则；徽章/按钮/分段项 `white-space: nowrap` |
| 导出表单复选框打勾后出现删除线 | 深色实机截图 | 删除线只作用于 `.lifi-check-group` 内，不再波及导出表单 |
| 玻璃拟态浅色主色对白字 4.10:1 不达标 | 单元测试（对比度） | `accent #0284c7 → #0369a1`（5.93:1），同步 focusRing 与 ui-styles.md |
| `tokensJson()` 的 `themes` 用原始键名、与 `variables`/工坊输出不一致 | 单元测试 | 统一用 CSS 变量名做键 |
| 脚手架 `main: "index.js"` 与规范示例 `./index.js` 不一致 | 单元测试 | 改为 `./index.js` |
| 测试 mock 作用域缺 `ctx.get` 与 ternary 断言写错（测试自身问题） | 单元测试 | 修正 mock 与断言 |
| **导出的脚手架装进 DSH 后整页无背景/内边距/字体**（CSS 段间为字面量 `\n`，根规则被浏览器丢弃） | 脚手架实装到沙箱 DSH 后看 computed style | `src/scaffold-core.js` 改用真换行；`test/unit.test.mjs` 加回归断言；重建并实装复检 |
| 真实 DSH 的「我的工具箱」页里导航条出现两条设置项（「我的工具箱」order 80 与「插件工坊」order 90） | 实机截图 | 预期行为（两个独立插件），无需修 |
| 沙箱 profile 里遗留实验文件（如旧的导出脚手架）可能干扰 | `--dump-config` 核对 bundles | 交付前不写入用户 `~/.dsh`，全部验证只在 `/tmp/dsh-test-home` 沙箱 |

## 8. 备选方案与取舍

- **纯 Skill / 纯插件**：用户拍板「双面插件 + 内置 Skill」。纯 Skill 没有可视化选风格体验；纯插件则是模型拿不到规范。合并后包体仍只有 ~106 KB（client.js）+ 少量宿主代码。
- **页面用 React 组件 + 构建器（tsdown）**：官方指南推荐用于复杂插件；但本插件为了「零 node_modules + 可 `node --check` + 单文件版同源」，采用手写工厂 + 纯 DOM 挂载；代价是没用宿主的 `--dsw-radius-*` 等组件级样式，但换来了在 DSH 与独立 HTML 两处 100% 一致。
- **工坊数据走 HTTP 路由**：放弃，改为内联（页面离线可用、少一个失败面）；路由保留为只读调试接口。
- **导出走宿主路由写盘**：放弃，改为浏览器 Blob 下载；宿主工具 `lifiui_scaffold` 另行负责写盘（服务模型场景）。
- **ImageGen 生成 5 张风格海报**：未采用，5 套真实预览 HTML 已是更准确的「范本」；截图由真实渲染生成（`/tmp/dsh-shots/style-*-*.png` 与实机截图）。
- **给 DSH 深色主题单独做一套壳层配色**：不需要，读 `--dsw-*` 自动跟随；深色实测通过。

## 9. 后续可做（未纳入 0.1.0）

1. 工坊加「风格混搭」与「导入自定义 tokens.json」。
2. 脚手架可选附带 `locale/`、`icon.png`、单文件预览 HTML。
3. `ctx.locale` 接入，导航与页面按宿主语言切换。
4. 在 GitHub 建 `dsh-lifiui` 仓库并发布 npm / 接入你的插件索引（需你确认，本次按拍板仅本地交付）。
5. 兼容 DSH 0.2.x：对 `settings.section` 的注册签名做能力探测。

## 10. 参考

- 《DeepSeek Harness 插件开发指南》 <https://lgiang517.github.io/deepseek-harness-plugin-guide/>（12 章 + 附录；对照 0.3.0-rc.4 源码复核）
- DSH 包内文档：`@deepseek-ai/dsh/docs/cookbook/adding-a-settings-card.zh.md`、`extension-cookbook.zh.md`、`subsystems/client-modules.zh.md`、`subsystems/slots.zh.md`、`user/develop/basic/publishing.zh.md`
- 真实源码范本：`dsh-lifiwallpaper@0.2.7`（双面插件：宿主路由 `/dsh-appearance/*` + 客户端 `settings.section`/`settings.section.icon`）、`dsh-lifi-adapters@0.1.0`（纯客户端）
- DSH 服务契约：`@deepseek-ai/dsh-tools`（`assertToolDefinition` / `ToolsService.register`）、`@deepseek-ai/dsh-skill`（`SkillRegistration` / `register`）、`@deepseek-ai/dsh-host-webserver`（`WebRoute` / `auth` 默认 required）、`@deepseek-ai/dsh-fs`

---

## 11. v0.2.0 — 用户预设：「工坊里选好的风格，让 DSH 里做插件时按预设走」

### 11.1 问题与目标

v0.1.0 的风格选择只存在工坊页面的内存/`localStorage` 里，**模型和宿主工具读不到**——用户在工坊选好主题、主色、圆角、密度后，在 DSH 对话里让模型做插件，模型仍然会重新问风格或默认 `modern`。v0.2.0 增加「我的预设」：工坊一键保存 → 落到 `$DSH_HOME/dsh-lifiui/preset.json` → 之后任何 `lifiui_scaffold`（不传 style）与 `lifiui_kit(part='tokens'|'overview')` 都自动沿用。

### 11.2 关键决策

| # | 决策 | 理由 |
| --- | --- | --- |
| P1 | 预设存**宿主文件** `$DSH_HOME/dsh-lifiui/preset.json`（`DSH_HOME` 缺省 `~/.dsh`），不存浏览器 `localStorage` | 只有磁盘上的文件能被宿主工具（跑在 DSH 服务端）读到；浏览器存储与模型上下文天然隔离 |
| P2 | 预设字段极简：`version/styleId/theme/accent/radiusScale/density/savedAt` | 只固化「跨工具可复现」的调参；风格定义本身仍由 `lib/kits.js` 单一真源提供，预设只存 id，不存整份 token |
| P3 | 读时**校验 + 钳制**：`styleId` 必须在 5 套内（否则丢弃预设）；`accent` 必须 `#rrggbb` 或 `null`；`radiusScale` 钳到 `0–1.8`；`density` 钳到 `0.75–1.25`；写时 `tmp → rename` 原子替换 | 手改坏的 json 不炸工具；半截内容不会覆盖旧预设 |
| P4 | 调参在**生成时**落成具体数值，而不是运行时 CSS 变量 | 生成的脚手架要能脱离本工具独立运行：`tokens.css` 直接写死主色/圆角 px，`client.js` 演示样式的 padding/gap/margin 直接按密度缩放 |
| P5 | 预设调参口径：`accent` 同时替换浅/深两套 `--lifi-accent` 与 `--lifi-focus-ring` 里旧主色（hex 或等值 rgb/rgba）；`--lifi-on-accent` 按亮度 > 0.42 取 `#0b1020` 否则 `#ffffff`；圆角 4 个 token 按倍率取整成 px；密度**只缩放演示样式的 padding/gap/margin**（`sp(n)=Math.round(n*d)`），不改 token、不改控件高度 | 保证 WCAG 对比度；密度只是演示参考，不应改变宿主规范里的控件高度 |
| P6 | 工具侧优先级：**显式 `style` > 用户预设 > 默认 `modern`**；`scaffold` 输出新增 `presetApplied: boolean`（schema required） | 模型想覆盖时仍可指定风格；默认不指定即沿用预设；显式可查证 |
| P7 | HTTP：GET/HEAD 全路由允许；**仅 `/preset`** 额外允许 `POST`/`DELETE`，守卫为 ① `content-type: application/json`（否则 415）② 同源信号 `sec-fetch-site: same-origin` 或 `Origin` host 匹配（否则 403）③ 请求体 ≤ 8192 B（413）④ JSON 解析（400）⑤ `writePreset` 校验（非法 400）；原有 `connection.requestRejection()`（未登录 401）与 `sameOrigin` 保留 | 工坊页面在 DSH 设置里跑，同源 fetch 可写；跨站页面不能借用户浏览器改预设；非 `/preset` 路由仍只读 |
| P8 | 单文件版（host=false）预设条**只提示去 DSH 保存**，不假装可用；`boot` 时 host 模式才 `GET /preset` 回填 state 并重渲染 | 单文件 HTML 没有宿主服务端，不能写盘也不该误导 |
| P9 | 再点回已保存风格卡时恢复预设调参；但点其他风格卡不套预设调参 | 避免用户去看别的风格时被莫名改主色/圆角 |
| P10 | 导出 ZIP 始终带当前 state 的 `accent/radiusScale/density`（即使没保存预设） | 导出的包与屏幕上看到的预览一致（v0.1.0 导出只带风格、不带调参） |

### 11.3 改动面

- 新增 `lib/preset.js`：`presetFilePath / onAccentFor / normalizePreset / readPreset / writePreset / clearPreset / tuningFor / describePreset / tunedKit`。
- `src/scaffold-core.js`：`craftHexRgb / craftOnAccent / craftSwapAccent / craftScalePx`；`craftTokensCss(kit, prefix, tune)`、`craftDemoCss(prefix, density)`、`craftClientJs(..., tune)`、`buildScaffoldFiles(input, kits, tune)`；README 标注「已套用预设：主色 / 圆角 × / 密度 ×」。`tune=null` 时输出与 v0.1.0 逐字节一致。
- `lib/tools.js`：`PART_ENUM` 加 `preset`；`kit` 读 `readPreset()`（`part=preset` → `describePreset`；`style` 缺省时 tokens/overview 优先预设风格；`tokensText` 对匹配预设的风格用 `tunedKit` 并加调参说明；`overview` 顶部加预设行）；`scaffold` 的 `style` 改可选、`requestedStyle || preset?.styleId || 'modern'`，输出加 `presetApplied`。
- `lib/http.js`：见 P7。
- `src/studio-dom.js` / `src/client.template.js` / `src/studio.css`：预设条 `[data-preset-bar]`（保存/清除/状态消息）、`loadPresetFromHost` 回填、导出带调参。
- `skill/dsh-lifiui/SKILL.md`：「用户预设优先」块 + 第 2 步「先查用户预设」 + 硬约束表预设行 + `part` 列表加 `preset`。
- `scripts/build.mjs` 导出列表追加 `craftOnAccent`；`package.json` 0.2.0；`README.md` §3.4/§3.5/目录/交付清单；`CHANGELOG.md` `[0.2.0]`。

### 11.4 验证记录（v0.2.0，本机实测）

| 验证项 | 方法 | 结果 |
| --- | --- | --- |
| 单元测试 | `node --test test/unit.test.mjs`（顶部 `TEST_DSH_HOME=mkdtemp` 隔离，避免读写真 `~/.dsh`） | **15/15 通过**：新增 ① 预设存储 round-trip / 非法值校验 / 钳制 ② 工具按预设生成（token 数值、padding 16→18、gap 14→15、显式其他 style 不套用、清除后回默认）③ `/preset` 路由 GET/POST/DELETE + 403/415/400/405/413/401 守卫（`callAsync` 辅助） |
| 静态校验 | `node scripts/validate.mjs` | 95 项全部通过 |
| 构建产物 | `node scripts/build.mjs` | `dsh-lifiui-0.2.0.zip`（48 文件）、`-studio.html`、`-skill.zip`（18 文件） |
| 单文件版 E2E | `python3 test/e2e_studio.py dist/dsh-lifiui-0.2.0-studio.html /tmp/dsh-shots` | PASS（导出的 `dsh-my-toolkit` 16965 B；预设条在单文件版只提示去 DSH 保存） |
| 真实 DSH 工坊保存/回填 | DSH 0.3.0-rc.4 沙箱（`DSH_HOME=/tmp/dsh-test-home`）Playwright：选 `retro` + 主色 `#7c3aed` + 圆角 ×1.4 + 密度 ×1.10 → 点「保存为我的预设（DSH 里生效）」→ 刷新 → 重开设置 | `preset.json` 写入 `{"version":1,"styleId":"retro","theme":"light","accent":"#7c3aed","radiusScale":1.4,"density":1.1,...}`；重载后风格卡 `retro` 按下、meta「浅色 · 圆角 ×1.4 · 密度 ×1.10」、预设条「已载入你的预设：复古风 · 主题 浅色 · 主色 #7c3aed · 圆角 ×1.4 · 密度 ×1.10」；`GET /dsh-lifiui/preset` 返回 0.2.0 + 该预设；console/pageerror 0 条 |
| 真实 dsh-tools 校验 | `assertObjectJsonSchema`（两工具 parameters/output.schema）+ `validateJsonSchemaValue`（`kit(part=preset)` / `kit(part=tokens)` / `scaffold` dryRun+real） | schema 合法、输出通过 schema 校验；`kit(part=preset)` 风格 `retro`；`kit(part=tokens)` 含 `--lifi-accent: #7c3aed`；`scaffold` 不传 style → `style: retro, presetApplied: true`，6 文件写入，`index.js`/`client.js` `node --check` 通过；`tokens.css` 圆角 `3px/4px/6px/8px`（原 2/3/4/6）、focus-ring 末尾 `4px #7c3aed` |
| 带预设脚手架实装 DSH | `/tmp/preset-demo/out/dsh-preset-demo` 装入沙箱 profile 并重启 web，Playwright 打开设置 →「预设演示」 | 页面渲染成功：根背景 `rgb(243,234,212)`（retro 纸底色）、根圆角 `8px`、padding `26px`；主按钮 `rgb(124,58,237)`（= `#7c3aed`）、按钮圆角 `4px`、白字；卡片 padding `18px` / gap `15px`；说明文字色 `rgb(90,77,50)`；console/pageerror 0 条 |

### 11.5 v0.2.0 复查中发现并修复的问题

| 问题 | 发现方式 | 修复 |
| --- | --- | --- |
| 「/preset 无同源信号应 403」用例实际得 400 | 单元测试失败 | `callAsync` 默认带 `sec-fetch-site: same-origin`，该用例显式传空值后通过（测试自身问题） |
| 脚手架与工坊预览里次级/三级文字用 `var(--lifi-text-2)` / `var(--lifi-text-3)`，而 token 名是 `--lifi-text2` / `--lifi-text3`（v0.1.0 遗留） | 实装带预设脚手架后看 `.lead` 颜色仍是正文色 | 修正 `src/scaffold-core.js`、`src/studio.css`、`lib/content.js` 与两份 skill reference 文档；重建后实装复检 `.lead` 颜色为 `rgb(90,77,50)`（= `text2`） |

### 11.6 已知限制

- 预设按 `DSH_HOME` 隔离：换一个 `DSH_HOME`（profile 不同）就是另一份预设；不做跨设备同步。
- 预设只覆盖「风格 + 主题 + 主色 + 圆角倍率 + 密度」五项，不保存自检清单勾选状态（那仍在浏览器 `localStorage`）。
- 单文件版不能保存预设；`/preset` 写入依赖同源 fetch，脱离 DSH 宿主不可用。
- 预设工具调用只影响**新生成**的脚手架；已导出的旧项目不会自动跟着变（需要重新导出或手动改 `tokens.css`）。
---

## 12. v0.3.0 — 面向「用 AI 开发插件的开发者」：整套主题 + 80 控件级自定义 + 四种模式 + 样式接口

### 12.1 问题与目标

v0.2.0 的预设只能调「风格 + 主题 + 主色 + 圆角倍率 + 密度」这 5 个主题级旋钮，用户原话的诉求是：**用户方向 = 使用 AI 开发插件的开发者**；插件通过提示词 / Skill 指导 AI 写出符合预期的界面；提供整套主题（已有 5 种）+ **所有控件**的自定义；每个控件都支持四种模式（插件默认 / 简单自定义 / 完全自定义 / 创意工坊）；**开放样式接口给别的插件**，别的插件声明后自动套用用户方案，并且用户再改方案时同步更新。

v0.3.0 的目标拆成四件事：

1. **控件目录全量化**：把 DSH 插件设置页里会出现的控件盘点成 80 个 / 7 组，每个一条稳定类名 `lifi-ctl-<id>`，让 AI 生成代码时「有类可挂、有据可查」。
2. **控件级覆盖**：简单自定义 = 每控件 圆角 / 边框厚度 / 字体等比；完全自定义 = 再加 字号 / 文字色 / 文字透明度 / 底色 / 主色 / 整体透明度 / 背景图（有框控件）/ 图片（可换图控件，上传 + Canvas 裁剪）。
3. **方案库（创意工坊）**：多套命名方案，选一套启用；支持导出 / 导入 `.lifiskin.json`、内置 7 套精选。
4. **样式接口**：其它插件只要根元素加 `data-lifi-skin`、控件挂 `lifi-ctl-*`，就自动吃到用户方案；用户保存新方案时**热同步**（同页立即、跨标签页 BroadcastChannel、`visibilitychange` 兜底）；另给 `window.LifiUI` API 与只读 `GET /skin.css` `/skin.json`。

### 12.2 关键决策（预审批四项，用户全选推荐）

| # | 决策 | 理由 |
| --- | --- | --- |
| V1 | 创意工坊 = **本地导入导出 `.lifiskin.json` + 内置精选**（不做在线商店 / 不做远端拉取） | 零后端、零网络依赖；文件格式 `{kind:"dsh-lifiui-skin", version:1, scheme}` 或 `{schemes:[…]}`，导入走 `POST /workshop/import` 追加为新 id、重名加序号 |
| V2 | **多套命名方案选一套启用**（`workshop.json = {version, activeId, updatedAt, schemes[]}`），`preset.json` 保留为启用方案的主题投影 | 兼容 v0.2 工具与旧 `preset.json`；首次读取无 `workshop.json` 时把旧预设迁移为「我的预设」方案 |
| V3 | 样式接口 = **声明式 + 运行时热同步 + JS API + 只读 HTTP** | 声明式（`data-lifi-skin` + `lifi-ctl-*`）对 AI 生成代码最省事；运行时皮肤常驻注入，插件不必自己写同步；`window.LifiUI` 给需要程序化读取的插件；`/skin.css` `/skin.json` 给脚本 / 调试 |
| V4 | 控件目录**全量 80 个 / 7 组**（操作 5 / 输入 16 / 选择 11 / 导航 12 / 容器与展示 16 / 反馈 11 / 图表 9） | 用户附件 CSV 是示例部分，其余联网补全；图表类只开放通用颜色 / 圆角 / 字体 / 透明度等，不做图片背景（`framed:false`、`allowBgImage:false`） |

补充决策：

| # | 决策 | 理由 |
| --- | --- | --- |
| V5 | 类名只是「外观契约」：背景 / 边框 / 圆角 / 字号 / 颜色 / 透明度 / 背景图 / 图片槽；宽高 / 间距 / flex / grid 等布局类仍由插件自己写 | 外观可被皮肤安全覆盖、不破坏布局；覆盖 CSS 以 `!important` + 更高特异性（`[data-lifi-skin] .lifi-ctl-x`）压过插件自带样式 |
| V6 | 覆盖 CSS 全部**限定在 `[data-lifi-skin]` 作用域**（`craftScopeCss` 按大括号分词给选择器加前缀，at-rule 原样保留） | 不污染宿主与未声明接口的插件；运行时 `<style data-dsh-lifiui-runtime>` 与 `/skin.css` 用同一份生成函数 `craftRuntimeSkinCss` |
| V7 | 模式门控集中在 `craftAppliedOverride(scheme)`：`default` 不输出控件覆盖；`simple` 只留 `radius / borderWidth / fontScale`；`full` 全字段 | 工具、脚手架、运行时、HTTP 共用一套口径，避免「界面显示一套、导出另一套」 |
| V8 | 图片存 dataURL（只收 png / jpeg / webp），Canvas 裁剪输出 512px WebP 回退 PNG，单图 ≤1.4M 字符，`workshop.json` 请求体上限 6MB | 方案库文件自包含、可随 `.lifiskin.json` 带走；拒绝 SVG data URL 避免脚本注入面 |
| V9 | 图片槽协议：可换图控件（`icon-button / carousel / avatar / empty / error`）内部放 `<i class="lifi-ctl-img" aria-hidden="true"></i>`，覆盖 CSS 把用户图片画进 `.lifi-ctl-img` | 不改变插件原有 DOM 语义（`<i>` 无内容无影响），且能单独控制 `cover/contain` |
| V10 | 简单 / 完全自定义的「字体等比」作用于控件内字号（`fontScale`），完全自定义的「字号」是绝对 px（`fontSize`）——两者同时存在时 `fontSize` 优先 | 用户既要「整体等比放大一点」又要「这个控件就 16px」；两者都保留并明确优先级 |
| V11 | 工坊 UI 6 页签（风格范本 / 控件定制 / 创意工坊 / 交互规范 / 自检清单 / 导出脚手架）；控件定制页三栏（目录 / 舞台 / 调参），窄容器降级为「目录横向滑动带 + 舞台 + 调参」 | 宿主设置弹窗内容区实测约 564px；容器查询 `@container (max-width: 900px)` 兜底，单文件版 1280px 仍三栏 |
| V12 | 脚手架 `client.js` 直接带 `data-lifi-skin` + `lifi-ctl-*` + `controls.css`（静态兜底），`package.json` 加 `lifiui: {skin:true, plugin:'dsh-lifiui', since:'0.3.0'}` | 插件装上就已是用户方案的样子（无需等工坊打开）；工坊打开后运行时皮肤接管热同步 |

### 12.3 数据模型与接口

**方案库** `$DSH_HOME/dsh-lifiui/workshop.json`：

```
{ version: 1, activeId, updatedAt,
  schemes: [{ id, name, builtin, mode, baseStyleId, theme, accent, radiusScale, borderScale, fontScale, density,
              surfaceColor, bgColor, textColor, bgImage, controls: { [controlId]: override }, createdAt, updatedAt }] }
```

- 模式：`default`（插件默认）/ `simple`（简单自定义）/ `full`（完全自定义）；创意工坊不是模式而是方案库能力。
- 控件覆盖字段：`radius` / `borderWidth` / `fontScale` / `fontSize` / `textColor` / `textOpacity` / `bgColor`（仅 framed）/ `accentColor` / `opacity` / `bgImage {src, fit}`（仅 framed，`allowBgImage !== false`）/ `image {src, fit}`（仅 `imageCapable`）。
- 方案级扩展字段：`borderScale` / `fontScale` / `surfaceColor` / `bgColor` / `textColor` / `bgImage`。
- 归一化（`craftNormalizeScheme/Workshop`）：白名单 + 钳制 + 严格校验（未知控件 id、非法颜色、超大 dataURL 丢弃或报错）；写盘 `tmp → rename` 原子替换；`syncPresetFromActive` 只在值变化时写 `preset.json`。

**运行时皮肤**（`client.template.js` 的 `installRuntimeSkin`）：

- 首次 `GET /dsh-lifiui/workshop` → `craftRuntimeSkinCss(active, {scope:'[data-lifi-skin]'})` → `<style data-dsh-lifiui-runtime>`。
- `window.LifiUI = { version, getScheme, getCss, apply(el), subscribe(fn), refresh(), notify() }`；`apply(el)` 给元素补 `data-lifi-skin` 与 `data-theme`；`subscribe` 返回取消函数。
- 同步：工坊保存成功后调 `notify()` → 本页刷新 + `BroadcastChannel('dsh-lifiui')` 发 `{type:'workshop-updated'}`；其它标签页收到后 `refresh()`；`visibilitychange` 兜底；`ctx.effect` 托管 dispose。

**HTTP 路由**（前缀 `/dsh-lifiui`，全部过 方法白名单 → 同源校验 → 登录围栏）：

| 路由 | 方法 | 说明 |
| --- | --- | --- |
| `/workshop` | GET / POST | 读 / 保存整套方案库（POST 上限 6MB，`application/json` + 同源信号） |
| `/workshop/import` | POST | 导入 `.lifiskin.json`，追加为新 id，重名加序号 |
| `/skin.json` | GET | `{ok, version, activeId, scheme, modeLabel, modes, scope, cssBytes}` |
| `/skin.css` | GET | `text/css`，运行时皮肤 CSS |
| `/health` | GET | 增 `controls: 80` 与 `routes[]` |
| `/preset` | GET / POST / DELETE | v0.2 兼容：POST 由启用方案投影；DELETE 重置启用方案主题级字段、**保留控件覆盖**，返回非 null 的 modern preset |

**工具**：`lifiui_kit` 新增 `part=scheme|controls|skin`（`tokens` 不传 style 走启用方案主题调参）；`lifiui_scaffold` 不传 `style` 走启用方案（主题 + 控件覆盖写入 `controls.css` / `client.js`），输出新增 `schemeApplied / schemeName / mode`（schema required）。

### 12.4 改动面

- `src/skin-core.js`（重写核心）：`craftNormalizeScheme/Workshop`、`craftAppliedOverride`、`craftScopeCss`、`craftSchemeThemeVarsCss`、`craftControlOverrideCss`、`craftRuntimeSkinCss`、`craftScaffoldControlsCss`、`CRAFT_CONTROLS_BASE_CSS`（80 控件 `.lifi-ctl-*` 基础皮肤）、`CRAFT_MODE_LABEL` 等。
- `lib/controls.js`：80 控件目录（id / 中英文名 / 分组 / 用途 / 说明 / framed / imageCapable / allowBgImage / 演示 html）。
- `lib/gallery.js`：7 套内置精选（赛博霓虹 / 纸墨书斋 / 极简黑白 / 薄荷清风 / 夜航玻璃 / 像素街机 / 奶油马卡龙）。
- `lib/workshop.js`：方案库读写、迁移、`runtimeSkinCss()`、`controlsText()`、`skinGuideText()`、`schemeSummary()`。
- `src/scaffold-core.js`：7 文件脚手架（新增 `controls.css`）、`client.js` 声明样式接口、`lifiui.skin`。
- `src/studio-dom.js` / `src/studio.css`：6 页签工坊 UI（方案条、控件定制、Canvas 裁剪弹窗、创意工坊卡片、导出带方案）；`@container` 响应式。
- `src/client.template.js`：`installRuntimeSkin()` + 保存后 `notify()`。
- `lib/http.js` / `lib/tools.js`：路由与工具扩展。
- `scripts/build.mjs`：生成 `lib/skin.js`、`lib/scaffold.js`、`client.js`、`lib/skin.js`、`skill/.../references/control-catalog.md`（从 `lib/controls.js` 自动生成，避免两处手抄）、`templates/`、`dist/`。
- Skill：`SKILL.md` 重写（开工先读用户方案、四模式、控件目录、样式接口铁律、新常见坑）；新增 `references/style-interface.md`；`references/ui-styles.md` 追加 §6；`references/control-catalog.md` 构建生成。
- 测试：`test/unit.test.mjs` 15 → 20 项；`test/e2e_studio.py` 重写；新增 `test/e2e_dsh_host.py`；`scripts/validate.mjs` 95 → 154 项。

### 12.5 验证记录（v0.3.0，本机实测）

| 验证项 | 方法 | 结果 |
| --- | --- | --- |
| 构建 | `node scripts/build.mjs` | `dsh-lifiui-0.3.0.zip`（57 文件，4,245,454 B）、`-skill.zip`（20 文件，1,646,147 B）、`-studio.html`（308,678 B）；`skill/.../references/control-catalog.md` 自动生成 |
| 静态校验 | `node scripts/validate.mjs` | **154 项全部通过**（含控件 id 唯一/`lifi-ctl-<id>` 命名、80 控件基础 CSS 覆盖、方案归一化、工具/HTTP/Skill 引用与控件目录同步、zip 条目与完整性、4 项宿主实测回归护栏） |
| 单元测试 | `node --test test/unit.test.mjs` | **20/20 通过**（`TEST_DSH_HOME` 临时目录隔离，不碰真实 `~/.dsh`） |
| 单文件版 E2E | `python3 test/e2e_studio.py dist/dsh-lifiui-0.3.0-studio.html /tmp/dsh-shots-v03/e2e2` | **PASS**：6 页签、5 主题 × 2 色截图、模式分段、80 控件搜索/调参/舞台计算样式、Canvas 裁剪（真实 PNG → 拖拽 → 输出 dataURL → `.lifi-ctl-img` 渲染）、方案级背景图、保存并启用 + 刷新持久化、创意工坊复制/重命名/导出/导入/启用/删除（二次确认）、导出 zip 7 文件校验（含 `controls.css` 覆盖内容）、420px 三页签无横向溢出、0 console error |
| **真实 DSH 宿主沙箱** | `@deepseek-ai/dsh@0.3.0-rc.4` + `DSH_HOME=/tmp/dsh-test-home`；web profile `dsh plugin add` 本插件（link）+ `lifiui_scaffold` 生成的 `dsh-skin-demo`；启用方案「沙箱实测方案」（复古 / 浅色 / 完全自定义，button `{radius:30,borderWidth:3,fontSize:16,textColor:'#ffeedd',bgColor:'#1e3a8a'}`）；`python3 test/e2e_dsh_host.py <url> /tmp/dsh-shots-v03/dsh`（Playwright 双标签页） | **23/23 PASS**：① 设置左侧出现「插件工坊」与「皮肤演示」两个 `settings.section` 入口；② 工坊 6 页签、方案下拉选中「沙箱实测方案 · 完全自定义」、模式分段=full、主预览按钮 30px / `rgb(30,58,138)` / 16px / `#ffeedd`；③ 控件定制页目录 80 项、舞台按钮同覆盖；④ 改 radius=40、bgColor=`#0a7d32` → 控件页「保存并启用」→ `LifiUI.getScheme()` 与 `GET /workshop` 落盘一致；⑤ 新标签页整页重载 → 演示插件根元素 `data-lifi-skin`（`data-theme=light`），按钮计算样式 **40px / `rgb(10,125,50)` / 16px**（初始静态 CSS 即=方案）；⑥ 工坊标签页再改 radius=18、bgColor=`#7c3aed` 保存 → 演示插件标签页**不刷新**、2s 内变成 **18px / `rgb(124,58,237)`**（运行时 `<style>` 46,633 B 含 `18px` 与 `124,58,237`）；⑦ `GET /skin.css` 200 `text/css; charset=utf-8` 46,633 B、`GET /skin.json` 200（activeId=`default`，mode=full）、`GET /health` `controls:80`；⑧ 两页 0 条 console error / pageerror |
| 脚手架实装（含方案） | `SCAFFOLD_TOOL.execute({targetDir:'/tmp/dsh-demo-plugins', packageName:'dsh-skin-demo', displayName:'皮肤演示'})`（不传 style，DSH_HOME 指向沙箱） | `schemeApplied:true`、`schemeName:'沙箱实测方案'`、`mode:'完全自定义'`、`style:'retro'`；7 文件写入（`client.js` 55 KB、`controls.css` 44 KB）；`node --check index.js client.js` 通过；`package.json` 含 `exports['./controls.css']` 与 `lifiui.skin`；`preset.json` 同步为 `{styleId:'retro', theme:'light', accent:'#e5484d', radiusScale:1.1, density:1}` |

截图（宿主实测）：`dsh-01-workshop-styles.png`、`dsh-02-controls.png`、`dsh-03-demo-plugin.png`、`dsh-04-demo-plugin-live-synced.png`。

### 12.6 实施与复查中发现并修复的问题

| 问题 | 发现方式 | 修复 |
| --- | --- | --- |
| `scaffold-core.js` 与 `skin-core.js` 重复声明 `craftHexRgb / craftOnAccent / craftSwapAccent / craftScalePx` → ESM 重复导出 | `node scripts/build.mjs` / 单测导入失败 | 删除 scaffold-core 的 4 个重复定义，保留 skin-core 一份（同作用域共享） |
| `studio-dom.js` 语法错（少一个 `)`） | `node --check` | 补括号 |
| 状态字段 `wsMsg`（字符串）与函数 `wsMsg()` 撞名 | 运行时 `wsMsg is not a function` | 状态改名 `wsNote` |
| 控件定制页无法切模式（只能回风格范本页切） | E2E 走查 | 控件页头部加 `[data-ctl-mode-seg]` 模式分段（`data-ctl-mode-val`） |
| `descriptions` 控件 html 用 `.lifi-ctl-desc`，不符合 `lifi-ctl-<id>` 约定 | 静态校验 | 统一改为 `.lifi-ctl-descriptions`（controls.js + skin-core） |
| `icon-button` 演示标记缺 `.lifi-ctl-img` 图片槽 | 裁剪 E2E 图片槽不渲染 | 补 3 个 `<i class="lifi-ctl-img" aria-hidden="true"></i>` |
| `/preset` 的 POST / DELETE 误用无参 `activeScheme()`（读盘副本、忽略参数）→ 改动不写回且把刚保存的 preset 覆盖回旧值 | 复查 `lib/http.js` | 改为 `craftActiveScheme(doc)` |
| `lib/workshop.js` 未转出 `CRAFT_MODE_LABEL`（tools.js 需要） | 单测/导入报错 | 补 re-export |
| `craftNormalizeWorkshop` 无条件覆盖 `updatedAt` | 复查 | 保留输入里的合法字符串 |
| `syncPresetFromActive` 每次重写 `preset.json` 导致 `savedAt` 抖动 | 复查 | 值相同则跳过写 |
| 工具文本写死「9 组」 | 复查 | 改为动态 `CONTROL_GROUPS.length`（7）；`lib/controls.js` 头注释同步为 7 组 |
| 控件搜索不匹配分组名 | 复查 | 搜索纳入分组 name / en / desc |
| `references/style-interface.md` 图表措辞与实际（图表无框、`allowBgImage:false`）不符 | 复查 | 改为列出 9 个真实图表 id 与 `framed:false / allowBgImage:false` |
| `SKILL.md` 写「生成的 client.js 内置运行时同步」与实际不符 | 复查 | 改为「client.js 做两件事（声明 + 类名）+ 静态 controls.css 兜底；运行时由工坊常驻皮肤接管」 |
| 单文件版 `validate` 体积警告线偏紧 | 构建输出 | 警告线提到 900KB（当前 308,663 B） |
| **控件定制页在宿主设置弹窗（内容区 564px）下，7 组目录横排占高约 530px，舞台/调参被推到折叠线以下** | **真实 DSH 宿主实测（截图 `08/09-controls-narrow`）** | `@container (max-width: 900px)` 收紧：目录变横向滑动带，每组 `max-height: 188px`（≤520px 时 164px）内部纵向滚动；舞台紧随其后 |
| **控件定制页没有保存入口，改完参数需切回「风格范本」才能点保存并启用** | **真实 DSH 宿主实测（`[data-scheme-save]` 在控件页不可见）** | 控件页动作条新增「保存并启用」（`data-ctl-save`，复用 `saveSchemeAndReport`），提示同步写到 `[data-ctl-msg]`；`validate` 增回归护栏，`e2e_dsh_host.py` 走该按钮 |

### 12.7 已知限制（v0.3.0）

- 运行时皮肤依赖 `dsh-lifiui` 的客户端半在同一个 DSH profile 里启用：客户端半 `apply(ctx)` 里无条件 `installRuntimeSkin()`（随 DSH 页面加载注入 `<style data-dsh-lifiui-runtime>` 并立即 `GET /workshop`，不需要先打开工坊页）。如果插件被卸载 / 禁用，其它插件只看到自己打包的静态 `controls.css`（生成时快照）。跨标签页同步依赖 `BroadcastChannel`（现代 Chromium / Electron 均支持），不支持时退化为 `visibilitychange` 或重新打开页面时刷新。
- 方案库按 `DSH_HOME` 隔离；图片 dataURL 内嵌，`workshop.json` 请求体上限 6MB（约 4 张 512px WebP 满图 + 余量），无独立图片资源管理。
- 图表组 9 个控件为无框，仅开放颜色 / 圆角 / 字体 / 透明度等通用项；控件内「主色」覆盖只对使用 `--lifi-accent` 的控件完全生效（`button.is-primary`、`switch`、`slider`、图表强调色等）。
- 宿主设置弹窗宽度下控件页目录为横向滑动带（可搜索直达），不做拖拽排序。
- 沙箱真实 DSH 验证未登录（跳过 Get started），**没有在沙箱内跑「模型对话 → 调用 `lifiui_kit` / `lifiui_scaffold`」的回合**（无 API Key）：工具 schema 与输出由单测（`assertToolDefinition` / `assertObjectJsonSchema` / `validateJsonSchemaValue`）与直接 `execute()` 覆盖；模型侧「按方案走」由 Skill 文本 + 工具返回的方案文本保证（宿主实测已验证工具读到的方案与工坊保存的是同一份 `workshop.json`）。
- 浏览器计算样式对 `2.5px` 边框按设备像素取整（实测计算值 `2px`），属 Blink 行为，不影响视觉一致性。

### 12.8 后续可做（未纳入 0.3.0）

- 在线方案分享（GitHub Gist / 仓库索引）与方案版本历史。
- 控件级「预览我的方案」整页模拟（把全部 80 控件按当前方案铺在一页）。
- 方案级「对比两套方案」视图。
- 让工坊在宿主未打开时也能注入运行时的备选路径（宿主半提供 `GET /skin.css` 已具备，插件可自行 `<link>` 引入）。


## 13. v0.4.0 — 更名 `dsh-lifiui` 与发布准备

### 13.1 决策：一次性全量改名（不保留旧名双轨）

- **背景**：v0.3.0 从未发布到 npm / GitHub，没有外部使用者，不存在向后兼容包袱；若只改 `package.json` 的 `name`，仓库里会残留 `dsh-plugin-craft` / `dpc-ctl` / `window.DshPluginCraft` / `plugin_craft_kit` 等大量旧标识，与 GitHub 仓库名 `dsh-lifiui`、品牌名 LiFi UI 不一致。
- **做法**：只对**源文件**做按序 token 替换（`src/`、`lib/` 手写模块、`scripts/`、`skill/dsh-lifiui/` 文档、`test/`、`index.js`、`locale/`、`package.json`、`cordis.patch.yml`、README/DESIGN/CHANGELOG），生成物（`client.js`、`lib/skin.js`、`lib/scaffold.js`、`templates/*/preview.html`、`skill/.../assets/preview|tokens`、`control-catalog.md`）一律 `node scripts/build.mjs` 重新生成，不手改。
- **内部 `craft*` 函数名不动**：`craftNormalizeScheme` / `craftScopeCss` / `CRAFT_*` 等是包内实现与 `lib/skin.js` 的 ESM 导出名，不对外承诺；减少改动面。

| 维度 | 旧 | 新 |
| --- | --- | --- |
| npm 包名 / cordis id / 模块 id / index.js name | `dsh-plugin-craft` | `dsh-lifiui` |
| settings.section id / 存储键前缀 / 路由前缀 | `plugin-craft` / `dsh-plugin-craft:*` / `/dsh-plugin-craft/*` | `lifiui` / `dsh-lifiui:*` / `/dsh-lifiui/*` |
| Skill 目录与名称 | `skill/dsh-plugin-craft/` | `skill/dsh-lifiui/` |
| 宿主工具 | `plugin_craft_kit` / `plugin_craft_scaffold` | `lifiui_kit` / `lifiui_scaffold` |
| 样式接口属性 / 运行时 style 标记 | `data-dsh-craft-skin` / `data-dsh-plugin-craft-runtime` | `data-lifi-skin` / `data-dsh-lifiui-runtime` |
| 全局 API | `window.DshPluginCraft` | `window.LifiUI` |
| 清单字段 | `dshPluginCraft` | `lifiui` |
| 控件词表 / token / 根类 | `dpc-ctl` / `--dpc-*` / `.dpc` | `lifi-ctl` / `--lifi-*` / `.lifi` |
| 方案库目录 / 皮肤文件 | `$DSH_HOME/dsh-plugin-craft/` / `.dpcskin.json` | `$DSH_HOME/dsh-lifiui/` / `.lifiskin.json` |
| 品牌与标题 | 插件工坊 · Plugin Craft | LiFi UI 插件工坊 · dsh-lifiui |
| 版本 | 0.3.0 | 0.4.0 |

- 替换前对 `dpc` 做全量形态审计（4851 处全部是 `dpc-` / `.dpc` / `--dpc-` / `dpcskin` / `DPC_*` 前缀，无随机 base64 误伤）。

### 13.2 发布准备

- `package.json`：`repository` / `homepage` / `bugs` → `https://github.com/LiueCreater/dsh-lifiui`；`files` 增 `assets`、`screenshots.json`、`contrib`、`LICENSE`；MIT `LICENSE` 文件落地。
- 截图：`assets/screenshots/workshop-styles.png`、`controls.png`、`demo-plugin.png` 全部取自 v0.4.0 真实 DSH 沙箱（`e2e_dsh_host.py` 输出），与 `screenshots.json`、README「截图」节共用同一组文件。
- `contrib/awesome-dsh-plugin.yml`（= fork 的 `data/plugins/LiueCreater__dsh-lifiui.yml`）：

```yaml
url: https://github.com/LiueCreater/dsh-lifiui
name: LiueCreater/dsh-lifiui
category: ui
icon: https://raw.githubusercontent.com/LiueCreater/dsh-lifiui/main/icon.png
description:
  en: 'Plugin UI workshop for DeepSeek Harness plugin developers: a Settings page with five themes and per-control styling for 80 controls in three customization levels (plugin default, simple, full) plus a saved-scheme library with import and export, an Agent Skill, two host tools, a seven-file scaffold generator, and a runtime skin that restyles other plugins declaring its data attribute and control classes.'
  zh: '面向 DeepSeek Harness 插件开发者的界面工坊：设置页提供 5 套主题与 80 个控件的逐项样式定制（插件默认 / 简单自定义 / 完全自定义三档，另有可导入导出的方案库），并附 Agent Skill、两个宿主工具、7 文件脚手架生成器，以及让声明了数据属性与控件类名的其它插件自动套用方案的运行时皮肤。'
```

- 上游 `contributing.md` 要点核对：一个 PR 只加 `data/plugins/<owner>__<repo>.yml` 一个文件；`url` 为仓库根；`name` 写 `owner/repo`；`category` 取 `ui`（"UI Enhancements"）；`description.en` 单行以句号结尾、中文可选；含 `: ` 必须加引号；`icon` 必须是 GitHub 托管位图（`icon.png` 128×128 PNG）；`package.json` 声明 `dsh.bundle.patch` + `dsh.client`（已满足）；仓库需满 1 天且带 `dsh-plugin` topic；`screenshots.json` 放 `package.json` 同目录（1–8 张相对路径，已满足）；npm 包的 `repository` 指回仓库（已满足）。

### 13.3 验证记录（v0.4.0）

| 检查 | 结果 |
| --- | --- |
| `node scripts/build.mjs` | `dsh-lifiui-0.4.0.zip`（62 文件，约 4.6 MB）/ `-studio.html` / `-skill.zip`（20 文件），`control-catalog.md` 重新生成；zip 现含 `LICENSE`、`screenshots.json`、`assets/screenshots/*`、`contrib/awesome-dsh-plugin.yml` |
| `node scripts/validate.mjs` | **158 项全过**（原 154 项 + 新增发布文件/zip 条目校验） |
| `node --test test/unit.test.mjs` | 20/20 |
| `test/e2e_studio.py dist/dsh-lifiui-0.4.0-studio.html <out>` | PASS（6 页签、裁剪、导入导出、zip 校验、420px、0 报错） |
| `test/e2e_dsh_host.py "<DSH web 地址>" <out>`（DSH 0.3.0-rc.4 全新沙箱） | **23/23 PASS**：工坊挂载 `.lifi-app` / 版本徽标 v0.4.0 / 方案「沙箱实测方案」full / 舞台与主预览按钮 30px #1e3a8a 16px / 保存后 `window.LifiUI.getScheme()` 与 `GET /dsh-lifiui/workshop` 一致 / 演示插件根元素 `data-lifi-skin` 静态样式 40px #0a7d32 / 工坊再保存后演示插件免刷新同步 18px #7c3aed / `GET /dsh-lifiui/{skin.css,skin.json,health}` 正常 / 0 console error |
| `open_settings` 适配 | 新版 DSH 首次打开会依次弹 **Preview Notice → Continue** 与 **Get started → Close（图标按钮）**，原脚本只点 Close 导致侧栏「More」inert；已改为 `dismiss_dialogs()` 依次点 Continue / Close |

### 13.4 已知限制（v0.4.0 新增部分）

- 更名不保留旧名兼容层：v0.3.0 的 `.dpcskin.json` 皮肤文件不能直接导入 v0.4.0（需改扩展名并接受 `kind` 变化，浏览器端不校验 kind 外的扩展名）；`$DSH_HOME/dsh-plugin-craft/` 不会被自动迁移。
- awesome-dsh-plugin 的仓库年龄门槛（≥1 天）与 fork 同步（fork main 落后上游 main 约一个月）需在提交 PR 前由作者完成（Sync fork）。

## 14. v0.5.0：像素风 + 全控件主题适配 + 控件专属选项

### 14.1 背景与目标
用户方向是「用 AI 做插件的开发者」：插件以提示词 / Skill / 宿主工具规范 AI 写出的 UI 与交互。v0.5.0 解决三个缺口：① 主题只有 5 套，缺游戏化/街机气质的第 6 套；② 80 个控件只在基础皮肤里有一套长相，切主题只换颜色，不像「极简的按钮 / 复古的按钮 / 终端的按钮」；③ 完全自定义对复杂控件只能调圆角/颜色/透明度，缺少控件级专属旋钮（如热力图纯色点阵改图片点阵）。

### 14.2 设计决策
1. **像素风主题 `pixel`**（`lib/kits.js`）：FONT_PIXEL 等宽像素栈；RADIUS_PRESETS.pixel 全 0；默认深色 `#0d0b1e` 底 + `#ffd23f` 黄 + `#4fe3ff` 青，浅色「掌机 LCD」`#eef7e8` 底 + `#2e7d32` 绿；borderWidth 2px、controlH 38、headingWeight 800、标签大写加宽、动效 `steps(2,end)` 90ms、1px 网格底。主色 `onAccent` 用深墨 `#1a1400` 保证黄底可读。
2. **主题 × 控件适配层**（`src/theme-adapters.js`）：每主题一条「全 80 控件打底」blanket + 若干具体控件规则（每主题 20+ 条），组合成 `CRAFT_THEME_CTRL_CSS[styleId]`。不用 `!important`、无 `@keyframes/@media`，保证被后续用户覆盖层压过。插入顺序：基础皮肤 → 适配层 → 用户控件覆盖；运行时 / 脚手架 / 工坊舞台 / 预览小样(`.lifi-s-*`) 四处统一接入 `craftThemeControlsCss(styleId, scope)`。6 主题 × 80 控件 480 组合全覆盖（validate 校验）。
3. **控件专属选项**（`src/skin-core.js`）：注册表 `CRAFT_CTL_EXTRAS` 28 控件 66 项，类型 `select/range/color/image/bool`，支持 `when` 条件字段（如 `patternImage` 仅 `pattern='image'` 生效）；图片项复用裁剪弹窗（patternImage 1:1 cover）；导入/归一化白名单校验防脏数据。仅在 `full` 模式放行，`apply-all` 只复制通用键不串控。
4. **工坊编辑器分级**：完全自定义按 5 区排列，符合「先尺寸 → 再本控件特色 → 再颜色透明 → 再阴影 → 再图片背景」的操作逻辑；控件目录左下角给有专属选项的控件加「专N」徽标，控件舞台 flags 显示「专属选项 N 项」。
5. **精选方案**：`g-arcade` 改用 `baseStyleId: pixel`，新增 `g-lcd`「掌机 LCD」（pixel light + 热力图图片点阵 + 方形开关/表格斑马纹/硬阴影），创意工坊共 8 套。

### 14.3 验证记录（v0.5.0）
- `node scripts/build.mjs`：生成 0.5.0 全部产物（6 套 templates、control-catalog 含专属选项表、SKILL references 更新）。
- `node scripts/validate.mjs`：6 主题 × 80 控件适配覆盖 / 预览适配 / scoping / 专属选项注册表 / heatmap 选项 / 文档标记 `borderColor` `patternImage` `pixel` 全部通过。
- `node --test test/unit.test.mjs`：24/24（新增适配层与专属选项两个用例组）。
- `test/e2e_studio.py` / `test/e2e_dsh_host.py`：PASS（见 CHANGELOG 0.5.0）。

### 14.4 已知限制（v0.5.0）
- 适配层为「观感化」CSS，各主题差异靠边框/投影/圆角/伪元素/背景细节实现，不改变 DOM 结构；个别控件（如 gauge）在像素风下更接近「方块进度」而非全新绘制。
- 专属选项只在完全自定义生效；简单自定义仍只管圆角/边框/字号倍率。

---

## 15. v0.6.0（2026-12-29）— DSH 宿主换肤（实验）

**目标**：把 6 套主题从「只作用于声明 `data-lifi-skin` 的插件」扩展到「DSH 宿主界面本身」，验证 token 层换肤的可行性与观感。

### 15.1 机制（只写 token，不写宿主组件 DOM）

- 宿主主题包 `@deepseek-ai/dsh-client-ui-theme`（DSH 0.3.0-rc.4）：`src/styles/design-platform.css` 在 `body` / `body[data-ds-dark-theme]` 上定义 `--dsw-static-*`（色阶）与 `--dsw-alias-*`（语义 token）；`base.css` 在 `:root` 定义 `--dsw-radius-{xs,sm,md,lg,xl,panel}` 与 `--dsw-font-family` / `--dsw-font-family-brand`（`body` 上按用户字体设置重写 `--dsw-font-family`）；`gradient-shadow-text.css` 在 `body, body *` 上**逐元素**重算 `--dsw-elevation-*` / `--dsw-shadow-lv1..3`。
- `craftHostSkinCss(scheme, kits)`（`src/skin-core.js` §4.5）：
  - `html:root { --dsw-radius-*（主题阶梯 × radiusScale）、字体族 }`（0,1,1 > `:root` 0,1,0）；
  - `html body:not([data-ds-dark-theme]) { … }` 与 `html body[data-ds-dark-theme] { … }` 各约 100 个 `--dsw-alias-*` / `--dsw-specific-*` / `--dsw-menu-surface-fill` 声明 + 字体族 + `body` 背景纹样（0,1,2 > 宿主 0,0,1 与 body[attr] 0,1,1），不用 `!important`；
  - `html body:not([data-ds-dark-theme]), html body:not([data-ds-dark-theme]) *`（深色同理）覆盖 `--dsw-elevation-stroke-color/stroke/panel/prominent/soft` 与 `--dsw-shadow-lv1..3`（0,1,2 > `body *` 0,0,1）。
- 深浅色：宿主自带 Appearance（Light/Dark/System → `body[data-ds-dark-theme]`），我们的浅/深块同时存在、自动切换，不读也不改 `scheme.theme`（`scheme.theme` 只决定 full 自定义色写到哪个色块）。
- 玻璃拟态 `rgba` 表面 → `CRAFT_HOST_SOLID.glass` 不透明同色系；复古 / 像素：1.5–2px 描边 + 硬投影；极简：1px 细线 + 轻阴影；现代 / 玻璃 / 终端：描边 + 主题阴影。
- 方案库 `workshop.json` 顶层 `hostSkin: { enabled: false }`（`craftNormalizeWorkshop` 严格布尔归一化）；`lib/workshop.js` `hostSkinCss()`（关 → 空串）/ `hostSkinState()`；HTTP `GET /dsh-lifiui/host-skin.css`、`/skin.json` 增 `hostSkin`；客户端 `installRuntimeSkin` 写 `<style data-dsh-lifiui-host-skin>`、`<html data-lifi-host-skin>`、`LifiUI.isHostSkinOn()/getHostCss()`；工坊方案条 `.lifi-host-toggle`（`data-host-skin`）改动即 POST `/workshop` 持久化并触发 `LifiUI.notify()`。

### 15.2 验证记录（2026-12-29 · 真实 DSH 0.3.0-rc.4 沙箱 `/tmp/dsh-test-home` + Playwright Chromium 1440×900）

- `scripts/validate.mjs`：195/195；`test/unit.test.mjs`：26/26（+4 宿主换肤）；`test/e2e_studio.py dist/dsh-lifiui-0.6.0-studio.html`：PASS。
- `test/e2e_host_skin.py`：**12/12 PASS**，0 console error / pageerror：基线浅 `rgb(255,255,255)` / 深 `rgb(21,21,23)`；modern@Light `rgb(244,246,251)`/12px；minimal@Light `rgb(255,255,255)`/6px；retro@Light `rgb(243,234,212)`/3px/Georgia；glass@Light `rgb(232,240,255)`/16px；terminal@Dark `rgb(6,10,8)`/2px/mono；pixel@Dark `rgb(13,11,30)`/0px/Zpix；pixel@Light `rgb(231,239,216)`/0px；重载后仍生效；取消勾选还原为 `rgb(255,255,255)` 且 `data-lifi-host-skin` 移除。
- 截图：`dsh-lifiui-0.6.0-screenshots/`（12 张）。

### 15.3 已知边界

- 仅层 ①「宿主 token 覆盖」（约 70–80% 观感）；层 ②「组件 DOM 精修」（按钮像素描边等）与层 ③「布局 / 文案 / 交互」不做；硬编码颜色的宿主图标 / 插画不变。
- 宿主 General 的 Font size 设置不动；自定义字体族在开启期间被主题字体族替代。
- 像素字体依赖系统已装 Zpix / Fusion Pixel / Silkscreen，缺失时回退等宽。
- npm 计划周末发布；GitHub tag / Release 已发布。
