/**
 * dsh-lifiui — 主题 × 控件 适配层（同源文本：会被拼在 src/skin-core.js 之后，供 Node 生成器与浏览器 client.js 共用）
 *
 * 约定：
 *   - 基础皮肤 CRAFT_CONTROLS_BASE_CSS 定义 80 个控件的「结构 + 默认观感」；
 *   - 这里为 6 套主题（modern / minimal / retro / glass / terminal / pixel）各自写一层覆盖，
 *     保证同一控件在每套主题下都有该主题的专属观感（例如按钮：极简=反色描边、现代=渐变、复古=墨边硬投影、玻璃=半透明高光、终端=[ ] 方括号、像素=2px 描边+阶梯投影）。
 *   - 选择器保持「平铺 + 单类」，由 craftScopeCss 统一加作用域；不要写带逗号的 :is()/:not() 参数。
 */

/* 80 个控件 id（与 lib/controls.js 保持一致，validate.mjs 会校验） */
var CRAFT_CTL_IDS = [
  'button', 'icon-button', 'link', 'fab', 'button-group',
  'input', 'textarea', 'input-number', 'stepper', 'search', 'password', 'otp', 'tag-input', 'slider', 'range-slider', 'date-picker', 'time-picker', 'date-range', 'upload', 'rate', 'color-picker',
  'radio', 'checkbox', 'switch', 'select', 'multi-select', 'segmented', 'chip', 'cascader', 'tree-select', 'transfer', 'autocomplete',
  'tabs', 'breadcrumb', 'pagination', 'steps', 'menu', 'top-nav', 'bottom-nav', 'sidebar', 'drawer', 'dropdown', 'context-menu', 'anchor',
  'card', 'dialog', 'bottom-sheet', 'popover', 'accordion', 'list', 'table', 'tree', 'timeline', 'carousel', 'divider', 'descriptions', 'avatar', 'badge', 'tag', 'statistic',
  'alert', 'toast', 'progress-linear', 'progress-circle', 'skeleton', 'empty', 'error', 'loading', 'tooltip', 'notification', 'tour',
  'bar-chart', 'hbar-chart', 'line-chart', 'area-chart', 'pie-chart', 'donut-chart', 'heatmap', 'gauge', 'sparkline'
]

function craftCtlAllSel() {
  return CRAFT_CTL_IDS.map(function (id) { return '.lifi-ctl-' + id }).join(', ')
}

/* ============================================================================
 * 1. 控件适配层（预览舞台 / 运行时皮肤 / 脚手架通用）
 *    每套 = 一条「全控件打底规则」(blanket) + 该主题的具体控件规则 (rules)
 * ========================================================================== */

