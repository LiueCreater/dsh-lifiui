# dsh-lifiui · LiFi UI 插件工坊

> 为 **DeepSeek Harness（dsh）** 制作插件的一套「主题范本 + 控件目录 + 方案库 + 样式接口 + 交互规范 + 自检清单 + 脚手架」工具。
> 一个包，三种形态：**客户端设置页「插件工坊」**（选主题、调控件、管方案、导脚手架）、**宿主工具**（让 DSH 里的模型按你的方案写插件）、**Agent Skill**（`dsh-lifiui`，指导模型走完整流程）。
> 面向用户：**用 AI 开发 DSH 插件的开发者**——你在工坊里定好主题、圆角、配色、控件细节，之后让 DSH 做插件（或把已有插件的 UI 改成声明样式接口），AI 就会按你的预设走，而且你之后再改方案会自动同步。

当前版本：**v0.6.1（修复：DSH 桌面端 / 本地代理下「宿主换肤保存失败」）**，上一版 v0.6.0（新增：DSH 宿主换肤 · 实验开关，默认关闭） · 基线 DSH `0.3.0-rc.4`（Cordis 4.x）· Node ≥ 18 · 零运行时依赖。
npm：`dsh-lifiui` · GitHub：`LiueCreater/dsh-lifiui` · 包名 v0.3.0 时为 `dsh-plugin-craft`，v0.4.0 起统一为 `dsh-lifiui`（品牌 LiFi UI）。

## 截图

<p align="center">
  <img src="assets/screenshots/workshop-styles.png" width="46%" alt="LiFi UI 插件工坊 · 风格范本：六套主题含像素风（真实 DSH 设置页）">
  <img src="assets/screenshots/controls.png" width="46%" alt="控件定制 · 完全自定义五级分区与热力图图片点阵专属选项">
</p>
<p align="center">
  <img src="assets/screenshots/demo-plugin.png" width="46%" alt="样式接口：声明了 data-lifi-skin 的演示插件自动套用用户方案">
</p>

---

## 1. 它解决什么问题

| 能力 | 形式 | 给谁用 |
| --- | --- | --- |
| 6 套整套主题：现代风 / 复古风 / 简洁风（极简）/ 玻璃拟态 / 终端极客 / **像素风（v0.5.0 新增）** | 工坊「风格范本」+ `templates/*/preview.html` + `skill/.../assets/tokens/*.css` | 开发者（人） |
| **主题 × 控件适配层**：80 个控件在每套主题下各有该主题的专属观感（按钮：极简=反色描边 / 现代=渐变浮起 / 复古=墨边硬投影 / 玻璃=半透明高光 / 终端=`[ ]` 方括号 / 像素=2px 描边 + 3px 阶梯投影按下位移） | `src/theme-adapters.js` → `craftThemeControlsCss()` 自动拼入运行时皮肤、脚手架 `controls.css`、工坊预览与控件舞台 | 开发者 / 模型 |
| **全量控件目录：80 个控件 / 7 组**（操作 5 / 输入 16 / 选择 11 / 导航 12 / 容器与展示 16 / 反馈 11 / 图表 9），每个一条稳定类名 `lifi-ctl-<id>` | 工坊「控件定制」+ `lib/controls.js` + `skill/.../references/control-catalog.md` | 开发者 / 模型 |
| **四种模式**：插件默认 / 简单自定义 / 完全自定义 / 创意工坊 | 方案条 + 控件定制页 + 创意工坊页签 | 开发者 |
| 控件级自定义：圆角 / 边框厚度 / 字体等比（简单自定义）；完全自定义再分 5 级分区：① 基础尺寸（+字号）② **控件专属样式**（28 个控件 66 项专属选项，如热力图纯色点阵 ↔ **图片点阵**、柱体形状、环形内径、开关轨道宽高、表格斑马纹…）③ 颜色与透明（+文字色 / 文字透明度 / 主色 / 边框色 / 底色 / 整体透明度）④ 阴影（无 / 柔和 / 硬投影）⑤ 图片与背景（有框控件背景图、可换图控件图片，**上传 + Canvas 裁剪**，比例 / 缩放 / 拖拽，输出 512px WebP） | 工坊「控件定制」 | 开发者 |
| 方案级扩展：边框倍率 / 字体等比 / 卡片底色 / 页面底色 / 正文色 / 页面背景图 | 工坊「风格范本」配置器 | 开发者 |
| **方案库（创意工坊）**：多套命名方案（启用 / 编辑 / 导出 / 复制 / 重命名 / 删除 / 新建）+ 8 套内置精选（赛博霓虹 / 纸墨书斋 / 极简黑白 / 薄荷清风 / 夜航玻璃 / 像素街机 / **掌机 LCD** / 奶油马卡龙）+ 导入导出 `.lifiskin.json` | 工坊「创意工坊」 | 开发者 |
| **样式接口**：其它插件根元素加 `data-lifi-skin`、控件挂 `lifi-ctl lifi-ctl-*`，就自动用上用户方案；用户再保存新自定义时**热同步**（同页立即生效、其它标签页 BroadcastChannel） | 运行时皮肤 + `window.LifiUI` + `GET /skin.css` `/skin.json` | 插件开发者 / 模型 |
| 让 DSH 里的模型按预设走 | Skill `dsh-lifiui` + 工具 `lifiui_kit` / `lifiui_scaffold`（开工先读启用方案） | DSH 里的模型 |
| 交互规范 5 章 · 32 条自检清单 | 工坊「交互规范 / 自检清单」+ `references/interaction-spec.md` / `checklists.md` | 开发者 / 模型 |
| 一键导出可安装脚手架（zip，7 个文件，含 `controls.css` 与样式接口声明） | 工坊「导出脚手架」+ 工具 `lifiui_scaffold` | 开发者 / 模型 |
| 只读数据接口 | `GET /dsh-lifiui/{skin.css,skin.json,workshop,health,kits,kit}` | 其它插件 / 调试 |

