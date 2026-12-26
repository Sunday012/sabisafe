import { defineConfig, loadEnv } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { handleApiRequest } from './server/router'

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
    configureServer(server) {
      applyEnv(server.config.mode)
      server.middlewares.use((req, res, next) => {
        if (req.url?.startsWith('/api/')) {
          void handleApiRequest(req, res)
          return
        }
        next()
      })
    },
    configurePreviewServer(server) {
      applyEnv('production')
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