var CRAFT_THEME_ADAPTER_DEFS = {
  /* ------------------------------------------------------------------ modern · 现代风 */
  modern: {
    blanket: 'accent-color: var(--lifi-accent); caret-color: var(--lifi-accent);',
    rules: `
/* 按钮：主色渐变 + 悬停浮起 */
.lifi-ctl-button.is-primary, .lifi-ctl-icon-button.is-primary, .lifi-ctl-fab.is-primary { background: linear-gradient(180deg, color-mix(in srgb, var(--lifi-accent) 86%, #ffffff) 0%, var(--lifi-accent) 100%); border-color: color-mix(in srgb, var(--lifi-accent) 88%, #000000); }
.lifi-ctl-button.is-primary:hover { background: linear-gradient(180deg, color-mix(in srgb, var(--lifi-accent) 94%, #ffffff) 0%, color-mix(in srgb, var(--lifi-accent) 90%, #000000) 100%); }
.lifi-ctl-button:hover, .lifi-ctl-icon-button:hover, .lifi-ctl-fab:hover { box-shadow: var(--lifi-shadow-md); }
.lifi-ctl-button-group button.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); }
/* 输入：聚焦光晕 */
.lifi-ctl-input:focus-visible, .lifi-ctl-textarea:focus-visible { box-shadow: var(--lifi-focus-ring); }
.lifi-ctl-slider .track i, .lifi-ctl-range-slider .track i, .lifi-ctl-progress-linear .track i { background: linear-gradient(90deg, var(--lifi-accent), var(--lifi-accent2)); }
.lifi-ctl-slider .track b, .lifi-ctl-range-slider .track b { box-shadow: 0 2px 6px color-mix(in srgb, var(--lifi-accent) 45%, transparent); }
/* 选择 */
.lifi-ctl-switch.is-on { background: linear-gradient(90deg, var(--lifi-accent), color-mix(in srgb, var(--lifi-accent) 70%, var(--lifi-accent2))); }
.lifi-ctl-switch i { box-shadow: 0 1px 3px rgba(0, 0, 0, .28); }
.lifi-ctl-segmented button.is-active { box-shadow: var(--lifi-shadow-sm), 0 1px 0 rgba(0, 0, 0, .04); }
.lifi-ctl-chip.is-active { background: color-mix(in srgb, var(--lifi-accent) 14%, transparent); border-color: var(--lifi-accent); }
/* 容器：卡片柔和分层 */
.lifi-ctl-card, .lifi-ctl-dialog, .lifi-ctl-popover, .lifi-ctl-notification, .lifi-ctl-tour { box-shadow: var(--lifi-shadow-md); }
.lifi-ctl-card { border-color: color-mix(in srgb, var(--lifi-border) 70%, var(--lifi-border-strong)); }
.lifi-ctl-dialog .actions button.is-primary, .lifi-ctl-empty button.is-primary, .lifi-ctl-tour div button.is-primary { background: linear-gradient(180deg, color-mix(in srgb, var(--lifi-accent) 86%, #ffffff), var(--lifi-accent)); }
/* 导航 */
.lifi-ctl-tabs button.is-active { border-bottom-width: 2px; }
.lifi-ctl-menu span.is-active, .lifi-ctl-sidebar span.is-active { background: color-mix(in srgb, var(--lifi-accent) 13%, transparent); color: var(--lifi-accent); }
.lifi-ctl-pagination button.is-active { background: var(--lifi-accent); border-color: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-steps .is-done i { background: var(--lifi-accent); border-color: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-top-nav span.is-active { background: color-mix(in srgb, var(--lifi-accent) 13%, transparent); color: var(--lifi-accent); }
/* 反馈 */
.lifi-ctl-avatar { box-shadow: 0 4px 12px -4px color-mix(in srgb, var(--lifi-accent) 50%, transparent); }
.lifi-ctl-progress-circle .ring { background: conic-gradient(var(--lifi-accent) 0 72%, var(--lifi-border) 72% 100%); }
/* 图表 */
.lifi-ctl-bar-chart i { background: linear-gradient(180deg, var(--lifi-accent2), var(--lifi-accent)); }
.lifi-ctl-bar-chart i.is-accent { background: linear-gradient(180deg, color-mix(in srgb, var(--lifi-accent) 70%, #ffffff), var(--lifi-accent)); }
.lifi-ctl-hbar-chart i { background: linear-gradient(90deg, var(--lifi-accent), var(--lifi-accent2)); }
.lifi-ctl-area-chart polygon { fill: color-mix(in srgb, var(--lifi-accent) 24%, transparent); }
.lifi-ctl-donut-chart i { background: conic-gradient(var(--lifi-accent) 0 60%, var(--lifi-accent2) 60% 80%, var(--lifi-border-strong) 80% 100%); }
.lifi-ctl-heatmap i { border-radius: 5px; }
.lifi-ctl-gauge path { stroke-width: 10; }
.lifi-ctl-skeleton i { background: linear-gradient(90deg, var(--lifi-surface2) 25%, var(--lifi-border) 37%, var(--lifi-surface2) 63%); background-size: 400% 100%; }
`,
  },

  /* ------------------------------------------------------------------ minimal · 极简风 */
  minimal: {
    blanket: 'box-shadow: none;',
    rules: `
/* 按钮：直角 1px 描边，主按钮反色，悬停反转 */
.lifi-ctl-button, .lifi-ctl-icon-button, .lifi-ctl-fab, .lifi-ctl-button-group, .lifi-ctl-dialog .actions button, .lifi-ctl-empty button, .lifi-ctl-error button, .lifi-ctl-tour div button, .lifi-ctl-alert button, .lifi-ctl-dropdown .trigger { border-radius: 0; border-width: 1px; box-shadow: none; }
.lifi-ctl-button { border-color: var(--lifi-text); background: transparent; color: var(--lifi-text); }
.lifi-ctl-button:hover { background: var(--lifi-text); color: var(--lifi-bg); }
.lifi-ctl-button.is-primary { background: var(--lifi-text); border-color: var(--lifi-text); color: var(--lifi-bg); }
.lifi-ctl-button.is-primary:hover { background: transparent; color: var(--lifi-text); }
.lifi-ctl-button.is-quiet { border-color: transparent; background: transparent; }
.lifi-ctl-button.is-quiet:hover { background: transparent; color: var(--lifi-text); text-decoration: underline; text-underline-offset: 3px; }
.lifi-ctl-button.is-danger { border-color: var(--lifi-danger); background: transparent; color: var(--lifi-danger); }
.lifi-ctl-button[disabled], .lifi-ctl-button.is-disabled { border-color: var(--lifi-border); background: transparent; color: var(--lifi-text3); }
.lifi-ctl-icon-button { border-color: var(--lifi-text); background: transparent; color: var(--lifi-text); }
.lifi-ctl-icon-button.is-primary { background: var(--lifi-text); border-color: var(--lifi-text); color: var(--lifi-bg); }
.lifi-ctl-fab { border-radius: 0; border-color: var(--lifi-text); background: var(--lifi-text); color: var(--lifi-bg); }
.lifi-ctl-link { color: var(--lifi-text); text-decoration-thickness: 1px; text-underline-offset: 4px; }
.lifi-ctl-button-group { border-color: var(--lifi-text); }
.lifi-ctl-button-group button { color: var(--lifi-text2); }
.lifi-ctl-button-group button.is-active { background: var(--lifi-text); color: var(--lifi-bg); }
/* 输入：透明底 + 1px 边，聚焦仅换边色 */
.lifi-ctl-input, .lifi-ctl-textarea, .lifi-ctl-search, .lifi-ctl-password, .lifi-ctl-tag-input, .lifi-ctl-input-number, .lifi-ctl-stepper, .lifi-ctl-date-picker, .lifi-ctl-time-picker, .lifi-ctl-date-range, .lifi-ctl-select, .lifi-ctl-cascader, .lifi-ctl-tree-select, .lifi-ctl-multi-select, .lifi-ctl-color-picker, .lifi-ctl-autocomplete input, .lifi-ctl-transfer .side, .lifi-ctl-otp i, .lifi-ctl-upload { background: transparent; border-width: 1px; border-color: var(--lifi-border-strong); border-radius: 0; }
.lifi-ctl-upload { border-style: solid; }
.lifi-ctl-input:focus-visible, .lifi-ctl-textarea:focus-visible { border-color: var(--lifi-accent); box-shadow: none; }
.lifi-ctl-otp i.is-active { border-color: var(--lifi-accent); }
.lifi-ctl-color-picker i { border-radius: 0; }
.lifi-ctl-input-number button, .lifi-ctl-stepper button { border-radius: 0; }
/* 滑块 / 进度：2px 细轨 + 方形滑块 */
.lifi-ctl-slider .track, .lifi-ctl-range-slider .track, .lifi-ctl-progress-linear .track { height: 2px; border-radius: 0; }
.lifi-ctl-slider .track i, .lifi-ctl-range-slider .track i, .lifi-ctl-progress-linear .track i { border-radius: 0; background: var(--lifi-text); }
.lifi-ctl-slider .track b, .lifi-ctl-range-slider .track b { width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 0; border: 1px solid var(--lifi-text); background: var(--lifi-bg); box-shadow: none; }
.lifi-ctl-rate { color: var(--lifi-text); }
/* 选择 */
.lifi-ctl-checkbox i { border-radius: 0; }
.lifi-ctl-radio i { border-width: 1px; }
.lifi-ctl-switch { border-radius: 0; width: 36px; height: 18px; padding: 2px; }
.lifi-ctl-switch i { border-radius: 0; width: 12px; height: 12px; }
.lifi-ctl-switch.is-on i { transform: translateX(18px); }
.lifi-ctl-switch.is-on { background: var(--lifi-text); }
.lifi-ctl-segmented { border-radius: 0; background: transparent; border-color: var(--lifi-border-strong); }
.lifi-ctl-segmented button { border-radius: 0; }
.lifi-ctl-segmented button.is-active { background: var(--lifi-text); color: var(--lifi-bg); box-shadow: none; }
.lifi-ctl-chip { border-radius: 0; background: transparent; }
.lifi-ctl-chip.is-active { background: var(--lifi-text); border-color: var(--lifi-text); color: var(--lifi-bg); }
.lifi-ctl-transfer .arrow { border-radius: 0; }
.lifi-ctl-transfer .side span { border-radius: 0; }
.lifi-ctl-autocomplete .menu { border-radius: 0; }
.lifi-ctl-autocomplete .menu span { border-radius: 0; }
.lifi-ctl-autocomplete .menu .is-active { background: var(--lifi-text); color: var(--lifi-bg); }
/* 导航 */
.lifi-ctl-tabs { border-bottom-width: 1px; border-bottom-color: var(--lifi-text); }
.lifi-ctl-tabs button { border-radius: 0; }
.lifi-ctl-tabs button.is-active { border-bottom-color: var(--lifi-text); }
.lifi-ctl-pagination button { border-radius: 0; background: transparent; border-color: transparent; }
.lifi-ctl-pagination button.is-active { background: var(--lifi-text); border-color: var(--lifi-text); color: var(--lifi-bg); }
.lifi-ctl-steps i { border-radius: 0; }
.lifi-ctl-steps .is-done i { background: var(--lifi-text); border-color: var(--lifi-text); color: var(--lifi-bg); }
.lifi-ctl-menu, .lifi-ctl-sidebar, .lifi-ctl-top-nav, .lifi-ctl-dropdown .trigger, .lifi-ctl-dropdown .menu, .lifi-ctl-context-menu, .lifi-ctl-bottom-nav { border-radius: 0; border-width: 1px; border-color: var(--lifi-border-strong); background: var(--lifi-bg); }
.lifi-ctl-menu span, .lifi-ctl-sidebar span, .lifi-ctl-top-nav span, .lifi-ctl-dropdown .menu span, .lifi-ctl-context-menu span, .lifi-ctl-bottom-nav span { border-radius: 0; }
.lifi-ctl-menu span.is-active, .lifi-ctl-sidebar span.is-active { background: transparent; color: var(--lifi-text); text-decoration: underline; text-underline-offset: 3px; }
.lifi-ctl-top-nav span.is-active { background: var(--lifi-text); color: var(--lifi-bg); }
.lifi-ctl-bottom-nav span.is-active { background: transparent; color: var(--lifi-text); }
.lifi-ctl-drawer, .lifi-ctl-drawer .panel { border-radius: 0; border-width: 1px; border-color: var(--lifi-border-strong); background: var(--lifi-bg); }
.lifi-ctl-anchor { border-left-width: 1px; border-left-color: var(--lifi-border-strong); }
.lifi-ctl-anchor span.is-active { color: var(--lifi-text); }
/* 容器：1px 细边，无阴影 */
.lifi-ctl-card, .lifi-ctl-dialog, .lifi-ctl-bottom-sheet, .lifi-ctl-popover, .lifi-ctl-accordion, .lifi-ctl-list, .lifi-ctl-table, .lifi-ctl-tree, .lifi-ctl-descriptions, .lifi-ctl-carousel .slide, .lifi-ctl-empty, .lifi-ctl-error, .lifi-ctl-alert, .lifi-ctl-notification, .lifi-ctl-tour, .lifi-ctl-toast, .lifi-ctl-tooltip { border-width: 1px; border-radius: 0; background: var(--lifi-bg); box-shadow: none; }
.lifi-ctl-dialog .actions button, .lifi-ctl-empty button, .lifi-ctl-error button, .lifi-ctl-tour div button { border-radius: 0; border-width: 1px; border-color: var(--lifi-text); background: transparent; }
.lifi-ctl-dialog .actions button.is-primary, .lifi-ctl-empty button.is-primary, .lifi-ctl-error button.is-primary, .lifi-ctl-tour div button.is-primary { background: var(--lifi-text); border-color: var(--lifi-text); color: var(--lifi-bg); }
.lifi-ctl-bottom-sheet .handle { border-radius: 0; width: 28px; height: 2px; }
.lifi-ctl-bottom-sheet span { border-radius: 0; background: transparent; border: 1px solid var(--lifi-border); }
.lifi-ctl-accordion p { border-top-width: 1px; }
.lifi-ctl-list div, .lifi-ctl-descriptions div, .lifi-ctl-table td { border-color: var(--lifi-border); }
.lifi-ctl-table th { background: transparent; border-bottom-width: 1px; border-bottom-color: var(--lifi-text); }
.lifi-ctl-table em { border-radius: 0; background: transparent; border: 1px solid var(--lifi-border-strong); color: var(--lifi-text); }
.lifi-ctl-table em.ok { border-color: var(--lifi-ok); color: var(--lifi-ok); }
.lifi-ctl-timeline div i { border-radius: 0; width: 6px; height: 6px; }
.lifi-ctl-timeline div::before { width: 1px; }
.lifi-ctl-carousel .slide { background: var(--lifi-surface2); }
.lifi-ctl-carousel .dots i { border-radius: 0; width: 5px; height: 5px; }
.lifi-ctl-carousel .dots i.is-active { border-radius: 0; width: 14px; }
.lifi-ctl-divider i { height: 1px; }
.lifi-ctl-avatar { border-radius: 0; border-width: 1px; border-color: var(--lifi-text); background: var(--lifi-bg); color: var(--lifi-text); }
.lifi-ctl-badge, .lifi-ctl-tag { border-radius: 0; background: transparent; border: 1px solid var(--lifi-border-strong); }
.lifi-ctl-badge.is-ok, .lifi-ctl-badge.is-warn, .lifi-ctl-badge.is-danger { border-color: currentColor; background: transparent; }
.lifi-ctl-tag.is-accent { background: transparent; border-color: var(--lifi-text); color: var(--lifi-text); }
.lifi-ctl-statistic b { font-weight: 500; }
/* 反馈 */
.lifi-ctl-alert { background: transparent; border-color: var(--lifi-danger); }
.lifi-ctl-toast { background: var(--lifi-text); color: var(--lifi-bg); border-radius: 0; border-color: var(--lifi-text); }
.lifi-ctl-progress-circle .ring { background: conic-gradient(var(--lifi-text) 0 72%, var(--lifi-border) 72% 100%); }
.lifi-ctl-progress-circle .ring b { font-weight: 500; }
.lifi-ctl-skeleton i { border-radius: 0; background: var(--lifi-surface2); animation: none; }
.lifi-ctl-empty .ico, .lifi-ctl-error .ico { border-radius: 0; background: transparent; border: 1px solid var(--lifi-border-strong); }
.lifi-ctl-empty button, .lifi-ctl-error button { border-radius: 0; }
.lifi-ctl-tooltip { border-radius: 0; background: var(--lifi-text); color: var(--lifi-bg); }
/* 图表：无填充、细线、直角 */
.lifi-ctl-bar-chart, .lifi-ctl-line-chart, .lifi-ctl-area-chart, .lifi-ctl-heatmap { background: transparent; border: 1px solid var(--lifi-border); border-radius: 0; }
.lifi-ctl-bar-chart i { border-radius: 0; background: var(--lifi-text); }
.lifi-ctl-bar-chart i.is-accent { background: var(--lifi-accent); }
.lifi-ctl-hbar-chart i { border-radius: 0; height: 8px; background: var(--lifi-text); }
.lifi-ctl-line-chart polyline, .lifi-ctl-area-chart polyline { stroke-linejoin: miter; stroke-linecap: square; }
.lifi-ctl-line-chart circle { display: none; }
.lifi-ctl-area-chart polygon { fill: color-mix(in srgb, var(--lifi-text) 10%, transparent); }
.lifi-ctl-pie-chart i { border-radius: 0; }
.lifi-ctl-donut-chart i { border-radius: 0; }
.lifi-ctl-donut-chart i b { border-radius: 0; }
.lifi-ctl-heatmap i { border-radius: 0; }
.lifi-ctl-gauge path { stroke-linecap: butt; stroke-width: 8; }
.lifi-ctl-sparkline polyline { stroke-linejoin: miter; stroke-linecap: square; stroke-width: 1.4; }
`,
  },

  /* ------------------------------------------------------------------ retro · 复古风 */
  retro: {
    blanket: 'letter-spacing: .01em;',
    rules: `
/* 按钮：墨边 + 硬投影，悬停抬起、按下落格 */
.lifi-ctl-button, .lifi-ctl-icon-button, .lifi-ctl-fab { border-width: 2px; border-color: var(--lifi-border-strong); box-shadow: 3px 3px 0 var(--lifi-border-strong); border-radius: var(--lifi-radius-sm); }
.lifi-ctl-button:hover, .lifi-ctl-icon-button:hover, .lifi-ctl-fab:hover { transform: translate(-1px, -1px); box-shadow: 4px 4px 0 var(--lifi-border-strong); }
.lifi-ctl-button:active, .lifi-ctl-icon-button:active, .lifi-ctl-fab:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 var(--lifi-border-strong); }
.lifi-ctl-button.is-primary, .lifi-ctl-icon-button.is-primary, .lifi-ctl-fab.is-primary { background: var(--lifi-accent); border-color: var(--lifi-border-strong); color: var(--lifi-on-accent); }
.lifi-ctl-button.is-danger { border-color: var(--lifi-danger); color: var(--lifi-danger); }
.lifi-ctl-button.is-quiet { border-color: transparent; box-shadow: none; background: transparent; }
.lifi-ctl-button.is-quiet:hover { transform: none; box-shadow: none; text-decoration: underline; text-underline-offset: 3px; }
.lifi-ctl-button[disabled], .lifi-ctl-button.is-disabled { box-shadow: 2px 2px 0 var(--lifi-border); border-color: var(--lifi-border); }
.lifi-ctl-link { text-decoration-thickness: 2px; text-underline-offset: 3px; }
.lifi-ctl-button-group { border-width: 2px; border-color: var(--lifi-border-strong); border-radius: var(--lifi-radius-sm); box-shadow: 3px 3px 0 var(--lifi-border-strong); }
.lifi-ctl-button-group button { border-right-width: 2px; border-right-color: var(--lifi-border-strong); }
.lifi-ctl-button-group button.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); }
/* 输入：墨边凹槽（内阴影） */
.lifi-ctl-input, .lifi-ctl-textarea, .lifi-ctl-search, .lifi-ctl-password, .lifi-ctl-tag-input, .lifi-ctl-input-number, .lifi-ctl-stepper, .lifi-ctl-date-picker, .lifi-ctl-time-picker, .lifi-ctl-date-range, .lifi-ctl-select, .lifi-ctl-cascader, .lifi-ctl-tree-select, .lifi-ctl-multi-select, .lifi-ctl-color-picker, .lifi-ctl-autocomplete input, .lifi-ctl-transfer .side, .lifi-ctl-otp i, .lifi-ctl-upload { border-width: 1.5px; border-color: var(--lifi-border-strong); box-shadow: inset 1.5px 1.5px 0 color-mix(in srgb, var(--lifi-border-strong) 22%, transparent); border-radius: var(--lifi-radius-sm); }
.lifi-ctl-otp i.is-active { border-color: var(--lifi-accent); }
.lifi-ctl-input-number button, .lifi-ctl-stepper button { border-left: 1.5px solid var(--lifi-border-strong); border-radius: 0; }
/* 滑块 / 进度：刻度槽 */
.lifi-ctl-slider .track, .lifi-ctl-range-slider .track, .lifi-ctl-progress-linear .track { height: 8px; border-radius: 0; border: 1.5px solid var(--lifi-border-strong); background: var(--lifi-surface); }
.lifi-ctl-slider .track i, .lifi-ctl-range-slider .track i, .lifi-ctl-progress-linear .track i { border-radius: 0; background: var(--lifi-accent); }
.lifi-ctl-slider .track b, .lifi-ctl-range-slider .track b { width: 16px; height: 16px; border-radius: 2px; border: 2px solid var(--lifi-border-strong); background: var(--lifi-accent); box-shadow: 2px 2px 0 var(--lifi-border-strong); }
.lifi-ctl-rate { color: var(--lifi-accent); }
/* 选择 */
.lifi-ctl-radio i, .lifi-ctl-checkbox i { border-width: 1.5px; border-color: var(--lifi-border-strong); border-radius: 2px; box-shadow: 1.5px 1.5px 0 color-mix(in srgb, var(--lifi-border-strong) 30%, transparent); }
.lifi-ctl-radio i { border-radius: 50%; }
.lifi-ctl-switch { border-radius: 3px; border: 1.5px solid var(--lifi-border-strong); background: var(--lifi-surface2); height: 24px; width: 42px; }
.lifi-ctl-switch i { border-radius: 2px; border: 1.5px solid var(--lifi-border-strong); background: var(--lifi-surface); }
.lifi-ctl-switch.is-on { background: var(--lifi-accent); }
.lifi-ctl-switch.is-on i { transform: translateX(18px); }
.lifi-ctl-segmented { border: 1.5px solid var(--lifi-border-strong); border-radius: var(--lifi-radius-sm); box-shadow: 2px 2px 0 color-mix(in srgb, var(--lifi-border-strong) 55%, transparent); }
.lifi-ctl-segmented button { border-radius: 2px; }
.lifi-ctl-segmented button.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); box-shadow: none; }
.lifi-ctl-chip { border-radius: 2px; border-width: 1.5px; border-color: var(--lifi-border-strong); box-shadow: 1.5px 1.5px 0 color-mix(in srgb, var(--lifi-border-strong) 45%, transparent); }
.lifi-ctl-chip.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-transfer .arrow { border-radius: 2px; border-width: 1.5px; border-color: var(--lifi-border-strong); box-shadow: 2px 2px 0 var(--lifi-border-strong); }
.lifi-ctl-transfer .side span { border-radius: 2px; }
.lifi-ctl-autocomplete .menu { border-width: 1.5px; border-color: var(--lifi-border-strong); box-shadow: 3px 3px 0 var(--lifi-border-strong); }
.lifi-ctl-autocomplete .menu span { border-radius: 2px; }
.lifi-ctl-autocomplete .menu .is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); }
/* 导航 */
.lifi-ctl-tabs { border-bottom: 2px solid var(--lifi-border-strong); }
.lifi-ctl-tabs button { border-bottom-width: 3px; font-weight: 600; }
.lifi-ctl-tabs button.is-active { border-bottom-color: var(--lifi-accent); }
.lifi-ctl-pagination button { border-width: 1.5px; border-color: var(--lifi-border-strong); border-radius: 2px; }
.lifi-ctl-pagination button.is-active { background: var(--lifi-accent); border-color: var(--lifi-border-strong); color: var(--lifi-on-accent); }
.lifi-ctl-steps i { border-width: 1.5px; border-color: var(--lifi-border-strong); border-radius: 2px; }
.lifi-ctl-steps .is-done i { background: var(--lifi-accent); border-color: var(--lifi-border-strong); color: var(--lifi-on-accent); }
.lifi-ctl-menu, .lifi-ctl-sidebar, .lifi-ctl-top-nav, .lifi-ctl-dropdown .trigger, .lifi-ctl-dropdown .menu, .lifi-ctl-context-menu, .lifi-ctl-bottom-nav, .lifi-ctl-drawer .panel, .lifi-ctl-drawer { border-width: 1.5px; border-color: var(--lifi-border-strong); border-radius: var(--lifi-radius-sm); }
.lifi-ctl-dropdown .menu, .lifi-ctl-context-menu, .lifi-ctl-top-nav, .lifi-ctl-bottom-nav, .lifi-ctl-drawer .panel { box-shadow: 3px 3px 0 var(--lifi-border-strong); }
.lifi-ctl-menu span, .lifi-ctl-sidebar span, .lifi-ctl-top-nav span, .lifi-ctl-dropdown .menu span, .lifi-ctl-context-menu span, .lifi-ctl-bottom-nav span { border-radius: 2px; }
.lifi-ctl-menu span.is-active, .lifi-ctl-sidebar span.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-top-nav span.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-bottom-nav span.is-active { text-decoration: underline; text-underline-offset: 3px; }
.lifi-ctl-anchor { border-left-width: 1.5px; border-left-color: var(--lifi-border-strong); }
/* 容器：2px 墨边 + 硬投影 */
.lifi-ctl-card, .lifi-ctl-dialog, .lifi-ctl-bottom-sheet, .lifi-ctl-popover, .lifi-ctl-accordion, .lifi-ctl-list, .lifi-ctl-table, .lifi-ctl-tree, .lifi-ctl-descriptions, .lifi-ctl-alert, .lifi-ctl-toast, .lifi-ctl-notification, .lifi-ctl-tour, .lifi-ctl-tooltip, .lifi-ctl-empty, .lifi-ctl-error, .lifi-ctl-carousel .slide { border: 1.5px solid var(--lifi-border-strong); border-radius: var(--lifi-radius-sm); box-shadow: 4px 4px 0 var(--lifi-border-strong); }
.lifi-ctl-dialog .actions button, .lifi-ctl-empty button, .lifi-ctl-error button, .lifi-ctl-tour div button { border-width: 1.5px; border-color: var(--lifi-border-strong); border-radius: 2px; box-shadow: 2px 2px 0 var(--lifi-border-strong); }
.lifi-ctl-dialog .actions button.is-primary, .lifi-ctl-empty button.is-primary, .lifi-ctl-error button.is-primary, .lifi-ctl-tour div button.is-primary { background: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-accordion p { border-top: 1.5px solid var(--lifi-border-strong); }
.lifi-ctl-bottom-sheet .handle { border-radius: 2px; background: var(--lifi-border-strong); }
.lifi-ctl-bottom-sheet span { border-radius: 2px; border: 1px solid var(--lifi-border-strong); background: var(--lifi-surface); }
.lifi-ctl-list div, .lifi-ctl-descriptions div, .lifi-ctl-table td { border-top-width: 1px; border-color: var(--lifi-border); }
.lifi-ctl-table th { border-bottom: 2px solid var(--lifi-border-strong); letter-spacing: .1em; }
.lifi-ctl-table em { border-radius: 2px; border: 1px solid var(--lifi-border-strong); background: transparent; }
.lifi-ctl-table em.ok { background: var(--lifi-ok-bg); border-color: var(--lifi-ok); }
.lifi-ctl-timeline div i { border-radius: 2px; border: 1.5px solid var(--lifi-border-strong); width: 10px; height: 10px; }
.lifi-ctl-timeline div::before { width: 2px; left: 4px; }
.lifi-ctl-carousel .slide { background: var(--lifi-surface2); }
.lifi-ctl-carousel .dots i { border-radius: 2px; }
.lifi-ctl-divider i { height: 2px; }
.lifi-ctl-avatar { border-radius: 4px; border: 2px solid var(--lifi-border-strong); box-shadow: 2px 2px 0 var(--lifi-border-strong); }
.lifi-ctl-badge, .lifi-ctl-tag { border-radius: 2px; border: 1.5px solid var(--lifi-border-strong); background: var(--lifi-surface); }
.lifi-ctl-badge.is-ok, .lifi-ctl-badge.is-warn, .lifi-ctl-badge.is-danger { border-color: currentColor; }
.lifi-ctl-tag.is-accent { border-color: var(--lifi-accent); background: color-mix(in srgb, var(--lifi-accent) 14%, transparent); }
.lifi-ctl-statistic b { font-weight: 700; letter-spacing: -.01em; }
/* 反馈 */
.lifi-ctl-alert { background: var(--lifi-danger-bg); border-color: var(--lifi-danger); }
.lifi-ctl-alert button { border-width: 1.5px; border-radius: 2px; }
.lifi-ctl-toast { background: var(--lifi-text); color: var(--lifi-bg); border-color: var(--lifi-border-strong); }
.lifi-ctl-progress-circle .ring { border: 2px solid var(--lifi-border-strong); }
.lifi-ctl-progress-circle .ring b { border: 1.5px solid var(--lifi-border-strong); }
.lifi-ctl-skeleton i { border-radius: 2px; background: var(--lifi-surface2); animation: none; border: 1px dashed var(--lifi-border-strong); }
.lifi-ctl-empty .ico, .lifi-ctl-error .ico { border-radius: 2px; border: 1.5px solid var(--lifi-border-strong); background: var(--lifi-surface2); }
.lifi-ctl-loading .spin { border-width: 2px; }
.lifi-ctl-tooltip { background: var(--lifi-text); color: var(--lifi-bg); border-radius: 2px; }
/* 图表：印刷版画感 */
.lifi-ctl-bar-chart, .lifi-ctl-line-chart, .lifi-ctl-area-chart, .lifi-ctl-heatmap { border: 1.5px solid var(--lifi-border-strong); border-radius: var(--lifi-radius-sm); box-shadow: 3px 3px 0 var(--lifi-border-strong); background: var(--lifi-surface); }
.lifi-ctl-bar-chart i { border: 1px solid var(--lifi-border-strong); border-bottom: 0; border-radius: 0; }
.lifi-ctl-bar-chart i.is-accent { background: var(--lifi-accent); }
.lifi-ctl-hbar-chart i { border-radius: 0; height: 12px; border: 1px solid var(--lifi-border-strong); }
.lifi-ctl-line-chart polyline, .lifi-ctl-area-chart polyline { stroke-width: 2.4; stroke-linejoin: round; }
.lifi-ctl-line-chart circle { stroke: var(--lifi-border-strong); stroke-width: 1; }
.lifi-ctl-area-chart polygon { fill: color-mix(in srgb, var(--lifi-accent) 30%, transparent); }
.lifi-ctl-pie-chart i { border: 1.5px solid var(--lifi-border-strong); }
.lifi-ctl-donut-chart i { border: 1.5px solid var(--lifi-border-strong); }
.lifi-ctl-donut-chart i b { border: 1px solid var(--lifi-border-strong); }
.lifi-ctl-heatmap i { border-radius: 1px; border: 1px solid color-mix(in srgb, var(--lifi-border-strong) 45%, transparent); }
.lifi-ctl-gauge path { stroke-linecap: butt; stroke-width: 12; }
.lifi-ctl-sparkline polyline { stroke-width: 2.2; }
`,
  },

  /* ------------------------------------------------------------------ glass · 玻璃风 */
  glass: {
    blanket: '-webkit-backdrop-filter: blur(12px) saturate(1.25); backdrop-filter: blur(12px) saturate(1.25);',
    rules: `
/* 按钮：毛玻璃 + 顶部高光，主按钮渐变发光 */
.lifi-ctl-button, .lifi-ctl-icon-button, .lifi-ctl-button-group, .lifi-ctl-dialog .actions button, .lifi-ctl-empty button, .lifi-ctl-error button, .lifi-ctl-tour div button, .lifi-ctl-alert button, .lifi-ctl-dropdown .trigger, .lifi-ctl-fab { background: color-mix(in srgb, var(--lifi-surface) 62%, transparent); border-color: color-mix(in srgb, var(--lifi-text) 12%, transparent); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .35), var(--lifi-shadow-sm); }
.lifi-ctl-button.is-primary, .lifi-ctl-icon-button.is-primary, .lifi-ctl-fab.is-primary, .lifi-ctl-dialog .actions button.is-primary, .lifi-ctl-empty button.is-primary, .lifi-ctl-tour div button.is-primary { background: linear-gradient(180deg, color-mix(in srgb, var(--lifi-accent) 74%, #ffffff) 0%, var(--lifi-accent) 100%); border-color: color-mix(in srgb, var(--lifi-accent) 80%, #ffffff); color: var(--lifi-on-accent); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .45), 0 6px 16px -6px color-mix(in srgb, var(--lifi-accent) 60%, transparent); }
.lifi-ctl-button:hover, .lifi-ctl-icon-button:hover, .lifi-ctl-fab:hover { background: color-mix(in srgb, var(--lifi-surface) 82%, transparent); }
.lifi-ctl-button.is-primary:hover { filter: brightness(1.06); }
.lifi-ctl-button.is-danger { background: color-mix(in srgb, var(--lifi-danger) 14%, transparent); border-color: color-mix(in srgb, var(--lifi-danger) 40%, transparent); color: var(--lifi-danger); }
.lifi-ctl-button.is-quiet { background: transparent; border-color: transparent; box-shadow: none; }
.lifi-ctl-button-group button.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-link { color: var(--lifi-accent); text-decoration-color: color-mix(in srgb, var(--lifi-accent) 55%, transparent); text-decoration-thickness: 1.5px; }
/* 输入：半透明底 + 内凹阴影 */
.lifi-ctl-input, .lifi-ctl-textarea, .lifi-ctl-search, .lifi-ctl-password, .lifi-ctl-tag-input, .lifi-ctl-input-number, .lifi-ctl-stepper, .lifi-ctl-date-picker, .lifi-ctl-time-picker, .lifi-ctl-date-range, .lifi-ctl-select, .lifi-ctl-cascader, .lifi-ctl-tree-select, .lifi-ctl-multi-select, .lifi-ctl-color-picker, .lifi-ctl-autocomplete input, .lifi-ctl-otp i, .lifi-ctl-upload, .lifi-ctl-transfer .side { background: color-mix(in srgb, var(--lifi-surface) 48%, transparent); border-color: color-mix(in srgb, var(--lifi-text) 12%, transparent); box-shadow: inset 0 1px 2px rgba(15, 23, 42, .08); }
.lifi-ctl-input:focus-visible, .lifi-ctl-textarea:focus-visible { border-color: var(--lifi-accent); box-shadow: inset 0 1px 2px rgba(15, 23, 42, .08), var(--lifi-focus-ring); }
.lifi-ctl-slider .track, .lifi-ctl-range-slider .track, .lifi-ctl-progress-linear .track { background: color-mix(in srgb, var(--lifi-text) 12%, transparent); }
.lifi-ctl-slider .track i, .lifi-ctl-range-slider .track i, .lifi-ctl-progress-linear .track i { background: linear-gradient(90deg, var(--lifi-accent), var(--lifi-accent2)); box-shadow: 0 0 10px color-mix(in srgb, var(--lifi-accent) 55%, transparent); }
.lifi-ctl-slider .track b, .lifi-ctl-range-slider .track b { border-color: var(--lifi-accent); background: #ffffff; box-shadow: 0 2px 6px color-mix(in srgb, var(--lifi-accent) 50%, transparent); }
.lifi-ctl-rate .is-off { color: color-mix(in srgb, var(--lifi-text) 18%, transparent); }
/* 选择 */
.lifi-ctl-radio i, .lifi-ctl-checkbox i { background: color-mix(in srgb, var(--lifi-surface) 55%, transparent); border-color: color-mix(in srgb, var(--lifi-text) 22%, transparent); }
.lifi-ctl-switch { background: color-mix(in srgb, var(--lifi-text) 22%, transparent); }
.lifi-ctl-switch.is-on { background: linear-gradient(90deg, var(--lifi-accent), var(--lifi-accent2)); box-shadow: 0 0 12px color-mix(in srgb, var(--lifi-accent) 50%, transparent); }
.lifi-ctl-switch i { background: #ffffff; box-shadow: 0 1px 3px rgba(15, 23, 42, .3); }
.lifi-ctl-segmented { background: color-mix(in srgb, var(--lifi-text) 8%, transparent); }
.lifi-ctl-segmented button.is-active { background: color-mix(in srgb, var(--lifi-surface) 85%, transparent); box-shadow: 0 2px 6px rgba(15, 23, 42, .16); }
.lifi-ctl-chip { background: color-mix(in srgb, var(--lifi-surface) 55%, transparent); border-color: color-mix(in srgb, var(--lifi-text) 14%, transparent); }
.lifi-ctl-chip.is-active { background: linear-gradient(180deg, color-mix(in srgb, var(--lifi-accent) 76%, #ffffff), var(--lifi-accent)); color: var(--lifi-on-accent); border-color: transparent; }
.lifi-ctl-transfer .arrow { background: color-mix(in srgb, var(--lifi-surface) 70%, transparent); }
.lifi-ctl-autocomplete .menu { background: color-mix(in srgb, var(--lifi-surface) 78%, transparent); -webkit-backdrop-filter: blur(18px) saturate(1.4); backdrop-filter: blur(18px) saturate(1.4); }
.lifi-ctl-autocomplete .menu .is-active { background: color-mix(in srgb, var(--lifi-accent) 16%, transparent); }
/* 导航 */
.lifi-ctl-tabs { border-bottom-color: color-mix(in srgb, var(--lifi-text) 10%, transparent); }
.lifi-ctl-tabs button.is-active { border-bottom-color: var(--lifi-accent); text-shadow: 0 0 12px color-mix(in srgb, var(--lifi-accent) 45%, transparent); }
.lifi-ctl-pagination button { background: color-mix(in srgb, var(--lifi-surface) 55%, transparent); border-color: color-mix(in srgb, var(--lifi-text) 10%, transparent); }
.lifi-ctl-pagination button.is-active { background: linear-gradient(180deg, color-mix(in srgb, var(--lifi-accent) 76%, #ffffff), var(--lifi-accent)); color: var(--lifi-on-accent); border-color: transparent; }
.lifi-ctl-steps i { background: color-mix(in srgb, var(--lifi-surface) 50%, transparent); border-color: color-mix(in srgb, var(--lifi-text) 18%, transparent); }
.lifi-ctl-steps .is-done i { background: var(--lifi-accent); border-color: transparent; color: var(--lifi-on-accent); }
.lifi-ctl-menu, .lifi-ctl-sidebar, .lifi-ctl-top-nav, .lifi-ctl-bottom-nav, .lifi-ctl-drawer .panel, .lifi-ctl-dropdown .menu, .lifi-ctl-context-menu, .lifi-ctl-anchor { background: color-mix(in srgb, var(--lifi-surface) 72%, transparent); border-color: color-mix(in srgb, var(--lifi-text) 12%, transparent); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .35), var(--lifi-shadow-md); }
.lifi-ctl-top-nav span.is-active, .lifi-ctl-bottom-nav span.is-active, .lifi-ctl-anchor span.is-active { color: var(--lifi-accent); text-shadow: 0 0 10px color-mix(in srgb, var(--lifi-accent) 40%, transparent); }
.lifi-ctl-menu span.is-active, .lifi-ctl-sidebar span.is-active { background: color-mix(in srgb, var(--lifi-accent) 16%, transparent); color: var(--lifi-accent); }
.lifi-ctl-drawer { background: color-mix(in srgb, var(--lifi-text) 10%, transparent); border-color: color-mix(in srgb, var(--lifi-text) 12%, transparent); }
/* 容器：半透明 + 高光边 */
.lifi-ctl-card, .lifi-ctl-dialog, .lifi-ctl-bottom-sheet, .lifi-ctl-popover, .lifi-ctl-accordion, .lifi-ctl-list, .lifi-ctl-table, .lifi-ctl-tree, .lifi-ctl-descriptions, .lifi-ctl-empty, .lifi-ctl-error, .lifi-ctl-notification, .lifi-ctl-tour, .lifi-ctl-toast, .lifi-ctl-tooltip { background: color-mix(in srgb, var(--lifi-surface) 68%, transparent); border-color: rgba(255, 255, 255, .42); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .5), var(--lifi-shadow-md); }
.lifi-ctl-accordion p { border-top-color: color-mix(in srgb, var(--lifi-text) 10%, transparent); }
.lifi-ctl-bottom-sheet .handle { background: color-mix(in srgb, var(--lifi-text) 30%, transparent); }
.lifi-ctl-bottom-sheet span { background: color-mix(in srgb, var(--lifi-surface) 60%, transparent); border: 1px solid rgba(255, 255, 255, .35); }
.lifi-ctl-list div, .lifi-ctl-descriptions div, .lifi-ctl-table td { border-color: color-mix(in srgb, var(--lifi-text) 10%, transparent); }
.lifi-ctl-table th { background: color-mix(in srgb, var(--lifi-text) 6%, transparent); border-bottom-color: color-mix(in srgb, var(--lifi-text) 12%, transparent); }
.lifi-ctl-table em { background: color-mix(in srgb, var(--lifi-accent) 12%, transparent); color: var(--lifi-accent); }
.lifi-ctl-timeline div i { box-shadow: 0 0 0 3px color-mix(in srgb, var(--lifi-accent) 25%, transparent); }
.lifi-ctl-timeline div::before { background: color-mix(in srgb, var(--lifi-text) 18%, transparent); }
.lifi-ctl-carousel .slide { background: linear-gradient(135deg, color-mix(in srgb, var(--lifi-accent) 55%, transparent), color-mix(in srgb, var(--lifi-accent2) 38%, transparent)); border-color: rgba(255, 255, 255, .4); box-shadow: var(--lifi-shadow-md); }
.lifi-ctl-carousel .dots i { background: rgba(255, 255, 255, .55); }
.lifi-ctl-carousel .dots i.is-active { background: #ffffff; }
.lifi-ctl-divider i { background: color-mix(in srgb, var(--lifi-text) 14%, transparent); }
.lifi-ctl-avatar { border-color: rgba(255, 255, 255, .55); box-shadow: 0 4px 14px -4px color-mix(in srgb, var(--lifi-accent) 55%, transparent); }
.lifi-ctl-badge, .lifi-ctl-tag { background: color-mix(in srgb, var(--lifi-surface) 55%, transparent); border-color: color-mix(in srgb, var(--lifi-text) 12%, transparent); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .35), var(--lifi-shadow-sm); }
.lifi-ctl-badge.is-ok { background: color-mix(in srgb, var(--lifi-ok) 16%, transparent); border-color: transparent; }
.lifi-ctl-badge.is-warn { background: color-mix(in srgb, var(--lifi-warn) 16%, transparent); border-color: transparent; }
.lifi-ctl-badge.is-danger { background: color-mix(in srgb, var(--lifi-danger) 16%, transparent); border-color: transparent; }
.lifi-ctl-tag.is-accent { background: linear-gradient(180deg, color-mix(in srgb, var(--lifi-accent) 70%, #ffffff), var(--lifi-accent)); color: var(--lifi-on-accent); border-color: transparent; }
.lifi-ctl-statistic b { font-weight: 600; }
/* 反馈 */
.lifi-ctl-alert { background: color-mix(in srgb, var(--lifi-danger) 14%, transparent); border-color: color-mix(in srgb, var(--lifi-danger) 35%, transparent); }
.lifi-ctl-toast { background: color-mix(in srgb, var(--lifi-surface) 78%, transparent); color: var(--lifi-text); }
.lifi-ctl-progress-circle .ring { background: conic-gradient(var(--lifi-accent) 0 72%, color-mix(in srgb, var(--lifi-text) 12%, transparent) 72% 100%); box-shadow: inset 0 0 12px color-mix(in srgb, var(--lifi-accent) 30%, transparent); }
.lifi-ctl-progress-circle .ring b { background: color-mix(in srgb, var(--lifi-surface) 80%, transparent); }
.lifi-ctl-skeleton i { background: linear-gradient(90deg, color-mix(in srgb, var(--lifi-text) 8%, transparent) 25%, color-mix(in srgb, var(--lifi-text) 18%, transparent) 37%, color-mix(in srgb, var(--lifi-text) 8%, transparent) 63%); background-size: 400% 100%; }
.lifi-ctl-empty .ico, .lifi-ctl-error .ico { background: color-mix(in srgb, var(--lifi-accent) 14%, transparent); color: var(--lifi-accent); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .4); }
.lifi-ctl-loading .spin { border-color: color-mix(in srgb, var(--lifi-accent) 22%, transparent); border-top-color: var(--lifi-accent); }
.lifi-ctl-tooltip { color: var(--lifi-text); }
/* 图表：霓虹发光 */
.lifi-ctl-bar-chart, .lifi-ctl-line-chart, .lifi-ctl-area-chart, .lifi-ctl-heatmap { background: color-mix(in srgb, var(--lifi-surface) 46%, transparent); border: 1px solid rgba(255, 255, 255, .35); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .35); }
.lifi-ctl-bar-chart i { background: linear-gradient(180deg, var(--lifi-accent2), var(--lifi-accent)); box-shadow: 0 0 10px color-mix(in srgb, var(--lifi-accent) 30%, transparent); }
.lifi-ctl-bar-chart i.is-accent { background: linear-gradient(180deg, color-mix(in srgb, var(--lifi-accent) 78%, #ffffff), var(--lifi-accent)); }
.lifi-ctl-hbar-chart i { background: linear-gradient(90deg, var(--lifi-accent), var(--lifi-accent2)); box-shadow: 0 0 8px color-mix(in srgb, var(--lifi-accent) 40%, transparent); }
.lifi-ctl-line-chart polyline, .lifi-ctl-area-chart polyline { filter: drop-shadow(0 0 4px color-mix(in srgb, var(--lifi-accent) 55%, transparent)); }
.lifi-ctl-area-chart polygon { fill: color-mix(in srgb, var(--lifi-accent) 30%, transparent); }
.lifi-ctl-pie-chart i, .lifi-ctl-donut-chart i { box-shadow: 0 6px 18px -6px color-mix(in srgb, var(--lifi-accent) 55%, transparent), inset 0 1px 0 rgba(255, 255, 255, .45); }
.lifi-ctl-donut-chart i b { background: color-mix(in srgb, var(--lifi-surface) 85%, transparent); }
.lifi-ctl-heatmap i { border-radius: 4px; box-shadow: inset 0 1px 0 rgba(255, 255, 255, .35); }
.lifi-ctl-gauge .arc { filter: drop-shadow(0 0 5px color-mix(in srgb, var(--lifi-accent) 60%, transparent)); }
.lifi-ctl-sparkline polyline { filter: drop-shadow(0 0 3px color-mix(in srgb, var(--lifi-accent) 55%, transparent)); }
`,
  },

  /* ------------------------------------------------------------------ terminal · 终端风 */
  terminal: {
    blanket: 'font-family: var(--lifi-font-mono);',
    rules: `
/* 按钮：[ 方括号 ] + 透明底 + 主色字，主按钮 = 主色底 */
.lifi-ctl-button, .lifi-ctl-icon-button, .lifi-ctl-fab, .lifi-ctl-button-group, .lifi-ctl-dialog .actions button, .lifi-ctl-empty button, .lifi-ctl-error button, .lifi-ctl-tour div button, .lifi-ctl-alert button, .lifi-ctl-dropdown .trigger { border-radius: 0; background: transparent; border-color: var(--lifi-accent); color: var(--lifi-accent); box-shadow: none; }
.lifi-ctl-button::before { content: '['; opacity: .6; margin-right: -4px; }
.lifi-ctl-button::after { content: ']'; opacity: .6; margin-left: -4px; }
.lifi-ctl-button:hover { background: color-mix(in srgb, var(--lifi-accent) 16%, transparent); }
.lifi-ctl-button.is-primary, .lifi-ctl-icon-button.is-primary, .lifi-ctl-fab.is-primary, .lifi-ctl-dialog .actions button.is-primary, .lifi-ctl-empty button.is-primary, .lifi-ctl-error button.is-primary, .lifi-ctl-tour div button.is-primary { background: var(--lifi-accent); border-color: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-button.is-primary:hover { background: color-mix(in srgb, var(--lifi-accent) 85%, #000000); }
.lifi-ctl-button.is-danger, .lifi-ctl-dialog .actions button.is-danger { border-color: var(--lifi-danger); color: var(--lifi-danger); background: transparent; }
.lifi-ctl-button.is-quiet { border-color: var(--lifi-border); color: var(--lifi-text2); }
.lifi-ctl-button.is-quiet::before, .lifi-ctl-button.is-quiet::after { content: none; }
.lifi-ctl-button[disabled], .lifi-ctl-button.is-disabled { border-color: var(--lifi-border); color: var(--lifi-text3); background: transparent; }
.lifi-ctl-icon-button.is-primary { background: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-link { color: var(--lifi-accent); text-decoration-style: dashed; text-underline-offset: 3px; }
.lifi-ctl-button-group { border-color: var(--lifi-border-strong); }
.lifi-ctl-button-group button { border-right: 1px solid var(--lifi-border); }
.lifi-ctl-button-group button.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); }
/* 输入：透明底 + 虚线提示 */
.lifi-ctl-input, .lifi-ctl-textarea, .lifi-ctl-search, .lifi-ctl-password, .lifi-ctl-tag-input, .lifi-ctl-input-number, .lifi-ctl-stepper, .lifi-ctl-date-picker, .lifi-ctl-time-picker, .lifi-ctl-date-range, .lifi-ctl-select, .lifi-ctl-cascader, .lifi-ctl-tree-select, .lifi-ctl-multi-select, .lifi-ctl-color-picker, .lifi-ctl-autocomplete input, .lifi-ctl-otp i, .lifi-ctl-upload, .lifi-ctl-transfer .side { background: transparent; border-radius: 0; border-color: var(--lifi-border-strong); }
.lifi-ctl-input:focus-visible, .lifi-ctl-textarea:focus-visible { border-color: var(--lifi-accent); box-shadow: var(--lifi-focus-ring); }
.lifi-ctl-input::placeholder, .lifi-ctl-textarea::placeholder { color: var(--lifi-text3); }
.lifi-ctl-otp i.is-active { border-color: var(--lifi-accent); background: color-mix(in srgb, var(--lifi-accent) 12%, transparent); }
.lifi-ctl-color-picker i { border-radius: 0; }
.lifi-ctl-input-number button, .lifi-ctl-stepper button { border-radius: 0; border-left: 1px solid var(--lifi-border); }
/* 滑块 / 进度：字符刻度条 */
.lifi-ctl-slider .track, .lifi-ctl-range-slider .track, .lifi-ctl-progress-linear .track { border-radius: 0; height: 10px; background: repeating-linear-gradient(90deg, color-mix(in srgb, var(--lifi-accent) 22%, transparent) 0 4px, transparent 4px 6px); }
.lifi-ctl-slider .track i, .lifi-ctl-range-slider .track i, .lifi-ctl-progress-linear .track i { border-radius: 0; background: repeating-linear-gradient(90deg, var(--lifi-accent) 0 4px, transparent 4px 6px); }
.lifi-ctl-slider .track b, .lifi-ctl-range-slider .track b { border-radius: 0; width: 10px; height: 18px; margin: -9px 0 0 -5px; border: 1px solid var(--lifi-accent); background: var(--lifi-accent); }
.lifi-ctl-rate { color: var(--lifi-accent); }
/* 选择：全方块 */
.lifi-ctl-radio i, .lifi-ctl-checkbox i { border-radius: 0; border-color: var(--lifi-border-strong); background: transparent; color: var(--lifi-accent); }
.lifi-ctl-radio i.is-on { border-color: var(--lifi-accent); box-shadow: inset 0 0 0 3px var(--lifi-surface), inset 0 0 0 9px var(--lifi-accent); }
.lifi-ctl-checkbox i.is-on, .lifi-ctl-checkbox i.is-half { background: var(--lifi-accent); border-color: var(--lifi-accent); }
.lifi-ctl-switch { border-radius: 0; border: 1px solid var(--lifi-accent); background: transparent; height: 22px; }
.lifi-ctl-switch i { border-radius: 0; background: var(--lifi-accent); }
.lifi-ctl-switch.is-on { background: var(--lifi-accent); }
.lifi-ctl-switch.is-on i { background: var(--lifi-on-accent); }
.lifi-ctl-segmented { border-radius: 0; background: transparent; border-color: var(--lifi-border-strong); }
.lifi-ctl-segmented button { border-radius: 0; color: var(--lifi-text2); }
.lifi-ctl-segmented button.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); box-shadow: none; }
.lifi-ctl-chip { border-radius: 0; background: transparent; border-color: var(--lifi-border-strong); color: var(--lifi-accent); }
.lifi-ctl-chip.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-transfer .arrow { border-radius: 0; background: transparent; border-color: var(--lifi-accent); color: var(--lifi-accent); }
.lifi-ctl-transfer .side { border-radius: 0; }
.lifi-ctl-transfer .side span { border-radius: 0; background: transparent; border: 1px solid var(--lifi-border); }
.lifi-ctl-autocomplete .menu { border-radius: 0; border-color: var(--lifi-accent); box-shadow: none; background: var(--lifi-surface); }
.lifi-ctl-autocomplete .menu span { border-radius: 0; }
.lifi-ctl-autocomplete .menu .is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); }
/* 导航 */
.lifi-ctl-tabs { border-bottom: 1px dashed var(--lifi-border-strong); }
.lifi-ctl-tabs button { border-radius: 0; }
.lifi-ctl-tabs button.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); border-bottom-color: var(--lifi-accent); }
.lifi-ctl-breadcrumb i { color: var(--lifi-accent); opacity: .8; }
.lifi-ctl-pagination button { border-radius: 0; background: transparent; border-color: var(--lifi-border); }
.lifi-ctl-pagination button.is-active { background: var(--lifi-accent); border-color: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-steps i { border-radius: 0; border-color: var(--lifi-border-strong); }
.lifi-ctl-steps .is-done i { background: var(--lifi-accent); border-color: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-menu, .lifi-ctl-sidebar, .lifi-ctl-top-nav, .lifi-ctl-bottom-nav, .lifi-ctl-drawer .panel, .lifi-ctl-dropdown .menu, .lifi-ctl-context-menu { border-radius: 0; background: var(--lifi-surface); border-color: var(--lifi-border-strong); box-shadow: none; }
.lifi-ctl-menu span, .lifi-ctl-sidebar span, .lifi-ctl-top-nav span, .lifi-ctl-dropdown .menu span, .lifi-ctl-context-menu span, .lifi-ctl-bottom-nav span { border-radius: 0; }
.lifi-ctl-menu span.is-active, .lifi-ctl-sidebar span.is-active { background: color-mix(in srgb, var(--lifi-accent) 14%, transparent); color: var(--lifi-accent); }
.lifi-ctl-menu span.is-active::before, .lifi-ctl-sidebar span.is-active::before { content: '> '; }
.lifi-ctl-top-nav span.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-bottom-nav span.is-active { color: var(--lifi-accent); }
.lifi-ctl-dropdown .trigger { border-radius: 0; }
.lifi-ctl-drawer { border-radius: 0; border-color: var(--lifi-border-strong); }
.lifi-ctl-drawer .panel { border-right: 1px solid var(--lifi-accent); }
.lifi-ctl-anchor { border-left: 1px dashed var(--lifi-border-strong); }
.lifi-ctl-anchor span.is-active { color: var(--lifi-accent); }
/* 容器：直角 1px 边 + 主色左侧标 */
.lifi-ctl-card, .lifi-ctl-dialog, .lifi-ctl-bottom-sheet, .lifi-ctl-popover, .lifi-ctl-accordion, .lifi-ctl-list, .lifi-ctl-table, .lifi-ctl-tree, .lifi-ctl-descriptions, .lifi-ctl-empty, .lifi-ctl-error, .lifi-ctl-notification, .lifi-ctl-tour, .lifi-ctl-alert, .lifi-ctl-toast, .lifi-ctl-tooltip { border-radius: 0; border-color: var(--lifi-border); box-shadow: none; background: var(--lifi-surface); }
.lifi-ctl-card, .lifi-ctl-dialog, .lifi-ctl-popover, .lifi-ctl-notification, .lifi-ctl-tour, .lifi-ctl-bottom-sheet { border-left: 2px solid var(--lifi-accent); }
.lifi-ctl-dialog .actions button, .lifi-ctl-empty button, .lifi-ctl-error button, .lifi-ctl-tour div button { border-radius: 0; }
.lifi-ctl-accordion p { border-top: 1px dashed var(--lifi-border); }
.lifi-ctl-bottom-sheet .handle { border-radius: 0; height: 2px; width: 44px; }
.lifi-ctl-bottom-sheet span { border-radius: 0; background: transparent; border: 1px dashed var(--lifi-border); }
.lifi-ctl-list div, .lifi-ctl-descriptions div { border-top: 1px dashed var(--lifi-border); }
.lifi-ctl-table th { background: transparent; border-bottom: 1px dashed var(--lifi-border-strong); color: var(--lifi-accent); }
.lifi-ctl-table td { border-top: 1px dashed var(--lifi-border); }
.lifi-ctl-table em { border-radius: 0; background: transparent; color: var(--lifi-accent); border: 1px solid currentColor; }
.lifi-ctl-timeline div i { border-radius: 0; background: var(--lifi-accent); box-shadow: none; width: 6px; height: 6px; }
.lifi-ctl-timeline div::before { width: 1px; background: var(--lifi-border-strong); }
.lifi-ctl-carousel .slide { border-radius: 0; border: 1px solid var(--lifi-border); background: repeating-linear-gradient(135deg, color-mix(in srgb, var(--lifi-accent) 18%, transparent) 0 6px, transparent 6px 12px); }
.lifi-ctl-carousel .dots i { border-radius: 0; }
.lifi-ctl-divider i { height: 1px; background: repeating-linear-gradient(90deg, var(--lifi-border-strong) 0 6px, transparent 6px 10px); }
.lifi-ctl-avatar { border-radius: 0; border-color: var(--lifi-accent); background: var(--lifi-surface2); }
.lifi-ctl-badge { border-radius: 0; background: transparent; border: 1px solid var(--lifi-accent); color: var(--lifi-accent); }
.lifi-ctl-badge.is-ok { border-color: var(--lifi-ok); color: var(--lifi-ok); }
.lifi-ctl-badge.is-warn { border-color: var(--lifi-warn); color: var(--lifi-warn); }
.lifi-ctl-badge.is-danger { border-color: var(--lifi-danger); color: var(--lifi-danger); }
.lifi-ctl-tag { border-radius: 0; background: transparent; border: 1px solid var(--lifi-border-strong); color: var(--lifi-text2); }
.lifi-ctl-tag.is-accent { background: transparent; border-color: var(--lifi-accent); color: var(--lifi-accent); }
.lifi-ctl-statistic b { font-weight: 700; }
/* 反馈 */
.lifi-ctl-alert { background: transparent; border: 1px solid var(--lifi-danger); border-left-width: 2px; }
.lifi-ctl-alert span { color: var(--lifi-text); }
.lifi-ctl-toast { background: var(--lifi-accent); color: var(--lifi-on-accent); border-color: var(--lifi-accent); }
.lifi-ctl-toast.is-error { background: var(--lifi-danger); color: #ffffff; }
.lifi-ctl-progress-linear .track { height: 10px; }
.lifi-ctl-progress-circle .ring { background: conic-gradient(var(--lifi-accent) 0 72%, transparent 72% 100%); border: 1px dashed var(--lifi-border-strong); }
.lifi-ctl-progress-circle .ring b { border: 1px solid var(--lifi-border); border-radius: 0; background: var(--lifi-surface); }
.lifi-ctl-skeleton i { border-radius: 0; height: 10px; background: repeating-linear-gradient(90deg, var(--lifi-surface2) 0 8px, transparent 8px 12px); animation: none; }
.lifi-ctl-empty .ico, .lifi-ctl-error .ico { border-radius: 0; border: 1px solid var(--lifi-border-strong); background: transparent; }
.lifi-ctl-loading .spin { border-radius: 0; border: 2px solid var(--lifi-border); border-top-color: var(--lifi-accent); animation-duration: .6s; }
.lifi-ctl-tooltip { border-radius: 0; border: 1px solid var(--lifi-accent); background: var(--lifi-surface); color: var(--lifi-accent); }
/* 图表：字符画 */
.lifi-ctl-bar-chart, .lifi-ctl-line-chart, .lifi-ctl-area-chart, .lifi-ctl-heatmap { border: 1px dashed var(--lifi-border-strong); border-radius: 0; background: transparent; }
.lifi-ctl-bar-chart i, .lifi-ctl-bar-chart i.is-accent { border-radius: 0; background: repeating-linear-gradient(180deg, var(--lifi-accent) 0 4px, transparent 4px 6px); }
.lifi-ctl-hbar-chart i { border-radius: 0; height: 10px; background: repeating-linear-gradient(90deg, var(--lifi-accent) 0 5px, transparent 5px 7px); }
.lifi-ctl-line-chart polyline, .lifi-ctl-area-chart polyline { stroke-linejoin: miter; }
.lifi-ctl-area-chart polygon { fill: repeating-linear-gradient(135deg, color-mix(in srgb, var(--lifi-accent) 35%, transparent) 0 4px, transparent 4px 8px); fill: color-mix(in srgb, var(--lifi-accent) 22%, transparent); }
.lifi-ctl-pie-chart i, .lifi-ctl-donut-chart i, .lifi-ctl-donut-chart i b { border-radius: 0; }
.lifi-ctl-pie-chart i { background: conic-gradient(var(--lifi-accent) 0 62%, var(--lifi-accent2) 62% 86%, var(--lifi-border-strong) 86% 100%); }
.lifi-ctl-donut-chart i { background: conic-gradient(var(--lifi-accent) 0 60%, var(--lifi-accent2) 60% 80%, var(--lifi-border-strong) 80% 100%); }
.lifi-ctl-heatmap i { border-radius: 0; border: 1px solid color-mix(in srgb, var(--lifi-accent) 35%, transparent); background: transparent; }
.lifi-ctl-heatmap .l1, .lifi-ctl-heatmap .l2, .lifi-ctl-heatmap .l3, .lifi-ctl-heatmap .l4, .lifi-ctl-heatmap .l5 { background: var(--lifi-accent); }
.lifi-ctl-gauge path { stroke-linecap: butt; stroke-width: 8; }
.lifi-ctl-sparkline polyline { stroke-linejoin: miter; stroke-linecap: square; }
`,
  },

  /* ------------------------------------------------------------------ pixel · 像素风 */
  pixel: {
    blanket: 'border-radius: 0;',
    rules: `
/* 按钮：2px 描边 + 3px 阶梯投影，按下位移一格 */
.lifi-ctl-button, .lifi-ctl-icon-button, .lifi-ctl-fab, .lifi-ctl-button-group, .lifi-ctl-dialog .actions button, .lifi-ctl-empty button, .lifi-ctl-error button, .lifi-ctl-tour div button, .lifi-ctl-alert button, .lifi-ctl-dropdown .trigger { border-width: 2px; border-color: var(--lifi-border-strong); border-radius: 0; box-shadow: 3px 3px 0 var(--lifi-border-strong); }
.lifi-ctl-button, .lifi-ctl-icon-button, .lifi-ctl-fab, .lifi-ctl-dialog .actions button, .lifi-ctl-empty button, .lifi-ctl-tour div button { background: var(--lifi-surface); }
.lifi-ctl-button:hover, .lifi-ctl-icon-button:hover, .lifi-ctl-fab:hover { background: var(--lifi-surface2); }
.lifi-ctl-button:active, .lifi-ctl-icon-button:active, .lifi-ctl-fab:active, .lifi-ctl-dialog .actions button:active, .lifi-ctl-empty button:active, .lifi-ctl-tour div button:active { transform: translate(3px, 3px); box-shadow: 0 0 0 var(--lifi-border-strong); }
.lifi-ctl-button.is-primary, .lifi-ctl-icon-button.is-primary, .lifi-ctl-fab.is-primary, .lifi-ctl-dialog .actions button.is-primary, .lifi-ctl-empty button.is-primary, .lifi-ctl-tour div button.is-primary { background: var(--lifi-accent); border-color: var(--lifi-border-strong); color: var(--lifi-on-accent); box-shadow: 3px 3px 0 var(--lifi-border-strong); }
.lifi-ctl-button.is-primary:hover { background: color-mix(in srgb, var(--lifi-accent) 88%, #000000); }
.lifi-ctl-button.is-danger { background: var(--lifi-danger-bg); color: var(--lifi-danger); border-color: var(--lifi-danger); }
.lifi-ctl-button.is-quiet { background: transparent; border-color: transparent; box-shadow: none; color: var(--lifi-text2); }
.lifi-ctl-button.is-quiet:active { transform: none; }
.lifi-ctl-button[disabled], .lifi-ctl-button.is-disabled { box-shadow: 3px 3px 0 var(--lifi-border); border-color: var(--lifi-border); }
.lifi-ctl-link { color: var(--lifi-accent); text-decoration-style: dotted; text-decoration-thickness: 2px; text-underline-offset: 4px; }
.lifi-ctl-button-group button { border-right-width: 2px; border-right-color: var(--lifi-border-strong); }
.lifi-ctl-button-group button.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); }
/* 输入：粗描边 + 内阶梯阴影 */
.lifi-ctl-input, .lifi-ctl-textarea, .lifi-ctl-search, .lifi-ctl-password, .lifi-ctl-tag-input, .lifi-ctl-input-number, .lifi-ctl-stepper, .lifi-ctl-date-picker, .lifi-ctl-time-picker, .lifi-ctl-date-range, .lifi-ctl-select, .lifi-ctl-cascader, .lifi-ctl-tree-select, .lifi-ctl-multi-select, .lifi-ctl-color-picker, .lifi-ctl-autocomplete input, .lifi-ctl-otp i, .lifi-ctl-upload, .lifi-ctl-transfer .side { border-width: 2px; border-color: var(--lifi-border-strong); box-shadow: inset 2px 2px 0 color-mix(in srgb, var(--lifi-border-strong) 18%, transparent); }
.lifi-ctl-input:focus-visible, .lifi-ctl-textarea:focus-visible { box-shadow: inset 2px 2px 0 color-mix(in srgb, var(--lifi-accent) 30%, transparent); border-color: var(--lifi-accent); }
.lifi-ctl-otp i.is-active { border-color: var(--lifi-accent); box-shadow: inset 2px 2px 0 color-mix(in srgb, var(--lifi-accent) 35%, transparent); }
.lifi-ctl-color-picker i { border-radius: 0; }
.lifi-ctl-upload { border-style: dashed; }
.lifi-ctl-input-number button, .lifi-ctl-stepper button { border-left-width: 2px; border-left-color: var(--lifi-border-strong); box-shadow: none; }
/* 滑块 / 进度：血条 */
.lifi-ctl-slider .track, .lifi-ctl-range-slider .track, .lifi-ctl-progress-linear .track { height: 10px; border-radius: 0; border: 2px solid var(--lifi-border-strong); background: var(--lifi-surface2); }
.lifi-ctl-slider .track i, .lifi-ctl-range-slider .track i, .lifi-ctl-progress-linear .track i { border-radius: 0; background: var(--lifi-accent); }
.lifi-ctl-slider .track b, .lifi-ctl-range-slider .track b { width: 18px; height: 18px; margin: -11px 0 0 -11px; border-radius: 0; border: 2px solid var(--lifi-border-strong); background: var(--lifi-accent); box-shadow: 2px 2px 0 var(--lifi-border-strong); }
.lifi-ctl-rate .is-off { color: var(--lifi-border); opacity: 1; }
/* 选择：方块 */
.lifi-ctl-radio i, .lifi-ctl-checkbox i { border-width: 2px; border-color: var(--lifi-border-strong); border-radius: 0; background: var(--lifi-surface); }
.lifi-ctl-radio i.is-on { border-color: var(--lifi-border-strong); box-shadow: inset 0 0 0 2px var(--lifi-surface), inset 0 0 0 8px var(--lifi-accent); }
.lifi-ctl-checkbox i.is-on, .lifi-ctl-checkbox i.is-half { background: var(--lifi-accent); border-color: var(--lifi-border-strong); }
.lifi-ctl-switch { width: 46px; height: 24px; border-radius: 0; border: 2px solid var(--lifi-border-strong); background: var(--lifi-surface2); }
.lifi-ctl-switch i { width: 18px; height: 18px; border-radius: 0; background: var(--lifi-border-strong); }
.lifi-ctl-switch.is-on { background: var(--lifi-accent); }
.lifi-ctl-switch.is-on i { transform: translateX(22px); background: var(--lifi-border-strong); }
.lifi-ctl-segmented { border-width: 2px; border-color: var(--lifi-border-strong); border-radius: 0; background: var(--lifi-surface2); }
.lifi-ctl-segmented button { border-radius: 0; }
.lifi-ctl-segmented button.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); box-shadow: none; }
.lifi-ctl-chip { border-radius: 0; border-width: 2px; border-color: var(--lifi-border-strong); background: var(--lifi-surface); }
.lifi-ctl-chip.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); border-color: var(--lifi-border-strong); }
.lifi-ctl-transfer .arrow { border-radius: 0; border-width: 2px; border-color: var(--lifi-border-strong); background: var(--lifi-accent); color: var(--lifi-on-accent); box-shadow: 2px 2px 0 var(--lifi-border-strong); }
.lifi-ctl-transfer .side span { border-radius: 0; }
.lifi-ctl-autocomplete .menu { border-width: 2px; border-color: var(--lifi-border-strong); box-shadow: 3px 3px 0 var(--lifi-border-strong); }
.lifi-ctl-autocomplete .menu span { border-radius: 0; }
.lifi-ctl-autocomplete .menu .is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); }
/* 导航 */
.lifi-ctl-tabs { border-bottom: 2px solid var(--lifi-border-strong); }
.lifi-ctl-tabs button { border-bottom-width: 3px; }
.lifi-ctl-tabs button.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); border-bottom-color: var(--lifi-border-strong); }
.lifi-ctl-pagination button { border-width: 2px; border-color: var(--lifi-border-strong); box-shadow: 2px 2px 0 var(--lifi-border-strong); }
.lifi-ctl-pagination button.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-steps i { border-width: 2px; border-color: var(--lifi-border-strong); }
.lifi-ctl-steps .is-done i { background: var(--lifi-accent); color: var(--lifi-on-accent); border-color: var(--lifi-border-strong); }
.lifi-ctl-menu, .lifi-ctl-sidebar, .lifi-ctl-top-nav, .lifi-ctl-bottom-nav, .lifi-ctl-drawer .panel, .lifi-ctl-dropdown .trigger, .lifi-ctl-dropdown .menu, .lifi-ctl-context-menu { border-width: 2px; border-color: var(--lifi-border-strong); box-shadow: 3px 3px 0 var(--lifi-border-strong); }
.lifi-ctl-menu span.is-active, .lifi-ctl-sidebar span.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-top-nav span.is-active { background: var(--lifi-accent); color: var(--lifi-on-accent); }
.lifi-ctl-bottom-nav span.is-active { color: var(--lifi-accent); }
.lifi-ctl-top-nav span, .lifi-ctl-bottom-nav span { border-radius: 0; }
.lifi-ctl-drawer { border-width: 2px; border-color: var(--lifi-border-strong); }
.lifi-ctl-drawer .panel { border-right-width: 2px; border-right-color: var(--lifi-border-strong); }
.lifi-ctl-anchor { border-left: 2px solid var(--lifi-border-strong); }
.lifi-ctl-anchor span.is-active { color: var(--lifi-accent); }
/* 容器：4px 阶梯投影 */
.lifi-ctl-card, .lifi-ctl-dialog, .lifi-ctl-bottom-sheet, .lifi-ctl-popover, .lifi-ctl-accordion, .lifi-ctl-list, .lifi-ctl-table, .lifi-ctl-tree, .lifi-ctl-descriptions, .lifi-ctl-empty, .lifi-ctl-error, .lifi-ctl-notification, .lifi-ctl-tour, .lifi-ctl-alert, .lifi-ctl-toast, .lifi-ctl-tooltip, .lifi-ctl-carousel .slide { border-width: 2px; border-color: var(--lifi-border-strong); box-shadow: 4px 4px 0 var(--lifi-border-strong); }
.lifi-ctl-dialog .actions button, .lifi-ctl-empty button, .lifi-ctl-error button, .lifi-ctl-tour div button { border-width: 2px; box-shadow: 2px 2px 0 var(--lifi-border-strong); }
.lifi-ctl-accordion p { border-top: 2px solid var(--lifi-border); }
.lifi-ctl-bottom-sheet .handle { width: 48px; height: 6px; border-radius: 0; background: var(--lifi-border-strong); opacity: 1; }
.lifi-ctl-bottom-sheet span { border: 2px solid var(--lifi-border); }
.lifi-ctl-list div, .lifi-ctl-descriptions div, .lifi-ctl-table td { border-top: 2px solid var(--lifi-border); }
.lifi-ctl-table th { border-bottom: 2px solid var(--lifi-border-strong); background: var(--lifi-surface2); }
.lifi-ctl-table em { border: 1px solid currentColor; }
.lifi-ctl-timeline div i { width: 10px; height: 10px; border: 2px solid var(--lifi-border-strong); background: var(--lifi-accent); }
.lifi-ctl-timeline div::before { width: 2px; left: 4px; top: 16px; background: var(--lifi-border-strong); }
.lifi-ctl-carousel .slide { background: var(--lifi-surface2); }
.lifi-ctl-carousel .dots i { width: 8px; height: 8px; opacity: .55; }
.lifi-ctl-carousel .dots i.is-active { width: 14px; }
.lifi-ctl-divider i { height: 2px; background: repeating-linear-gradient(90deg, var(--lifi-border-strong) 0 6px, transparent 6px 10px); }
.lifi-ctl-avatar { border-width: 2px; border-color: var(--lifi-border-strong); box-shadow: 2px 2px 0 var(--lifi-border-strong); }
.lifi-ctl-badge { border: 2px solid currentColor; background: var(--lifi-surface2); }
.lifi-ctl-tag { border: 2px solid var(--lifi-border-strong); background: var(--lifi-surface); }
.lifi-ctl-tag.is-accent { border-color: var(--lifi-accent); color: var(--lifi-accent); }
.lifi-ctl-statistic b { font-weight: 800; }
/* 反馈 */
.lifi-ctl-alert { background: var(--lifi-danger-bg); border-color: var(--lifi-danger); }
.lifi-ctl-alert button { border-width: 2px; }
.lifi-ctl-toast { background: var(--lifi-text); color: var(--lifi-bg); border-color: var(--lifi-border-strong); }
.lifi-ctl-progress-linear span { font-variant-numeric: tabular-nums; }
.lifi-ctl-progress-circle .ring { background: conic-gradient(var(--lifi-accent) 0 72%, var(--lifi-surface2) 72% 100%); }
.lifi-ctl-progress-circle .ring b { border: 2px solid var(--lifi-border-strong); }
.lifi-ctl-skeleton i { height: 14px; animation-timing-function: steps(4, end); background: linear-gradient(90deg, var(--lifi-surface2) 25%, var(--lifi-border) 37%, var(--lifi-surface2) 63%); background-size: 400% 100%; }
.lifi-ctl-empty .ico, .lifi-ctl-error .ico { border: 2px solid var(--lifi-border-strong); background: var(--lifi-surface2); }
.lifi-ctl-tooltip { border-width: 2px; border-color: var(--lifi-border-strong); background: var(--lifi-text); color: var(--lifi-bg); }
/* 图表：粗描边 + 阶梯色块 */
.lifi-ctl-bar-chart, .lifi-ctl-line-chart, .lifi-ctl-area-chart, .lifi-ctl-heatmap { border-width: 2px; border-color: var(--lifi-border-strong); box-shadow: 3px 3px 0 var(--lifi-border-strong); background: var(--lifi-surface2); }
.lifi-ctl-bar-chart i.is-accent { background: var(--lifi-accent); }
.lifi-ctl-hbar-chart i { height: 12px; border: 2px solid var(--lifi-border-strong); }
.lifi-ctl-line-chart polyline, .lifi-ctl-area-chart polyline { stroke-width: 3; stroke-linejoin: miter; stroke-linecap: square; }
.lifi-ctl-line-chart circle { stroke: var(--lifi-border-strong); stroke-width: 2; }
.lifi-ctl-pie-chart i { border: 2px solid var(--lifi-border-strong); background: conic-gradient(var(--lifi-accent) 0 62%, var(--lifi-accent2) 62% 86%, var(--lifi-border-strong) 86% 100%); }
.lifi-ctl-donut-chart i { border: 2px solid var(--lifi-border-strong); background: conic-gradient(var(--lifi-accent) 0 60%, var(--lifi-accent2) 60% 80%, var(--lifi-border-strong) 80% 100%); }
.lifi-ctl-donut-chart i b { border: 2px solid var(--lifi-border-strong); background: var(--lifi-surface2); }
.lifi-ctl-heatmap i { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--lifi-border-strong) 45%, transparent); }
.lifi-ctl-gauge path { stroke-linecap: butt; stroke-width: 12; }
.lifi-ctl-sparkline polyline { stroke-width: 2.6; stroke-linejoin: miter; stroke-linecap: square; }
`,
  },
}