## 2. 安装

```bash
# 方式 A：npm（推荐；发布 24 小时内请带上版本号——pnpm 默认只解析发布满 24 小时的版本）
dsh plugin --profile web add dsh-lifiui@0.5.0

# 方式 B：GitHub 源码
dsh plugin --profile web add github:LiueCreater/dsh-lifiui

# 方式 C：本地目录（开发时推荐）
dsh plugin --profile web add /绝对路径/dsh-lifiui

# 方式 D：zip 解压后安装
unzip dsh-lifiui-0.5.0.zip -d /some/dir
dsh plugin --profile web add /some/dir/dsh-lifiui

# 只用 Skill（不放插件也行）：
unzip dsh-lifiui-0.5.0-skill.zip -d /tmp/dsh-skill && cp -r /tmp/dsh-skill/skill/dsh-lifiui ~/.dsh/skills/
```

- **仅 Skill**：把 `skill/dsh-lifiui/` 整个文件夹放到 `~/.dsh/skills/dsh-lifiui/`（全局）或项目下 `.dsh/skills/dsh-lifiui/`（仅当前项目）。
- 验证安装：

```bash
dsh --profile web --dump-config | grep -A2 dsh-lifiui
dsh web --port 0 --no-open
```

打开打印出的地址 → 右上角账户菜单 **Settings** → 左侧出现 **插件工坊**。

## 3. 使用

### 3.1 「插件工坊」页面（设置 → 插件工坊）· 6 个页签

1. **风格范本**：左选 6 套主题之一（含像素风），右实时预览；配置器可切浅/深、换主色、拖圆角倍率 / 密度；切到简单/完全自定义后还会出现边框倍率、字体等比、卡片底色、页面底色、正文色、页面背景图（上传裁剪）。预览里的控件都挂了 `lifi-ctl-*` 类，所以在「控件定制」里改的覆盖也会实时反映在主预览。下方代码区可复制 `tokens.css` / `controls.css` / `tokens.json` / `client.js 骨架`。
2. **方案条**（风格范本页签内）：`方案下拉` + `插件默认 / 简单自定义 / 完全自定义` 分段 + **保存并启用** + 新建方案。
   - 保存并启用 = 把当前编辑方案写进方案库（`POST /dsh-lifiui/workshop`）并设为启用；之后 DSH 里的模型做插件、以及声明了样式接口的插件都会按它走。
