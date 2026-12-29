# 样式接口（Style Interface）· dsh-lifiui v0.5.0

其它 DSH 插件只要**声明**自己使用插件工坊的皮肤，用户在工坊里选的主题与控件自定义就会自动覆盖到它身上；用户**再次保存新自定义后会自动同步**（同页热更新，其它标签页用 BroadcastChannel（频道 `dsh-lifiui`，消息 `{ type: 'workshop-updated' }`）通知后刷新），不需要重装插件、不需要改代码。

三层入口，按简单程度排列：

| 层 | 你做什么 | 谁在干活 |
| --- | --- | --- |
| ① 声明式（推荐） | 页面根元素加 `data-lifi-skin`；控件挂 `lifi-ctl lifi-ctl-<id>` 类 | `dsh-lifiui` 的客户端半常驻注入运行时样式 |
| ② JS API | 读/订阅 `window.LifiUI` | 你的插件（需要拿到当前方案做逻辑判断、或动态挂皮肤时） |
| ③ 只读 HTTP | `GET /dsh-lifiui/skin.css`、`/skin.json` | 脚本、外部页面、不支持 JS 的场景 |

---

## ① 声明式接入（最小改动）

前提：用户 profile 里启用着 `dsh-lifiui`（客户端半常驻，随便哪个页面打开都会注入皮肤）。

### 1. 根元素

```html
<section class="lifi dsh-my-plugin-root" data-style="modern" data-theme="light" data-lifi-skin>
  ...
</section>
```

- `data-lifi-skin`：**必须**。运行时样式全部限定在 `[data-lifi-skin]` 作用域下，只影响声明了的插件，不污染宿主和其它插件。
- `data-style`：主题 id（`modern` / `retro` / `minimal` / `glass` / `terminal` / `pixel`）。运行时按用户启用方案里的 `baseStyleId` 覆盖 `--lifi-*` 变量，并按 `baseStyleId` 拼入对应的「主题 × 控件适配层」（全部 80 个控件的主题专属观感）；所以即使你写死的 `data-style` 和用户方案不同，颜色/圆角/字体/控件观感也会跟着用户方案走（方案是唯一真源）。
- `data-theme`：`light` / `dark`。**不写**的话运行时首次注入会帮你补成方案里的 `theme`；写了就尊重你的选择（适合你有自己的深色切换）。
- React 写法：`<div data-lifi-skin="" data-style="modern" data-theme="light">`；或者在挂载后 `window.LifiUI && window.LifiUI.apply(el)` 让运行时帮你加上属性并填 `data-theme`。

### 2. 控件类名

从 `control-catalog.md`（80 个 / 7 组）里挑，写成 `lifi-ctl lifi-ctl-<id>`：

```html
<input class="lifi-ctl lifi-ctl-input" aria-label="标题">
<button class="lifi-ctl lifi-ctl-button is-primary">保存</button>
<div class="lifi-ctl lifi-ctl-card">有框容器</div>
<span class="lifi-ctl lifi-ctl-badge is-ok">已启用</span>
```

- 类名只负责**外观**（背景、边框、圆角、字号、颜色、透明度、阴影、背景图、图片槽、该控件专属的样式细节）；宽高、间距、flex/grid 等**布局类照旧自己写**（如 `dsh-my-plugin-row`）。
- 同一套类名在 6 套主题下呈现不同观感（由主题适配层提供）：按钮 = 现代渐变浮起 / 极简反色描边 / 复古墨边硬投影 / 玻璃半透明高光 / 终端 `[ ]` 方括号 / 像素 2px 描边 + 3px 阶梯投影按下位移；表格、开关、分段、菜单等也各有对应主题写法。**你不需要为不同主题写两套标记**。
- 修饰类：`is-primary`（主操作，用 `--lifi-accent`）、`is-danger`、`is-quiet`、`is-ok` / `is-warn` / `is-danger`（徽标/提示语气）。
- 可换图片的控件（`icon-button` / `carousel` / `avatar` / `empty` / `error`）在内部放一个 `<span class="lifi-ctl-img" aria-hidden="true"></span>` 作为图片槽，用户上传的图片会按方案填进这个槽。
- 有框控件（`framed: true`）才能吃到「底色 / 背景图」覆盖。图表组 9 个控件（`bar-chart / hbar-chart / line-chart / area-chart / pie-chart / donut-chart / heatmap / gauge / sparkline`）都是无框（`framed: false`、`allowBgImage: false`），不生效底色 / 背景图，只吃颜色 / 圆角 / 字体 / 透明度等通用项——**不要**给它们套背景图。

### 3. 自带一份 `controls.css` 做兜底

