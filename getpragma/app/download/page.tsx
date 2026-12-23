import Link from 'next/link'
export const metadata = { title: 'Download Pragma' }
const base = process.env.NEXT_PUBLIC_PRAGMA_APP_URL || 'https://credvault.net'
const systems = [['macOS', 'macos'], ['Windows', 'windows'], ['Linux', 'linux']]
export default function DownloadPage() { return <><header className="page-hero"><p className="eyebrow">PRAGMA / DOWNLOAD</p><h1>Get Pragma on your machine.</h1><p>Choose your operating system to open CredVault’s current Pragma download and setup page.</p></header><section className="page-body"><div className="download-grid">{systems.map(([name, os], index) => <article className="download-option" key={os}><small className="feature-no">0{index + 1} / DESKTOP</small><h2>{name}</h2><p>Open the maintained release page for the latest installer and setup instructions.</p><Link href={`${base}/download?os=${os}`}>Open {name} downloads ↗</Link></article>)}</div></section></> }
