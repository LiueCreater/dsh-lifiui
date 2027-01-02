# Changelog

## [0.6.1] — 2027-01-02（修复：桌面端 / 代理下宿主换肤保存失败）

### 修复

- **`lib/http.js` `hasWriteOriginSignal()` 兼容 DSH 桌面端 / 本地代理**：此前所有 `POST/DELETE`（`/workshop`、`/preset`、`/workshop/import`）必须同时满足 `sec-fetch-site: same-origin` 或 `Origin.host === Host`，否则返回 403「写操作需要同源来源（Origin 或 sec-fetch-site: same-origin）」，工坊前端把它包装成「宿主换肤保存失败：…」。DSH 桌面端 / 本地代理转发请求时会剥离浏览器来源头，导致勾选「DSH 宿主换肤」或保存方案失败。
  - 新规则：带了 `sec-fetch-site` → 必须是 `same-origin`；没带 `sec-fetch-site` 但带 `Origin` → `Origin.host` 必须等于 `Host`；**两者都缺失**（只会来自非浏览器转发链路）→ 放行，但保留 `Host` 存在性、`application/json` 类型、请求体上限与 DSH 登录围栏（`connection.requestRejection`）。
  - 浏览器跨站请求必带 `Origin` 或 `Sec-Fetch-Site`，因此不放宽 CSRF 防护。
- **单测**（`test/unit.test.mjs`）：更新门禁用例——无来源头的 JSON POST 放行；`sec-fetch-site: same-site` 与外部 `Origin` 继续 403（26/26 PASS）。
- **文档**：README §3.5 路由说明同步新规则；版本号 0.6.0 → 0.6.1；重建 `dist/dsh-lifiui-0.6.1-{studio.html,zip,skill.zip}` 与 `client.js`。

## [0.6.0] — 2026-12-29（新增：DSH 宿主换肤实验）

**主题：方案主题首次覆盖 DSH 宿主界面本身（`--dsw-*` token 层），工坊方案条新增「DSH 宿主换肤（实验）」开关，默认关，取消勾选即一键还原。**

### 新增

- **宿主换肤 `craftHostSkinCss(scheme, kits)`**（`src/skin-core.js` §4.5，导出到 `lib/skin.js` / `lib/scaffold.js`）：把启用方案的主题映射成 DSH 宿主 `@deepseek-ai/dsh-client-ui-theme` 的 `--dsw-*` token 覆盖，只写宿主 token，不写任何宿主组件 DOM 选择器：
  - 浅色块 `html body:not([data-ds-dark-theme])` / 深色块 `html body[data-ds-dark-theme]`（多一级 `html` 前缀，用层叠压过宿主 `body` 规则，不用 `!important`；深浅自动跟随宿主 Appearance 的 `data-ds-dark-theme`）；
  - 根 token `html:root`：`--dsw-radius-xs/sm/md/lg/xl/panel`（主题圆角阶梯 × 方案 `radiusScale`）、`--dsw-font-family` / `--dsw-font-family-brand`；
  - 逐元素 `html body… , html body… *`：`--dsw-elevation-stroke-color/stroke/panel/prominent/soft`、`--dsw-shadow-lv1/2/3`（复古/像素 = 1.5–2px 描边 + 硬投影，极简 = 细线 + 轻阴影，终端/玻璃 = 主题阴影）；
  - 语义 token 约 100 个：`--dsw-alias-bg-base / bg-layer-1…3 / bg-overlay / card-fill / card-fill-hover / card-tile-fill / bg-multi-select / bg-skeleton / bg-document-preview`、`specific-sidebar-fill / sidebar-nav-item-active(-accent) / selector / input-major / tip / login-input / bubble / bubble-highlight / menu(-group-header-fill)`、`menu-surface-fill`、`button-elevated/floating/ghost-active-*`、`interactive-bg-hover/active/hover-accent/hover-danger/hover-solid`、`markdown-code-block(-banner)/inline-code/tag/citation/code-segment-*`、`turn-trigger-bg(-hover)`、`label-primary(-dimmed/-bluish/-foreground)/secondary/tertiary/caption/dimmed/shimmer/on-color`、`brand-text/menu-icon`、`brand-primary(-invert / -new-colorprimary-new-color)`、`button-primary-fill/hover/dimmed`、`button-info-fill/hover`、`button-contrast-fill`、`link`、`state-business-primary/tertiary`、`trajectory-accent`、`chart-messages`、`state-success/error/warn-*`、`border-l1…l4 / border-selected / appearance-selected-border / settings-card-stroke / scrollbar-* / switch-thumb`、`linear-gradient-think / linear-think-select`；
  - 背景纹样：`body` 的 `background-image` / `background-size`（复古网点、终端扫描线、像素网格、玻璃径向渐变）；
  - 玻璃拟态的半透明表面（`rgba(...)`）在宿主里自动换成同色系不透明表面（`CRAFT_HOST_SOLID`），避免透底；
  - 行为约定：`accent`、`radiusScale` 始终生效；「完全自定义」的 `bgColor/surfaceColor/textColor` 只写进与方案 `theme` 相同的那个色块；默认/简单模式不写自定义色。