`lifiui_scaffold` 生成的 `controls.css` 已经包含：主题级覆盖 + 全部 `.lifi-ctl-*` 基础皮肤 + 当前 `baseStyleId` 的「主题 × 控件适配层」+ 控件级覆盖（通用项 + 专属选项）。请随插件一起引入：

- 在 `client.js` 里 `import controlsCss from './controls.css'` 或把文本内联进 `<style>`；
- 这样即使 `dsh-lifiui` 被禁用，你的插件依然有完整的基础外观；启用后运行时样式（作用域 `[data-lifi-skin]` + 控件覆盖带 `!important`）会盖在上面，用户新保存的自定义立刻生效。

### 4. 四条纪律

1. **不要**给 `.lifi-ctl-*` 写死颜色 / 圆角 / 字号 / 边框 / 阴影（用 `!important` 钉死外观会让用户自定义失效——这是排查「工坊改了插件不变」的第一嫌疑）。图表里的子元素也要保持约定结构（如热力图的点阵格子是 `.lifi-ctl-heatmap i` 且用 opacity 表示强度），用户才能用「图片点阵」等专属选项覆盖它。
2. 方案只改外观，不改你的布局与文案；页面结构自己掌控。
3. 用户处于「插件默认」模式时，控件级覆盖不生效，只有主题级调参（主色 / 圆角倍率 / 密度）生效——这是设计行为。
4. 升级兼容：类名 `lifi-ctl-<id>` 与 `data-lifi-skin` 自 0.3.0 起稳定；`package.json` 建议声明 `"lifiui": { "skin": true, "plugin": "dsh-lifiui", "since": "0.3.0" }`，方便后续工具发现。
5. 控件专属选项（v0.5.0）只在 `完全自定义` 生效、只作用于对应控件；它们由运行时 CSS 用 `[data-lifi-skin] .lifi-ctl-<id> ...` 选择器输出，你的页面只要按目录结构用对类名就会自动吃到，**不用你写任何代码**。

---

## ② JS API：`window.LifiUI`

`dsh-lifiui` 客户端半常驻注入后，全局暴露：

| 成员 | 签名 | 作用 |
| --- | --- | --- |
| `version` | `string` | 工坊版本，如 `'0.3.0'` |
| `getScheme()` | `() => scheme \| null` | 返回当前启用方案的**深拷贝**（`id/name/mode/baseStyleId/theme/accent/radiusScale/borderScale/fontScale/density/surfaceColor/bgColor/textColor/bgImage/controls`） |
| `getCss()` | `() => string` | 当前运行时皮肤 CSS 全文（同 `/skin.css` 的内容） |
| `apply(el)` | `(Element) => void` | 给元素加 `data-lifi-skin`；若没有 `data-theme` 则填成方案的 `theme` |
| `subscribe(fn)` | `(scheme => void) => unsubscribe` | 方案变化（含其它标签页/工坊保存触发的刷新）时回调；返回取消订阅函数 |
| `refresh()` | `() => Promise<scheme>` | 重新拉 `GET /dsh-lifiui/workshop` 并重绘样式 |
| `notify()` | `() => Promise<scheme>` | 广播「方案已更新」给所有标签页窗口（`BroadcastChannel('dsh-lifiui')` 发 `workshop-updated`，工坊保存时自己会调），然后刷新 |

典型用法（React 客户端插件里）：

```js
function apply(ctx) {
  ctx.effect(() => {
    const api = window.LifiUI
    if (!api) return undefined // 工坊未启用：靠自带 controls.css 兜底
    const root = document.querySelector('.dsh-my-plugin-root')
    api.apply(root)
    const off = api.subscribe((scheme) => {
      // 需要按方案做逻辑时（比如判断是否终端风格换文案/图标密度）读 scheme
      root.setAttribute('data-scheme', scheme ? scheme.name : '')
    })
    return () => off()
  }, 'dsh-my-plugin: craft skin')
}
```

注意：
- `window.LifiUI` 在工坊插件被禁用 / 卸载后会消失（`dispose` 里 `delete`），订阅回调也要随之清理——用 `ctx.effect` 包住并在清理函数里调用 `unsubscribe`。
- 运行时样式 `<style data-dsh-lifiui-runtime>` 挂在 `document.head` 末尾；工坊插件禁用时一起移除。
- 想主动触发同步：改完方案后调用 `api.notify()`（工坊 UI 保存时已经调用，一般不需要你调）。

---

## ③ 只读 HTTP

宿主里 `dsh-lifiui` 注册了这些只读路由（同源、带路由守卫）：

