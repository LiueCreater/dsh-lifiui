# 六套 UI 风格范本 & token 契约

范本数据单一真源：插件包里的 `lib/kits.js`（工作室页面、宿主工具、本表三者一致）。每套风格都导出同一组 CSS 变量 `--lifi-*`，所以**换风格 = 换一组 token 值**，组件代码不用改。

## 1. 怎么用（三步）

1. 从 `dsh-lifiui` 的 `assets/tokens/<style>.css`（或工具 `lifiui_kit(part=tokens, style=…)`）取该风格的 token CSS。
2. 页面根元素挂上：`class="lifi" data-style="<style>" data-theme="light|dark"`（也可以换成你自己的选择器，但要带上 `data-theme` 两套）。
   ```css
   .lifi { font-family: var(--lifi-font-sans); color: var(--lifi-text); background-color: var(--lifi-bg); background-image: var(--lifi-bg-image, none); background-size: var(--lifi-bg-size, auto); }
   ```
3. 组件只写 `var(--lifi-*)`。配置器（工作室里）只改 4 个入口变量就能实时换肤：
   `--lifi-accent`、`--lifi-on-accent`、`--lifi-radius-scale`、`--lifi-density`。

> 深色主题不是把浅色反转：每套风格都单独调过 light / dark 两组值，正文对比度 ≥ 4.5:1。
> `prefers-reduced-motion: reduce` 时把所有 `transition/animation` 置 `none`。

## 2. token 契约（全部风格共享的键）

| CSS 变量 | 语义 | 典型用法 |
| --- | --- | --- |
| `--lifi-font-sans` / `--lifi-font-display` / `--lifi-font-mono` | 正文 / 标题 / 等宽字体栈 | 只使用系统字体，零外链 |
| `--lifi-radius-sm/md/lg/xl` | 圆角阶梯 | 写成 `calc(var(--lifi-radius-md) * var(--lifi-radius-scale, 1))` 给配置器留口 |
| `--lifi-control-h` | 控件高度（按钮/输入框） | 触控目标 ≥ 28px |
| `--lifi-heading-weight` · `--lifi-border-width` | 标题字重、描边宽度 | retro 粗边框 1.5px |
| `--lifi-label-transform` · `--lifi-label-tracking` | 标签大写 / 字距 | retro、terminal 用 uppercase |
| `--lifi-motion-ms` · `--lifi-motion-ease` | 动效时长与曲线 | 所有 transition 统一用它们 |
| `--lifi-bg` · `--lifi-bg-image` · `--lifi-bg-size` | 页面底色 / 纹理 / 尺寸 | terminal 扫描线、retro 网点、glass 光晕 |
| `--lifi-surface` · `--lifi-surface2` | 卡片面 / 次级面（输入底、悬停底） | 半透明面仅 glass 使用 |
| `--lifi-border` · `--lifi-border-strong` | 常规描边 / 强调描边 | 焦点、hover 用 strong |
| `--lifi-text` · `--lifi-text2` · `--lifi-text3` | 主文字 / 次级 / 三级 | 正文 text，说明 text2，占位 text3 |
| `--lifi-accent` · `--lifi-accent2` · `--lifi-on-accent` | 主色 / 辅色 / 主色上的文字 | 主按钮、选中态、链接；on-accent 由亮度计算 |
| `--lifi-ok` `--lifi-ok-bg` · `--lifi-warn` `--lifi-warn-bg` · `--lifi-danger` `--lifi-danger-bg` | 状态色 + 淡底色 | Badge / Alert / danger 按钮 |
| `--lifi-shadow-sm/md/lg` | 阴影 / 硬阴影 / 发光 | 卡片 md、浮层 lg；minimal 的 sm 为 none |
| `--lifi-surface-blur` | `backdrop-filter` 值 | glass：`blur(18px) saturate(1.35)`，其余 `none` |
| `--lifi-focus-ring` | 焦点环 box-shadow | `:focus-visible { box-shadow: var(--lifi-focus-ring) }` |

## 3. 六套风格速览

