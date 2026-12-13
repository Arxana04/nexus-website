import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { club, events } from './src/content'

export default defineConfig(({ mode }) => {
  const configuredUrl = loadEnv(mode, '.', 'VITE_').VITE_SITE_URL
  const url = configuredUrl ? new URL(configuredUrl) : undefined
  if (url && (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash)) {
    throw new Error('VITE_SITE_URL must be a public HTTPS origin.')
  }
  const origin = url?.origin
  const robots = 'User-agent: *\nAllow: /\n'

  return {
    build: { rollupOptions: { input: ['index.html', 'committees/index.html'] } },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'nexus-discovery',
        transformIndexHtml(_html, context) {
          const directory = context.path.startsWith('/committees/')
          const site = origin ? origin + '/' : undefined
          const organization = {
            '@type': 'Organization', name: club.name, url: site, email: club.email,
            description: 'A student-led space science and technology club.',
            sameAs: club.channels.length ? club.channels.map(({ url }) => url) : undefined,
            logo: site ? new URL('images/nexus-logo.svg', site).href : undefined,
          }
          const confirmed = directory ? [] : events.filter(({ status, startsAt, venue }) => status !== 'preview' && startsAt && venue)
          const graph = {
            '@context': 'https://schema.org',
            '@graph': [
              organization,
              ...confirmed.map((event) => ({
                '@type': 'Event', name: event.title, startDate: event.startsAt, endDate: event.endsAt,
                description: event.description, image: site ? new URL(event.image, site).href : undefined,
                location: { '@type': 'Place', name: event.venue },
                organizer: { '@type': 'Organization', name: event.organizers ?? club.name },
              })),
            ],
          }
          const schema = {
            tag: 'script', attrs: { type: 'application/ld+json' },
            children: JSON.stringify(graph).replace(/</g, '\\u003c'),
          }
          if (!site) return [schema]

          const canonical = directory ? site + 'committees/' : site
          return [
            schema,
            { tag: 'link', attrs: { rel: 'canonical', href: canonical } },
            { tag: 'meta', attrs: { property: 'og:url', content: canonical } },
            { tag: 'meta', attrs: { property: 'og:image', content: site + 'images/share.webp' } },
            { tag: 'meta', attrs: { property: 'og:image:alt', content: 'NEXUS wordmark beside a blue and silver satellite made of binary digits' } },
            { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
            { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
            { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
          ]
        },
        generateBundle() {
          this.emitFile({
            type: 'asset', fileName: 'robots.txt',
            source: robots + (origin ? 'Sitemap: ' + origin + '/sitemap.xml\n' : ''),
          })
          if (origin) this.emitFile({
            type: 'asset', fileName: 'sitemap.xml',
            source: '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + origin + '/</loc></url><url><loc>' + origin + '/committees/</loc></url></urlset>',
          })
        },
      },
    ],
  }
})
