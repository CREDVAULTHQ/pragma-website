import type { Metadata } from 'next'
import './globals.css'
import { SiteShell } from '@/components/site-shell'

export const metadata: Metadata = {
  title: { default: 'Pragma — Build software with your agent close to the work', template: '%s — Pragma' },
  description: 'Pragma brings an AI coding agent into a desktop development environment built around your terminal, code, and project workflow.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SiteShell>{children}</SiteShell></body></html>
}