- **方案库 `hostSkin` 字段**：`workshop.json` 顶层 `hostSkin: { enabled: false }`（`craftNormalizeWorkshop` 归一化，只认严格布尔 `true`；旧数据缺省为关）。`lib/workshop.js` 新增 `hostSkinCss()` / `hostSkinState()` 并导出 `craftHostSkinCss`。
- **运行时注入**（`src/client.template.js` `installRuntimeSkin`）：新增 `<style data-dsh-lifiui-host-skin>`；仅当方案库 `hostSkin.enabled` 且已有启用方案时写入宿主换肤 CSS，同时给 `<html>` 加 `data-lifi-host-skin="v<version>"`；`window.LifiUI` 新增 `isHostSkinOn()` / `getHostCss()`；关闭时清空样式并移除属性（一键还原），`dispose()` 一并清理。
- **工坊 UI**（`src/studio-dom.js` + `src/studio.css`）：「风格范本」页签方案条新增复选框 **「DSH 宿主换肤 [实验]」**（勾选即持久化到 `workshop.json` 的 `hostSkin.enabled`，提示语说明深浅跟随宿主外观、取消勾选即还原）。
- **只读路由**（`lib/http.js`）：新增 `GET /dsh-lifiui/host-skin.css`（关闭时返回 `/* dsh-lifiui host skin: off */`）；`GET /dsh-lifiui/skin.json` 增加 `hostSkin: { enabled, scope: 'dsh-host(--dsw-*)' }`；`/health` 路由表同步。
- **测试与文档**：`test/unit.test.mjs` 新增 4 条宿主换肤单测（26/26 PASS）；新增 `test/e2e_host_skin.py`（真实 DSH 0.3.0-rc.4 宿主，12/12 PASS：基线浅/深、六主题 + pixel 浅/深、重载持久化、一键还原、0 报错）；`scripts/validate.mjs` 195 项全过；README 新增 §3.5「实验：DSH 宿主换肤」；交付截图目录 `dsh-lifiui-0.6.0-screenshots/`（12 张真实宿主截图）。

### 边界

- 仅层 ①「宿主设计 token 覆盖」（约 70–80% 观感）；不做层 ②「宿主组件 DOM 精修」与层 ③「布局 / 文案 / 交互」。
- 硬编码颜色的宿主图标 / 插画保持原样；宿主 General 的 Font size 设置不受影响，但自定义字体族在开启期间会被主题字体族替代。
- npm 计划周末发布；GitHub tag / Release 已发布。

## [0.5.0] — 2026-12-29

**主题：新增第 6 套「像素风」主题；80 个控件全部适配 6 套主题（主题级控件适配层）；完全自定义为不同控件开放专属选项（28 个控件 / 66 项），并重排为 5 级分区。**

### 新增

