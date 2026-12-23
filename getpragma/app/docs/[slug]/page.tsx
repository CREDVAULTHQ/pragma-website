import { notFound } from 'next/navigation'
import Link from 'next/link'
import { docs, getDoc, headingsFor, markdownToHtml } from '@/lib/pragma-docs'

export function generateStaticParams() { return docs.filter((doc) => doc.slug !== 'overview').map((doc) => ({ slug: doc.slug })) }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const doc = getDoc(slug)
  return doc ? { title: doc.title, description: doc.description } : {}
}
export default async function DocumentationArticle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const doc = getDoc(slug); if (!doc) notFound()
  const headings = headingsFor(doc.content)
  return <article className="docs-article">
    <nav className="docs-breadcrumb"><Link href="/docs">Documentation</Link><span>/</span><span>{doc.group}</span></nav>
    <p className="docs-eyebrow">{doc.group.toUpperCase()}</p><h1>{doc.title}</h1><p className="docs-intro">{doc.description}</p>
    <div className="docs-article-grid"><div className="docs-prose" dangerouslySetInnerHTML={{ __html: markdownToHtml(doc.content) }} />
      <aside className="docs-toc"><h2>ON THIS PAGE</h2>{headings.map((heading) => <a className={heading.level === 3 ? 'is-subheading' : ''} href={`#${heading.id}`} key={heading.id}>{heading.title}</a>)}</aside>
    </div>
    <footer className="docs-article-end"><span>Was this guide useful?</span><a href="mailto:pragma@credvault.net?subject=Pragma%20documentation%20feedback">Send feedback ↗</a></footer>
  </article>
}
