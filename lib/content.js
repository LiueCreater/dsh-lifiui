/**
 * dsh-lifiui — 交互规范 / 清单 / 插槽速查（单一真源）
 * 工作室页面、宿主工具与 SKILL.md 的 references 都引用这里的内容，改一处即可。
 */

export const RULES = [
  {
    id: 'states',
    title: '一、状态覆盖',
    intro: '任何会读写数据或远程的界面，都要把下面五种状态画出来再写代码。',
    items: [
      {
        name: '加载中 Loading',
        rule: '超过 300ms 的等待才显示加载态；用骨架屏保住布局，别让内容跳一下。',
        do: '保留标题与卡片轮廓，内容区显示 2–3 条骨架；按钮内显示「保存中…」并禁用重复点击。',
        dont: '整页转圈把已有内容清空；或者什么都不显示让用户以为卡死。',
      },
      {
        name: '空状态 Empty',
        rule: '第一次使用没有数据时，用一句话说明这里会出现什么，并给出唯一的主操作。',
        do: '「还没有任何规则」+「新建规则」按钮；图标用 1 个线性简笔即可。',
        dont: '只写「暂无数据」四个字，或直接留白。',
      },
      {
        name: '错误态 Error',
        rule: '说人话讲清哪一步失败、保留用户输入、给出重试或修复入口。',
        do: '行内提示紧贴出错的输入框；页面级失败显示在内容区顶部并带「重试」按钮。',
        dont: '把堆栈抛给用户，或用一个红色小点藏在角落。',
      },
      {
        name: '成功与进行中',
        rule: '操作完成后 1 秒内给出可感知的反馈：轻量用 Toast/状态文字，重要用行内状态变化。',
        do: '保存成功：按钮旁出现「已保存」2 秒后淡出；破坏性操作完成后直接移除条目并给撤销入口。',
        dont: '成功也弹一个必须点确定的大对话框。',
      },
      {
        name: '禁用与不可用',
        rule: '控件不可用时必须解释原因，不要只是变灰。',
        do: '禁用按钮在下方用一行小字写明「先填写 API Key 才能测试连接」。',
        dont: '整片按钮全部置灰却不说明怎样才能启用。',
      },
    ],
  },
  {
    id: 'feedback',
    title: '二、反馈与响应',
    intro: '用户每一秒都在判断「有没有点上」。',
    items: [
      {
        name: '即时反馈',
        rule: '所有可点击元素都要有 hover / active / focus-visible 三态；按下即变化，不等网络。',
        do: 'active 轻微下沉（translateY(1px)）或加深色；乐观更新开关与勾选框，失败再回滚并提示。',
        dont: '点击后 500ms 界面毫无变化。',
      },
      {
        name: '时长与节奏',
        rule: '微交互 90–200ms，进出的过渡不超过 300ms；用 ease-out 出场、步骤动画给动效留余地。',
        do: '统一用 token：transition: all var(--lifi-motion-ms) var(--lifi-motion-ease)。',
        dont: '每个控件各写一套 ms，或给 hover 加 1 秒缓动。',
      },
      {
        name: '不确定操作先预览',
        rule: '会改多个字段或启动长任务的按钮，文案要写清结果（「合并并导出」优于「确定」）。',
        do: '按钮上直接写动词结果；风险操作加一行后果说明。',
        dont: '满屏「确定 / 取消」而不说确定会发生什么。',
      },
    ],
  },
  {
    id: 'input',
    title: '三、输入与表单',
    intro: '输入框是最容易做对也最容易做错的地方。',
    items: [
      {
        name: '标签与提示',
        rule: '每个输入框都要有持久的 label（不要只靠 placeholder），必填与格式要求写在框下。',
        do: 'label 上方对齐，帮助文字 12px 次级色；错误时用 aria-invalid 并把错误文字与输入框绑定。',
        dont: '用 placeholder 当标签，输入后标签就消失。',
      },
      {
        name: '校验时机',
        rule: '失焦时校验格式，提交时校验全部；错误修复后立刻清除提示。',
        do: '密码长度这类规则在输入时给实时计数/勾选；别在用户刚敲第一个字符就报错。',
        dont: '每次按键都弹红字。',
      },
      {
        name: '危险操作二次确认',
        rule: '不可撤销的删除/清空/覆盖必须确认，确认框的按钮写清动作与对象。',
        do: '「删除规则「每日摘要」」「此操作不可撤销」红色主按钮 + 默认焦点在「取消」。',
        dont: '把确认按钮做成主色，或允许按 Enter 直接确认删除。',
      },
    ],
  },
  {
    id: 'a11y',
    title: '四、键盘、可访问性与主题',
    intro: 'DSH 用户习惯键盘操作，也有浅色/深色两套主题。',
    items: [
      {
        name: '键盘与焦点',
        rule: '所有交互都能用 Tab 走到、Enter/Space 触发、Esc 关闭浮层；不要移除 focus-visible 轮廓。',
        do: '用 :focus-visible { box-shadow: var(--lifi-focus-ring); } 统一焦点环；打开对话框时焦点移入，关闭时还给触发按钮。',
        dont: '全局 outline: none；或把焦点顺序排得乱七八糟。',
      },
      {
        name: '对比度与字号',
        rule: '正文对比度 ≥ 4.5:1，大字号/图标 ≥ 3:1；正文不小于 13px，触控目标不小于 28×28。',
        do: '次级文字用 --lifi-text2 而不是把主文字调淡；小按钮高度对齐 --lifi-control-h。',
        dont: '深色模式里用纯黑字配深灰底，或用浅灰字配白底。',
      },
      {
        name: '浅深色双套',
        rule: '两套主题都要单独调过：不要用 filter: invert 偷懒，也不要在卡片里写死白底。',
        do: '颜色一律走 token；外部容器用 data-theme="light|dark" 切换；尊重 prefers-color-scheme 与 prefers-reduced-motion。',
        dont: '只做一套主题，或把颜色硬编码在组件里。',
      },
      {
        name: '动效克制',
        rule: '动效只用来解释状态变化；prefers-reduced-motion: reduce 时全部关掉。',
        do: '@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important } }',
        dont: '入场弹跳、循环呼吸灯、自动轮播。',
      },
    ],
  },
  {
    id: 'isolation',
    title: '五、插槽与样式隔离',
    intro: 'DSH 里所有插件共享一个页面。你的 UI 要像「客人」：不改造房间。',
    items: [
      {
        name: '不覆盖宿主样式',
        rule: '不写全局标签选择器，不改宿主 CSS 变量；所有样式限定在自己的类名前缀下（如 .lifi- 或包名）。',
        do: '组件根元素挂唯一前缀类，内部全部用作用域选择器；需要融入宿主时读取 --dsw-* 变量并带 fallback。',
        dont: '在 client.js 里写 body {} / * {} / button {}，或覆盖 --dsw-alias-* 的值。',
      },
      {
        name: '插槽注册要可回收',
        rule: '用 ctx.slots.inject(slot, () => ctx.slots.register(...)) 注册；不要直接 register 而不随声明周期等待。',
        do: '插件禁用后条目自动消失、DOM 清理干净；样式标签用 ctx.effect 登记移除。',
        dont: '把节点直接 append 到 document.body 后不管。',
      },
      {
        name: '资源清理',
        rule: '定时器、监听器、AbortController、样式标签一律在 ctx.effect 中登记清理。',
        do: 'ctx.effect(() => { const t = setInterval(...); return () => clearInterval(t) }, "label")',
        dont: '在 apply 里裸写 setInterval / addEventListener。',
      },
    ],
  },
]