- **像素风主题 `pixel`（第 6 套）**：`lib/kits.js` 新增 `FONT_PIXEL`、`RADIUS_PRESETS.pixel`、token（浅色主色 `#2e7d32` / 深色主色 `#ffd23f` + 青蓝强调 `#4fe3ff`，默认深色）；零圆角、2px 描边、3px 阶梯硬投影、按下位移一格、等宽像素字、1px 网格底图、`steps(2,end)` 步进动效。
- **主题 × 控件适配层**：新文件 `src/theme-adapters.js`（构建时拼在 `src/skin-core.js` 之后），导出 `CRAFT_THEME_CTRL_CSS`、`CRAFT_THEME_PREVIEW_CSS`、`craftThemeControlsCss(styleId, scope)`、`craftThemePreviewCss(styleId, scope)`。
  - 每套主题一条覆盖全部 80 控件的打底规则 + 数十条具体控件规则，6 套观感各异：现代=主色渐变 + 悬停浮起 + 聚焦光晕；极简=去阴影、1px 描边、主按钮反色、直角细轨滑块；复古=墨边 + 硬投影、悬停抬起、按下落格、输入框内凹槽；玻璃=毛玻璃 + 顶部高光 + 渐变发光按钮；终端=等宽、`[ ]` 方括号按钮、方块选择器、虚线分隔、字符刻度条；像素=2px 描边 + 3px/4px 阶梯投影、按下位移、方块开关 / 单选 / 热力图 / 直角饼环。
  - 接入点：`craftRuntimeSkinCss`（运行时皮肤，声明 `data-lifi-skin` 的插件自动获得）、`craftScaffoldControlsCss`（脚手架 `controls.css`）、工坊 `studio.css`（预览区 `.lifi[data-preview][data-style="<id>"]` 的控件适配 + `.lifi-s-*` 小样适配）、控件定制舞台 `syncCtlPreviewSkin`（`#lifi-ctl-stage`）。顺序：基础皮肤 → 主题适配层 → 用户控件级覆盖（覆盖永远在后，用户自定义优先）。
- **控件专属选项注册表 `CRAFT_CTL_EXTRAS`**（`src/skin-core.js`）：28 个控件共 66 项，如
  - `heatmap`：`pattern`（纯色点阵 / **图片点阵**）、`patternImage`（每个点铺图片，按 1:1 裁剪）、`cellShape`（圆角/方形/圆形/菱形）、`cellSize`、`cellGap`、`chartBg`；
  - 图表：`bar-chart`（柱体形状 / 柱间距 / 底色）、`hbar-chart`（条体形状 / 粗细 / 间距）、`line-chart`（线宽 / 线型 / 拐角端点 / 是否显示数据点 / 底色）、`area-chart`（线宽 / 线型 / 面积填充 / 底色）、`pie-chart` / `donut-chart`（直径 / 内环 / 配色方案：主题三色·鲜明四色·同色阶）、`gauge`（弧线粗细 / 端点）、`sparkline`（线宽 / 拐角）；
  - 进度与滑块：`progress-linear`（粗细 / 端头）、`progress-circle`（直径 / 环形状）、`slider` / `range-slider`（轨道粗细 / 滑块大小 / 滑块形状）；
  - 选择：`switch`（轨道宽高 / 拨钮形状，位移自动推算）、`checkbox`（大小 / 形状）、`radio`（大小）；
  - 容器与展示：`avatar`（形状 / 尺寸）、`tabs`（下划线 / 主色药丸 / 粗底线）、`table`（密度 / 斑马纹）、`steps`（序号形状 / 大小）、`timeline`（轴线粗细 / 节点大小 / 形状）、`divider`（粗细 / 实线·虚线·点线）、`carousel`（高度 / 指示点形状）；
  - 反馈与操作：`skeleton`（闪烁速度 / 关闭动效）、`loading`（加载圈大小 / 周期）、`notification`（强调条位置）、`link`（下划线：始终/悬停/无）、`upload`（虚线框/实线框/无边框）。
  - 选型逻辑：`dependsOn` 用 `when: { key, value }`（如 `patternImage` 仅在 `pattern=image` 时显示与生效）；值校验 `craftNormalizeExtras`（range 钳制、select 白名单、image 走 `craftCleanImage`、color 走 `craftCleanHex`、bool 布尔）；CSS 生成 `craftControlExtraCss`。
- **通用控件字段扩展**：完全自定义新增 `borderColor`（hex）、`shadow`（`none` / `soft` / `hard`，硬投影 `3px 3px 0 var(--lifi-border-strong)`）；`craftAppliedOverride` 的 full 分支改为遍历全部非空键（不再遗漏新字段）。
- **工坊控件编辑器分级（完全自定义）**：① 基础尺寸（圆角 / 边框厚度 / 字体等比 / 控件内字号）② `控件名` 专属样式（仅该控件有专属选项时出现，带项数徽标；条件字段随选项联动显示）③ 颜色与透明（文字色 / 文字透明度 / 主色 / 整体透明度 / 边框颜色 / 底色）④ 阴影（自动 / 无 / 柔和 / 硬投影）⑤ 图片与背景（背景图 4:3、控件图片 1:1、点阵图片 1:1）。简单自定义保持 3 项并提示可解锁内容。控件目录为有专属选项的控件加「专N」徽标；「套用到全部控件」只复制通用项并跳过专属选项与不适用字段；摘要文本 `craftSchemeSummary` 同步输出新字段与专属选项。
- 内置精选新增「掌机 LCD」（像素风浅色 full 示例：方形点阵热力图、表格斑马纹、硬投影、方开关），「像素街机」改用 `pixel` 主题（共 8 套）。
- 文档：README / DESIGN / CHANGELOG / SKILL.md / `references/ui-styles.md` / `references/style-interface.md` / 自动生成的 `references/control-catalog.md`（新增专属选项表、新字段说明、主题适配层说明）。

