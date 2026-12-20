import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Absolute URLs are required by link-preview crawlers (LinkedIn, Slack, X).
// On Vercel the production host is injected at build time; set SITE_URL to override.
const site = () => {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '')
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
  return host ? `https://${host}` : ''
}

export default defineConfig({
  plugins: [
    react(),
    { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', site()) },
  ],
  build: { chunkSizeWarningLimit: 1200 },
})
