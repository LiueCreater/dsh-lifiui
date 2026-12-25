/**
 * dsh-lifiui — 把包内的 skill/dsh-lifiui/SKILL.md 注册为 DSH 运行时 Skill。
 * 注册走 ctx.skills.register()（由 dsh-skill 的注册表托管，插件卸载时自动撤销）。
 * 若宿主没有 skills 服务（或在旧版本里没有该接口），静默跳过——插件其余功能照常工作。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const SKILL_NAME = 'dsh-lifiui'
export const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'skill', SKILL_NAME)

/** 解析 SKILL.md 的 frontmatter（只支持单行 key: value，够用）。 */
export function parseSkillMd(raw) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw)
  const frontmatter = {}
  if (m) {
    for (const line of m[1].split(/\r?\n/)) {
      const mm = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line)
      if (mm) frontmatter[mm[1]] = mm[2].trim().replace(/^['"]|['"]$/g, '')
    }
  }
  return { frontmatter, content: (m ? raw.slice(m[0].length) : raw).trimStart() }
}

export function readSkill() {
  const raw = fs.readFileSync(path.join(SKILL_DIR, 'SKILL.md'), 'utf8')
  const { frontmatter, content } = parseSkillMd(raw)
  return { frontmatter, content }
}

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx 宿主插件上下文
 * @param {(level: string, msg: string) => void} log
 */
export function registerSkill(ctx, log) {
  if (typeof ctx.inject !== 'function') return
  ctx.inject(['skills'], (c) => {
    c.effect(() => {
      const { frontmatter, content } = readSkill()
      const def = {
        name: SKILL_NAME,
        description: frontmatter.description || 'Guide for building DeepSeek Harness (dsh) plugin UI and interactions.',
        whenToUse:
          frontmatter.whenToUse ||
          '当用户要求为 DeepSeek Harness 制作或修改插件、插件页面、插件 UI 或交互逻辑时加载。',
        source: 'bundled',
        resourceBase: { kind: 'directory', path: SKILL_DIR },
        content,
        metadata: { origin: 'dsh-lifiui' },
      }
      const dispose = c.skills.register(def)
      log('info', 'skill registered: ' + SKILL_NAME)
      return dispose
    }, 'dsh-lifiui: skill')
  })
}