### 导出与接口

- `lib/skin.js` / `lib/scaffold.js` 新增导出：`CRAFT_CTL_EXTRAS`、`CRAFT_CTL_IDS`、`CRAFT_THEME_CTRL_CSS`、`CRAFT_THEME_PREVIEW_CSS`、`CRAFT_CTL_SHADOWS`、`craftExtraDefs`、`craftNormalizeExtra`、`craftNormalizeExtras`、`craftControlExtraCss`、`craftThemeControlsCss`、`craftThemePreviewCss`。
- 工坊 `DATA.controls.list` 每项带 `extras`，`DATA.controlExtras` 为整张注册表。

### 已知限制

- 专属选项仅在完全自定义（`mode: "full"`）生效；简单自定义 / 插件默认不输出。
- 图表类控件仍为无框控件：不提供底色与背景图（由 `chartBg` 等专属选项替代）。

## [0.4.0] — 2026-12-25

**主题：包名由 `dsh-plugin-craft` 改为 `dsh-lifiui`（品牌 LiFi UI），并做好 GitHub / npm / awesome-dsh-plugin 发布准备。**（v0.3.0 从未公开发布，因此本文件历史条目按新名称统一改写，不保留旧名双轨。）

### 变更（改名）

- 包名与组合层：`package.json` `name`、`cordis.patch.yml` 的 `id` / `name`、`client.js` 模块 id、`index.js` 导出 `name`：`dsh-plugin-craft` → `dsh-lifiui`。
- 设置页：`settings.section` id `plugin-craft` → `lifiui`；工坊标题改为「LiFi UI 插件工坊 · dsh-lifiui」；`locale` 名称更新（zh：LiFi UI 插件工坊；en：LiFi UI）。
- Agent Skill 目录与名称：`skill/dsh-plugin-craft/` → `skill/dsh-lifiui/`（`SKILL.md` 与 7 篇 references 同步）。
- 宿主工具：`plugin_craft_kit` → `lifiui_kit`，`plugin_craft_scaffold` → `lifiui_scaffold`；脚手架清单 `lifiui: { skin: true, plugin: 'dsh-lifiui', since: '0.4.0' }`。
- 样式接口协议标识：`data-dsh-craft-skin` → `data-lifi-skin`；`<style data-dsh-plugin-craft-runtime>` → `<style data-dsh-lifiui-runtime>`；`window.DshPluginCraft` → `window.LifiUI`；HTTP 路由前缀 `/dsh-plugin-craft/*` → `/dsh-lifiui/*`；`BroadcastChannel('dsh-lifiui')`；`localStorage` 键 `dsh-lifiui:*`；方案库目录 `$DSH_HOME/dsh-lifiui/`；皮肤文件扩展名 `.dpcskin.json` → `.lifiskin.json`（`kind: dsh-lifiui-skin`）。
- 控件类名与 token 前缀：`dpc-ctl` → `lifi-ctl`、`--dpc-*` → `--lifi-*`、根类 `.dpc` → `.lifi`、`data-dpc-app` → `data-lifi-app`（80 个控件、5 套主题、工坊 UI、预览模板与 Skill 文档同步）。
- 产物文件名：`dist/dsh-lifiui-0.4.0.zip`、`-studio.html`、`-skill.zip`；zip 内顶层目录 `dsh-lifiui/`。
- 内部 JS 函数名（`craftNormalizeScheme` 等）与 `craft*` 前缀保持不动，仅改对外可见的包名 / 协议 / 类名 / 文案。

### 新增（发布准备）

