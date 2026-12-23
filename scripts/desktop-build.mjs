/**
 * Build the Windows desktop executable with DESKTOP_MODE=true so Next.js
 * inlines local-domain defaults and disables public-domain redirects.
 */
import { spawnSync } from 'child_process'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const env = { ...process.env, DESKTOP_MODE: 'true' }
const packDir = process.argv.includes('--dir')

function run(cmd, args) {
  const res = spawnSync(cmd, args, { cwd: root, env, stdio: 'inherit', shell: true })
  if (res.status !== 0) process.exit(res.status ?? 1)
}

run('npm', ['run', 'build'])
run('npx', ['electron-builder', '--win', '--x64', ...(packDir ? ['--dir'] : [])])
