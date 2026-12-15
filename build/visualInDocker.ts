/**
 * Runs the screenshot tests in the same Linux image CI uses, so baselines made on
 * Windows or macOS still match pixel for pixel. Needs Docker.
 *
 *   npm run test:visual            compare against the baselines
 *   npm run test:visual:update     write new baselines
 */
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { playwrightImage } from './playwrightImage.ts'

interface PackageJson {
  readonly devDependencies: Record<string, string>
}

const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as PackageJson
const image = playwrightImage(pkg.devDependencies['@playwright/test'] ?? '')
const playwrightArgs = ['--project=visual', ...process.argv.slice(2)].join(' ')

const result = spawnSync(
  'docker',
  [
    'run',
    '--rm',
    '--ipc=host',
    '--env',
    'VISUAL=1',
    '--volume',
    `${process.cwd()}:/work`,
    // Linux gets its own node_modules: the host's native binaries do not run there.
    '--volume',
    '/work/node_modules',
    '--workdir',
    '/work',
    image,
    'bash',
    '-c',
    `npm ci --no-audit --no-fund && npx playwright test ${playwrightArgs}`,
  ],
  { stdio: 'inherit' },
)

if (result.error !== undefined) {
  throw new Error(`Could not start Docker: ${result.error.message}`)
}
process.exitCode = result.status ?? 1
