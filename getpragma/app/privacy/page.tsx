import type { Metadata } from 'next'
import { LegalDocument } from '@/components/legal-document'

export const metadata: Metadata = { title: 'Pragma Privacy Policy', description: 'Privacy policy for Pragma IDE covering data collection, AI integration, and your privacy rights.' }

export default function PrivacyPage() {
  return <LegalDocument name="privacy" />
}