export const CHECKLIST = [
  {
    group: 'A · 包结构与清单',
    items: [
      { id: 'pkg-name', text: '包名是 kebab-case，且以 dsh- 开头（如 dsh-my-tool）；不含大写与空格。' },
      { id: 'pkg-type', text: 'package.json 有 "type": "module"，main / exports 指向真实存在的文件（含 ./client 与 ./package.json）。' },
      { id: 'pkg-bundle', text: '组合包声明了 dsh.bundle.patch，cordis.patch.yml 用 - insert: 声明插件行，且该行 name 是裸包名。' },
      { id: 'pkg-client', text: '带页面时声明 dsh.client（platform: "web"）；client.js 为 __ModuleLoader__.load 工厂格式，id 等于包名。' },
      { id: 'pkg-engines', text: 'engines.dsh 写了实测过的最小兼容范围（如 ">=0.3.0-rc.1"）。' },
      { id: 'pkg-files', text: 'files 列表包含运行时需要的全部文件（index.js / lib / client.js / cordis.patch.yml / locale / icon 等）。' },
    ],
  },
  {
    group: 'B · 页面与 UI',
    items: [
      { id: 'ui-slot', text: '页面通过 ctx.slots.inject("settings.section", () => ctx.slots.register(...)) 挂载，id 带自己的前缀防冲突。' },
      { id: 'ui-label', text: 'label 是返回字符串的函数，order 已选值不抢占内置分区；图标插槽（可选）同 id 注册并接收 { size, active }。' },
      { id: 'ui-prefix', text: '所有类名/样式都限定在唯一前缀下，没有全局标签选择器，没有覆盖 --dsw-* 变量。' },
      { id: 'ui-tokens', text: '颜色、圆角、间距、动效全部来自 token（--lifi-* 或自建同名变量），没有散落的魔法色值。' },
      { id: 'ui-theme', text: '浅色与深色两套主题都实际看过，没有写死的白底或黑字。' },
      { id: 'ui-states', text: '加载 / 空 / 错误 / 成功 / 禁用 五种状态都已实现并有文案；禁用控件给出了原因。' },
      { id: 'ui-focus', text: '所有按钮、输入框、开关能用 Tab 走到，focus-visible 焦点环清晰可见；Esc 能关浮层。' },
      { id: 'ui-confirm', text: '删除/清空/覆盖等不可撤销操作有二次确认，写清对象与后果，默认焦点在「取消」。' },
      { id: 'ui-reduced', text: 'prefers-reduced-motion 下关闭动效；≤560px 宽度下布局不溢出、按钮换行。' },
      { id: 'ui-i18n', text: '文案走字典（zh/en）或集中常量；主按钮写「动词+结果」而不是「确定」。' },
      { id: 'ui-contrast', text: '对比度：正文 ≥ 4.5:1、大字号/图标 ≥ 3:1；状态不只靠颜色表达。' },
    ],
  },
  {
    group: 'C · 宿主接口与安全',
    items: [
      { id: 'host-effect', text: '定时器、监听器、样式标签、AbortController 都在 ctx.effect 中登记清理（返回 disposer）。' },
      { id: 'host-soft', text: '可选服务用 ctx.inject([...]) 或 ctx.get(...) 软依赖；顶层 inject 只写真正必需的。' },
      { id: 'host-signal', text: '所有异步操作都转发 exec.signal / AbortSignal；取消后不继续写状态、不再弹提示。' },
      { id: 'host-route', text: '若开了 HTTP 路由：路径带包名前缀，只读为主；每个请求过 sameOrigin() + connection.requestRejection()；auth 保持默认 required。' },
      { id: 'host-fs', text: '文件读写优先 ctx.fs；确需 node:fs 的生成器用 flag: "wx" 防覆盖且限定在用户指定目录。' },
      { id: 'host-tool', text: '注册工具声明了 output.schema 与 render；execute 只返回 schema 允许的字段（additionalProperties: false 下尤其注意）。' },
      { id: 'host-name', text: '工具名不与保留名 run_code 或其它插件冲突；描述写清「何时用 + 做什么 + 副作用」。' },
    ],
  },
  {
    group: 'D · 验证与交付',
    items: [
      { id: 'test-syntax', text: 'node --check 跑过 index.js / client.js 与全部 lib 文件。' },
      { id: 'test-boot', text: '装入测试 profile 后 dsh --profile <name> --dump-config 能看到你的插件行与配置。' },
      { id: 'test-ui', text: '启动 dsh web 实际打开页面：条目出现、点击能进、样式与深浅色正常、交互可用。' },
      { id: 'test-logs', text: '启动日志没有 ValidationError / inactive / INACTIVE_EFFECT / ToolCompositionError 等报错。' },
      { id: 'test-toggle', text: '禁用再启用（或重载）插件：页面条目干净消失/回来，无重复条目与残留样式。' },
      { id: 'test-docs', text: 'README 写清安装、启用、页面入口、已知限制与版本号，且与 package.json 版本一致。' },
      { id: 'test-deliver', text: '交付包含：插件 zip（或仓库链接）、验证输出、界面截图/描述、已知限制、下一步建议。' },
      { id: 'test-single', text: '如需单文件网页版：用构建脚本生成 -single.html（内联 CSS/JS、零外链），与 zip 同版本命名。' },
    ],
  },
]

