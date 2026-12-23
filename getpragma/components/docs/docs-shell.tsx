'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import type { Doc } from '@/lib/pragma-docs'
type SearchDoc = Doc & { searchText: string }

export function DocsShell({ children, docs }: { children: React.ReactNode; docs: SearchDoc[] }) {
  const [query, setQuery] = useState('')
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        document.querySelector<HTMLInputElement>('.docs-search input')?.focus()
      }
      if (event.key === 'Escape') setQuery('')
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
  const groups = [...new Set(docs.map((doc) => doc.group))]
  const results = useMemo(() => query.trim() ? docs.filter((doc) => `${doc.title} ${doc.description} ${doc.searchText}`.toLowerCase().includes(query.toLowerCase())).slice(0, 8) : [], [docs, query])
  return <div className="pragma-docs-shell">
    <header className="docs-topbar">
      <Link className="docs-brand" href="/docs"><img src="/brand/pragma-wordmark-light.svg" alt="Pragma" /><span className="docs-brand-label">DOCUMENTATION</span></Link>
      <label className="docs-search"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Pragma docs" aria-label="Search documentation" /><kbd>Ctrl K</kbd>
        {results.length > 0 && <div className="docs-search-results">{results.map((item) => <Link key={item.slug} href={`/docs/${item.slug}`} onClick={() => setQuery('')}><strong>{item.title}</strong><small>{item.description}</small></Link>)}</div>}
      </label>
      <Link className="docs-top-link" href="/download">Get Pragma <span aria-hidden="true">↗</span></Link>
    </header>
    <div className="docs-layout">
      <aside className="docs-sidebar"><div className="docs-side-label">GUIDES</div>{groups.map((group) => <section className="docs-nav-group" key={group}><h2>{group}</h2>{docs.filter((doc) => doc.group === group).map((doc) => <Link key={doc.slug} href={doc.slug === 'overview' ? '/docs' : `/docs/${doc.slug}`}>{doc.title}</Link>)}</section>)}</aside>
      <main className="docs-main">{children}</main>
      <aside className="docs-rail"><p>PRAGMA</p><span>Documentation for the desktop development environment.</span><Link href="/features">Explore Pragma ↗</Link></aside>
    </div>
  </div>
}