| 风格 | id | 默认主题 | 圆角(sm→xl) | 动效 | 主色 浅/深 | 底色 浅/深 | 标志性特征 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 现代风 Modern | `modern` | 浅色 | 8 / 12 / 16 / 22 | 160ms ease-out | `#2563eb` / `#60a5fa` | `#f4f6fb` / `#0b1120` | 柔和投影、蓝紫强调、卡片分层 |
| 复古风 Retro | `retro` | 浅色 | 2 / 3 / 4 / 6 | 110ms steps(2) | `#b45309` / `#e3a857` | `#f3ead4` / `#1e1a13` | 纸感网点、硬阴影（4px 4px 0）、衬线标题、大写标签 |
| 简洁风 Minimal | `minimal` | 浅色 | 4 / 6 / 8 / 10 | 120ms ease-out | `#0a0a0a` / `#fafafa` | `#ffffff` / `#0a0a0a` | 黑白灰、1px 描边、无阴影、高留白 |
| 玻璃拟态 Glass | `glass` | 浅色 | 12 / 16 / 20 / 26 | 200ms ease | `#0369a1` / `#38bdf8` | `#e8f0ff`+光晕 / `#0a1124`+光晕 | 半透明面 + `backdrop-filter`、高光内阴影、大圆角 |
| 终端极客 Terminal | `terminal` | **深色** | 0 / 2 / 2 / 4 | 90ms steps(2) | `#34d399` / `#34d399` | `#060a08` / `#060a08` | 全等宽字体、扫描线、荧光描边、直角、`[ ]` 方括号按钮 |
| 像素风 Pixel（v0.5.0） | `pixel` | **深色** | 0 / 0 / 0 / 0 | 90ms steps(2) | `#2e7d32` / `#ffd23f`（+ 青蓝 `#4fe3ff`） | `#eef7e8` / `#0d0b1e` | 8-bit 街机 / 掌机：零圆角、2px 描边、3px/4px 阶梯硬投影、按下位移一格、等宽像素字、1px 网格底 |

每套的完整明暗 token 见 `lib/kits.js`（或 `assets/tokens/<style>.css`），下面只列设计要点。

### 3.1 现代风 `modern`
- 场景：最稳妥的默认。设置页、表单、数据面板。
- 要点：卡片 `surface` + `border` + `shadow-md`；主按钮用 `accent`→`on-accent`；标签不强制大写；hover 用 `surface2`，active 下沉 1px。
- 慎用：个性很强的品牌页面；蓝色用多了会撞脸，记得换 `accent`。

### 3.2 复古风 `retro`
- 场景：阅读/笔记、档案收藏、带故事感的小工具。
- 要点：底色带 14px 网点（`bg-image`）；卡片硬阴影 `4px 4px 0` 墨色；标题衬线体（Georgia / Songti SC）；标签 `uppercase` + `letter-spacing .08em`；按钮直角小圆角、粗描边；焦点环是「双色硬环」。
- 慎用：高密度表格、实时监控面板（硬阴影与衬线字拖慢扫读）。

### 3.3 简洁风 `minimal`
- 场景：文本处理、效率工具、长时间专注的界面。
- 要点：默认主色是纯黑（深色为纯白），想加颜色时只改 `--lifi-accent` 一处；卡片仅 1px 描边、无阴影；组件高度 34px、留白大；标签用 `text-2` 小号粗体，不加装饰。
- 慎用：需要靠颜色区分大量状态/分类的界面。

### 3.4 玻璃拟态 `glass`
- 场景：桌面小组件、外观/主题类插件、展示型面板。
- 要点：背景是三段径向渐变光晕（浅色冷蓝/粉/青，深色蓝/紫/青）；卡片 `surface` 为半透明 + `backdrop-filter: var(--lifi-surface-blur)`；边框是亮线 `rgba(255,255,255,.8)`；阴影带主色调；圆角最大。
- 降级：`@supports not (backdrop-filter: blur(1px))` 时把卡片背景换成不透明色；若宿主装了 lifi 外观插件，可优先读取 `--lifi-*` 变量融入壁纸（变量缺失时回退）。
- 慎用：低性能设备、长文阅读；模糊叠多了掉帧且降对比度。

