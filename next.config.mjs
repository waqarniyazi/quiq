import createMDX from '@next/mdx'

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  async redirects() {
    // Shop and product pages were removed when the site became an information site (Dec 2026).
    const gone = ['/products', '/products/:id*', '/cart', '/integrated-test', '/quiq-ai', '/demo', '/investments', '/refunds', '/returns', '/shipping']
    return [
      ...gone.map((source) => ({ source, destination: '/', permanent: true })),
      // Redirect Vercel preview URLs to canonical domain
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: '.*\\.vercel\\.app',
          },
        ],
        destination: `${process.env.NEXT_PUBLIC_SITE_URL ?? 'https://quiq.health'}/:path*`,
        permanent: true,
      },
    ]
  },
  async rewrites() {
    // The Quiq Wiki (MediaWiki) runs as its own Vercel project; quiqhealth.in/wiki/... is forwarded
    // there. It has its own logins. WIKI_ORIGIN is that project's address, e.g. https://quiq-wiki.vercel.app
    const wiki = process.env.WIKI_ORIGIN?.replace(/\/+$/, '')
    if (!wiki) return []
    return [
      { source: '/wiki', destination: `${wiki}/wiki/` },
      { source: '/wiki/:path*', destination: `${wiki}/wiki/:path*` },
    ]
  },
  async headers() {
    const noindex = (source) => ({ source, headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] })
    // the wiki is never indexed, even once the rest of the site is
    if (process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true') return [noindex('/wiki'), noindex('/wiki/:path*')]
    return [noindex('/:path*')]
  },
}

const withMDX = createMDX({
  options: {
    remarkPlugins: [
      ['remark-frontmatter'],
      ['remark-mdx-frontmatter'],
    ],
  },
})

export default withMDX(nextConfig)
