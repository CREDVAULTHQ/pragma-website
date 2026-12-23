import Link from 'next/link'

const appUrl = process.env.NEXT_PUBLIC_PRAGMA_APP_URL || 'https://getpragma.net'

export function SiteFooter() {
  return <footer className="site-footer">
    <div className="footer-lead"><Link className="brand" href="/" aria-label="Pragma home"><img className="pragma-brand-mark" src="/brand/pragma-mark-light.svg" alt="" /><img className="pragma-wordmark" src="/brand/pragma-wordmark-light.svg" alt="" /></Link><p>Keep the agent close to the work.</p></div>
    <div className="footer-group"><h2>Product</h2><Link href="/features">Features</Link><Link href="/teams">For teams</Link><Link href="/enterprise">Enterprise</Link><Link href="/startups">For startups</Link><Link href="/pricing">Pricing</Link><Link href="/download">Download</Link></div>
    <div className="footer-group"><h2>Explore</h2><Link href="/blog">Pragma Notes</Link><Link href="/docs">Documentation</Link><Link href={`${appUrl}/status`}>System status</Link></div>
    <div className="footer-group"><h2>Company</h2><Link href="/about">About Pragma</Link><Link href="/company">CredVault</Link><Link href="/careers">Careers</Link><Link href="/contact">Contact</Link></div>
    <div className="footer-group"><h2>Legal</h2><Link href="/license">License</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} CredVault Inc. · Pragma</span><span>Built for the work that matters.</span></div>
  </footer>
}
