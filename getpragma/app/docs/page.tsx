import Link from 'next/link'
import { docs } from '@/lib/pragma-docs'

export const metadata = { title: 'Documentation', description: 'Guides for the Pragma desktop IDE: terminal, editor, AI agent, settings, and more.' }

const groups = [...new Set(docs.map((doc) => doc.group))]
export default function DocumentationHome() {
  return <div className="docs-home">
    <p className="docs-eyebrow">PRAGMA DOCUMENTATION / START HERE</p>
    <h1>Build with Pragma.</h1>
    <p className="docs-intro">Learn how to set up your workspace, work with your code, and use Pragma’s agent and development tools.</p>
    <div className="docs-start-grid">{docs.slice(0, 3).map((doc, index) => <Link className="docs-start-card" href={doc.slug === 'overview' ? '/docs' : `/docs/${doc.slug}`} key={doc.slug}><span>0{index + 1} / {doc.group.toUpperCase()}</span><h2>{doc.title}</h2><p>{doc.description}</p><b>READ GUIDE ↗</b></Link>)}</div>
    {groups.map((group) => <section className="docs-home-group" key={group}><div><p className="docs-eyebrow">GUIDE COLLECTION</p><h2>{group}</h2></div><div className="docs-home-links">{docs.filter((doc) => doc.group === group).map((doc) => <Link href={doc.slug === 'overview' ? '/docs' : `/docs/${doc.slug}`} key={doc.slug}><span>{doc.title}</span><small>{doc.description}</small><b aria-hidden="true">↗</b></Link>)}</div></section>)}
  </div>
}
