/**
 * dsh-lifiui — 宿主半（Node）入口
 *
 * 一切能力都是「软依赖」：用 ctx.inject([...]) 等待对应服务，缺了也不影响插件加载。
 *   - skills     → 注册内置 Agent Skill「dsh-lifiui」
 *   - tools      → 注册 lifiui_kit / lifiui_scaffold
 *   - webServer  → 挂只读路由 /dsh-lifiui/{health,kits,kit}
 */
import fs from 'node:fs'
import { registerSkill } from './lib/skill.js'
import { registerTools } from './lib/tools.js'
import { installRoutes } from './lib/http.js'

const pkg = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8'))

export const name = 'dsh-lifiui'

export function apply(ctx) {
  const logger = (level) => (msg) => {
    try {
      const l = ctx.logger
      if (l && typeof l[level] === 'function') l[level](msg)
    } catch {
      /* 日志失败不影响功能 */
    }
  }
  const log = (level, msg) => logger(level)(`[dsh-lifiui] ${msg}`)

  try {
    registerSkill(ctx, log)
  } catch (err) {
    log('warn', 'skill registration skipped: ' + String((err && err.message) || err))
  }

  try {
    ctx.inject(['tools'], (c) => registerTools(c, log))
  } catch (err) {
    log('warn', 'tools unavailable: ' + String((err && err.message) || err))
  }

  try {
    ctx.inject(['webServer'], (c) => {
      c.effect(() => installRoutes(c, { version: pkg.version, log }), 'dsh-lifiui: web routes')
    })
  } catch (err) {
    log('warn', 'webServer unavailable: ' + String((err && err.message) || err))
  }

  log('info', 'ready v' + pkg.version)
}