/* 组装：每套 = blanket（全控件）+ rules */
var CRAFT_THEME_CTRL_CSS = {}
;(function () {
  var all = craftCtlAllSel()
  for (var id in CRAFT_THEME_ADAPTER_DEFS) {
    if (!Object.prototype.hasOwnProperty.call(CRAFT_THEME_ADAPTER_DEFS, id)) continue
    var def = CRAFT_THEME_ADAPTER_DEFS[id]
    CRAFT_THEME_CTRL_CSS[id] = '/* ' + id + ' · all controls */\n' + all + ' { ' + def.blanket + ' }\n' + def.rules
  }
})()

/* ============================================================================
 * 2. 主题预览小样适配层（工坊「主题」页的小组件：.lifi-s-*）
 * ========================================================================== */

var CRAFT_THEME_PREVIEW_CSS = {
  modern: `
.lifi-s-btn.is-primary { background: linear-gradient(180deg, color-mix(in srgb, var(--lifi-accent) 86%, #ffffff), var(--lifi-accent)); border-color: color-mix(in srgb, var(--lifi-accent) 88%, #000000); }
.lifi-s-card { border-color: color-mix(in srgb, var(--lifi-border) 70%, var(--lifi-border-strong)); }
.lifi-s-switch[aria-checked='true'] { background: linear-gradient(90deg, var(--lifi-accent), color-mix(in srgb, var(--lifi-accent) 70%, var(--lifi-accent2))); }
`,
  minimal: `
.lifi-s-btn, .lifi-s-card, .lifi-s-confirm, .lifi-s-toast, .lifi-s-seg, .lifi-s-switch, .lifi-s-empty, .lifi-s-alert { box-shadow: none; }
.lifi-s-btn { border-radius: 0; border-width: 1px; border-color: var(--lifi-text); background: transparent; color: var(--lifi-text); }
.lifi-s-btn.is-primary { background: var(--lifi-text); border-color: var(--lifi-text); color: var(--lifi-bg); }
.lifi-s-btn.is-quiet { border-color: transparent; }
.lifi-s-card { border-width: 1px; border-radius: 0; background: var(--lifi-bg); }
.lifi-s-input { background: transparent; border-width: 1px; border-color: var(--lifi-border-strong); border-radius: 0; }
.lifi-s-badge { border-radius: 0; background: transparent; border: 1px solid currentColor; }
.lifi-s-switch { border-radius: 0; width: 36px; height: 18px; }
.lifi-s-switch i { border-radius: 0; width: 12px; height: 12px; }
.lifi-s-switch[aria-checked='true'] { background: var(--lifi-text); }
.lifi-s-switch[aria-checked='true'] i { transform: translateX(18px); }
.lifi-s-seg { border-radius: 0; background: transparent; border-color: var(--lifi-border-strong); }
.lifi-s-seg-item { border-radius: 0; }
.lifi-s-seg-item[aria-pressed='true'] { background: var(--lifi-text); color: var(--lifi-bg); box-shadow: none; }
.lifi-s-skel i { border-radius: 0; animation: none; background: var(--lifi-surface2); }
.lifi-s-empty .lifi-s-empty-ico { border-radius: 0; }
.lifi-s-toast { border-radius: 0; }
`,
  retro: `
.lifi-s-btn, .lifi-s-card, .lifi-s-confirm, .lifi-s-toast, .lifi-s-seg { border-width: 2px; border-color: var(--lifi-border-strong); box-shadow: 3px 3px 0 var(--lifi-border-strong); border-radius: 3px; }
.lifi-s-btn:hover { transform: translate(-1px, -1px); box-shadow: 4px 4px 0 var(--lifi-border-strong); }
.lifi-s-btn:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 var(--lifi-border-strong); }
.lifi-s-btn.is-primary { background: var(--lifi-accent); color: var(--lifi-on-accent); border-color: var(--lifi-border-strong); }
.lifi-s-input { border-width: 1.5px; border-color: var(--lifi-border-strong); box-shadow: inset 1.5px 1.5px 0 color-mix(in srgb, var(--lifi-border-strong) 22%, transparent); }
.lifi-s-switch { border: 1.5px solid var(--lifi-border-strong); border-radius: 3px; }
.lifi-s-switch i { border-radius: 2px; }
.lifi-s-badge { border-radius: 2px; border: 1.5px solid currentColor; background: var(--lifi-surface); }
.lifi-s-empty .lifi-s-empty-ico { border-radius: 2px; border: 1.5px solid var(--lifi-border-strong); }
.lifi-s-alert { border-width: 1.5px; border-color: var(--lifi-danger); }
.lifi-s-skel i { border-radius: 2px; animation: none; background: var(--lifi-surface2); }
.lifi-s-seg-item[aria-pressed='true'] { background: var(--lifi-accent); color: var(--lifi-on-accent); }
`,
  glass: `
.lifi-s-card, .lifi-s-confirm, .lifi-s-toast, .lifi-s-btn, .lifi-s-seg { background-color: color-mix(in srgb, var(--lifi-surface) 62%, transparent); border-color: rgba(255, 255, 255, .45); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .45), var(--lifi-shadow-md); }
.lifi-s-btn { box-shadow: inset 0 1px 0 rgba(255, 255, 255, .4), var(--lifi-shadow-sm); }
.lifi-s-btn.is-primary { background: linear-gradient(180deg, color-mix(in srgb, var(--lifi-accent) 74%, #ffffff), var(--lifi-accent)); border-color: color-mix(in srgb, var(--lifi-accent) 80%, #ffffff); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .45), 0 6px 16px -6px color-mix(in srgb, var(--lifi-accent) 60%, transparent); }
.lifi-s-input { background: color-mix(in srgb, var(--lifi-surface) 48%, transparent); box-shadow: inset 0 1px 2px rgba(15, 23, 42, .08); }
.lifi-s-switch[aria-checked='true'] { background: linear-gradient(90deg, var(--lifi-accent), var(--lifi-accent2)); }
.lifi-s-seg { background: color-mix(in srgb, var(--lifi-text) 8%, transparent); }
.lifi-s-seg-item[aria-pressed='true'] { background: color-mix(in srgb, var(--lifi-surface) 85%, transparent); }
.lifi-s-badge { background: color-mix(in srgb, var(--lifi-surface) 55%, transparent); border: 1px solid color-mix(in srgb, var(--lifi-text) 12%, transparent); }
.lifi-s-empty { background: color-mix(in srgb, var(--lifi-surface) 45%, transparent); }
`,
  terminal: `
.lifi-s-btn, .lifi-s-card, .lifi-s-confirm, .lifi-s-toast, .lifi-s-seg, .lifi-s-empty, .lifi-s-alert, .lifi-s-input, .lifi-s-badge { border-radius: 0; box-shadow: none; background: var(--lifi-surface); border-color: var(--lifi-border-strong); }
.lifi-s-btn { background: transparent; border-color: var(--lifi-accent); color: var(--lifi-accent); }
.lifi-s-btn.is-primary { background: var(--lifi-accent); color: var(--lifi-on-accent); border-color: var(--lifi-accent); }
.lifi-s-card, .lifi-s-confirm, .lifi-s-alert { border-left: 2px solid var(--lifi-accent); }
.lifi-s-input { background: transparent; border-color: var(--lifi-border); }
.lifi-s-switch { border-radius: 0; }
.lifi-s-switch i { border-radius: 0; }
.lifi-s-seg-item { border-radius: 0; }
.lifi-s-seg-item[aria-pressed='true'] { background: var(--lifi-accent); color: var(--lifi-on-accent); box-shadow: none; }
.lifi-s-badge { border-radius: 0; background: transparent; border: 1px solid currentColor; }
.lifi-s-skel i { border-radius: 0; animation-duration: .5s; }
.lifi-s-toast { background: var(--lifi-accent); color: var(--lifi-on-accent); }
`,
  pixel: `
.lifi-s-btn, .lifi-s-card, .lifi-s-confirm, .lifi-s-toast, .lifi-s-seg, .lifi-s-empty, .lifi-s-alert { border-width: 2px; border-color: var(--lifi-border-strong); border-radius: 0; box-shadow: 3px 3px 0 var(--lifi-border-strong); }
.lifi-s-btn { box-shadow: 3px 3px 0 var(--lifi-border-strong); }
.lifi-s-btn:active { transform: translate(3px, 3px); box-shadow: none; }
.lifi-s-btn.is-primary { background: var(--lifi-accent); color: var(--lifi-on-accent); border-color: var(--lifi-border-strong); box-shadow: 3px 3px 0 var(--lifi-border-strong); }
.lifi-s-card { box-shadow: 4px 4px 0 var(--lifi-border-strong); }
.lifi-s-input { border-width: 2px; border-color: var(--lifi-border-strong); border-radius: 0; }
.lifi-s-switch { width: 46px; height: 24px; border-radius: 0; border: 2px solid var(--lifi-border-strong); background: var(--lifi-surface2); }
.lifi-s-switch i { width: 18px; height: 18px; border-radius: 0; background: var(--lifi-border-strong); }
.lifi-s-switch[aria-checked='true'] { background: var(--lifi-accent); }
.lifi-s-switch[aria-checked='true'] i { transform: translateX(22px); }
.lifi-s-seg { background: var(--lifi-surface2); }
.lifi-s-seg-item { border-radius: 0; }
.lifi-s-seg-item[aria-pressed='true'] { background: var(--lifi-accent); color: var(--lifi-on-accent); box-shadow: none; }
.lifi-s-badge { border-radius: 0; border: 2px solid currentColor; }
.lifi-s-skel i { border-radius: 0; animation-timing-function: steps(4, end); }
.lifi-s-toast { background: var(--lifi-text); color: var(--lifi-bg); }
`,
}

/** 某主题的控件适配层 CSS（带作用域）；未知主题返回空串。 */
function craftThemeControlsCss(styleId, scope) {
  var css = CRAFT_THEME_CTRL_CSS[styleId]
  if (!css) return ''
  return craftScopeCss(css, scope || '')
}

/** 某主题的预览小样适配层 CSS（带作用域）；未知主题返回空串。 */
function craftThemePreviewCss(styleId, scope) {
  var css = CRAFT_THEME_PREVIEW_CSS[styleId]
  if (!css) return ''
  return craftScopeCss(css, scope || '')
}