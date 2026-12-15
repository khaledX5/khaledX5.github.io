/**
 * Renders the app to HTML after `vite build` and writes it into dist/index.html,
 * so the content paints from HTML and CSS before the script has loaded.
 * The browser then hydrates it (see src/main.tsx).
 */
import { readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'
import { injectApp } from './injectApp.ts'

interface ServerEntry {
  readonly render: () => string
}

const PAGE = 'dist/index.html'

const vite = await createServer({
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, ws: false },
})
try {
  const { render } = (await vite.ssrLoadModule('/src/entry-server.tsx')) as ServerEntry
  const html = await readFile(PAGE, 'utf8')
  await writeFile(PAGE, injectApp(html, render()))
} finally {
  await vite.close()
}
