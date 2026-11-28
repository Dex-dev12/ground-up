import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Local preview of the landing page form: run api/lead.js in the dev server.
// Without GHL_WEBHOOK_URL set locally, it logs the lead and reports success
// instead of sending it anywhere.
function devLeadApi() {
  return {
    name: 'dev-lead-api',
    configureServer(server) {
      server.middlewares.use('/api/lead', async (req, res) => {
        let raw = ''
        for await (const chunk of req) raw += chunk
        let body = {}
        try { body = JSON.parse(raw || '{}') } catch { /* empty */ }
        const send = (code, json) => {
          res.statusCode = code
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(json))
        }
        if (!process.env.GHL_WEBHOOK_URL) {
          console.log('\n[dev] landing page lead (not sent, no GHL_WEBHOOK_URL):', body)
          return send(body.first_name ? 200 : 400, { ok: !!body.first_name, dev: true })
        }
        const { default: handler } = await server.ssrLoadModule('/api/lead.js')
        await handler({ method: req.method, body }, {
          status(code) { this.code = code; return this },
          setHeader: (k, v) => res.setHeader(k, v),
          json(json) { send(this.code || 200, json) },
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), devLeadApi()],
  server: { port: 5173, open: true },
})
