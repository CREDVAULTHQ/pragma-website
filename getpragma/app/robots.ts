import type { MetadataRoute } from 'next'

const base = (process.env.NEXT_PUBLIC_PRAGMA_SITE_URL || 'https://getpragma.net').replace(/\/$/, '')

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/workspace/', '/auth/'],
    },
    sitemap: `${base}/sitemap.xml`,
  }
}
