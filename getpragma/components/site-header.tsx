import Link from 'next/link'

export function SiteHeader() {
  return <header className="site-header">
    <Link className="brand" href="/" aria-label="Pragma home"><img className="pragma-brand-mark" src="/brand/pragma-mark-light.svg" alt="" /><img className="pragma-wordmark" src="/brand/pragma-wordmark-light.svg" alt="" /></Link>
    <nav className="main-nav" aria-label="Main navigation"><Link href="/features">Product</Link><Link href="/teams">Teams</Link><Link href="/enterprise">Enterprise</Link><Link href="/startups">Startups</Link><Link href="/pricing">Pricing</Link><Link href="/blog">Blog</Link><Link href="/docs">Docs</Link><Link href="/workspace">Workspace</Link></nav>
    <div className="header-actions"><Link className="sign-in" href="/sign-in">Sign in</Link><Link className="button button-dark button-small" href="/sign-up">Get Pragma <span aria-hidden="true">↗</span></Link></div>
  </header>
}