3. **控件定制**：左侧 7 组 / 80 个控件目录（可搜索名称 / id / 用途 / 分组），中间实时舞台（可切浅/深），右侧调参：
   - 插件默认：只提示三种模式说明（不启用控件覆盖）；
   - 简单自定义：圆角（0–48px）、边框厚度（0–8px）、字体等比（0.7–1.5）；
   - 完全自定义：按操作逻辑分 5 级分区 —— ① 基础尺寸（+控件内字号）② 专属样式（仅部分控件：28 个控件共 66 项专属选项，控件目录里带「专N」徽标；热力图可把纯色点阵换成图片点阵、调点大小 / 间距 / 形状；图表的柱体形状、线型、面积填充、配色方案、环形内径；开关轨道宽高与拨钮形状；滑块轨道 / 滑块形状；表格斑马纹与密度；轮播高度…）③ 颜色与透明（文字色 / 文字透明度 / 主色 / 整体透明度 / 边框色 / 有框控件底色）④ 阴影（无 / 柔和 / 硬投影）⑤ 图片与背景（有框控件背景图、可换图控件图片 `icon-button / carousel / avatar / empty / error`）；
   - 每个字段都能「改回自动 / 恢复默认」；支持「把当前控件的通用项套用到全部控件」（专属选项不随套用复制）「清空全部控件覆盖」。
4. **创意工坊**：我的方案卡片（启用 / 编辑 / 导出 `.lifiskin.json` / 复制 / 重命名 / 删除二次确认 / 新建）+ 8 套内置精选（复制为我的方案 / 导出）+ 导入 `.lifiskin.json`。
5. **交互规范**：5 章规范（规则 / ✓ 推荐 / ✗ 避免）。
6. **自检清单**：32 条分四组（A 包结构、B 页面与 UI、C 宿主接口与安全、D 验证与交付），勾选状态存 `localStorage`。
7. **导出脚手架**：填包名 / 显示名 / 页面标题 / 风格 / 是否带示例工具 → 列出 7 个文件 → 下载 ZIP。风格与正在编辑的方案一致时，自动带上主题调参 + 控件覆盖 + 样式接口声明；风格不同则按该风格默认值生成。

方案库位置：`$DSH_HOME/dsh-lifiui/workshop.json`（`DSH_HOME` 缺省 `~/.dsh`）；旧版 `preset.json` 仍保留并被自动迁移为「我的预设」方案。图片以 `data:image/(png|jpeg|webp);base64,` 存在方案里（裁剪输出 512px WebP，上限 1.4M 字符）。

导出的脚手架解压后（`dsh-<name>/`，7 个文件）：

```
dsh-<name>/
├── package.json        # dsh.bundle.patch + dsh.client{platform:"web"} + exports("./client", "./controls.css") + lifiui.skin
├── cordis.patch.yml    # - insert: [{ id, name: 裸包名 }]
├── index.js            # 宿主半（可选：一个示例工具 my_tool 的注册）
├── client.js           # 客户端半：settings.section 页面；根元素 data-lifi-skin，控件 lifi-ctl lifi-ctl-*，内联 tokens + controls
├── tokens.css          # 主题 tokens（.lifi[data-style][data-theme]）
├── controls.css        # 控件基础皮肤 + 当前方案控件级覆盖（.lifi-ctl-*，!important）
└── README.md           # 含样式接口说明
```

### 3.2 宿主工具（给 DSH 里的模型）

- **`lifiui_kit`**：`part = overview | tokens | rules | checklist | slots | snippets | preset | scheme | controls | skin | all`，`style = modern | retro | minimal | glass | terminal | pixel | all`。
  - `part=scheme`：当前启用方案（模式、主色、圆角/边框/字体/密度、颜色与背景图、逐控件覆盖明细、让 DSH 严格按它走的步骤）。
  - `part=controls`：80 个控件目录与 `lifi-ctl-*` 类名、覆盖字段说明。
  - `part=skin`：样式接口接入指南（声明式 / JS API / 只读 HTTP）。
  - `part=tokens` 不传 `style`：取启用方案主题并套用主色 / 圆角。
