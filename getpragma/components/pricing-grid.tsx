'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

type TierId = 'pro' | 'pro_plus' | 'ultra'
type Quote = {
  success?: boolean
  currency?: string
  prices?: { pragma?: { individual?: Partial<Record<TierId, number>>; teamPerSeat?: number; enterprisePerSeat?: number; buildSetup?: number } }
}

const tiers: { id: TierId; name: string; description: string; features: string[] }[] = [
  { id: 'pro', name: 'Pro', description: 'For one developer getting started.', features: ['500 AI requests / month', 'Codebase indexing (1 repository)', 'Voice input', '1 seat'] },
  { id: 'pro_plus', name: 'Pro+', description: 'More capacity and collaboration for one developer.', features: ['2,000 AI requests / month', 'Codebase indexing (5 repositories)', 'Session sharing and voice input', '1 seat'] },
  { id: 'ultra', name: 'Ultra', description: 'The highest individual Pragma tier.', features: ['10,000 AI requests / month', 'Codebase indexing (20 repositories)', 'Ambient agent and voice input', '1 seat'] },
]

function amount(value: unknown, currency: string) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 'Price unavailable'
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value) } catch { return `${value} ${currency}` }
}

export function PricingGrid() {
  const [quote, setQuote] = useState<Quote | null>(null)
  const [failed, setFailed] = useState(false)
  const [tierId, setTierId] = useState<TierId>('pro')
  useEffect(() => {
    fetch('/api/pricing', { cache: 'no-store' })
      .then((response) => { if (!response.ok) throw new Error('Pricing request failed'); return response.json() })
      .then((response: Quote) => {
        if (!response?.success || !response?.prices?.pragma || !response?.currency) throw new Error('Incomplete pricing response')
        setQuote(response)
      })
      .catch(() => setFailed(true))
  }, [])

  const selectedTier = tiers.find((tier) => tier.id === tierId) || tiers[0]
  const prices = quote?.prices?.pragma
  const currency = quote?.currency || 'USD'
  const cards = [
    { id: 'free', name: 'Free', description: 'Start with Pragma’s free access.', features: ['Up to 50 AI requests / month', 'Full terminal and LSP', 'Basic completions', 'Pragma Drive (read-only)', '1 seat'], price: 'Free', suffix: '', href: '/sign-up?plan=free', action: 'Start free' },
    { id: 'individual', name: `Individual ${selectedTier.name}`, description: selectedTier.description, features: selectedTier.features, price: amount(prices?.individual?.[tierId], currency), suffix: '/ month', href: `/sign-up?plan=starter&tier=${tierId}`, action: `Get ${selectedTier.name}` },
    { id: 'team', name: 'Team', description: 'For growing teams.', features: ['2,000 shared AI requests / month', 'Agent mode and ambient agents', 'Codebase indexing (5 repositories)', 'Session sharing and Pragma Drive', 'Up to 5 seats', 'Multi-admin'], price: amount(prices?.teamPerSeat, currency), suffix: '/ seat / month', href: '/sign-up?plan=team', action: 'Choose Team seats' },
    { id: 'build', name: 'Build', description: 'Pay only for hosted usage.', features: ['Hosted AI metered by input and output tokens', 'Prepaid credits required before hosted model calls', '$5 minimum credit purchase', 'Up to 5 concurrent agents', 'Codebase indexing (20 repositories)', 'Usage limits follow the selected account plan'], price: amount(prices?.buildSetup, currency), suffix: ' setup', href: '/sign-up?plan=payg', action: 'Choose Build' },
    { id: 'enterprise', name: 'Enterprise', description: 'Self-serve shared workspace for larger engineering teams.', features: ['Everything in Team', '2,000 AI requests per developer / month', 'Enterprise workspace controls', 'Scale seats as your team grows'], price: amount(prices?.enterprisePerSeat, currency), suffix: '/ developer / month', href: '/sign-up?plan=enterprise', action: 'Choose Enterprise seats' },
  ]
  return <>
    <div className="plans">{cards.map((plan) => <article className="plan" key={plan.id}>
      <span className="plan-label">PRAGMA / {plan.id.toUpperCase()}</span>
      <h2>{plan.name}</h2><p>{plan.description}</p>
      {plan.id === 'individual' && <div className="tier-switch" role="group" aria-label="Individual Pragma tier">{tiers.map((tier) => <button type="button" key={tier.id} aria-pressed={tierId === tier.id} className={tierId === tier.id ? 'active' : ''} onClick={() => setTierId(tier.id)}>{tier.name}</button>)}</div>}
      <div className="plan-price">{plan.price}<small>{plan.suffix}</small></div>
      <ul>{plan.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
      <Link className="button button-dark" href={plan.href}>{plan.action} ↗</Link>
    </article>)}</div>
    <p className="price-note">Prices and charge currency load from CredVault’s live localized pricing service. Checkout confirms the final amount. Free access uses a Paystack payment-method verification step.</p>
    {failed && <p className="price-error" role="status">Live prices could not be loaded. No amount is being estimated. Refresh the page to retry.</p>}
  </>
}