- `package.json`：`version` 0.4.0；`repository` / `homepage` / `bugs` 指向 `LiueCreater/dsh-lifiui`；keywords 与 files 补充（`assets`、`screenshots.json`、`contrib`、`LICENSE`）；`LICENSE`（MIT）。
- `assets/screenshots/` 三张 v0.4.0 真实 DSH 宿主截图（`workshop-styles.png` / `controls.png` / `demo-plugin.png`）+ 根目录 `screenshots.json`（相对路径，供 dsh-market 等店铺页读取）。
- `contrib/awesome-dsh-plugin.yml`：awesome-dsh-plugin 收录条目（`category: ui`，`icon` 指向仓库 `icon.png`）；README 新增「截图」「发布与收录（npm / GitHub / awesome-dsh-plugin）」与 npm / GitHub 安装命令。
- `screenshots.json` 与 README 图片共用同一组文件；README 通过相对路径引用（GitHub 与 npm 页面均可显示）。

### 测试

- `node scripts/build.mjs` → `dsh-lifiui-0.4.0.zip` / `-studio.html` / `-skill.zip`。
- `node scripts/validate.mjs` 全过；`node --test test/unit.test.mjs` 20/20。
- `test/e2e_studio.py` PASS（6 页签全流程、裁剪、导入导出、zip 校验、420px、0 报错）。
- 真实 DSH `0.3.0-rc.4` 沙箱 `test/e2e_dsh_host.py` **23/23 PASS**（改名后按新标识全量重跑；`open_settings` 适配 DSH 首次启动的 Preview Notice → Continue / Get started → Close 两段弹窗）。

## [0.3.0] — 2026-12-25

**主题：从「5 套主题 + 预设」升级为「整套主题 + 全量控件自定义 + 方案库 + 样式接口」。面向用 AI 开发 DSH 插件的开发者。**

### 新增

- **控件目录（80 个 / 7 组）** `lib/controls.js`：操作 5 / 输入 16 / 选择 11 / 导航 12 / 容器与展示 16 / 反馈 11 / 图表 9。每个控件含 id、中英文名、分组、用途、说明、`framed`（有框）、`imageCapable`（可换图）、`allowBgImage`、演示 HTML。稳定类名 `lifi-ctl lifi-ctl-<id>`（+ `is-primary` / `is-danger` / `is-quiet` / `is-ok` / `is-warn` 修饰类）。
- **控件基础皮肤与覆盖引擎** `src/skin-core.js`（→ 生成 `lib/skin.js`）：`CRAFT_CONTROLS_BASE_CSS`（80 个控件的 `.lifi-ctl-*` 基础样式，全部走 `--lifi-*` 变量）、`craftNormalizeScheme/Workshop`（钳制与白名单校验）、`craftScopeCss`（按大括号分词给选择器加作用域、at-rule 原样保留）、`craftSchemeThemeVarsCss`（主题级调参 + 扩展色 + 页面背景图）、`craftControlOverrideCss`（逐控件覆盖，`!important` + `--lifi-accent` 覆盖 + `.lifi-ctl-img` 图片槽）、`craftRuntimeSkinCss`、`craftScaffoldControlsCss`、`craftSchemeSummary`。
- **四种模式**：`插件默认`（主题 + 主色 / 圆角倍率 / 密度；控件覆盖不输出）/ `简单自定义`（+ 方案级边框倍率 / 字体等比；控件圆角 / 边框厚度 / 字体等比）/ `完全自定义`（+ 控件字号 / 文字色 / 文字透明度 / 底色 / 主色 / 整体透明度 / 背景图 / 图片；方案级卡片底色 / 页面底色 / 正文色 / 页面背景图）/ `创意工坊`（方案库 + 导入导出）。
- **方案库（创意工坊）** `lib/workshop.js`：`$DSH_HOME/dsh-lifiui/workshop.json = { version:1, activeId, updatedAt, schemes:[…] }`，多套命名方案；`saveWorkshop` 严格校验 + 原子写 + 投影 `preset.json`（无变化不重写）；无文件时把 v0.2 `preset.json` 迁移为「我的预设」方案。`lib/gallery.js` 内置 7 套精选（赛博霓虹 / 纸墨书斋 / 极简黑白 / 薄荷清风 / 夜航玻璃 / 像素街机 / 奶油马卡龙）。
- **样式接口（给其它插件）**：
  - 声明式：根元素 `data-lifi-skin`（+ `data-theme`），控件挂 `lifi-ctl lifi-ctl-<id>`；`dsh-lifiui` 客户端半常驻注入 `<style data-dsh-lifiui-runtime>`（作用域 `[data-lifi-skin]`：主题变量 + 控件基础皮肤 + 当前方案覆盖）。
  - 热同步：工坊保存后 `window.LifiUI.notify()` 广播 `BroadcastChannel('dsh-lifiui')` 的 `workshop-updated` 并刷新；其它标签页收到后刷新；`visibilitychange` 兜底。
  - JS API：`window.LifiUI = { version, getScheme, getCss, apply, subscribe, refresh, notify }`。
  - 只读 HTTP：`GET /dsh-lifiui/skin.json`、`GET /dsh-lifiui/skin.css`。
  - 文档：`skill/dsh-lifiui/references/style-interface.md`。
