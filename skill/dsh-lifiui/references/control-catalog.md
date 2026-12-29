# 控件目录（80 个 · 7 组）

> 本文件由 `scripts/build.mjs` 从 `lib/controls.js` 自动生成，不要手改。

每个控件对应一个稳定类名 `lifi-ctl lifi-ctl-<id>`，皮肤全部来自 `controls.css` / 工坊运行时样式。
在你的插件页面根元素加 `data-lifi-skin`（或调用 `window.LifiUI`）后，用户在工坊里对控件的自定义会自动覆盖到这些类名上——**不要给 `.lifi-ctl-*` 写死颜色 / 圆角 / 字号**，只保留布局类（宽高、间距、flex）。

覆盖字段（`controls.<id>`）：
- 简单自定义：`radius`（px）、`borderWidth`（px）、`fontScale`（倍率）
- 完全自定义追加：`borderColor`、`shadow`（`none` / `soft` / `hard`）、`fontSize`（px）、`textColor`、`bgColor`（仅 `framed`）、`accentColor`、`textOpacity`、`opacity`、`bgImage`（`{src,fit}`，仅 `framed && allowBgImage`）、`image`（`{src,fit}`，仅 `imageCapable`），以及下表「专属选项」的键

主题适配层：`craftThemeControlsCss(styleId, scope)` 会为 6 套主题（custom 之外：modern / minimal / retro / glass / terminal / pixel）各生成一层覆盖全部 80 个控件的规则；运行时皮肤（`data-lifi-skin`）、脚手架 `controls.css`、工坊预览与控件舞台都已按当前 `baseStyleId` 自动拼入。