| 路由 | 返回 | 用途 |
| --- | --- | --- |
| `GET /dsh-lifiui/skin.css` | `text/css` | 当前运行时皮肤 CSS（可 `@import` 或 `<link rel="stylesheet">` 到外部页面） |
| `GET /dsh-lifiui/skin.json` | `{ ok, version, activeId, scheme, modeLabel, modes, scope, cssBytes }` | 当前启用方案的结构化数据（`scope = '[data-lifi-skin]'`） |
| `GET /dsh-lifiui/workshop` | `{ ok, version, workshop }` | 整套方案库（多套命名方案 + `activeId`） |
| `GET /dsh-lifiui/health` | `{ ok, version, controls, routes, ... }` | 探活 + 控件目录计数 + 路由表 |

写路由（仅工坊 UI 自己使用，其它插件不需要）：`POST /dsh-lifiui/workshop`（整体保存方案库，`max 6MB`）、`POST /dsh-lifiui/workshop/import`（导入 `.lifiskin.json`）、`POST|DELETE /dsh-lifiui/preset`（旧版主题级预设，向下兼容）。写操作都带同源校验。

---

## 四种模式对其它插件的生效范围

用户方案 `mode` 决定运行时 CSS 包含什么（由 `craftRuntimeSkinCss` 生成）：

| 模式 | 主题级调参 | 方案级边框/字体倍率 | 页面扩展色/背景图 | 控件级覆盖（圆角/边框/字号/颜色/透明度/背景图/图片） |
| --- | --- | --- | --- | --- |
| 插件默认 `default` | ✓（主色 / 圆角倍率 / 密度） | — | — | —（不输出覆盖） |
| 简单自定义 `simple` | ✓ | ✓ | — | 仅 `radius` / `borderWidth` / `fontScale` |
| 完全自定义 `full` | ✓ | ✓ | ✓ | 全部字段：通用项（`radius` / `borderWidth` / `borderColor` / `shadow` / `fontScale` / `fontSize` / `textColor` / `textOpacity` / `bgColor` / `accentColor` / `opacity` / `bgImage` / `image`）+ 控件专属选项（`CRAFT_CTL_EXTRAS`，如 `heatmap.pattern / patternImage / cellShape / cellSize / cellGap`） |
| 创意工坊 | 不是模式，是**方案库 + 导入导出**；每套方案各自带 `default/simple/full` 模式 | | | |

- `full` 模式下页面背景图（方案级 `bgImage`）会写到作用域根元素（`[data-lifi-skin]`）上：`background-image / size / position / repeat`。如果你的根元素自己设了 `background`，用分层写法（或不要写死 `background-color`）以便背景图可见。
- 控件覆盖规则带 `!important`，并带上 `内容：color / background-color / border-radius / border-width / border-color / box-shadow / font-size / opacity / background-image …` 以及 `--lifi-accent` / `--lifi-on-accent`（`accentColor` 覆盖）。所以即使用户方案在别的标签页改动，刷新后同一套 CSS 就能覆盖上去。

### 主题 × 控件适配层（v0.5.0）

运行时 CSS 的顺序固定为：**主题变量覆盖 → 控件基础皮肤（`CRAFT_CONTROLS_BASE_CSS`）→ 主题控件适配层（`craftThemeControlsCss(baseStyleId, scope)`）→ 用户控件级覆盖**。

- 适配层来源：`src/theme-adapters.js` 的 `CRAFT_THEME_CTRL_CSS`（6 套主题 × 每条覆盖全部 80 个控件）。`lib/skin.js` 导出 `CRAFT_THEME_CTRL_CSS`、`CRAFT_THEME_PREVIEW_CSS`、`craftThemeControlsCss`、`craftThemePreviewCss`。
- 作用域由方案决定：运行时用 `[data-lifi-skin]`，脚手架 `controls.css` 用 `.lifi`（你给的 prefix），工坊控件舞台用 `#lifi-ctl-stage`；**不依赖**你页面上的 `data-style`。
- 各主题观感（摘要）：`modern` 主色渐变按钮 + 悬停浮起 + 聚焦光晕；`minimal` 去阴影 / 1px 描边 / 主按钮反色 / 直角细轨滑块；`retro` 墨边 + 硬投影 / 悬停抬起 / 按下落格 / 输入框内凹；`glass` 毛玻璃 + 顶部高光 + 渐变发光；`terminal` 等宽 / `[ ]` 方括号按钮 / 方块选择器 / 虚线分隔 / 字符刻度条；`pixel` 0 圆角 / 2px 描边 / 3px 阶梯投影 / 按下位移 / 方块开关·单选·热力图·直角饼环。
- 因为用户控件覆盖排在适配层之后且带 `!important`，**你在工坊里设置的任何控件样式都优先于主题适配层**。

### 控件专属选项（v0.5.0）