- **`lifiui_scaffold`**：`targetDir`（必填）、`packageName`、`displayName`、`pageTitle`、`style`（不传=启用方案主题；传了与方案不同的 style 则不套方案）、`withHostTool`、`dryRun`。
  - 返回 `schemeApplied`（是否写入了控件级覆盖）、`schemeName`、`mode`、`presetApplied`；已存在文件不覆盖。

### 3.3 Skill `dsh-lifiui`

安装插件后自动注册（`ctx.skills.register`，`bundled`）；也可单独拷贝到 `~/.dsh/skills/`。正文：开工先读用户方案（`part=scheme`）→ 形态决策树 → 七步流程 → 控件目录与样式接口纪律 → 硬约束 → 常见坑 → 参考文件。参考文件 7 篇：`style-interface.md`、`control-catalog.md`、`plugin-anatomy.md`、`slots-and-services.md`、`ui-styles.md`、`interaction-spec.md`、`checklists.md`。

### 3.4 开启方案 + 样式接口：让「预设」真正落到插件上

1. 工坊里调好方案，点 **保存并启用**（宿主 `POST /workshop`；`preset.json` 同步为启用方案的主题投影，供旧工具读取）。
2. 让 DSH 做新插件：`lifiui_scaffold` 不传 `style` → 自动带上启用方案（`schemeApplied: true` 时 controls.css / client.js 里已有逐控件覆盖）。
3. 已有插件改 UI：根元素加 `data-lifi-skin`，控件换成 `lifi-ctl lifi-ctl-<id>`，引入 `controls.css` 兜底（详见 `references/style-interface.md`）。
4. 之后再在工坊里保存新方案 → `dsh-lifiui` 客户端半常驻的运行时皮肤（`<style data-dsh-lifiui-runtime>`）刷新 → 所有声明了 `data-lifi-skin` 的插件立刻换样；其它标签页通过 `BroadcastChannel('dsh-lifiui')` 收到 `workshop-updated` 后刷新。
5. 程序化读取：`window.LifiUI.{version,getScheme,getCss,apply,subscribe,refresh,notify}`。

### 3.5 HTTP 路由（调试 / 扩展用）

前缀 `/dsh-lifiui`。全部经过「方法白名单 → 同源校验 → 登录围栏（`connection.requestRejection`）」；写操作要求 `application/json`；带了来源头（`Origin` / `sec-fetch-site`）时严格要求同源（`Origin` 的 host 等于 `Host`，或 `sec-fetch-site: same-origin`）。v0.6.1 起，两个来源头都缺失时按 DSH 桌面端 / 本地代理转发链路放行（浏览器跨站请求必带其一，且仍受 Host 校验、JSON 类型限制与登录门禁保护）。

| 路径 | 方法 | 作用 |
| --- | --- | --- |
| `/health` | GET | `{ ok, name, version, styles[], controls: 80, routes[] }` |
| `/kits` · `/kit?style=retro` | GET | 六套主题 token 数据 / 单套（含 `css`） |
| `/workshop` | GET | 方案库 `{ version, activeId, updatedAt, schemes[] }` |
| `/workshop` | POST | 保存整套方案库（校验 + 钳制 + 原子写 + 投影 preset.json），上限 6 MB |
| `/workshop/import` | POST | 导入 `.lifiskin.json`（`{kind,scheme}` / `{schemes:[…]}` / 裸方案）→ 追加为新 id、重名自动加序号 |
| `/skin.json` | GET | `{ ok, version, activeId, scheme, modeLabel, modes, scope, cssBytes }` |
| `/skin.css` | GET | 运行时皮肤 CSS（`text/css`，作用域 `[data-lifi-skin]`） |
| `/preset` | GET / POST / DELETE | v0.2 兼容：主题级预设视图 / 保存并同步启用方案 / 重置启用方案主题级字段（保留控件覆盖） |

## 3.5 DSH 宿主换肤（v0.6.0 · 实验，默认关闭）

> 之前 6 套主题只作用于声明了样式接口（`data-lifi-skin`）的插件；这个功能让**当前启用方案的主题也覆盖 DSH 宿主界面本身**（侧栏、对话区、设置页、插件页、对话框的底色 / 文字 / 描边 / 主色 / 圆角 / 字体族 / 阴影 / 背景纹样）。