export const SLOTS = [
  { name: 'settings.section', where: '设置 → 左侧导航', cardinality: 'list', note: '注册一个设置分区（最常用）：label 返回导航文案，order 控制排序（内置 models=10 / plugins=15）。' },
  { name: 'settings.section.icon', where: '设置导航图标', cardinality: 'list', note: '与 settings.section 同 id 注册，组件收到 { size, active }，返回一个 SVG。' },
  { name: 'sidebar.footer.action', where: '侧栏底部（设置按钮上方）', cardinality: 'list', note: '放状态小组件或快捷入口，例如余额、计数。' },
  { name: 'shell.overlay', where: '应用外壳浮层', cardinality: 'list', note: '输入框附近的覆盖层控件；部分旧宿主没有该插槽，注册要 try/catch。' },
  { name: 'plugins.detail.actions', where: '插件详情页页头', cardinality: 'list', note: '给组合包/行/插件详情加操作按钮，按 subject 判断要不要渲染。' },
  { name: 'plugins.detail.badge', where: '插件详情页标题旁', cardinality: 'list', note: '渲染一个标签（Tag），例如「有更新」。' },
  { name: 'plugins.detail.section', where: '插件详情页正文下方', cardinality: 'list', note: '追加自定义内容区块。' },
  { name: 'settings.general.group', where: '设置 → 通用 → 分组', cardinality: 'list', note: '通用设置里的分组；每个分组拥有自己的 settings.general.group.<id>.item 列表。' },
]

