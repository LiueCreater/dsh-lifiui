/**
 * dsh-lifiui — 控件目录（单一真源）
 *
 * 7 组 80 个控件。每个控件：
 *   id / name / en / group / usage（用户目标）/ desc（一句话说明）
 *   framed        有框控件：完全自定义时可设底色（bgColor）与背景图（bgImage）
 *   imageCapable  可使用图片的控件：完全自定义时可上传裁剪图片（image）
 *   allowBgImage  是否允许背景图（图表类不开）
 *   depth         'full' = 完整状态演示；'basic' = 基础预览
 *   html          预览与接入范本的 HTML 片段（用 lifi-ctl / lifi-ctl-<id> 类名，颜色/圆角全部走 --lifi-*）
 *
 * 该文件被 Node（build / tools / scaffold）与浏览器（经 build 写入 DATA.controls）共用，保持纯数据。
 */

export const CONTROL_GROUPS = [
  { id: 'action', name: '操作', en: 'Action', desc: '触发动作的入口：按钮、图标按钮、链接与按钮组。' },
  { id: 'input', name: '输入', en: 'Input', desc: '收集文字、数字、日期、文件等输入。' },
  { id: 'selection', name: '选择', en: 'Selection', desc: '在若干选项中单选、多选或切换开关。' },
  { id: 'navigation', name: '导航', en: 'Navigation', desc: '在页面、层级与视图之间移动。' },
  { id: 'container', name: '容器与展示', en: 'Container', desc: '组织内容、承载信息的数据展示容器。' },
  { id: 'feedback', name: '反馈', en: 'Feedback', desc: '进度、结果提示、空/错/加载等状态反馈。' },
  { id: 'chart', name: '图表', en: 'Chart', desc: '用图形表达数值、趋势与占比（只开放通用外观项，不做背景图）。' },
]