**怎么开 / 怎么还原**

1. 打开 DSH 设置 →「插件工坊」→「风格范本」页签，方案条右侧多了一个开关 **`DSH 宿主换肤 [实验]`**。
2. 选主题 / 调主色 / 圆角后点「保存并启用」，再勾选这个开关（或先勾选再保存）：宿主界面立刻按启用方案重绘，同页与其它标签页同步。
3. 取消勾选 = 一键还原宿主样式；卸载插件也会还原。方案库 `workshop.json` 顶层多了 `hostSkin: { enabled: false }`（默认关）。

**它改了什么（只动 token 层，不写宿主组件 DOM 选择器）**

| 层 | 覆盖的宿主 token（`@deepseek-ai/dsh-client-ui-theme`） |
|---|---|
| 背景 / 表面 | `--dsw-alias-bg-base`、`bg-layer-1/2/3`、`bg-overlay`、`card-fill`、`specific-sidebar-fill`、`specific-sidebar-nav-item-active`、`specific-input-major`、`specific-bubble`、`specific-menu`、`alias-button-*-fill`、`alias-markdown-*` 等 45+ 项 |
| 文字 | `--dsw-alias-label-primary/secondary/tertiary/caption/dimmed`、`label-on-color`、`label-primary-foreground`、`brand-text`、`menu-icon` |
| 主色 / 状态 | `--dsw-alias-brand-primary`（及 `…new-colorprimary-new-color`）、`button-primary-fill/hover/dimmed`、`button-info-*`、`link`、`state-business-*`、`trajectory-accent`、`state-success/error/warn-*` |
| 描边 / 滚动条 | `--dsw-alias-border-l1…l4`、`border-selected`、`appearance-selected-border`、`scrollbar-*`、`switch-thumb` |
| 圆角 | `--dsw-radius-xs/sm/md/lg/xl/panel`（由主题圆角阶梯 × 方案 `radiusScale` 得出；像素风全为 0） |
| 字体 | `--dsw-font-family`、`--dsw-font-family-brand`（复古=衬线、终端=等宽、像素=像素字体栈；宿主自己的字号设置不动） |
| 阴影 / 浮层 | `--dsw-elevation-stroke/panel/prominent/soft`、`--dsw-shadow-lv1/2/3`（复古 / 像素为 1.5–2px 描边 + 硬投影；极简为细线 + 轻阴影） |
| 背景纹样 | 复古网点、终端扫描线、像素网格、玻璃径向渐变 → `body` 的 `background-image`（`--dsw-alias-bg-base` 同步） |

**行为约定**

- **深浅色跟随 DSH 自己的 Appearance 设置**（`body[data-ds-dark-theme]`）：宿主浅色时用 `kit.light`，宿主深色时用 `kit.dark`，不需要也不改宿主的深浅开关。
- 方案级 `accent`（主色）与 `radiusScale`（圆角倍率）始终生效；「完全自定义」的 `bgColor / surfaceColor / textColor` 只写进与方案 `theme` 相同的那个色块（深色自定义不会污染浅色宿主）。
- 玻璃拟态的半透明表面在宿主里自动换成同色系不透明表面（避免透底）。
- 匹配不到的宿主组件（硬编码颜色的图标、插画等）保持原样，不崩、不报错。
- 只读接口：`GET /dsh-lifiui/host-skin.css`（关闭时返回 `/* dsh-lifiui host skin: off */`）；`GET /dsh-lifiui/skin.json` 增加 `hostSkin.enabled`。
- JS API：`window.LifiUI.isHostSkinOn()`、`window.LifiUI.getHostCss()`；开启时 `<html data-lifi-host-skin="v0.6.0">`、样式在 `<style data-dsh-lifiui-host-skin>`。
- 验证：`node --test test/unit.test.mjs`（26/26）、`python3 test/e2e_studio.py dist/dsh-lifiui-0.6.1-studio.html <out>`、`python3 test/e2e_host_skin.py "<dsh web 带 token 地址>" <out>`（真实 DSH 宿主，六主题 + 重载持久化 + 一键还原 + 0 报错）。

**边界与限制**