| 分组 | id | 名称 | 用途 | 类名 | 有框 | 底色 | 背景图 | 换图 | 专属 |
|---|---|---|---|---|---|---|---|---|---|
| 操作 | `button` | 按钮 | 立即执行一个操作 | `.lifi-ctl-button` | ✓ | ✓ | ✓ | — | — |
| 操作 | `icon-button` | 图标按钮 | 执行只有图标的操作（添加、设置、删除） | `.lifi-ctl-icon-button` | ✓ | ✓ | ✓ | ✓ | — |
| 操作 | `link` | 链接 | 跳转到另一个页面或位置 | `.lifi-ctl-link` | — | — | — | — | 1 |
| 操作 | `fab` | 悬浮按钮 | 页面主操作的悬浮入口 | `.lifi-ctl-fab` | ✓ | ✓ | ✓ | — | — |
| 操作 | `button-group` | 按钮组 | 把一组相关操作并排放在一起 | `.lifi-ctl-button-group` | ✓ | ✓ | ✓ | — | — |
| 输入 | `input` | 输入框 | 输入文字 | `.lifi-ctl-input` | ✓ | ✓ | ✓ | — | — |
| 输入 | `textarea` | 多行文本框 | 输入较长的文字 | `.lifi-ctl-textarea` | ✓ | ✓ | ✓ | — | — |
| 输入 | `input-number` | 数字输入框 | 输入数字或调整数量 | `.lifi-ctl-input-number` | ✓ | ✓ | ✓ | — | — |
| 输入 | `stepper` | 步进器 | 按固定步长增减数值 | `.lifi-ctl-stepper` | ✓ | ✓ | ✓ | — | — |
| 输入 | `search` | 搜索框 | 在列表或页面内搜索 | `.lifi-ctl-search` | ✓ | ✓ | ✓ | — | — |
| 输入 | `password` | 密码框 | 输入密码或密钥 | `.lifi-ctl-password` | ✓ | ✓ | ✓ | — | — |
| 输入 | `otp` | 验证码输入 | 输入一次性验证码 | `.lifi-ctl-otp` | ✓ | ✓ | ✓ | — | — |
| 输入 | `tag-input` | 标签输入 | 输入多个标签/关键词 | `.lifi-ctl-tag-input` | ✓ | ✓ | ✓ | — | — |
| 输入 | `slider` | 滑块 | 拖动调整数值 | `.lifi-ctl-slider` | — | — | — | — | 3 |
| 输入 | `range-slider` | 拖动进度条 | 拖动调整区间或播放位置 | `.lifi-ctl-range-slider` | — | — | — | — | 3 |
| 输入 | `date-picker` | 日期选择器 | 选择日期 | `.lifi-ctl-date-picker` | ✓ | ✓ | ✓ | — | — |
| 输入 | `time-picker` | 时间选择器 | 选择时间 | `.lifi-ctl-time-picker` | ✓ | ✓ | ✓ | — | — |
| 输入 | `date-range` | 范围选择器 | 选择开始与结束日期 | `.lifi-ctl-date-range` | ✓ | ✓ | ✓ | — | — |
| 输入 | `upload` | 上传 | 上传文件或图片 | `.lifi-ctl-upload` | ✓ | ✓ | ✓ | — | 1 |
| 输入 | `rate` | 评分 | 给内容打分 | `.lifi-ctl-rate` | — | — | — | — | — |
| 输入 | `color-picker` | 颜色选择器 | 选择颜色 | `.lifi-ctl-color-picker` | ✓ | ✓ | ✓ | — | — |
| 选择 | `radio` | 单选按钮 | 从几个互斥选项中选一个 | `.lifi-ctl-radio` | — | — | — | — | 1 |
| 选择 | `checkbox` | 复选框 | 选择多个选项 | `.lifi-ctl-checkbox` | — | — | — | — | 2 |
| 选择 | `switch` | 开关 | 开启或关闭一个设置 | `.lifi-ctl-switch` | — | — | — | — | 3 |
| 选择 | `select` | 下拉选择框 | 从下拉列表里选一个 | `.lifi-ctl-select` | ✓ | ✓ | ✓ | — | — |
| 选择 | `multi-select` | 多选下拉框 | 从下拉列表里选多个 | `.lifi-ctl-multi-select` | ✓ | ✓ | ✓ | — | — |
| 选择 | `segmented` | 分段控制器 | 在几个互斥选项间快速切换 | `.lifi-ctl-segmented` | ✓ | ✓ | ✓ | — | — |
| 选择 | `chip` | 筛选标签 | 按标签筛选或快速选择 | `.lifi-ctl-chip` | ✓ | ✓ | ✓ | — | — |
| 选择 | `cascader` | 级联选择 | 按层级逐级选择 | `.lifi-ctl-cascader` | ✓ | ✓ | ✓ | — | — |
| 选择 | `tree-select` | 树选择 | 从树形结构里选择节点 | `.lifi-ctl-tree-select` | ✓ | ✓ | ✓ | — | — |
| 选择 | `transfer` | 穿梭框 | 在两个列表之间批量移动条目 | `.lifi-ctl-transfer` | ✓ | ✓ | ✓ | — | — |
| 选择 | `autocomplete` | 自动补全 | 输入时联想候选 | `.lifi-ctl-autocomplete` | ✓ | ✓ | ✓ | — | — |
| 导航 | `tabs` | 标签页 | 查看同一页面的不同内容 | `.lifi-ctl-tabs` | — | — | — | — | 1 |
| 导航 | `breadcrumb` | 面包屑 | 显示当前位置与返回路径 | `.lifi-ctl-breadcrumb` | — | — | — | — | — |
| 导航 | `pagination` | 分页器 | 在大量数据的分页之间切换 | `.lifi-ctl-pagination` | — | — | — | — | — |
| 导航 | `steps` | 步骤条 | 展示任务分几步与当前进度 | `.lifi-ctl-steps` | — | — | — | — | 2 |
| 导航 | `menu` | 菜单 | 组织一组导航入口 | `.lifi-ctl-menu` | ✓ | ✓ | ✓ | — | — |
| 导航 | `top-nav` | 顶部导航 | 切换主要页面（桌面端） | `.lifi-ctl-top-nav` | ✓ | ✓ | ✓ | — | — |
| 导航 | `bottom-nav` | 底部导航 | 切换主要页面（移动端） | `.lifi-ctl-bottom-nav` | ✓ | ✓ | ✓ | — | — |
| 导航 | `sidebar` | 侧边栏 | 左侧常驻导航 | `.lifi-ctl-sidebar` | ✓ | ✓ | ✓ | — | — |
| 导航 | `drawer` | 侧边抽屉 | 从侧边滑出面板 | `.lifi-ctl-drawer` | ✓ | ✓ | ✓ | — | — |
| 导航 | `dropdown` | 下拉菜单 | 点击出现操作列表 | `.lifi-ctl-dropdown` | ✓ | ✓ | ✓ | — | — |
| 导航 | `context-menu` | 上下文菜单 | 右键或长按出现操作 | `.lifi-ctl-context-menu` | ✓ | ✓ | ✓ | — | — |
| 导航 | `anchor` | 锚点 | 在长页面内快速跳转章节 | `.lifi-ctl-anchor` | — | — | — | — | — |
| 容器与展示 | `card` | 卡片 | 把一组相关内容收在一起 | `.lifi-ctl-card` | ✓ | ✓ | ✓ | — | — |
| 容器与展示 | `dialog` | 对话框 | 要求用户确认或输入 | `.lifi-ctl-dialog` | ✓ | ✓ | ✓ | — | — |
| 容器与展示 | `bottom-sheet` | 底部弹层 | 从底部滑出的操作或输入面板 | `.lifi-ctl-bottom-sheet` | ✓ | ✓ | ✓ | — | — |
| 容器与展示 | `popover` | 气泡卡片 | 点击后显示更多说明或操作 | `.lifi-ctl-popover` | ✓ | ✓ | ✓ | — | — |
| 容器与展示 | `accordion` | 折叠面板 | 分组收起/展开内容 | `.lifi-ctl-accordion` | ✓ | ✓ | ✓ | — | — |
| 容器与展示 | `list` | 列表 | 展示多条同类数据 | `.lifi-ctl-list` | ✓ | ✓ | ✓ | — | — |
| 容器与展示 | `table` | 表格 | 展示大量结构化数据 | `.lifi-ctl-table` | ✓ | ✓ | ✓ | — | 2 |
| 容器与展示 | `tree` | 树形控件 | 展示层级数据并选择节点 | `.lifi-ctl-tree` | ✓ | ✓ | ✓ | — | — |
| 容器与展示 | `timeline` | 时间线 | 按时间展示事件流 | `.lifi-ctl-timeline` | — | — | — | — | 3 |
| 容器与展示 | `carousel` | 轮播图 | 轮播展示多张图片或卡片 | `.lifi-ctl-carousel` | ✓ | ✓ | ✓ | ✓ | 2 |
| 容器与展示 | `divider` | 分割线 | 分隔两块内容 | `.lifi-ctl-divider` | — | — | — | — | 2 |
| 容器与展示 | `descriptions` | 描述列表 | 成对展示字段名与值 | `.lifi-ctl-descriptions` | ✓ | ✓ | ✓ | — | — |
| 容器与展示 | `avatar` | 头像 | 代表用户或对象的图像 | `.lifi-ctl-avatar` | ✓ | ✓ | ✓ | ✓ | 2 |
| 容器与展示 | `badge` | 徽标 | 展示状态或计数 | `.lifi-ctl-badge` | ✓ | ✓ | ✓ | — | — |
| 容器与展示 | `tag` | 标签 | 标注分类、属性或关键词 | `.lifi-ctl-tag` | ✓ | ✓ | ✓ | — | — |
| 容器与展示 | `statistic` | 数值显示 | 突出展示一个关键数值 | `.lifi-ctl-statistic` | — | — | — | — | — |
| 反馈 | `alert` | 提示条 | 在页面内提示重要信息或错误 | `.lifi-ctl-alert` | ✓ | ✓ | ✓ | — | — |
| 反馈 | `toast` | Toast / Snackbar | 短暂反馈操作结果 | `.lifi-ctl-toast` | ✓ | ✓ | ✓ | — | — |
| 反馈 | `progress-linear` | 线性进度条 | 展示任务完成进度 | `.lifi-ctl-progress-linear` | — | — | — | — | 2 |
| 反馈 | `progress-circle` | 环形进度条 | 展示占比或完成度 | `.lifi-ctl-progress-circle` | — | — | — | — | 2 |
| 反馈 | `skeleton` | 骨架屏 | 加载中占位，减少布局跳动 | `.lifi-ctl-skeleton` | — | — | — | — | 1 |
| 反馈 | `empty` | 空状态 | 没有数据时引导下一步 | `.lifi-ctl-empty` | ✓ | ✓ | ✓ | ✓ | — |
| 反馈 | `error` | 错误状态 | 加载失败或出错时给出原因与重试 | `.lifi-ctl-error` | ✓ | ✓ | ✓ | ✓ | — |
| 反馈 | `loading` | 加载中 | 短时等待时提示正在处理 | `.lifi-ctl-loading` | — | — | — | — | 2 |
| 反馈 | `tooltip` | 文字气泡 | 悬停或聚焦时补充简短说明 | `.lifi-ctl-tooltip` | ✓ | ✓ | ✓ | — | — |
| 反馈 | `notification` | 通知 | 需要用户注意的全局消息 | `.lifi-ctl-notification` | ✓ | ✓ | ✓ | — | 1 |
| 反馈 | `tour` | 漫游引导 | 分步引导新用户完成任务 | `.lifi-ctl-tour` | ✓ | ✓ | ✓ | — | — |
| 图表 | `bar-chart` | 柱状图 | 比较不同类别的数值大小 | `.lifi-ctl-bar-chart` | — | — | — | — | 3 |
| 图表 | `hbar-chart` | 条形图 | 比较长标签分类的数值 | `.lifi-ctl-hbar-chart` | — | — | — | — | 3 |
| 图表 | `line-chart` | 折线图 | 看数值随时间的变化趋势 | `.lifi-ctl-line-chart` | — | — | — | — | 5 |
| 图表 | `area-chart` | 面积图 | 看趋势同时感受累积量 | `.lifi-ctl-area-chart` | — | — | — | — | 4 |
| 图表 | `pie-chart` | 饼图 | 看各部分占整体的比例 | `.lifi-ctl-pie-chart` | — | — | — | — | 2 |
| 图表 | `donut-chart` | 环形图 | 看占比并在中心展示关键值 | `.lifi-ctl-donut-chart` | — | — | — | — | 3 |
| 图表 | `heatmap` | 热力图 | 看密度或分布 | `.lifi-ctl-heatmap` | — | — | — | — | 6 |
| 图表 | `gauge` | 仪表盘 | 展示一个指标完成度 | `.lifi-ctl-gauge` | — | — | — | — | 2 |
| 图表 | `sparkline` | 迷你趋势图 | 在行内快速看一个小趋势 | `.lifi-ctl-sparkline` | — | — | — | — | 2 |