- **脚手架升级** `src/scaffold-core.js`：`buildScaffoldFiles` 现在输出 7 个文件（新增 `controls.css`），`client.js` 根元素带 `data-lifi-skin`、按钮/输入/开关/卡片挂 `lifi-ctl-*`，`package.json` 加 `exports['./controls.css']` 与 `lifiui: { skin: true, plugin: 'dsh-lifiui', since: '0.3.0' }`，README 含样式接口节。
- **工坊 UI 改造** `src/studio-dom.js` / `src/studio.css`：6 页签（风格范本 / 控件定制 / 创意工坊 / 交互规范 / 自检清单 / 导出脚手架）；方案条（方案下拉 + 三模式分段 + 保存并启用 + 新建方案）；控件定制页（7 组 80 控件目录 + 搜索含分组名 + 实时舞台浅/深切换 + 按模式显示字段 + 「改回自动」+ 套用到全部 + 清空全部）；**Canvas 裁剪弹窗**（拖拽、缩放 1–3×、比例 1:1 / 4:3 / 16:9 / 自由、cover/contain，输出 512px WebP 回退 PNG）；创意工坊页（我的方案卡片：启用 / 编辑 / 导出 / 复制 / 重命名 / 二次确认删除 / 新建；内置精选复制与导出；导入 `.lifiskin.json`）；主预览控件挂 `lifi-ctl-*` 并注入作用域覆盖 CSS，控件覆盖实时可见。
- **宿主工具** `lib/tools.js`：`lifiui_kit` 新增 `part=scheme|controls|skin`；`tokens` 不传 style 走启用方案的主题调参；`lifiui_scaffold` 不传 style 用启用方案主题 + 控件覆盖（返回 `schemeApplied` / `schemeName` / `mode`），传了不同 style 则不带方案；`all` 附方案文本。
- **HTTP 路由**：`GET /workshop`、`POST /workshop`（上限 6MB）、`POST /workshop/import`、`GET /skin.json`、`GET /skin.css`；`/preset` 的 POST / DELETE 改为同步/重置启用方案主题级字段（保留控件覆盖）；`/health` 增 `controls` 与 `routes`。
- **Skill 重写**：`SKILL.md` 改为「开工先读用户方案」，新增控件目录与样式接口纪律、参考文件 `style-interface.md`、动态生成的 `control-catalog.md`（`scripts/build.mjs` 从 `lib/controls.js` 生成）。
- **校验**：`scripts/validate.mjs` 增至 154 项（150 项功能校验 + 4 项宿主实测回归护栏）（控件 id 唯一/格式/基础 CSS 覆盖、方案归一化、工具 part、HTTP 路由、Skill 引用与控件目录同步、zip 条目等）。

### 修复

- **真实 DSH 宿主实测暴露 ①**：控件定制页在宿主设置弹窗（内容区约 564px）下，7 组目录变成一条高约 530px 的横排，把舞台与调参面板推到折叠线以下 → 窄容器（`@container (max-width: 900px)`）收紧为「横向滑动带 + 每组限高 188px 内部滚动（≤520px 时 164px）」，舞台紧随其后。
- **真实 DSH 宿主实测暴露 ②**：控件定制页原先没有保存入口，改完控件参数得切回「风格范本」才能点「保存并启用」→ 控件页动作条新增「保存并启用」（`data-ctl-save`），保存提示同时写入 `[data-ctl-msg]`。
- `/preset` 的 POST / DELETE 误用无参 `activeScheme()`（读盘副本），导致写回不落地并把刚保存的 preset 覆盖回旧值 → 改为 `craftActiveScheme(doc)`。
- `descriptions` 控件的演示 HTML / 基础 CSS 类名与 `lifi-ctl-<id>` 不一致（`.lifi-ctl-desc`）→ 统一为 `.lifi-ctl-descriptions`。
- `icon-button` 演示标记缺少 `.lifi-ctl-img` 图片槽 → 补齐。
- `lib/workshop.js` 漏转出 `CRAFT_MODE_LABEL`（工具导入报错）→ 补上。
- `craftNormalizeWorkshop` 丢弃 `updatedAt`（每次归一化都刷新时间）→ 保留输入值。
- 工具文本写死「9 组」→ 改为动态 `CONTROL_GROUPS.length`（7）。
- `scaffold-core.js` 与 `skin-core.js` 重复声明 `craftHexRgb/craftOnAccent/craftSwapAccent/craftScalePx` 导致 ESM 重复导出 → 保留 skin-core 一份。

