import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig(({ mode }) => {
  const single = process.env.SINGLE === '1' // aperçu autonome en un seul fichier
  const env = loadEnv(mode, process.cwd(), '')
  const site = (env.VITE_SITE_URL || '').replace(/\/$/, '')
  return {
    plugins: [
      react(), tailwindcss(),
      { name: 'site-url', transformIndexHtml: (html: string) => html.replaceAll('__SITE_URL__', site) },
      ...(single ? [viteSingleFile()] : []),
    ],
    define: single
      ? { 'import.meta.env.VITE_PREVIEW': '"1"', 'import.meta.env.VITE_SUPABASE_URL': '""', 'import.meta.env.VITE_SUPABASE_ANON_KEY': '""' }
      : {},
    publicDir: single ? false : 'public',
    build: { chunkSizeWarningLimit: 1000 },
  }
})