const RAW = [
  /* ------------------------------ action 操作 ------------------------------ */
  {
    id: 'button', name: '按钮', en: 'Button', group: 'action', usage: '立即执行一个操作',
    desc: '最常用的操作入口；主按钮 / 次按钮 / 危险按钮 / 禁用四态。', framed: true, depth: 'full',
    html: `<div class="lifi-ctl-row"><button class="lifi-ctl lifi-ctl-button is-primary" type="button">保存更改</button><button class="lifi-ctl lifi-ctl-button" type="button">预览摘要</button><button class="lifi-ctl lifi-ctl-button is-danger" type="button">清空记录</button><button class="lifi-ctl lifi-ctl-button" type="button" disabled>已停用</button></div>`,
  },
  {
    id: 'icon-button', name: '图标按钮', en: 'Icon Button', group: 'action', usage: '执行只有图标的操作（添加、设置、删除）',
    desc: '只有图标的小按钮；必须有 aria-label，可换成自定义图标图片。', framed: true, imageCapable: true,
    html: `<div class="lifi-ctl-row"><button class="lifi-ctl lifi-ctl-icon-button" type="button" aria-label="添加">＋<i class="lifi-ctl-img" aria-hidden="true"></i></button><button class="lifi-ctl lifi-ctl-icon-button is-primary" type="button" aria-label="设置">⚙<i class="lifi-ctl-img" aria-hidden="true"></i></button><button class="lifi-ctl lifi-ctl-icon-button is-quiet" type="button" aria-label="更多">⋯<i class="lifi-ctl-img" aria-hidden="true"></i></button></div>`,
  },
  {
    id: 'link', name: '链接', en: 'Link', group: 'action', usage: '跳转到另一个页面或位置',
    desc: '行内文字链接，主色文字 + 下划线或箭头。', framed: false,
    html: `<div class="lifi-ctl-row"><a class="lifi-ctl lifi-ctl-link" href="#">查看详情 →</a><a class="lifi-ctl lifi-ctl-link is-muted" href="#">帮助文档</a></div>`,
  },
  {
    id: 'fab', name: '悬浮按钮', en: 'FAB', group: 'action', usage: '页面主操作的悬浮入口',
    desc: '浮在内容之上的圆形/胶囊主操作按钮。', framed: true,
    html: `<div class="lifi-ctl-row"><button class="lifi-ctl lifi-ctl-fab is-primary" type="button">＋ 新建</button><button class="lifi-ctl lifi-ctl-fab" type="button" aria-label="添加">＋</button></div>`,
  },
  {
    id: 'button-group', name: '按钮组', en: 'Button Group', group: 'action', usage: '把一组相关操作并排放在一起',
    desc: '相邻按钮共用边框，常用于切换粒度或合并操作。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-button-group"><button class="is-active" type="button">日</button><button type="button">周</button><button type="button">月</button></div>`,
  },

  /* ------------------------------ input 输入 ------------------------------ */
  {
    id: 'input', name: '输入框', en: 'Input', group: 'input', usage: '输入文字',
    desc: '单行文本输入，带 focus 环与占位符。', framed: true, depth: 'full',
    html: `<input class="lifi-ctl lifi-ctl-input" type="text" value="今天要看的三件事" aria-label="摘要标题" placeholder="请输入">`,
  },
  {
    id: 'textarea', name: '多行文本框', en: 'Textarea', group: 'input', usage: '输入较长的文字',
    desc: '多行文本输入，可拖拽改高；保留用户输入。', framed: true, depth: 'full',
    html: `<textarea class="lifi-ctl lifi-ctl-textarea" rows="2" aria-label="备注" placeholder="写点备注…">每天早晨把待办、日程和天气合成一条摘要发给你。</textarea>`,
  },
  {
    id: 'input-number', name: '数字输入框', en: 'Input Number', group: 'input', usage: '输入数字或调整数量',
    desc: '带 −/＋ 的数字输入，可设最小值/最大值/步长。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-input-number"><button type="button" aria-label="减少">−</button><input type="text" value="12" aria-label="数量"><button type="button" aria-label="增加">＋</button></div>`,
  },
  {
    id: 'stepper', name: '步进器', en: 'Stepper', group: 'input', usage: '按固定步长增减数值',
    desc: '点 + / − 逐级调整，显示当前值与范围。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-stepper"><button type="button" aria-label="减少">−</button><span class="lifi-ctl-val">2</span><span class="lifi-ctl-sub">/ 5 项</span><button type="button" aria-label="增加">＋</button></div>`,
  },
  {
    id: 'search', name: '搜索框', en: 'Search', group: 'input', usage: '在列表或页面内搜索',
    desc: '带搜索图标的输入框，回车触发搜索。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-search"><span class="lifi-ctl-ico" aria-hidden="true">⌕</span><input type="text" placeholder="搜索插件、控件…" aria-label="搜索"></div>`,
  },
  {
    id: 'password', name: '密码框', en: 'Password', group: 'input', usage: '输入密码或密钥',
    desc: '输入内容以圆点隐藏，可切换显示。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-password"><input type="password" value="secret-key" aria-label="密钥"><button type="button">显示</button></div>`,
  },
  {
    id: 'otp', name: '验证码输入', en: 'OTP Input', group: 'input', usage: '输入一次性验证码',
    desc: '6 位分格输入，已输入位高亮，当前位有 focus 环。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-otp" role="group" aria-label="验证码"><i>4</i><i>8</i><i>1</i><i class="is-active"></i><i></i><i></i></div>`,
  },
  {
    id: 'tag-input', name: '标签输入', en: 'Tag Input', group: 'input', usage: '输入多个标签/关键词',
    desc: '回车或逗号生成一个标签，点 × 删除。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-tag-input"><span class="lifi-ctl-tag">设计 ×</span><span class="lifi-ctl-tag">前端 ×</span><input type="text" placeholder="添加标签" aria-label="添加标签"></div>`,
  },
  {
    id: 'slider', name: '滑块', en: 'Slider', group: 'input', usage: '拖动调整数值',
    desc: '单值滑块：轨道 + 已选区 + 滑块 + 当前值。', framed: false,
    html: `<div class="lifi-ctl lifi-ctl-slider"><div class="track"><i style="width:62%"></i><b style="left:62%"></b></div><span>62</span></div>`,
  },
  {
    id: 'range-slider', name: '拖动进度条', en: 'Range Slider', group: 'input', usage: '拖动调整区间或播放位置',
    desc: '双滑块区间 / 播放进度条，可拖动两端。', framed: false,
    html: `<div class="lifi-ctl lifi-ctl-range-slider"><div class="track"><i style="width:35%"></i><i class="is-range" style="width:25%"></i><b style="left:35%"></b><b style="left:60%"></b></div><span>00:42 / 02:00</span></div>`,
  },
  {
    id: 'date-picker', name: '日期选择器', en: 'Date Picker', group: 'input', usage: '选择日期',
    desc: '显示已选日期，点击弹出日历。', framed: true, depth: 'full',
    html: `<div class="lifi-ctl lifi-ctl-date-picker"><span class="lifi-ctl-val">2026-12-25</span><span class="lifi-ctl-ico" aria-hidden="true">▦</span></div>`,
  },
  {
    id: 'time-picker', name: '时间选择器', en: 'Time Picker', group: 'input', usage: '选择时间',
    desc: '选择单个时间点或时间区间。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-time-picker"><span class="lifi-ctl-val">08:00</span><span class="lifi-ctl-sep">—</span><span class="lifi-ctl-val">09:30</span></div>`,
  },
  {
    id: 'date-range', name: '范围选择器', en: 'Date Range', group: 'input', usage: '选择开始与结束日期',
    desc: '两个日期共用一组边框，中间用箭头连接。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-date-range"><span class="lifi-ctl-val">2026-12-01</span><span class="lifi-ctl-sep">→</span><span class="lifi-ctl-val">2026-12-25</span></div>`,
  },
  {
    id: 'upload', name: '上传', en: 'Upload', group: 'input', usage: '上传文件或图片',
    desc: '点击或拖拽上传；显示进度与错误重试。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-upload"><span class="lifi-ctl-ico" aria-hidden="true">⇧</span><span>点击或拖拽文件到这里上传</span></div>`,
  },
  {
    id: 'rate', name: '评分', en: 'Rate', group: 'input', usage: '给内容打分',
    desc: '星级评分，支持半星与只读展示。', framed: false,
    html: `<div class="lifi-ctl lifi-ctl-rate" role="img" aria-label="4 星，共 5 星"><span>★</span><span>★</span><span>★</span><span>★</span><span class="is-off">★</span></div>`,
  },
  {
    id: 'color-picker', name: '颜色选择器', en: 'Color Picker', group: 'input', usage: '选择颜色',
    desc: '色块 + 十六进制值，点击展开调色板。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-color-picker"><i style="background:#7c3aed"></i><span class="lifi-ctl-val">#7c3aed</span></div>`,
  },

  /* ------------------------------ selection 选择 ------------------------------ */
  {
    id: 'radio', name: '单选按钮', en: 'Radio', group: 'selection', usage: '从几个互斥选项中选一个',
    desc: '一组互斥选项，选中项圆点填充主色。', framed: false, depth: 'full',
    html: `<div class="lifi-ctl lifi-ctl-radio" role="radiogroup" aria-label="计费周期"><label><i class="is-on" aria-hidden="true"></i>每月</label><label><i aria-hidden="true"></i>每年</label><label><i aria-hidden="true"></i>一次性</label></div>`,
  },
  {
    id: 'checkbox', name: '复选框', en: 'Checkbox', group: 'selection', usage: '选择多个选项',
    desc: '可多选；支持半选态与禁用态。', framed: false, depth: 'full',
    html: `<div class="lifi-ctl lifi-ctl-checkbox"><label><i class="is-on" aria-hidden="true">✓</i>自动保存</label><label><i class="is-half" aria-hidden="true">−</i>发送通知</label><label><i aria-hidden="true"></i>附带日志</label></div>`,
  },
  {
    id: 'switch', name: '开关', en: 'Switch', group: 'selection', usage: '开启或关闭一个设置',
    desc: '二元切换，立即生效；需带 role="switch" 与 aria-checked。', framed: false, depth: 'full',
    html: `<div class="lifi-ctl lifi-ctl-switch-row"><span>工作日发送</span><button class="lifi-ctl-switch is-on" type="button" role="switch" aria-checked="true" aria-label="工作日发送"><i></i></button></div>`,
  },
  {
    id: 'select', name: '下拉选择框', en: 'Select', group: 'selection', usage: '从下拉列表里选一个',
    desc: '收起时显示当前值，展开为选项列表。', framed: true, depth: 'full',
    html: `<div class="lifi-ctl lifi-ctl-select"><span class="lifi-ctl-val">复古风 · Retro</span><span class="lifi-ctl-ico" aria-hidden="true">▾</span></div>`,
  },
  {
    id: 'multi-select', name: '多选下拉框', en: 'Multi Select', group: 'selection', usage: '从下拉列表里选多个',
    desc: '已选项以标签展示，可逐个移除。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-multi-select"><span class="lifi-ctl-tag">按钮 ×</span><span class="lifi-ctl-tag">卡片 ×</span><span class="lifi-ctl-ico" aria-hidden="true">▾</span></div>`,
  },
  {
    id: 'segmented', name: '分段控制器', en: 'Segmented', group: 'selection', usage: '在几个互斥选项间快速切换',
    desc: '一行分段按钮，当前项高亮；适合 2–5 个选项。', framed: true, depth: 'full',
    html: `<div class="lifi-ctl lifi-ctl-segmented" role="group" aria-label="发送时间"><button type="button" aria-pressed="false">07:00</button><button class="is-active" type="button" aria-pressed="true">08:00</button><button type="button" aria-pressed="false">09:00</button></div>`,
  },
  {
    id: 'chip', name: '筛选标签', en: 'Filter Chip', group: 'selection', usage: '按标签筛选或快速选择',
    desc: '可点选的胶囊标签，选中态填充主色。', framed: true,
    html: `<div class="lifi-ctl-row"><button class="lifi-ctl lifi-ctl-chip is-active" type="button">全部</button><button class="lifi-ctl lifi-ctl-chip" type="button">已启用</button><button class="lifi-ctl lifi-ctl-chip" type="button">有更新</button></div>`,
  },
  {
    id: 'cascader', name: '级联选择', en: 'Cascader', group: 'selection', usage: '按层级逐级选择',
    desc: '显示层级路径，逐列展开选择。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-cascader"><span class="lifi-ctl-val">中国 / 广东 / 广州</span><span class="lifi-ctl-ico" aria-hidden="true">▾</span></div>`,
  },
  {
    id: 'tree-select', name: '树选择', en: 'Tree Select', group: 'selection', usage: '从树形结构里选择节点',
    desc: '下拉展开树形多选，可搜索。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-tree-select"><span class="lifi-ctl-val">▾ 设计系统</span><span class="lifi-ctl-tag">已选 2 项</span></div>`,
  },
  {
    id: 'transfer', name: '穿梭框', en: 'Transfer', group: 'selection', usage: '在两个列表之间批量移动条目',
    desc: '左右两栏 + 移动按钮，适合权限、字段选择。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-transfer"><div class="side"><b>待选</b><span>按钮</span><span>输入框</span></div><button class="arrow" type="button" aria-label="移到已选">→</button><div class="side"><b>已选</b><span>卡片</span></div></div>`,
  },
  {
    id: 'autocomplete', name: '自动补全', en: 'Autocomplete', group: 'selection', usage: '输入时联想候选',
    desc: '输入框 + 候选项列表，适合搜索与命令。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-autocomplete"><input type="text" value="dsh-" aria-label="包名"><div class="menu"><span class="is-active">dsh-lifiui</span><span>dsh-lifiwallpaper</span></div></div>`,
  },

  /* ------------------------------ navigation 导航 ------------------------------ */
  {
    id: 'tabs', name: '标签页', en: 'Tabs', group: 'navigation', usage: '查看同一页面的不同内容',
    desc: '顶部标签切换不同面板，当前标签有下划线。', framed: false, depth: 'full',
    html: `<div class="lifi-ctl lifi-ctl-tabs" role="tablist"><button class="is-active" type="button" role="tab" aria-selected="true">概览</button><button type="button" role="tab" aria-selected="false">设置</button><button type="button" role="tab" aria-selected="false">日志</button></div>`,
  },
  {
    id: 'breadcrumb', name: '面包屑', en: 'Breadcrumb', group: 'navigation', usage: '显示当前位置与返回路径',
    desc: '层级路径，最后一项为当前页（不可点）。', framed: false,
    html: `<div class="lifi-ctl lifi-ctl-breadcrumb"><span>设置</span><i>/</i><span>插件</span><i>/</i><b>插件工坊</b></div>`,
  },
  {
    id: 'pagination', name: '分页器', en: 'Pagination', group: 'navigation', usage: '在大量数据的分页之间切换',
    desc: '上一页 / 页码 / 下一页，当前页高亮。', framed: false,
    html: `<div class="lifi-ctl lifi-ctl-pagination" role="navigation" aria-label="分页"><button type="button" aria-label="上一页">‹</button><button class="is-active" type="button">1</button><button type="button">2</button><button type="button">3</button><button type="button" aria-label="下一页">›</button></div>`,
  },
  {
    id: 'steps', name: '步骤条', en: 'Steps', group: 'navigation', usage: '展示任务分几步与当前进度',
    desc: '圆点序号 + 标题，已完成/当前/未开始三态。', framed: false,
    html: `<div class="lifi-ctl lifi-ctl-steps"><span class="is-done"><i>1</i>选风格</span><span class="is-active"><i>2</i>调控件</span><span><i>3</i>导出</span></div>`,
  },
  {
    id: 'menu', name: '菜单', en: 'Menu', group: 'navigation', usage: '组织一组导航入口',
    desc: '纵向菜单，当前项高亮。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-menu"><span class="is-active">▸ 总览</span><span>插件</span><span>设置</span></div>`,
  },
  {
    id: 'top-nav', name: '顶部导航', en: 'Top Nav', group: 'navigation', usage: '切换主要页面（桌面端）',
    desc: '横向导航条：品牌 + 入口。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-top-nav"><b>DSH</b><span class="is-active">首页</span><span>插件</span><span>文档</span></div>`,
  },
  {
    id: 'bottom-nav', name: '底部导航', en: 'Bottom Nav', group: 'navigation', usage: '切换主要页面（移动端）',
    desc: '固定在底部的 3–5 个主入口。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-bottom-nav"><span class="is-active"><i>⌂</i><em>首页</em></span><span><i>◎</i><em>发现</em></span><span><i>☰</i><em>我的</em></span></div>`,
  },
  {
    id: 'sidebar', name: '侧边栏', en: 'Sidebar', group: 'navigation', usage: '左侧常驻导航',
    desc: '纵向侧边导航，可折叠分组。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-sidebar"><span class="is-active">▸ 总览</span><span>插件</span><span>设置</span></div>`,
  },
  {
    id: 'drawer', name: '侧边抽屉', en: 'Drawer', group: 'navigation', usage: '从侧边滑出面板',
    desc: '不离开当前页的侧边面板，带遮罩与关闭按钮。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-drawer"><div class="panel"><b>抽屉标题</b><span>第一项</span><span>第二项</span></div><div class="scrim"></div></div>`,
  },
  {
    id: 'dropdown', name: '下拉菜单', en: 'Dropdown', group: 'navigation', usage: '点击出现操作列表',
    desc: '点击触发按钮展开的操作列表。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-dropdown"><button class="trigger" type="button">操作 ▾</button><div class="menu"><span>编辑</span><span>复制</span><span class="is-danger">删除</span></div></div>`,
  },
  {
    id: 'context-menu', name: '上下文菜单', en: 'Context Menu', group: 'navigation', usage: '右键或长按出现操作',
    desc: '在指针位置弹出的操作菜单，含分组分隔线。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-context-menu"><span>剪切</span><span>复制</span><span>粘贴</span><i></i><span class="is-danger">删除</span></div>`,
  },
  {
    id: 'anchor', name: '锚点', en: 'Anchor', group: 'navigation', usage: '在长页面内快速跳转章节',
    desc: '右侧目录，当前章节高亮。', framed: false,
    html: `<div class="lifi-ctl lifi-ctl-anchor"><span class="is-active">基础样式</span><span>控件定制</span><span>创意工坊</span></div>`,
  },

  /* ------------------------------ container 容器与展示 ------------------------------ */
  {
    id: 'card', name: '卡片', en: 'Card', group: 'container', usage: '把一组相关内容收在一起',
    desc: '表面 + 描边 + 圆角 + 阴影的内容容器。', framed: true, depth: 'full',
    html: `<div class="lifi-ctl lifi-ctl-card"><b>卡片标题</b><span>用于把一组相关内容收在一起，可带标题、说明与操作。</span></div>`,
  },
  {
    id: 'dialog', name: '对话框', en: 'Dialog', group: 'container', usage: '要求用户确认或输入',
    desc: '居中模态：标题 + 内容 + 操作；危险操作默认焦点在取消。', framed: true, depth: 'full',
    html: `<div class="lifi-ctl lifi-ctl-dialog"><b>删除规则「每日摘要」？</b><span>此操作不可撤销，历史记录也会一并清除。</span><div class="actions"><button type="button">取消</button><button class="is-primary" type="button">确认删除</button></div></div>`,
  },
  {
    id: 'bottom-sheet', name: '底部弹层', en: 'Bottom Sheet', group: 'container', usage: '从底部滑出的操作或输入面板',
    desc: '移动端优先的底部面板，带拖拽手柄。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-bottom-sheet"><i class="handle"></i><b>选择操作</b><span>分享</span><span>复制链接</span></div>`,
  },
  {
    id: 'popover', name: '气泡卡片', en: 'Popover', group: 'container', usage: '点击后显示更多说明或操作',
    desc: '带箭头的浮层卡片，可放标题、文字与按钮。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-popover"><b>说明</b><span>这是气泡卡片的内容，可放说明与次要操作。</span></div>`,
  },
  {
    id: 'accordion', name: '折叠面板', en: 'Accordion', group: 'container', usage: '分组收起/展开内容',
    desc: '标题栏 + 展开区，适合 FAQ 与高级设置。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-accordion"><div class="head"><span>什么是 Token？</span><i aria-hidden="true">▾</i></div><p>一套命名一致的设计变量，换主题只换 token 值。</p></div>`,
  },
  {
    id: 'list', name: '列表', en: 'List', group: 'container', usage: '展示多条同类数据',
    desc: '纵向条目，可带图标、主副标题与右侧操作。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-list"><div><i class="dot is-ok"></i><span>已启用 · 晨间简报</span><em>08:00</em></div><div><i class="dot"></i><span>已停用 · 每日总结</span><em>09:00</em></div></div>`,
  },
  {
    id: 'table', name: '表格', en: 'Table', group: 'container', usage: '展示大量结构化数据',
    desc: '表头 + 行 + 状态列；窄屏时横向滚动或转卡片。', framed: true, depth: 'full',
    html: `<div class="lifi-ctl lifi-ctl-table"><table><thead><tr><th>名称</th><th>风格</th><th>状态</th></tr></thead><tbody><tr><td>便签板</td><td>复古</td><td><em class="ok">已启用</em></td></tr><tr><td>日历笔记</td><td>终端</td><td><em>草稿</em></td></tr></tbody></table></div>`,
  },
  {
    id: 'tree', name: '树形控件', en: 'Tree', group: 'container', usage: '展示层级数据并选择节点',
    desc: '可展开的层级列表，带缩进与展开箭头。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-tree"><span>▾ 设计系统</span><span class="lv1">▸ 控件（80）</span><span class="lv1">▸ 主题（5）</span><span>▸ 导出</span></div>`,
  },
  {
    id: 'timeline', name: '时间线', en: 'Timeline', group: 'container', usage: '按时间展示事件流',
    desc: '圆点 + 连线的纵向事件列表。', framed: false,
    html: `<div class="lifi-ctl lifi-ctl-timeline"><div><i></i><span>10:00 保存方案「我的复古-紫」</span></div><div><i></i><span>10:05 导出 ZIP 并装入 DSH</span></div></div>`,
  },
  {
    id: 'carousel', name: '轮播图', en: 'Carousel', group: 'container', usage: '轮播展示多张图片或卡片',
    desc: '一屏一张，底部指示点；图片可上传裁剪替换。', framed: true, imageCapable: true,
    html: `<div class="lifi-ctl lifi-ctl-carousel"><div class="slide"><i class="lifi-ctl-img" aria-hidden="true"></i><span>1 / 3</span></div><div class="dots"><i class="is-active"></i><i></i><i></i></div></div>`,
  },
  {
    id: 'divider', name: '分割线', en: 'Divider', group: 'container', usage: '分隔两块内容',
    desc: '细线分隔，可带居中文字。', framed: false,
    html: `<div class="lifi-ctl lifi-ctl-divider"><i></i><span>或者</span><i></i></div>`,
  },
  {
    id: 'descriptions', name: '描述列表', en: 'Descriptions', group: 'container', usage: '成对展示字段名与值',
    desc: '键值对列表，适合详情页。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-descriptions"><div><b>包名</b><span>dsh-lifiui</span></div><div><b>版本</b><span>0.3.0</span></div></div>`,
  },
  {
    id: 'avatar', name: '头像', en: 'Avatar', group: 'container', usage: '代表用户或对象的图像',
    desc: '圆形头像，可显示文字首字母或上传图片。', framed: true, imageCapable: true,
    html: `<div class="lifi-ctl lifi-ctl-avatar"><span>Li</span><i class="lifi-ctl-img" aria-hidden="true"></i></div>`,
  },
  {
    id: 'badge', name: '徽标', en: 'Badge', group: 'container', usage: '展示状态或计数',
    desc: '小号状态胶囊或数字角标。', framed: true,
    html: `<div class="lifi-ctl-row"><div class="lifi-ctl lifi-ctl-badge is-ok">已启用</div><div class="lifi-ctl lifi-ctl-badge is-warn">待确认 2</div><div class="lifi-ctl lifi-ctl-badge is-danger">1 项失败</div></div>`,
  },
  {
    id: 'tag', name: '标签', en: 'Tag', group: 'container', usage: '标注分类、属性或关键词',
    desc: '静态小标签，可带关闭按钮。', framed: true,
    html: `<div class="lifi-ctl-row"><div class="lifi-ctl lifi-ctl-tag">复古风</div><div class="lifi-ctl lifi-ctl-tag is-accent">推荐</div><div class="lifi-ctl lifi-ctl-tag">可关闭 ×</div></div>`,
  },
  {
    id: 'statistic', name: '数值显示', en: 'Statistic', group: 'container', usage: '突出展示一个关键数值',
    desc: '小标题 + 大号数值 + 趋势说明。', framed: false,
    html: `<div class="lifi-ctl lifi-ctl-statistic"><span>已安装插件</span><b>12</b><em>+2 本周</em></div>`,
  },

  /* ------------------------------ feedback 反馈 ------------------------------ */
  {
    id: 'alert', name: '提示条', en: 'Alert', group: 'feedback', usage: '在页面内提示重要信息或错误',
    desc: '带标题、说明与操作按钮的内联提示条。', framed: true, depth: 'full',
    html: `<div class="lifi-ctl lifi-ctl-alert"><b>同步失败</b><span>无法连接到日历服务，已保留你刚才的修改。</span><button type="button">重试</button></div>`,
  },
  {
    id: 'toast', name: 'Toast / Snackbar', en: 'Toast', group: 'feedback', usage: '短暂反馈操作结果',
    desc: '短时出现的轻提示，不打断操作；同时只出现一条。', framed: true, depth: 'full',
    html: `<div class="lifi-ctl-row"><div class="lifi-ctl lifi-ctl-toast">已保存</div><div class="lifi-ctl lifi-ctl-toast is-error">保存失败，已保留输入</div></div>`,
  },
  {
    id: 'progress-linear', name: '线性进度条', en: 'Progress Linear', group: 'feedback', usage: '展示任务完成进度',
    desc: '横向进度条，可带百分比文字。', framed: false, depth: 'full',
    html: `<div class="lifi-ctl lifi-ctl-progress-linear"><div class="track"><i style="width:64%"></i></div><span>64%</span></div>`,
  },
  {
    id: 'progress-circle', name: '环形进度条', en: 'Progress Circle', group: 'feedback', usage: '展示占比或完成度',
    desc: '环形进度，中心显示百分比。', framed: false,
    html: `<div class="lifi-ctl lifi-ctl-progress-circle"><div class="ring"><b>72%</b></div></div>`,
  },
  {
    id: 'skeleton', name: '骨架屏', en: 'Skeleton', group: 'feedback', usage: '加载中占位，减少布局跳动',
    desc: '灰色占位条/块，加载完成后替换为真实内容。', framed: false, depth: 'full',
    html: `<div class="lifi-ctl lifi-ctl-skeleton"><i></i><i></i><i></i></div>`,
  },
  {
    id: 'empty', name: '空状态', en: 'Empty State', group: 'feedback', usage: '没有数据时引导下一步',
    desc: '插图 + 标题 + 说明 + 一个主操作；插图可上传裁剪。', framed: true, imageCapable: true, depth: 'full',
    html: `<div class="lifi-ctl lifi-ctl-empty"><span class="ico" aria-hidden="true">＋<i class="lifi-ctl-img"></i></span><b>还没有任何规则</b><span>新建一条规则后，它会按照你设置的时间自动运行。</span><button class="is-primary" type="button">新建规则</button></div>`,
  },
  {
    id: 'error', name: '错误状态', en: 'Error State', group: 'feedback', usage: '加载失败或出错时给出原因与重试',
    desc: '错误插图 + 说人话的原因 + 重试按钮；插图可上传裁剪。', framed: true, imageCapable: true,
    html: `<div class="lifi-ctl lifi-ctl-error"><span class="ico" aria-hidden="true">!<i class="lifi-ctl-img"></i></span><b>加载失败</b><span>请检查网络连接后重试，已填写的内容不会丢失。</span><button type="button">重试</button></div>`,
  },
  {
    id: 'loading', name: '加载中', en: 'Loading', group: 'feedback', usage: '短时等待时提示正在处理',
    desc: '旋转指示器 + 文案；超过 1 秒才出现，避免闪烁。', framed: false,
    html: `<div class="lifi-ctl lifi-ctl-loading"><i class="spin" aria-hidden="true"></i><span>加载中…</span></div>`,
  },
  {
    id: 'tooltip', name: '文字气泡', en: 'Tooltip', group: 'feedback', usage: '悬停或聚焦时补充简短说明',
    desc: '单行短提示，不放交互元素。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-tooltip">保存后立即生效</div>`,
  },
  {
    id: 'notification', name: '通知', en: 'Notification', group: 'feedback', usage: '需要用户注意的全局消息',
    desc: '带标题、正文与关闭按钮的全局通知。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-notification"><b>新版本可用</b><span>v0.3.0 已准备好，重启后生效。</span><i aria-hidden="true">×</i></div>`,
  },
  {
    id: 'tour', name: '漫游引导', en: 'Tour', group: 'feedback', usage: '分步引导新用户完成任务',
    desc: '步骤卡片 + 跳过 / 下一步。', framed: true,
    html: `<div class="lifi-ctl lifi-ctl-tour"><b>第 1 步 / 共 3 步</b><span>先选一套主题风格，再看实时预览。</span><div><i>跳过</i><button class="is-primary" type="button">下一步</button></div></div>`,
  },

  /* ------------------------------ chart 图表 ------------------------------ */
  {
    id: 'bar-chart', name: '柱状图', en: 'Bar Chart', group: 'chart', usage: '比较不同类别的数值大小',
    desc: '纵向柱形比较分类数值；只开放通用外观项。', framed: false, allowBgImage: false,
    html: `<div class="lifi-ctl lifi-ctl-bar-chart"><i style="height:42%"></i><i style="height:68%"></i><i style="height:55%"></i><i class="is-accent" style="height:88%"></i><i style="height:61%"></i></div>`,
  },
  {
    id: 'hbar-chart', name: '条形图', en: 'Horizontal Bar', group: 'chart', usage: '比较长标签分类的数值',
    desc: '横向条形，适合类别名较长的排行榜。', framed: false, allowBgImage: false,
    html: `<div class="lifi-ctl lifi-ctl-hbar-chart"><div><span>按钮</span><i style="width:82%"></i></div><div><span>输入框</span><i style="width:64%"></i></div><div><span>卡片</span><i style="width:48%"></i></div></div>`,
  },
  {
    id: 'line-chart', name: '折线图', en: 'Line Chart', group: 'chart', usage: '看数值随时间的变化趋势',
    desc: '连续折线展示趋势，可带数据点。', framed: false, allowBgImage: false,
    html: `<div class="lifi-ctl lifi-ctl-line-chart"><svg viewBox="0 0 120 48" preserveAspectRatio="none" aria-hidden="true"><polyline points="2,40 24,30 46,34 68,18 90,22 118,6"/><circle cx="68" cy="18" r="2.4"/><circle cx="118" cy="6" r="2.4"/></svg></div>`,
  },
  {
    id: 'area-chart', name: '面积图', en: 'Area Chart', group: 'chart', usage: '看趋势同时感受累积量',
    desc: '折线下方填充半透明主色。', framed: false, allowBgImage: false,
    html: `<div class="lifi-ctl lifi-ctl-area-chart"><svg viewBox="0 0 120 48" preserveAspectRatio="none" aria-hidden="true"><polygon points="2,40 24,30 46,34 68,18 90,22 118,6 118,48 2,48"/><polyline points="2,40 24,30 46,34 68,18 90,22 118,6"/></svg></div>`,
  },
  {
    id: 'pie-chart', name: '饼图', en: 'Pie Chart', group: 'chart', usage: '看各部分占整体的比例',
    desc: '扇形占比，适合 3–6 个分类。', framed: false, allowBgImage: false,
    html: `<div class="lifi-ctl lifi-ctl-pie-chart"><i aria-hidden="true"></i><span>占比：62% / 24% / 14%</span></div>`,
  },
  {
    id: 'donut-chart', name: '环形图', en: 'Donut Chart', group: 'chart', usage: '看占比并在中心展示关键值',
    desc: '中间镂空的环形，中心可放总数。', framed: false, allowBgImage: false,
    html: `<div class="lifi-ctl lifi-ctl-donut-chart"><i aria-hidden="true"><b>80</b></i><span>控件覆盖</span></div>`,
  },
  {
    id: 'heatmap', name: '热力图', en: 'Heatmap', group: 'chart', usage: '看密度或分布',
    desc: '网格颜色深浅表示数值高低。', framed: false, allowBgImage: false,
    html: `<div class="lifi-ctl lifi-ctl-heatmap" aria-hidden="true"><i class="l1"></i><i class="l2"></i><i class="l4"></i><i class="l3"></i><i class="l2"></i><i class="l4"></i><i class="l1"></i><i class="l3"></i><i class="l2"></i><i class="l1"></i></div>`,
  },
  {
    id: 'gauge', name: '仪表盘', en: 'Gauge', group: 'chart', usage: '展示一个指标完成度',
    desc: '半圆刻度 + 指针/弧长 + 中心数值。', framed: false, allowBgImage: false,
    html: `<div class="lifi-ctl lifi-ctl-gauge"><svg viewBox="0 0 100 56" aria-hidden="true"><path class="track" d="M10 50 A40 40 0 0 1 90 50"/><path class="arc" d="M10 50 A40 40 0 0 1 90 50" stroke-dasharray="103 126"/></svg><b>86%</b></div>`,
  },
  {
    id: 'sparkline', name: '迷你趋势图', en: 'Sparkline', group: 'chart', usage: '在行内快速看一个小趋势',
    desc: '无坐标轴的迷你折线，可嵌在卡片或表格里。', framed: false, allowBgImage: false,
    html: `<div class="lifi-ctl lifi-ctl-sparkline"><svg viewBox="0 0 64 20" preserveAspectRatio="none" aria-hidden="true"><polyline points="1,16 10,12 20,14 30,7 40,10 52,4 63,2"/></svg><b>+18%</b></div>`,
  },
]

function normalizeControl(c) {
  return {
    id: c.id,
    name: c.name,
    en: c.en,
    group: c.group,
    usage: c.usage || '',
    desc: c.desc || '',
    framed: !!c.framed,
    imageCapable: !!c.imageCapable,
    allowBgImage: c.allowBgImage !== undefined ? !!c.allowBgImage : !!c.framed && c.group !== 'chart',
    depth: c.depth || 'basic',
    html: c.html || '',
  }
}

export const CONTROLS = RAW.map(normalizeControl)
export const CONTROL_IDS = CONTROLS.map((c) => c.id)
/** 控件 → 所属组 */
export const CONTROL_GROUP_OF = Object.fromEntries(CONTROLS.map((c) => [c.id, c.group]))

export function getControl(id) {
  return CONTROLS.find((c) => c.id === id) || null
}

/** 按组聚合（保留组顺序）；供工坊 UI 与工具文本使用 */
export function groupedControls() {
  return CONTROL_GROUPS.map((g) => ({ ...g, controls: CONTROLS.filter((c) => c.group === g.id) }))
}

/** 工坊/工具共用的浏览器数据（纯 JSON） */
export function controlsData() {
  return { groups: CONTROL_GROUPS, list: CONTROLS }
}