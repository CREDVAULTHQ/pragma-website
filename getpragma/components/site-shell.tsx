'use client'

import { usePathname } from 'next/navigation'
import { SiteHeader } from './site-header'
import { SiteFooter } from './site-footer'
import { ColorModeSwitch } from './color-mode-switch'

export function SiteShell({ children }: { children: React.ReactNode }) {
  const path = usePathname() || '/'
  const appArea = path.startsWith('/workspace') || path.startsWith('/sign-in') || path.startsWith('/sign-up') || path.startsWith('/auth/')
  return <>
    {!appArea && <SiteHeader />}
    <main>{children}</main>
    {!appArea && <SiteFooter />}
    {appArea && <div className="app-theme-control"><ColorModeSwitch /></div>}
  </>
}
