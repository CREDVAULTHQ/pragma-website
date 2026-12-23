import type { MetadataRoute } from 'next'
import { docs } from '@/lib/pragma-docs'

const base = (process.env.NEXT_PUBLIC_PRAGMA_SITE_URL || 'https://getpragma.net').replace(/\/$/, '')

const staticRoutes = [
  '',
  '/about',
  '/blog',
  '/careers',
  '/company',
  '/contact',
  '/docs',
  '/download',
  '/enterprise',
  '/features',
  '/license',
  '/pricing',
  '/privacy',
  '/referral',
  '/sign-in',
  '/sign-up',
  '/startups',
  '/teams',
  '/terms',
  '/workspace',
]

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const pages: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${base}${route}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: route === '' ? 1 : 0.7,
  }))
  const docPages: MetadataRoute.Sitemap = docs.map((doc) => ({
    url: `${base}/docs/${doc.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))
  return [...pages, ...docPages]
}