### 测试

- 单元测试 15 → **20 项**：新增控件目录完整性、skin-core 归一化/钳制/模式门控/作用域化、方案库 round-trip 与运行时 CSS、工具+脚手架带方案覆盖（含 `node --check`）、`/workshop` `/workshop/import` `/skin.json` `/skin.css` 及守卫。
- 新增 `test/e2e_dsh_host.py`（真实 DSH 0.3.0-rc.4 宿主沙箱，Playwright 双标签页，23 项断言）：工坊挂载/6 页签/方案条加载、控件页 80 项与舞台覆盖、改参→保存并启用→落盘 `GET /workshop` 一致、整页重载后演示插件静态样式=方案（40px / #0a7d32 / 16px）、跨标签页免刷新热同步（改成 18px / #7c3aed 后另一页 2s 内生效）、`/skin.css` 200 text/css、`/skin.json` 200、`/health` `controls:80`、两页 0 条 console error。实测 23/23 PASS。
- 真实宿主实测环境：`@deepseek-ai/dsh@0.3.0-rc.4`（`/tmp/dsh-runtime`）+ `DSH_HOME=/tmp/dsh-test-home`，web profile 里 `dsh plugin add` 本插件（link）与 `lifiui_scaffold` 生成的 `dsh-skin-demo`；启用方案「沙箱实测方案」（复古/浅色/完全自定义，button `{radius:30,borderWidth:3,fontSize:16,textColor:'#ffeedd',bgColor:'#1e3a8a'}`）。
- `test/e2e_studio.py` 重写：6 页签、5 主题×2 色、模式切换、80 控件搜索/调参/舞台计算样式、裁剪弹窗（真实 PNG 上传 + 拖拽 + 输出 dataURL + 图片槽渲染）、方案背景图、保存并启用 + 刷新持久化、创意工坊复制/重命名/导出/导入/启用/删除、导出 zip 7 文件校验与 `controls.css` / `client.js` 覆盖内容、420px 三页签无横向溢出、0 console 错误。

---

## [0.2.0] — 2026-12-25

**主题：我的预设——在工坊里选好的风格 / 主色 / 圆角 / 密度，保存一次后 DSH 里做插件默认沿用。**

### 新增

- **「我的预设」存储**（`lib/preset.js`）：`$DSH_HOME/dsh-lifiui/preset.json`（`DSH_HOME` 缺省 `~/.dsh`），字段 `{version, styleId, theme, accent, radiusScale, density, savedAt}`；读时校验并钳制范围，写时原子替换（tmp → rename）。
- **工坊「我的预设」条**（风格范本页签配置器下方）：显示当前预览的风格/主题/主色/圆角/密度，「保存为我的预设（DSH 里生效）」「清除预设」；重开设置页自动载入已保存的预设；单文件版提示去 DSH 里保存（读不到宿主文件）。
- **HTTP 预设接口**：`GET /dsh-lifiui/preset`、`POST /dsh-lifiui/preset`、`DELETE /dsh-lifiui/preset`。写操作额外要求 `content-type: application/json` 与同源信号（`Origin` 或 `sec-fetch-site: same-origin`），请求体上限 8 KB（413），沿用同源校验（403）与 `connection.requestRejection`（401）。
- **宿主工具默认沿用预设**：
  - `lifiui_kit` 新增 `part=preset` 查看预设；`part=tokens` / `overview` 不传 `style` 时自动取预设风格，`tokens` 输出套用主色（含 on-accent、focusRing 派生色）与圆角倍率；`overview` 顶部标注当前预设。
  - `lifiui_scaffold` 的 `style` 改为可选：不传 → 预设风格 + 主色/圆角/密度写进 `tokens.css` 与 `client.js`（密度按倍率换算演示样式 padding/gap），返回 `presetApplied: true`，README 标注「已套用预设」；显式传其他 `style` → 该风格默认值，`presetApplied: false`。
