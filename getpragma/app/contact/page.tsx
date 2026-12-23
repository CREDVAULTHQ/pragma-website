import type { Metadata } from 'next'
import Image from 'next/image'

export const metadata: Metadata = {
  title: 'Contact Pragma',
  description: 'Contact the Pragma team for product, sales, billing, privacy, and support questions.',
}

const contactChannels = [
  { label: 'Pragma enquiries', email: 'contact_pragma@credvault.net', description: 'Questions about Pragma, its features, or getting started.' },
  { label: 'Enterprise Sales', email: 'sales-team@credvault.net', description: 'Enterprise enquiries, demos, and custom proposals.' },
  { label: 'Billing', email: 'billing@credvault.net', description: 'Invoices, receipts, payment questions, and billing corrections.' },
  { label: 'Finance', email: 'finance@credvault.net', description: 'Finance and account reconciliation enquiries.' },
  { label: 'Security', email: 'security-team@credvault.net', description: 'Report a suspected security issue or account compromise.' },
  { label: 'Privacy', email: 'privacy-team@credvault.net', description: 'Privacy and personal-data requests.' },
  { label: 'Product Updates', email: 'updates-team@credvault.net', description: 'Questions about product announcements and release updates.' },
  { label: 'Investor Relations', email: 'investor-relations@credvault.net', description: 'Investment and capital-related enquiries.' },
  { label: 'Product Support', email: 'support@credvault.net', description: 'Technical help, account access, and general product support.' },
]

export default function ContactPage() {
  return <div className="pragma-contact">
    <section className="pragma-contact-hero">
      <Image className="pragma-contact-art" src="/images/contact.jpg" alt="Two hands reaching toward a shared point against a blue background" fill priority sizes="100vw" />
      <div className="pragma-contact-copy">
        <p className="eyebrow">PRAGMA / CONTACT</p>
        <h1>Contact Pragma.</h1>
        <p>Choose the team that matches your request. For general questions about Pragma, write to our Pragma contact address.</p>
        <a className="button button-light" href="mailto:contact_pragma@credvault.net?subject=Pragma%20enquiry">Email the Pragma team <span aria-hidden="true">↗</span></a>
      </div>
    </section>
    <section className="pragma-contact-channels" aria-labelledby="contact-options-title">
      <div className="contact-section-heading"><p className="eyebrow">CONTACT / CREDVAULT TEAMS</p><h2 id="contact-options-title">Reach the right people.</h2><p>These are the same contact channels used across CredVault.</p></div>
      <div className="contact-channel-grid">{contactChannels.map((channel, index) => <article className="contact-channel" key={channel.email}>
        <span className="contact-channel-number">{String(index + 1).padStart(2, '0')}</span>
        <h3>{channel.label}</h3>
        <p>{channel.description}</p>
        <a href={`mailto:${channel.email}?subject=${encodeURIComponent(`Pragma ${channel.label} enquiry`)}`}>{channel.email} <span aria-hidden="true">↗</span></a>
      </article>)}</div>
    </section>
  </div>
}
