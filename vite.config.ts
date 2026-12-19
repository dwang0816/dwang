import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { pages, worldMeta, SITE, type PageMeta } from './src/data/pages'
import { worlds } from './src/data/worlds'

const attr = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Swaps the content of one <meta name|property="key" content="..."> tag. */
const setMeta = (html: string, key: string, value: string) => {
  const re = new RegExp(`(<meta (?:name|property)="${key}" content=")[^"]*(")`)
  if (!re.test(html)) throw new Error(`index.html has no ${key} tag`)
  return html.replace(re, `$1${attr(value)}$2`)
}

const withMeta = (base: string, p: PageMeta) => {
  const url = SITE + (p.path === '/' ? '/' : p.path)
  const image = SITE + p.image
  let html = base.replace(/<title>[^<]*<\/title>/, `<title>${attr(p.title)}</title>`)
  html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
  html = setMeta(html, 'description', p.description)
  html = setMeta(html, 'og:url', url)
  html = setMeta(html, 'og:title', p.title)
  html = setMeta(html, 'og:description', p.description)
  html = setMeta(html, 'og:image', image)
  html = setMeta(html, 'og:image:alt', p.imageAlt)
  html = setMeta(html, 'twitter:title', p.title)
  html = setMeta(html, 'twitter:description', p.description)
  html = setMeta(html, 'twitter:image', image)
  return html
}

/**
 * Link previews (Discord, iMessage, Slack) read the HTML before any script runs,
 * so without this every page would show the home page's card. After the build,
 * write a copy of index.html into each page's folder with that page's title,
 * text and picture. Vercel serves those files before its catch-all rewrite.
 */
function pagePreviews(): Plugin {
  return {
    name: 'page-previews',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const page = bundle['index.html']
      if (!page || page.type !== 'asset') return
      const base = String(page.source)
      for (const p of [...pages, ...worlds.map(worldMeta)]) {
        const html = withMeta(base, p)
        if (p.path === '/') page.source = html
        else this.emitFile({ type: 'asset', fileName: `${p.path.slice(1)}/index.html`, source: html })
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), pagePreviews()],
})