### 3.5 终端极客 `terminal`
- 场景：开发/调试工具、日志监控、命令行增强。
- 要点：所有字体用等宽；底色叠扫描线（3px 周期）；标题前可加 `$ ` 或 `>` 提示符；标签 `uppercase`；直角 + 荧光描边与微光（`shadow-md/lg`）；深色为默认，浅色是「纸质终端」（`#eef5ef` 底 + 墨绿字）；控件适配层把按钮做成 `[ 方括号 ]`、选择器做成方块、分隔做成虚线、滑块做成字符刻度条。
- 慎用：面向非技术用户的页面。

### 3.6 像素风 `pixel`（v0.5.0 新增）
- 场景：游戏化插件、街机/掌机气质、轻松有趣的工具；也适合做「复古彩蛋」型设置页。
- 要点：**零圆角 + 2px 描边 + 阶梯硬投影**；按钮默认 3px 投影，`:active` 时 `translate(3px,3px)` 且投影归零（按下位移一格），卡片 4px 投影；开关 / 单选 / 复选 / 滑块 / 热力图 / 饼环全部方形；强调色 `#ffd23f`（深色，像街机屏）+ 青蓝 `#4fe3ff`，浅色是「掌机 LCD」绿屏（主色 `#2e7d32`）；标题字重 800、标签大写加宽字距；背景 1px 网格；动效 `steps(2,end)` 90ms。
- 控件适配层（`CRAFT_THEME_CTRL_CSS.pixel`）：全控件 `border-radius: 0` 打底；按钮 / 卡片 / 弹窗 / 下拉 / 表格 / 菜单阶梯投影；输入类内阶梯阴影；进度条与滑块描边血条；`steps(4,end)` 骨架闪烁；柱状图粗描边、折线 3px 方头。
- 慎用：信息极密的表格、需要大量圆角亲和感的产品页面。
- 配合专属选项：热力图 `pattern: 'image'` + 方形点阵、`switch` 轨道宽高调大、`table` 斑马纹，很容易做出街机 HUD。

## 4. 选型建议

| 你的插件是… | 首选 | 备选 |
| --- | --- | --- |
| 通用工具 / 设置面板 / 表单 | `modern` | `minimal` |
| 写作、阅读、归档、收藏 | `retro` | `minimal` |
| 高频使用的效率/文本工具 | `minimal` | `modern` |
| 外观、主题、桌面小组件、展示面板 | `glass` | `modern` |
| 开发者工具、控制台、日志 | `terminal` | `modern` |
| 游戏化 / 街机 / 掌机 / 趣味工具 | `pixel` | `terminal` |

给用户做选择时：**一次只推荐 2–3 套**，每套给一句适用理由 + 一句慎用提醒，别把 6 套全丢出去。

## 5. 自定义（配置器做了什么）

- **主色**：覆盖 `--lifi-accent`，并用亮度公式重算 `--lifi-on-accent`（相对亮度 > 0.42 用深字 `#0b1020`，否则白字）。
- **圆角倍率**：所有圆角写成 `calc(var(--lifi-radius-md) * var(--lifi-radius-scale, 1))`，默认 `1`，范围 `0–1.8`。
- **密度**：卡片内边距/间距写成 `calc(16px * var(--lifi-density, 1))`，默认 `1`，范围 `0.75–1.25`。
- 改完只影响 `--lifi-*`，不会污染宿主 `--dsw-*`。
## 6. v0.3.0：控件皮肤与四种模式

- **控件目录**（`references/control-catalog.md`，80 个 / 7 组）：每个控件一个稳定类名 `lifi-ctl lifi-ctl-<id>`，基础皮肤在 `controls.css`。页面里控件一律用这套类名承接用户自定义，布局类（宽高/间距/flex）自己写。
- **整套主题**（6 套：modern / retro / minimal / glass / terminal / pixel）仍然是根：用户方案里的 `baseStyleId` 决定根主题；主题级调参（主色 / 圆角倍率 / 密度）任何模式都生效；每套主题还带一层「主题 × 控件」适配层（`craftThemeControlsCss(baseStyleId, scope)`），80 个控件在每套主题下各有专属观感，运行时皮肤 / 脚手架 / 工坊预览都会自动拼入。
- **四种模式**（方案级 `mode`，方案库里多套命名方案可各自带不同模式，选一套启用）：