- 只做了层 ①「宿主设计 token 覆盖」（约覆盖宿主 70–80% 观感）；层 ②「宿主组件 DOM 精修」（如按钮像素描边、输入框内阴影）与层 ③「布局 / 文案 / 交互」不做，组件细节仍保留宿主自己的样子。
- 覆盖的是宿主**字体族**；宿主 General 里的 **Font size** 设置不受影响。如果你的 DSH 里设过自定义字体，开启宿主换肤期间会被主题字体族替代（取消勾选即恢复）。
- `hostSkin` 默认关闭；方案库没有该字段的旧数据按关闭处理。npm 发布统一在周末进行。

---

## 4. 六套主题速览

| 主题 | 一句话 | 主色（浅/深） | 适合 |
| --- | --- | --- | --- |
| `modern` 现代风 | 卡片分层、柔和阴影、蓝紫强调 | `#2563eb` / `#60a5fa` | 设置页、数据面板、表单 |
| `retro` 复古风 | 米黄纸感、硬阴影、衬线标题、大写标签 | `#b45309` / `#e3a857` | 阅读/笔记、档案收藏 |
| `minimal` 简洁风 | 黑白灰、细描边、无阴影、高留白 | `#0a0a0a` / `#fafafa` | 效率工具、长时专注界面 |
| `glass` 玻璃拟态 | 半透明磨砂卡片 + 渐变光晕 + `backdrop-filter` | `#0369a1` / `#38bdf8` | 外观/主题类、桌面小组件 |
| `terminal` 终端极客 | 全等宽、扫描线、荧光绿、直角 | `#0f766e` / `#34d399` | 开发调试、日志监控 |
| `pixel` 像素风（v0.5.0） | 8-bit 街机 / 掌机：零圆角、2px 描边、3px 阶梯硬投影、按下位移一格、等宽像素字、网格底 | `#2e7d32` / `#ffd23f`（+ 青蓝强调 `#4fe3ff`） | 游戏化插件、复古街机、轻松有趣的工具 |

每套均提供浅/深两套 token（正文对比度 ≥ 4.5:1，主按钮字色 ≥ 4.5:1，状态色 ≥ 3:1，由单元测试守护）；80 个控件的基础皮肤统一走 `--lifi-*` 变量，并由「主题 × 控件适配层」（`src/theme-adapters.js`）为每套主题补上专属观感——适配层对 80 个控件全部覆盖，每个主题一条全控件打底规则 + 数十条具体控件规则。

**四种模式**（方案级 `mode`，可多套方案各带不同模式）：

| 模式 | 可调内容 | 控件覆盖生效 |
| --- | --- | --- |
| 插件默认 `default` | 主题 + 主色 / 圆角倍率 / 密度 | 否（覆盖保留但不输出） |
| 简单自定义 `simple` | + 方案级边框倍率 / 字体等比；控件：圆角 / 边框厚度 / 字体等比 | 上述 3 字段 |
| 完全自定义 `full` | + 控件：专属样式（`CRAFT_CTL_EXTRAS`，如热力图 `pattern / patternImage / cellShape / cellSize / cellGap`）、边框色 / 阴影 / 字号 / 文字色 / 文字透明度 / 底色 / 主色 / 整体透明度 / 背景图 / 图片；方案：卡片底色 / 页面底色 / 正文色 / 页面背景图 | 全部字段 |
| 创意工坊 | 不是模式：方案库（多套命名方案 + 8 套内置精选 + 导入导出 `.lifiskin.json`） | 依各方案 mode |

## 5. 目录结构

