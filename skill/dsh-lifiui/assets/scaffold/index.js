// index.js — DSH 宿主插件（Node 半）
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
