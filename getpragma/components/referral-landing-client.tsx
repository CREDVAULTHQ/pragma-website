'use client'
/* eslint @typescript-eslint/no-explicit-any: off */

import { useEffect, useState } from 'react'
import Link from 'next/link'

type Landing = Record<string, any>
export function ReferralLandingClient({ code }: { code: string }) {
  const [landing, setLanding] = useState<Landing | null>(null)
  const locked = !code || code.startsWith('locked-')
  const [loading, setLoading] = useState(() => !locked)
  const [missing, setMissing] = useState(false)
  useEffect(() => {
    if (locked) return
    let alive = true
    fetch(`/api/backend/pragma/referrals/landing/${encodeURIComponent(code)}`, { cache: 'no-store' })
      .then(async (response) => { const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Referral link not found'); if (alive) setLanding(result.landing || null) })
      .catch(() => { if (alive) setMissing(true) })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [code, locked])

  return <main className="referral-landing"><header><Link className="referral-landing-brand" href="/">Pragma</Link><span>Referral invitation</span></header><section className="referral-landing-content"><p className="auth-kicker">PRAGMA / REFERRAL</p>
    {loading ? <><h1>Checking your invitation</h1><p role="status">One moment while we verify this link.</p></> : locked ? <><h1>This invitation is not open yet.</h1><p>The sender’s referral link is still in its waiting period.</p><Link className="button button-dark" href="/">Explore Pragma ↗</Link></> : missing || !landing ? <><h1>We could not verify this invitation.</h1><p role="alert">The link may be unavailable or expired. Ask the sender for a current referral link.</p><Link className="button button-dark" href="/">Explore Pragma ↗</Link></> : <><h1>You’re invited to Pragma.</h1><p>Build with Pragma using the invitation shared with you.</p><div className="referral-inviter"><span>Invited by</span><strong>{landing.referrerName || 'A Pragma developer'}</strong></div><div className="hero-actions"><Link className="button button-dark" href={`/sign-up?ref=${encodeURIComponent(code)}`}>Create Pragma account ↗</Link><Link className="button button-light" href={`/download?ref=${encodeURIComponent(code)}`}>Download Pragma ↗</Link></div><section className="referral-how"><h2>How the invitation works</h2><ol><li><strong>Join through this link</strong><span>Your referral code is attached to your Pragma signup.</span></li><li><strong>Start building</strong><span>Use Pragma normally. An empty account does not qualify for referral rewards.</span></li><li><strong>Reward review</strong><span>Eligibility is checked after real activity, qualifying paid usage, and the validation period.</span></li></ol></section></>}
  </section></main>
}