| 模式 | 可调内容 | 覆盖是否生效 |
| --- | --- | --- |
| 插件默认 `default` | 主题 + 主色 / 圆角倍率 / 密度 | 否（只保留主题级；控件覆盖保存但暂不输出） |
| 简单自定义 `simple` | + 方案级边框倍率 / 字体等比；每个控件的圆角、边框厚度、字体等比 | 是（上述 3 个字段） |
| 完全自定义 `full` | + 控件级：**专属样式**（`CRAFT_CTL_EXTRAS`，28 个控件 66 项，如热力图 `pattern / patternImage / cellShape / cellSize / cellGap`、柱体形状、环形内径、开关轨道宽高、表格斑马纹…）、`borderColor`、`shadow`（none/soft/hard）、字号、文字色/文字透明度、底色（仅 framed）、主色、整体透明度、有框控件的背景图（framed && allowBgImage）、可换图控件的图片（imageCapable）；方案级卡片底色 / 页面底色 / 正文色 / 页面背景图 | 是（全部字段 + 专属选项） |
| 创意工坊 | 不是模式：**方案库** —— 多套命名方案（启用 / 编辑 / 导出 / 复制 / 重命名 / 删除 / 新建）+ 内置 8 套精选（赛博霓虹 / 纸墨书斋 / 极简黑白 / 薄荷清风 / 夜航玻璃 / 像素街机 / 掌机 LCD / 奶油马卡龙）+ 导入导出 `.lifiskin.json` | 依各方案自己的 mode |

- **图片**：上传后在工坊里裁剪（Canvas 拖拽 + 缩放 + 比例 1:1 / 4:3 / 16:9 / 自由 + 填充方式 cover / contain），输出 512px WebP（失败回退 PNG，`data:image/...` dataURL，上限 1.4M 字符），存进方案 `controls.<id>.bgImage` / `.image` 或方案级 `bgImage`。
- **方案库位置**：`$DSH_HOME/dsh-lifiui/workshop.json`（`{ version:1, activeId, updatedAt, schemes:[…] }`）；旧版 `preset.json` 仍兼容，首次读取会迁移成方案库默认方案。
- **导出 `.lifiskin.json`**：`{ kind:'dsh-lifiui-skin', version:'1', plugin:'dsh-lifiui', exportedAt, scheme }`；导入也接受 `{ schemes:[…] }` 或裸方案对象。
- **主题 × 控件适配层（v0.5.0）**：`src/theme-adapters.js` 的 `CRAFT_THEME_CTRL_CSS[styleId]` 为 6 套主题各写一条全 80 控件打底规则 + 数十条具体控件规则（同一控件在每套主题下观感不同：按钮 / 输入 / 选择 / 导航 / 容器 / 反馈 / 图表全分组覆盖），`craftThemeControlsCss(styleId, scope)` 加作用域后拼进运行时皮肤、脚手架 `controls.css`、工坊预览与控件舞台；顺序固定为 基础皮肤 → 主题适配层 → 用户控件级覆盖，保证用户自定义优先。
- **控件专属选项（v0.5.0）**：注册表 `CRAFT_CTL_EXTRAS`（`lib/skin.js` 导出）→ 归一化 `craftNormalizeExtras` → CSS `craftControlExtraCss`。字段类型 `select / range / color / image / bool`，条件字段用 `when: { key, value }`（如 `patternImage` 仅 `pattern='image'` 时生效）。工坊控件编辑器在完全自定义下按 ① 基础尺寸 ② 专属样式 ③ 颜色与透明 ④ 阴影 ⑤ 图片与背景 五级分区显示，并在控件目录给有专属选项的控件加「专N」徽标。
- **对其它插件**：见 `references/style-interface.md`（`data-lifi-skin` + `lifi-ctl-*` 自动覆盖，并热同步）。