## 控件专属选项（完全自定义 · 「专属样式」分组）

这些键只在完全自定义（`mode: "full"`）生效，校验规则见 `CRAFT_CTL_EXTRAS`（`lib/skin.js` 导出），CSS 由 `craftControlExtraCss` 生成。

| 控件 | 选项键 | 名称 | 类型 | 默认 | 可选值 / 范围 | 说明 |
|---|---|---|---|---|---|---|
| `link` | `underline` | 下划线 | select | always | 始终显示 / 悬停时显示 / 不显示 | — |
| `slider` | `trackHeight` | 轨道粗细 | range | 6 | 2–14px（步进 1） | — |
| `slider` | `thumbSize` | 滑块大小 | range | 16 | 10–28px（步进 1） | — |
| `slider` | `thumbShape` | 滑块形状 | select | circle | 圆形 / 方形 / 菱形 | — |
| `range-slider` | `trackHeight` | 轨道粗细 | range | 6 | 2–14px（步进 1） | — |
| `range-slider` | `thumbSize` | 滑块大小 | range | 16 | 10–28px（步进 1） | — |
| `range-slider` | `thumbShape` | 滑块形状 | select | circle | 圆形 / 方形 / 菱形 | — |
| `upload` | `uploadBorder` | 虚线框样式 | select | dashed | 虚线框 / 实线框 / 无边框 | — |
| `radio` | `boxSize` | 单选圈大小 | range | 16 | 12–28px（步进 1） | — |
| `checkbox` | `boxSize` | 勾选框大小 | range | 16 | 12–28px（步进 1） | — |
| `checkbox` | `boxShape` | 勾选框形状 | select | rounded | 小圆角 / 直角 / 圆形 | — |
| `switch` | `trackW` | 轨道宽度 | range | 40 | 32–72px（步进 2） | — |
| `switch` | `trackH` | 轨道高度 | range | 22 | 16–36px（步进 2） | — |
| `switch` | `knobShape` | 拨钮形状 | select | circle | 圆形 / 方形 | — |
| `tabs` | `tabStyle` | 选中样式 | select | underline | 下划线 / 主色药丸 / 粗底线 | — |
| `steps` | `stepShape` | 序号形状 | select | circle | 圆形 / 圆角方形 | — |
| `steps` | `stepSize` | 序号大小 | range | 22 | 18–32px（步进 1） | — |
| `table` | `tableDensity` | 表格密度 | select | normal | 标准 / 紧凑 / 宽松 | — |
| `table` | `zebra` | 斑马纹 | bool | 关 | 开 / 关 | — |
| `timeline` | `lineWidth` | 轴线粗细 | range | 1 | 1–6px（步进 1） | — |
| `timeline` | `dotSize` | 节点大小 | range | 8 | 6–20px（步进 1） | — |
| `timeline` | `dotShape` | 节点形状 | select | circle | 圆形 / 方形 | — |
| `carousel` | `slideHeight` | 轮播高度 | range | 110 | 70–220px（步进 2） | — |
| `carousel` | `dotShape` | 指示点形状 | select | circle | 圆形 / 方形 | — |
| `divider` | `lineThickness` | 分割线粗细 | range | 1 | 1–8px（步进 1） | — |
| `divider` | `lineStyle` | 线型 | select | solid | 实线 / 虚线 / 点线 | — |
| `avatar` | `avatarShape` | 头像形状 | select | circle | 圆形 / 圆角方形 / 方形 | — |
| `avatar` | `avatarSize` | 头像尺寸 | range | 44 | 28–96px（步进 2） | — |
| `progress-linear` | `barThickness` | 进度条粗细 | range | 6 | 2–16px（步进 1） | — |
| `progress-linear` | `barCap` | 端头 | select | round | 圆头 / 平头 | — |
| `progress-circle` | `ringSize` | 环形直径 | range | 72 | 48–120px（步进 2） | — |
| `progress-circle` | `ringShape` | 环的形状 | select | circle | 圆形 / 方形 | — |
| `skeleton` | `skelSpeed` | 闪烁速度 | select | normal | 标准 / 慢 / 快 / 关闭动效 | — |
| `loading` | `spinSize` | 加载圈大小 | range | 16 | 10–40px（步进 1） | — |
| `loading` | `spinSpeed` | 旋转周期 | range | 0.8 | 0.3–2s（步进 0.1） | — |
| `notification` | `accentBar` | 强调条位置 | select | left | 左侧 / 顶部 / 不要强调条 | — |
| `bar-chart` | `barShape` | 柱体形状 | select | rounded | 圆角顶 / 平顶 / 药丸顶 | — |
| `bar-chart` | `barGap` | 柱间距 | range | 8 | 2–18px（步进 1） | — |
| `bar-chart` | `chartBg` | 图表底色 | color | undefined | 颜色 hex | — |
| `hbar-chart` | `barShape` | 条体形状 | select | pill | 药丸 / 圆角 / 方形 | — |
| `hbar-chart` | `barThickness` | 条体粗细 | range | 10 | 4–20px（步进 1） | — |
| `hbar-chart` | `barGap` | 条间距 | range | 6 | 2–16px（步进 1） | — |
| `line-chart` | `lineWidth` | 线宽 | range | 2 | 1–5px（步进 0.5） | — |
| `line-chart` | `lineStyle` | 线型 | select | solid | 实线 / 虚线 / 点线 | — |
| `line-chart` | `lineJoin` | 拐角与端点 | select | round | 圆角 / 直角 | — |
| `line-chart` | `showPoints` | 显示数据点 | bool | 开 | 开 / 关 | — |
| `line-chart` | `chartBg` | 图表底色 | color | undefined | 颜色 hex | — |
| `area-chart` | `lineWidth` | 线宽 | range | 2 | 1–5px（步进 0.5） | — |
| `area-chart` | `lineStyle` | 线型 | select | solid | 实线 / 虚线 / 点线 | — |
| `area-chart` | `areaFill` | 面积填充不透明度 | range | 26 | 0–100%（步进 5） | — |
| `area-chart` | `chartBg` | 图表底色 | color | undefined | 颜色 hex | — |
| `pie-chart` | `pieSize` | 饼图直径 | range | 64 | 40–110px（步进 2） | — |
| `pie-chart` | `palette` | 配色方案 | select | theme | 主题三色 / 鲜明四色 / 同色阶 | — |
| `donut-chart` | `donutSize` | 环形直径 | range | 68 | 44–120px（步进 2） | — |
| `donut-chart` | `donutHole` | 内环大小 | range | 67 | 40–80%（步进 2） | — |
| `donut-chart` | `palette` | 配色方案 | select | theme | 主题三色 / 鲜明四色 / 同色阶 | — |
| `heatmap` | `pattern` | 点阵形态 | select | solid | 纯色点阵 / 图片点阵 | 把纯色方块换成图片：每个点铺同一张图，仍按强度调透明度 |
| `heatmap` | `patternImage` | 点阵图片 | image | — | dataURL 图片 | 选择「图片点阵」后生效，按 1:1 裁剪一张小图；仅当 pattern=image 时生效 |
| `heatmap` | `cellShape` | 点的形状 | select | rounded | 圆角 / 方形 / 圆形 / 菱形 | — |
| `heatmap` | `cellSize` | 点大小 | range | 16 | 10–28px（步进 1） | — |
| `heatmap` | `cellGap` | 点间距 | range | 4 | 0–10px（步进 1） | — |
| `heatmap` | `chartBg` | 图表底色 | color | undefined | 颜色 hex | — |
| `gauge` | `gaugeWidth` | 弧线粗细 | range | 10 | 4–18px（步进 1） | — |
| `gauge` | `gaugeCap` | 端点 | select | round | 圆头 / 平头 | — |
| `sparkline` | `sparkWidth` | 线宽 | range | 1.6 | 1–5px（步进 0.5） | — |
| `sparkline` | `sparkJoin` | 拐角与端点 | select | round | 圆角 / 直角 | — |

## 写法示例

```html
<section class="lifi" data-style="modern" data-theme="light" data-lifi-skin>
  <input class="lifi-ctl lifi-ctl-input" aria-label="标题">
  <button class="lifi-ctl lifi-ctl-button is-primary">保存</button>
</section>
```

`lifi-ctl-button` 的 `is-primary` / `is-danger` 是语义修饰类（主按钮 / 危险按钮），由主题主色与 danger 色驱动；`is-quiet` 表示弱化按钮。
