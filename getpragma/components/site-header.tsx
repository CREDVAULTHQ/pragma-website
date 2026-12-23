'use client'

import { useState } from 'react'
import Link from 'next/link'

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  return <header className="site-header">
    <Link className="brand" href="/" aria-label="Pragma home"><img className="pragma-brand-mark" src="/brand/pragma-mark-light.svg" alt="" /><img className="pragma-wordmark" src="/brand/pragma-wordmark-light.svg" alt="" /></Link>
    <nav id="main-nav" className={open ? 'main-nav nav-open' : 'main-nav'} aria-label="Main navigation"><Link href="/features" onClick={() => setOpen(false)}>Product</Link><Link href="/teams" onClick={() => setOpen(false)}>Teams</Link><Link href="/enterprise" onClick={() => setOpen(false)}>Enterprise</Link><Link href="/startups" onClick={() => setOpen(false)}>Startups</Link><Link href="/pricing" onClick={() => setOpen(false)}>Pricing</Link><Link href="/blog" onClick={() => setOpen(false)}>Blog</Link><Link href="/docs" onClick={() => setOpen(false)}>Docs</Link><Link href="/workspace" onClick={() => setOpen(false)}>Workspace</Link></nav>
    <div className="header-actions"><button type="button" className="menu-toggle" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(value => !value)}>{open ? 'Close' : 'Menu'}</button><Link className="sign-in" href="/sign-in">Sign in</Link><Link className="button button-dark button-small" href="/sign-up">Get Pragma <span aria-hidden="true">↗</span></Link></div>
  </header>
}