- **Skill 规则**：`SKILL.md` 每条流程都先看预设——「有预设且用户未要求换风格 → 直接按预设走并在回复里说明，不要重新让用户选风格」。
- **工坊「导出脚手架」带上当前调参**：导出的 ZIP 现在包含你在配置器里调的主色、圆角倍率与密度（此前只有风格默认值）。

### 测试

- 单元测试 12 → **15 项**（新增：预设存储校验/钳制/原子写、工具按预设生成并核对 tokens 数值与演示样式、`/preset` 的 GET/POST/DELETE 及 403/405/415/400/413/401 守卫）。
- 真实 DSH 沙箱实测：设置页点「保存为我的预设」→ 文件落地 → 重载自动回填 → 宿主工具（`lifiui_scaffold` 不传 style）生成 `dsh-preset-demo` 带预设主色/圆角/密度并装入 DSH 渲染正常。

---

## [0.1.0] — 2026-12-25

首个可用版本。基线 DeepSeek Harness `0.3.0-rc.4`（Cordis 4.x），零运行时依赖。

### 新增

- **客户端页面「插件工坊」**（`settings.section` + 图标插槽，order 90）：
  - 风格范本：现代风 `modern` / 复古风 `retro` / 简洁风 `minimal` / 玻璃拟态 `glass` / 终端极客 `terminal`，5 套 × 浅/深两套 token，实时预览示例设置面板
  - 配置器：主题切换、主色（6 预设 + 取色器 + 恢复默认，自动重算 on-accent）、圆角倍率 0–1.8、密度 0.75–1.25
  - 代码盒：`tokens.css` / `tokens.json` / `client.js 骨架`，一键复制
  - 交互规范：5 章 55 条「规则 / ✓ 推荐 / ✗ 避免」
  - 自检清单：32 条（A 包结构 / B 页面与 UI / C 宿主接口与安全 / D 验证与交付），进度条，`localStorage` 持久化
  - 导出脚手架：包名归一化（自动 `dsh-` 前缀 + kebab-case）、6 文件实时清单、浏览器内生成 store-only ZIP 下载
- **宿主工具**：`lifiui_kit`（overview/tokens/rules/checklist/slots/snippets/all × 风格）、`lifiui_scaffold`（按风格写脚手架到指定目录，`flag:'wx'` 不覆盖、支持 `dryRun`、拒绝根目录）
- **Agent Skill `dsh-lifiui`**：`SKILL.md` + 5 篇 references（插件解剖、插槽与服务、风格与 token、交互规范、自检清单）+ assets（5 预览 HTML、5 tokens.css、2 骨架）；安装插件后自动 `ctx.skills.register`，也可单独放 `~/.dsh/skills/`
- **只读 HTTP 路由** `/dsh-lifiui/{health,kits,kit?style=}`：GET/HEAD 白名单 + 同源校验 + `connection.requestRejection` 登录围栏
- **构建/校验/测试**：`scripts/build.mjs`（单产物重复生成）、`scripts/validate.mjs`（静态校验）、`test/unit.test.mjs`（12 项）、`test/e2e_studio.py`（Playwright 冒烟，可选）
- **产物**：`dist/dsh-lifiui-0.1.0.zip`、`dist/dsh-lifiui-0.1.0-studio.html`（单文件零外链）、`dist/dsh-lifiui-0.1.0-skill.zip`、`templates/<style>/preview.html` ×5

### 修复（开发期复查）

- 工坊首版未注入 `--lifi-*` 全量 token 导致预览组件无样式 → 构建时注入 5 套 token CSS
- DSH 设置弹窗（~560px 宽）内两栏被挤坏 → 容器查询：≤900px 风格卡横排滚动、单列布局
- 卡片首列 180px 空白、Toast 遮挡确认条、导出表单复选框误加删除线 → CSS 修正
- 玻璃拟态浅色主色 `#0284c7` 对白字 4.10:1 不达标 → `#0369a1`（5.93:1）
- `tokensJson().themes` 键名与 `variables` 不一致 → 统一为 CSS 变量名
- 脚手架 `package.json` 的 `main` 统一为 `./index.js`
- **导出脚手架装进真实 DSH 后整页缺少背景/内边距/字体**：内嵌 CSS 在两段之间出现字面量 `\n`，根规则解析失败 → 改为真换行并补单元回归断言（本轮实装复检发现）

### 已知限制

见 `README.md` §7。