import { legalDocuments } from './legal-content'

type LegalDocumentName = keyof typeof legalDocuments

export function LegalDocument({ name }: { name: LegalDocumentName }) {
  return <div dangerouslySetInnerHTML={{ __html: legalDocuments[name] }} />
}
