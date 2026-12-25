// Lets the tests read the site's own TypeScript, as Vite would serve it. Each test file gets a small server of its own.
import { after } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({
  configFile: false, // it is unpacked into a shared folder, which test files starting together would fight over
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  cacheDir: `node_modules/.vite-test/${process.pid}`,
  appType: 'custom',
  logLevel: 'error',
})
after(() => vite.close())

/** One file of the site, such as '/src/content/data.ts'. */
export const load = (path) => vite.ssrLoadModule(path)
