import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { cp } from 'node:fs/promises'
import { existsSync } from 'node:fs'

const onVercel = process.env.VERCEL === '1'

const readJsonBody = async (request: import('node:http').IncomingMessage) => {
  const chunks: Buffer[] = []

  for await (const chunk of request) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  }

  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
}

export default defineConfig({
  define: {
    'import.meta.env.CHRISTMAS_PREVIEW': JSON.stringify(process.env.VERCEL_ENV === 'preview'),
  },
  plugins: [
    {
      name: 'carole-preview-documents',
      configurePreviewServer(server) {
        // Match clean URLs to the generated snapshot in a local static build.
        // Unlisted routes (including forms) use the app shell, never the home HTML.
        const out = path.resolve(server.config.root, server.config.build.outDir)
        server.middlewares.use((request, _response, next) => {
          const url = new URL(request.url ?? '/', 'http://localhost')
          if (/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*\/?$/.test(url.pathname)) {
            const file = url.pathname.replace(/\/$/, '') + '/index.html'
            request.url = (existsSync(path.join(out, file)) ? file : '/app-shell.html') + url.search
          }
          next()
        })
      },
    },
    {
      name: 'carole-public-shell',
      apply: 'build',
      // On Vercel, static files win over rewrites. Reserve the home page and
      // discovery files for the live reader, never the generic SPA document.
      generateBundle: {
        order: 'post',
        handler(_, bundle) {
          if (onVercel && bundle['index.html']) bundle['index.html'].fileName = 'app-shell.html'
        },
      },
      async writeBundle() {
        if (!onVercel) return
        await cp('public', 'dist', {
          recursive: true,
          filter: source => !['sitemap.xml', 'llms.txt'].includes(path.relative('public', source)),
        })
      },
    },
    {
      name: 'carole-admin-dev-redirect',
      configureServer(server) {
        server.middlewares.use(async (request, response, next) => {
          if (request.url === '/api/translate' && request.method === 'OPTIONS') {
            response.statusCode = 204
            response.setHeader('Access-Control-Allow-Origin', '*')
            response.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
            response.setHeader('Access-Control-Allow-Headers', 'Content-Type')
            response.end()
            return
          }

          if (request.url === '/api/translate' && request.method === 'POST') {
            response.setHeader('Access-Control-Allow-Origin', '*')
            response.setHeader('Content-Type', 'application/json')

            try {
              const body = await readJsonBody(request)
              const text = typeof body?.text === 'string' ? body.text.trim() : ''

              if (!text) {
                response.statusCode = 400
                response.end(JSON.stringify({ error: 'Aucun texte français à traduire.' }))
                return
              }

              const { translateToEnglish } = await import('./scripts/translate-text.mjs')
              const translation = await translateToEnglish({ text, format: body?.format })

              response.statusCode = 200
              response.end(JSON.stringify({ translation }))
            } catch (error) {
              response.statusCode = typeof error === 'object' && error && 'statusCode' in error ? Number(error.statusCode) : 500
              response.end(JSON.stringify({ error: error instanceof Error ? error.message : 'Erreur de traduction.' }))
            }

            return
          }

          next()
        })
      },
    },
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    copyPublicDir: !onVercel,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) {
            return undefined
          }

          if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/')) {
            return 'vendor-react'
          }

          if (id.includes('/react-router/')) {
            return 'vendor-router'
          }

          if (id.includes('/motion/')) {
            return 'vendor-motion'
          }

          if (id.includes('/i18next/') || id.includes('/react-i18next/')) {
            return 'vendor-i18n'
          }

          if (id.includes('/@heroicons/')) {
            return 'vendor-icons'
          }

          return undefined
        },
      },
    },
  },
  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
})