export const CLIENT_SKELETON = `// client.js — DSH 客户端插件（浏览器半）· 手写懒加载 CJS 工厂，无需构建
window.__ModuleLoader__.load({
  id: 'dsh-my-plugin',            // 必须等于 package.json 的 name
  factory(require) {
    const module = { exports: {} }
    const React = require('react')
    const h = React.createElement
    const NS = 'dsh-my-plugin'

    function MyPanel() {
      return h('div', { className: 'my-panel' }, 'Hello from dsh-my-plugin')
    }

    function apply(ctx) {
      ctx.effect(() => {
        const style = document.createElement('style')
        style.setAttribute('data-dsh-my-plugin', '')
        style.textContent = '/* 把 tokens.css 粘到这里，全部选择器限定在 .my- 前缀下 */'
        document.head.appendChild(style)
        return () => style.remove()
      }, 'dsh-my-plugin: styles')

      ctx.slots.inject('settings.section', () =>
        ctx.slots.register(
          { name: 'settings.section', id: 'my-plugin', order: 50, label: () => '我的插件', inject: () => ({}) },
          MyPanel,
        ),
      )
    }

    module.exports = { apply, inject: ['slots'] }
    return module.exports
  },
})
`

export const HOST_SKELETON = `// index.js — DSH 宿主插件（Node 半）
export const name = 'dsh-my-plugin'

// 可选服务用 ctx.inject 软依赖：没有 tools 服务时插件也能照常加载。
export function apply(ctx) {
  ctx.inject(['tools'], (c) => {
    c.effect(
      () => c.tools.register({
        name: 'my_tool',
        description: '一句话说清这个工具何时用、做什么、有没有副作用。',
        parameters: { type: 'object', additionalProperties: false, properties: {} },
        output: {
          schema: { type: 'string' },
          render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute() {
          return 'hello from my_tool'
        },
      }),
      'dsh-my-plugin: tool',
    )
  })
}
`

/** 把规范转成给模型看的纯文本（工具输出用）。 */
export function rulesToText() {
  const out = []
  for (const sec of RULES) {
    out.push(`# ${sec.title}`)
    out.push(sec.intro)
    for (const it of sec.items) {
      out.push(`- ${it.name}：${it.rule}`)
      out.push(`  ✓ 推荐：${it.do}`)
      out.push(`  ✗ 避免：${it.dont}`)
    }
    out.push('')
  }
  return out.join('\n')
}

export function checklistToText() {
  const out = []
  for (const g of CHECKLIST) {
    out.push(`# ${g.group}`)
    g.items.forEach((it, i) => out.push(`${i + 1}. [ ] ${it.text}`))
    out.push('')
  }
  return out.join('\n')
}