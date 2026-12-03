import type { HtmlTagDescriptor, Plugin } from 'vite'

const canonicalUrl = 'https://miguelduartedev.vercel.app/'
const name = 'Miguel Duarte'
const jobTitle = 'Senior Frontend & Full-Stack Engineer'
const title = `${name} — ${jobTitle}`
const description = 'Senior Frontend and Full-Stack Engineer based in Helsinki, with 6+ years of experience building web applications, interactive maps and thoughtful digital products.'
const imagePath = 'social/portfolio-cover.jpg'
const imageAlt = 'Miguel Duarte, Senior Frontend & Full-Stack Engineer, from Lisbon and based in Helsinki. Ivory lettering over a dark painted forest and lake.'

const profile = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: canonicalUrl,
  name: title,
  description,
  mainEntity: {
    '@type': 'Person',
    name,
    jobTitle,
    url: canonicalUrl,
    description,
    sameAs: [
      'https://www.linkedin.com/in/miguelduartedev/',
      'https://github.com/miguelduartedev/',
    ],
    workLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Helsinki',
        addressCountry: 'FI',
      },
    },
    knowsAbout: ['React', 'TypeScript', 'Full-stack web development', 'Interactive maps'],
  },
}

export function siteMetadata({ indexable, previewUrl }: { indexable: boolean; previewUrl: URL }): Plugin {
  const imageUrl = new URL(imagePath, indexable ? canonicalUrl : previewUrl).href

  return {
    name: 'portfolio-site-metadata',
    transformIndexHtml() {
      const openGraph = {
        'og:type': 'website',
        'og:title': title,
        'og:description': description,
        'og:url': canonicalUrl,
        'og:site_name': name,
        'og:image': imageUrl,
        'og:image:width': '1200',
        'og:image:height': '630',
        'og:image:alt': imageAlt,
        'og:locale': 'en_GB',
      }
      const namedMetadata = {
        description,
        robots: indexable ? 'index, follow' : 'noindex',
        'twitter:card': 'summary_large_image',
        'twitter:title': title,
        'twitter:description': description,
        'twitter:image': imageUrl,
        'twitter:image:alt': imageAlt,
      }
      const tags: HtmlTagDescriptor[] = [
        { tag: 'title', children: title },
        { tag: 'link', attrs: { rel: 'canonical', href: canonicalUrl } },
        ...Object.entries(namedMetadata).map(([name, content]) => ({ tag: 'meta', attrs: { name, content } })),
        ...Object.entries(openGraph).map(([property, content]) => ({ tag: 'meta', attrs: { property, content } })),
        { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(profile) },
      ]
      return tags.map(tag => ({ ...tag, injectTo: 'head' }))
    },
    generateBundle() {
      const sitemapUrl = new URL('sitemap.xml', canonicalUrl)
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nDisallow:\n${indexable ? `Sitemap: ${sitemapUrl.href}\n` : ''}`,
      })
      if (indexable) {
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${canonicalUrl}</loc></url>\n</urlset>\n`,
        })
      }
    },
  }
}
