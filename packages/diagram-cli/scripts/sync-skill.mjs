import { cp, rm, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const pkg = new URL('../', import.meta.url),
  source = new URL('../../.claude/skills/azion-diagram/', pkg),
  target = new URL('skill/', pkg)
try {
  await stat(new URL('SKILL.md', source))
} catch {
  await stat(new URL('SKILL.md', target))
  console.log('Skill source not found; keeping the bundled skill/.')
  process.exit(0)
}
await rm(target, { recursive: true, force: true })
await cp(source, target, {
  recursive: true,
  filter: (path) => !/(^|[\\/])\.DS_Store$/.test(path),
})
console.log(`Bundled the azion-diagram skill into ${fileURLToPath(target)}.`)
