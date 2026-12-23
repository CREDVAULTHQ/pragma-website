import Image from 'next/image'
import Link from 'next/link'
export const metadata = { title: 'Pragma Notes' }
const posts = [
  ['product-workflow', 'A coding agent belongs close to the project', 'Why project context, terminal access, and review matter in one development loop.'],
  ['reviewable-changes', 'Keeping agent changes reviewable', 'A practical look at seeing, running, and deciding what to keep.'],
  ['developer-workspace', 'Designing a calmer developer workspace', 'How the tools around a codebase can reduce context switching.'],
]
export default function BlogPage() { return <><header className="page-hero"><p className="eyebrow">PRAGMA / NOTES</p><h1>Ideas about building software with agents.</h1><p>Product thinking and practical notes from the Pragma team.</p></header><Image className="page-hero-image" src="/images/pragma-3.jpg" alt="Pixel-art developer workspace" width={736} height={1024} /><section className="page-body"><div className="article-list">{posts.map(([slug, title, summary], index) => <Link className="article-row" href={`/blog/${slug}`} key={slug}><small>NOTE / 0{index + 1}</small><div><h2>{title}</h2><p>{summary}</p></div><span aria-hidden="true">↗</span></Link>)}</div><p className="price-note">These are editorial pages for the new Pragma site. They are not claims of published customer stories or release announcements.</p></section></> }
