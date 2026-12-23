import type { Metadata } from 'next'
import { LegalDocument } from '@/components/legal-document'

export const metadata: Metadata = { title: 'Pragma End User License', description: 'End User License Agreement for the Pragma desktop application.' }

export default function LicensePage() {
  return <LegalDocument name="license" />
}
