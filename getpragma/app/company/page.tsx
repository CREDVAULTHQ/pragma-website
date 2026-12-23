import Image from 'next/image'
import Link from 'next/link'

export const metadata = { title: 'Company' }

export default function CompanyPage() {
  return <><header className="page-hero"><p className="eyebrow">COMPANY / CREDVAULT</p><h1>Pragma is a developer product from CredVault.</h1><p>CredVault builds a data and AI platform alongside developer tools. Pragma is the desktop development environment in that product family.</p></header><section className="page-body"><div className="visual-band"><Image src="/images/pragma-1.jpg" alt="Developer working in a dark studio" width={928} height={1392} /><div className="split-copy"><p className="eyebrow">CREDVAULT</p><h2>Infrastructure and tools for people building technology.</h2><p>Explore CredVault’s platform and company information on the main CredVault website.</p><Link className="button button-dark" href="https://credvault.net/about">About CredVault ↗</Link></div></div></section></>
}