| 项 | 说明 |
| --- | --- |
| 注册表 | `CRAFT_CTL_EXTRAS[ctrlId] = [{ key, label, type, options/min/max/step/def/unit, hint, when }]`（`lib/skin.js` 导出），28 个控件共 66 项 |
| 类型 | `select`（白名单）/ `range`（钳制）/ `color`（hex）/ `image`（`{src,fit}`，png/jpeg/webp dataURL）/ `bool` |
| 条件 | `when: { key, value }`，如 `heatmap.patternImage` 仅 `pattern === 'image'` 时显示并生效 |
| 生效模式 | 仅 `mode: 'full'`（完全自定义）；`lib/skin.js` 的 `craftAppliedOverride` 会把专属选项一并放行 |
| 生成 | `craftControlExtraCss(ctrlId, eff, sel)` → `[data-lifi-skin] .lifi-ctl-heatmap i { background-image: url(…) !important; background-size: cover !important; … }` |
| 典型 | `heatmap`：`pattern`（纯色 / 图片点阵）、`patternImage`、`cellShape`、`cellSize`、`cellGap`、`chartBg`；`bar-chart` / `hbar-chart` / `line-chart` / `area-chart` / `pie-chart` / `donut-chart` / `gauge` / `sparkline`；`progress-linear` / `progress-circle` / `slider` / `range-slider`；`switch` / `checkbox` / `radio`；`avatar` / `tabs` / `table` / `steps` / `timeline` / `divider` / `carousel`；`skeleton` / `loading` / `notification` / `link` / `upload` |

热力图图片点阵的页面结构（你可以直接用目录里的 html，或按此结构自写）：

```html
<div class="lifi-ctl lifi-ctl-heatmap" aria-label="活跃度热力图">
  <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i>
  <!-- 5×4 共 20 格；l0–l4 是强度档，opacity 不同 -->
</div>
```

用户选「图片点阵」后，每个 `i` 会铺上同一张裁剪图并保留强度透明度；`cellShape: 'diamond'` 时 `i` 会旋转 45° 缩放，不建议你给 `i` 写死 `transform` / `border-radius`。

---

## 接入检查表（其它插件改 UI 时逐条过）

- [ ] 页面根元素有 `data-lifi-skin`（静态属性或 `LifiUI.apply(el)`）。
- [ ] 页面引入 `tokens.css` + `controls.css`（兜底；或至少内联 `controls.css` 文本）。
- [ ] 每个可见控件都挂了 `lifi-ctl lifi-ctl-<id>`，id 在 `control-catalog.md` 里查得到。
- [ ] 自定义 CSS 里**没有**对 `.lifi-ctl-*` 写死颜色/圆角/字号/边框/阴影/`!important`；图表子元素结构符合目录（如热力图 `.lifi-ctl-heatmap i`）。
- [ ] 有框容器挂了 `lifi-ctl-card`（或对应 framed 控件类），需要换图的控件里放了 `.lifi-ctl-img` 槽。
- [ ] 如果用了 `window.LifiUI.subscribe`，在 `ctx.effect` 清理函数里取消订阅；`window.LifiUI` 不存在时有兜底（不报错）。
- [ ] 用到了方案级背景图时，根元素没有写死不透明 `background`。
- [ ] 实测：在工坊把按钮圆角拉到 24、底色改成 `#ffeeaa`、给 `card` 传一张背景图 → 保存并启用 → 回到插件页（不刷新、再刷新各一次）外观都跟着变；切「插件默认」模式 → 控件覆盖消失、主色/圆角倍率仍在。
- [ ] `package.json` 声明 `"lifiui": { "skin": true, "plugin": "dsh-lifiui", "since": "0.3.0" }`。
- [ ] 切到「像素风 / 极简 / 复古 / 玻璃 / 终端」主题各看一次：按钮、输入框、开关、卡片、表格的观感随主题变化（适配层生效）；在工坊给热力图选「图片点阵」保存后，插件里的热力图格子自动铺图。

## 常见问题

1. **工坊改了，插件没变**：① 根元素没 `data-lifi-skin`；② 控件没挂 `lifi-ctl-*`；③ 插件自己的 CSS 用 `!important` 钉死；④ 当前是「插件默认」模式（控件覆盖不生效是设计行为）；⑤ 方案没点「保存并启用」（只切了编辑对象）。
2. **保存后同一标签页没刷新**：工坊保存会调 `window.LifiUI.notify()` 广播并刷新；如果你的插件被放在独立窗口（不同 origin / 没有 BroadcastChannel），用 `visibilitychange` 或定时 `refresh()` 兜底。
3. **两台电脑 / 两个 profile**：方案库在 `$DSH_HOME/dsh-lifiui/workshop.json`，属于本地 profile；要跨环境共享就导出 `.lifiskin.json` 再导入。
4. **想让某个控件不跟用户方案走**：不建议。如果确实要（如品牌 Logo 区），给它单独的类名、不要挂 `lifi-ctl-*`，并在 README 里说明为什么这个区域不响应皮肤。