import { defineConfig, loadEnv } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function sabisafeApiPlugin(): Plugin {
  const applyEnv = (mode: string) => {
    const loaded = loadEnv(mode, process.cwd(), '')
    for (const [key, value] of Object.entries(loaded)) {
      if (process.env[key] === undefined) {
        process.env[key] = value
      }
    }
  }

  return {
    name: 'sabisafe-api',
    async configureServer(server) {
      applyEnv(server.config.mode)
      const { handleApiRequest } = await import('./server/router')
      server.middlewares.use((req, res, next) => {
        if (req.url?.startsWith('/api/')) {
          void handleApiRequest(req, res)
          return
        }
        next()
      })
    },
    async configurePreviewServer(server) {
      applyEnv('production')
      const { handleApiRequest } = await import('./server/router')
      server.middlewares.use((req, res, next) => {
        if (req.url?.startsWith('/api/')) {
          void handleApiRequest(req, res)
          return
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), sabisafeApiPlugin()],
})
