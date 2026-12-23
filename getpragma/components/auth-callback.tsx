'use client'
/* eslint @typescript-eslint/no-explicit-any: off */

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { pragmaApi, savePragmaSession } from '@/lib/pragma-api'

export function AuthCallback() {
  const search = useSearchParams()
  const router = useRouter()
  const [message, setMessage] = useState('Finishing your secure sign-in…')
  useEffect(() => {
    let stopped = false
    async function finish() {
      const hash = new URLSearchParams(window.location.hash.slice(1))
      const token = hash.get('token') || ''
      const plan = search.get('plan') || ''
      const tier = search.get('tier') || 'pro'
      const mode = search.get('mode') || 'signin'
      const redirect = search.get('redirect') || '/workspace'
      window.history.replaceState({}, '', `${window.location.pathname}${window.location.search}`)
      if (!token) {
        setMessage('The provider did not return a sign-in session. Please try again.')
        return
      }
      savePragmaSession(token)
      if (plan || mode === 'signup') {
        const quoteResponse = await fetch('/api/pricing', { cache: 'no-store' })
        const quote = quoteResponse.ok ? await quoteResponse.json().catch(() => ({})) : {}
        try {
          const result = await pragmaApi<{ paymentUrl?: string }>('auth/plan-choice', {
            method: 'POST', token,
            body: { plan: plan || 'free', tier, source: 'pragma', currency: quote?.currency, returnToGetPragma: true },
          })
          if (result.paymentUrl) {
            window.location.assign(result.paymentUrl)
            return
          }
        } catch (error) {
          setMessage(error instanceof Error ? error.message : 'Could not prepare your Pragma plan.')
          return
        }
      } else {
        try {
          const result = await pragmaApi<{ billingAccount?: Record<string, any> }>('billing/account', { token })
          const account = result.billingAccount
          if (account?.source !== 'pragma' || (account.status !== 'active' && account.trialActive !== true)) {
            router.replace('/pricing?choose=pragma')
            return
          }
        } catch {
          router.replace('/pricing?choose=pragma')
          return
        }
      }
      if (!stopped) router.replace(redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/workspace')
    }
    void finish()
    return () => { stopped = true }
  }, [router, search])
  return <section className="auth-status-page"><div className="auth-status-card"><span className="auth-spinner" aria-hidden="true" /><p className="auth-kicker">PRAGMA / ACCOUNT</p><h1>Signing you in</h1><p>{message}</p><Link className="auth-status-link" href="/sign-in">Return to sign in</Link></div></section>
}
