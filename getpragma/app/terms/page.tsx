import type { Metadata } from 'next'
import { LegalDocument } from '@/components/legal-document'

export const metadata: Metadata = { title: 'Pragma Terms of Service', description: 'Terms of Service for Pragma IDE covering licensing, acceptable use, AI liability, and subscription terms.' }

export default function TermsPage() {
  return <LegalDocument name="terms" />
}
