# 自检清单（A / B / C / D 四组）

> 逐条打勾；带「验证」的条目要给出命令输出或截图证据。插件工坊的「自检清单」页签有同一份清单，勾选状态存在浏览器本地。

## A · 包结构与清单

- [ ] **A1** 包名是 kebab-case，且以 `dsh-` 开头（如 `dsh-my-tool`）；不含大写与空格。
- [ ] **A2** `package.json` 有 `"type": "module"`，`main` / `exports` 指向真实存在的文件（`exports["./client"]` 指向 `client.js`，`exports["./package.json"]` 存在）。
- [ ] **A3** 组合包声明了 `dsh.bundle.patch`，`cordis.patch.yml` 用 `- insert:` 声明插件行，且该行的 `name` 是**裸包名**。
- [ ] **A4** 带页面时声明 `dsh.client: { platform: "web" }`；`client.js` 为 `window.__ModuleLoader__.load({ id: '<包名>', factory })` 工厂格式，`id` 等于包名。
- [ ] **A5** `engines.dsh` 写了实测过的最小兼容范围（如 `>=0.3.0-rc.1`）。
- [ ] **A6** `files` 列表包含运行时需要的全部文件（`index.js` `lib` `client.js` `cordis.patch.yml` `icon.png` `locale` …）。

## B · 页面与 UI

- [ ] **B1** 页面通过 `ctx.slots.inject('settings.section', () => ctx.slots.register(...))` 挂载，`id` 带自己的前缀（如 `my-plugin`）。
- [ ] **B2** `label` 是返回字符串的函数；`order` 已选值且不抢占内置分区；图标插槽（可选）同 `id` 注册并接收 `{ size, active }`。
- [ ] **B3** 所有类名与样式限定在唯一前缀下；没有全局标签选择器；没有覆盖 `--dsw-*`。
- [ ] **B4** 颜色、圆角、间距、动效全部来自 token（`--lifi-*` 或自建同名变量），没有散落的魔法色值。
- [ ] **B5** 浅色与深色两套主题都实际打开看过；没有写死的白底或黑字。
- [ ] **B6** 五种状态（加载 / 空 / 错误 / 成功 / 禁用）都有实现与文案；禁用控件给出了原因。
- [ ] **B7** 所有按钮、输入框、开关能用 Tab 走到；`:focus-visible` 焦点环清晰可见；Esc 能关浮层。
- [ ] **B8** 不可撤销操作有二次确认（写清对象与后果，默认焦点在「取消」）。
- [ ] **B9** `prefers-reduced-motion: reduce` 下关闭动效；≤560px 宽度下布局不溢出、按钮换行。
- [ ] **B10** 文案走字典（zh / en）或集中常量；主按钮写「动词+结果」而不是「确定」。
- [ ] **B11** 对比度：正文 ≥ 4.5:1、大字号/图标 ≥ 3:1；状态不只靠颜色表达。

## C · 宿主接口与安全

- [ ] **C1** 定时器、监听器、样式标签、AbortController 都在 `ctx.effect` 里登记清理（返回 disposer）。
- [ ] **C2** 可选服务用 `ctx.inject([...])` 或 `ctx.get(...)` 软依赖；顶层 `inject` 只写真正必需的。
- [ ] **C3** 所有异步操作转发 `exec.signal` / `AbortSignal`；取消后不再写状态、不再弹提示。
- [ ] **C4** 若开了 HTTP 路由：路径带包名前缀（`/dsh-my-plugin`），只读为主；每个请求都过 `sameOrigin()` + `connection.requestRejection()`；`auth` 保持默认 required。
- [ ] **C5** 文件读写优先 `ctx.fs`；确需 `node:fs` 的生成器用 `flag: 'wx'` 防覆盖且限定在用户指定目录。
- [ ] **C6** 注册工具声明了 `output.schema` 与 `render`；`execute` 只返回 schema 允许的字段（`additionalProperties: false` 下尤其注意）。
- [ ] **C7** 工具名不与保留名 `run_code` 或其它插件冲突（前缀式命名）；描述写清「何时用 + 做什么 + 副作用」。

## D · 验证与交付

- [ ] **D1** `node --check index.js && node --check client.js`（及 `lib/*.js`）通过。
- [ ] **D2** 装入测试 profile 后 `dsh --profile <name> --dump-config | grep -A2 <包名>` 能看到你的插件行与配置。
- [ ] **D3** 启动 `dsh web` 实际打开页面：条目出现、点击能进、样式与深浅色正常、交互可用。
- [ ] **D4** 启动日志没有 `ValidationError` / `inactive` / `INACTIVE_EFFECT` / `ToolCompositionError` 等报错。
- [ ] **D5** 在设置 → 插件里禁用再启用（或重载）：页面条目干净消失/回来，无重复条目与残留样式。
- [ ] **D6** `README` 写清安装、启用、页面入口、已知限制与版本号；`package.json` 版本号与交付说明一致。
- [ ] **D7** 交付里包含：插件 zip（或仓库链接）、验证输出、界面截图/描述、已知限制、下一步建议。
- [ ] **D8** 如有单文件网页版需求：用构建脚本生成 `-single.html`（内联 CSS/JS、零外链），并与 zip 同版本命名。

## 快速命令包

```bash
node --check index.js && node --check client.js
dsh plugin --profile web add ./dsh-my-plugin
dsh --profile web --dump-config | grep -A3 dsh-my-plugin
dsh web --port 0 --no-open           # 另开终端看日志 / 打开打印出的地址
# 只读路由自测（已登录会话的浏览器里，或同源 fetch）：
#   GET /dsh-my-plugin/health  → 200 JSON
```

## 判定口径

- A、B、C、D 四组**全过**才交付；确实做不到的条目，在交付说明里写「未做 + 原因 + 影响」。
- 只做工具、没有页面的插件：B 组可跳过（在交付里注明「无客户端页面」）。
- 只做 Skill 的交付：A 组看 `SKILL.md` frontmatter（name kebab-case、description 说清何时有用）、D6/D7 必过。