```
dsh-lifiui/
├── package.json / cordis.patch.yml / index.js       # 包清单、组合层、宿主半入口
├── lib/
│   ├── kits.js          # ★ 六套主题 token 单一真源
│   ├── controls.js      # ★ 80 个控件目录（id / 名称 / 分组 / 用途 / framed / imageCapable / html 演示）
│   ├── gallery.js       # ★ 8 套内置精选方案（创意工坊）
│   ├── content.js       # ★ 交互规范 / 清单 / 插槽表 / 代码骨架
│   ├── preset.js        # v0.2 预设（preset.json，方案库的主题投影）
│   ├── workshop.js      # ★ 方案库读写、运行时皮肤、工具文本（控件目录 / 样式接口指南）
│   ├── skin.js          # （生成物）skin-core ESM 包装：方案归一化、控件基础 CSS、作用域化、覆盖 CSS、运行时 CSS
│   ├── scaffold.js      # （生成物）脚手架生成器 + ZIP 写入器（skin-core + scaffold-core）
│   ├── tools.js         # lifiui_kit / lifiui_scaffold（默认沿用启用方案）
│   ├── http.js          # 只读 + 受守卫写路由（/workshop、/workshop/import、/preset、/skin.*）
│   └── skill.js         # 读取 SKILL.md 并注册进 ctx.skills
├── client.js            # （生成物）客户端半：工坊 UI + 常驻运行时皮肤（window.LifiUI）
├── src/
│   ├── skin-core.js     # ★ 纯 JS：方案归一化 / CRAFT_CTL_EXTRAS 专属选项注册表 / CRAFT_CONTROLS_BASE_CSS（80 控件）/ craftScopeCss / 主题与覆盖 CSS / 运行时 CSS
│   ├── theme-adapters.js # ★ 六套主题 × 80 控件的适配层 + 预览小样适配层（拼在 skin-core 之后）
│   ├── scaffold-core.js # 脚手架生成 + store-only ZIP（复用 skin-core）
│   ├── studio.css       # 工坊样式（.lifi- 前缀 + 容器查询；token 部分构建时注入）
│   ├── studio-dom.js    # 工坊 UI 逻辑（纯 DOM，6 页签，DSH 页面与单文件版共用）
│   └── client.template.js
├── skill/dsh-lifiui/   # SKILL.md + 7 篇 references（含动态生成的 control-catalog.md）+ assets
├── templates/<style>/preview.html
├── scripts/build.mjs / validate.mjs
├── test/unit.test.mjs（node:test）+ e2e_studio.py（Playwright）
├── locale/zh.json / en.json · icon.png · LICENSE · screenshots.json
├── assets/screenshots/  # README 三张截图（真实 DSH 宿主 + 工坊单文件版）
├── contrib/awesome-dsh-plugin.yml  # awesome-dsh-plugin 收录条目
└── dist/                # -studio.html（单文件工坊）、.zip（插件包）、-skill.zip
```

**单一真源**：改主题只改 `lib/kits.js`，改控件只改 `lib/controls.js`，改精选方案只改 `lib/gallery.js` → `node scripts/build.mjs` 重新生成 `client.js`、`lib/skin.js`、`lib/scaffold.js`、`skill/.../control-catalog.md`、`templates/`、`dist/`。不要手改生成物。

## 6. 开发与验证

```bash
node scripts/build.mjs        # 重新生成全部产物
node scripts/validate.mjs     # 交付前静态校验（含 6 主题 × 80 控件适配层覆盖、专属选项注册表校验）
node --test test/unit.test.mjs  # 20 项单元测试
python3 test/e2e_studio.py dist/dsh-lifiui-0.5.0-studio.html /tmp/dsh-shots   # 单文件工坊 Playwright 回归 + 截图
python3 test/e2e_dsh_host.py "http://127.0.0.1:38123/?token=…" /tmp/dsh-shots/dsh   # 真实 DSH 宿主沙箱验收（需先起 dsh web；见脚本头注释）
```

v0.3.0 实测见 `DESIGN.md` §12；v0.4.0（改名 + 发布准备）见 §13；v0.5.0（像素风 + 主题适配层 + 专属选项）见 §14。

## 7. 已知限制

