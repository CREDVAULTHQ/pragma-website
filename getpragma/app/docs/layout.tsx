import { DocsShell } from '@/components/docs/docs-shell'
import { getDocsSearchIndex } from '@/lib/pragma-docs'

export default function DocumentationLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <DocsShell docs={getDocsSearchIndex()}>{children}</DocsShell>
}
