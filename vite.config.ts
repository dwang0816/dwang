import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { worlds } from './src/data/worlds'

const SITE = 'https://www.dwang.in'

const attr = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Swaps the value of one <meta name|property="key" content="..."> tag. */
const setMeta = (html: string, key: string, value: string) =>
  html.replace(
    new RegExp(`(<meta (?:name|property)="${key}" content=")[^"]*(")`),
    `$1${attr(value)}$2`,
  )

/**
 * Link previews (Discord, iMessage, Slack) read the HTML before any script runs,
 * so every page would show the site-wide card. After the build, write a copy of
 * index.html into each world's folder with that world's title, text and picture.
 */
function worldPreviews(): Plugin {
  return {
    name: 'world-previews',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const page = bundle['index.html']
      if (!page || page.type !== 'asset') return
      const base = String(page.source)
      for (const w of worlds) {
        const title = `${w.name} — Dennis Wang`
        const text = `${w.line} A 3D world made in ${w.tools.join(' and ')}.`
        let html = base.replace(/<title>[^<]*<\/title>/, `<title>${attr(title)}</title>`)
        html = setMeta(html, 'description', text)
        html = setMeta(html, 'og:url', `${SITE}/worlds/${w.slug}`)
        html = setMeta(html, 'og:title', title)
        html = setMeta(html, 'og:description', text)
        html = setMeta(html, 'og:image', `${SITE}/worlds/${w.slug}/og.jpg`)
        html = setMeta(html, 'twitter:card', 'summary_large_image')
        html = html.replace(
          '<meta name="twitter:card"',
          '<meta property="og:image:width" content="1200" />\n    <meta property="og:image:height" content="630" />\n    <meta name="twitter:card"',
        )
        this.emitFile({ type: 'asset', fileName: `worlds/${w.slug}/index.html`, source: html })
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), worldPreviews()],
})