- 基线是 DSH `0.3.0-rc.4`；更早版本可能缺少 `settings.section.icon` 等插槽（客户端已 `try/catch` 软注册）。
- 界面文案为中文；未接 `locale` 服务做运行时切换。
- 「导出脚手架」在浏览器里生成 store-only ZIP（不压缩）；不含 `icon.png` 与单文件 HTML。
- 控件图片/背景图以 dataURL 存进方案库（`workshop.json` 上限 6MB，单图裁剪输出 512px WebP、≤1.4M 字符）；方案库没有图片单独文件管理。
- SVG 的 data URL 不被接受（只收 png / jpeg / webp），避免脚本注入面。
- 控件覆盖在「插件默认」模式下不输出（设计行为）；简单自定义只输出圆角 / 边框厚度 / 字体等比，字号与颜色等 full 字段会被忽略。
- 运行时皮肤只作用于带 `data-lifi-skin` 的元素；没有声明样式接口的插件完全不受影响。
- v0.6.1 修复：DSH 桌面端 / 本地代理转发写请求时会剥离 `Origin` 与 `sec-fetch-site`，导致保存方案 / 宿主换肤开关报「写操作需要同源来源」；现在来源头缺失时放行（有则照旧严格校验）。
- 宿主换肤（v0.6.0 · 实验，默认关闭）只覆盖 `--dsw-*` 主题 token（深浅跟随宿主 Appearance），不写宿主组件 DOM 选择器：硬编码颜色的图标/插画、布局、文案、交互不变；宿主 Font size 设置不受影响，但自定义字体族会被主题字体族替代。
- 方案库按 `DSH_HOME` 隔离，不做跨设备同步；跨环境用 `.lifiskin.json` 导出导入。
- 图表类控件为无框控件：开放颜色 / 圆角 / 字体 / 透明度等通用外观项，不提供底色与背景图。
- 沙箱里真实 DSH 验证用 `dsh web` 未登录（Esc 跳过 Get started）；模型工具调用回合未在沙箱内跑（无 API Key），工具 schema 用 `dsh-tools` 校验器直接验证。

## 8. 交付清单（v0.5.0）

| 文件 | 说明 |
| --- | --- |
| `dist/dsh-lifiui-0.5.0.zip` | 完整插件包（npm 包结构，可 `dsh plugin add` / `npm publish`） |
| `dist/dsh-lifiui-0.5.0-studio.html` | 工坊页面单文件版（6 页签、内联全部 CSS/JS，零外链） |
| `dist/dsh-lifiui-0.5.0-skill.zip` | 仅 Skill 包（SKILL.md + 7 篇 references + assets） |
| `skill/dsh-lifiui/SKILL.md` + `references/` | Skill 正文、样式接口、控件目录 |
| `templates/<style>/preview.html` ×6 | 六套主题独立预览（含 `pixel`） |
| `README.md` · `DESIGN.md` · `CHANGELOG.md` · `dsh-lifiui-使用教程-v0.5.md` | 使用说明、设计与验证记录、变更日志、使用教程（含三章实战） |
| `assets/screenshots/*.png` · `screenshots.json` | README 三张截图；dsh-market 等处按 `screenshots.json` 展示截图 |
| `contrib/awesome-dsh-plugin.yml` · `LICENSE` | awesome-dsh-plugin 收录条目（与 fork 里 `data/plugins/LiueCreater__dsh-lifiui.yml` 一致）· MIT 许可 |

## 9. 发布与收录（npm / GitHub / awesome-dsh-plugin）

- **npm**：`dsh-lifiui`（`npm publish --registry=https://registry.npmjs.org`；`package.json` 已带 `repository` 指回 GitHub 仓库，dsh-market 据此关联下载量）。
- **GitHub**：`https://github.com/LiueCreater/dsh-lifiui` — 需带 `dsh-plugin` topic；`package.json` 声明 `dsh.bundle.patch`（`cordis.patch.yml`）与 `dsh.client`，可直接 `dsh plugin add github:LiueCreater/dsh-lifiui`。
- **awesome-dsh-plugin 收录**：条目源文件 `contrib/awesome-dsh-plugin.yml`；按上游 `contributing.md` 要求，在 fork（`LiueCreater/awesome-dsh-plugin`）的 `data/plugins/LiueCreater__dsh-lifiui.yml` 提交同一份内容，一个 PR 只加这一个文件。
  - 前置：仓库创建满 1 天（CI 自动检查）；仓库带 `dsh-plugin` topic；fork 与上游 main 同步（否则触发 stale-fork guard）；`npm` 上 `dist-tags.latest` 指向的版本 tarball 可下载。
  - 当前状态：已 Sync fork 并提交 PR **#27305**（`https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/27305`，CI 通过），等待维护者合并。

## 10. 许可

MIT
