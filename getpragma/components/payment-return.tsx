'use client'
/* eslint @typescript-eslint/no-explicit-any: off */

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { getPragmaToken, pragmaApi, productPlanName } from '@/lib/pragma-api'

export function PaymentReturn() {
  const search = useSearchParams()
  const [state, setState] = useState<'checking' | 'paid' | 'pending' | 'failed'>('checking')
  const [detail, setDetail] = useState('Confirming your payment with CredVault…')
  useEffect(() => {
    let stopped = false
    async function verify() {
      const token = getPragmaToken()
      const params = new URLSearchParams(window.location.search)
      const reference = params.get('reference') || params.get('trxref') || ''
      if (!token) {
        setState('failed'); setDetail('Your payment return is ready, but this browser has no Pragma sign-in session. Sign in to check the plan status.'); return
      }
      if (search.get('status') === 'cancelled' || search.get('cancelled') === '1') {
        setState('failed'); setDetail('Checkout was cancelled. Your plan has not been activated. You can return to plans and try again.'); return
      }
      try {
        if (reference) await pragmaApi(`payment/verify/${encodeURIComponent(reference)}`, { method: 'POST', token })
        const result = await pragmaApi<{ billingAccount?: Record<string, any> }>('billing/account', { token })
        const account = result.billingAccount
        if (account?.source === 'pragma' && (account.status === 'active' || account.trialActive === true)) {
          if (!stopped) {
            setState('paid')
            setDetail(`${productPlanName(account)} is active. Your Pragma workspace is ready.`)
            setTimeout(() => { if (!stopped) window.location.assign('/workspace') }, 900)
          }
        } else if (!stopped) {
          setState('pending')
          setDetail('CredVault has not confirmed the plan yet. The workspace will open after the payment status is verified.')
        }
      } catch (error) {
        if (!stopped) {
          setState('pending')
          setDetail(error instanceof Error ? error.message : 'Payment status could not be verified yet.')
        }
      }
    }
    void verify()
    return () => { stopped = true }
  }, [search])
  return <section className="auth-status-page"><div className="auth-status-card"><p className="auth-kicker">PRAGMA / BILLING</p><h1>{state === 'paid' ? 'Plan confirmed' : state === 'checking' ? 'Checking payment' : state === 'pending' ? 'Payment pending' : 'Checkout not completed'}</h1><p>{detail}</p>{state === 'checking' && <span className="auth-spinner" aria-hidden="true" />}<div className="auth-status-actions"><Link className="button button-dark" href={state === 'paid' ? '/workspace' : '/pricing'}>{state === 'paid' ? 'Open workspace' : 'View plans'}</Link><Link href="/sign-in">Sign in</Link></div></div></section>
}
