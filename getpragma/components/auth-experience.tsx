'use client'
/* eslint @typescript-eslint/no-explicit-any: off */

import { FormEvent, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ColorModeSwitch } from './color-mode-switch'
import { pragmaApi, savePragmaSession } from '@/lib/pragma-api'

type AuthMode = 'signin' | 'signup'
type PlanChoice = 'free' | 'starter' | 'team' | 'payg' | 'enterprise'
const apiBase = (process.env.NEXT_PUBLIC_CREDVAULT_API_URL || 'https://credvault.net/api').replace(/\/+$/, '')
const validPlans = new Set<PlanChoice>(['free', 'starter', 'team', 'payg', 'enterprise'])

function planTitle(plan: PlanChoice, tier: string) {
  if (plan === 'starter') return tier === 'ultra' ? 'Individual Ultra' : tier === 'pro_plus' ? 'Individual Pro+' : 'Individual Pro'
  return ({ free: 'Free', team: 'Team', payg: 'Build', enterprise: 'Enterprise' } as Record<PlanChoice, string>)[plan]
}

export function AuthExperience({ mode, plan: initialPlan, tier: initialTier, error: initialError }: { mode: AuthMode; plan?: string; tier?: string; error?: string }) {
  const router = useRouter()
  const tier = ['pro', 'pro_plus', 'ultra'].includes(initialTier || '') ? initialTier! : 'pro'
  const plan = validPlans.has(initialPlan as PlanChoice) ? initialPlan as PlanChoice : undefined
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [mfaUserId, setMfaUserId] = useState('')
  const [seatCount, setSeatCount] = useState(1)
  const [mfa, setMfa] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(initialError ? 'Sign-in could not be completed. Please try again.' : '')

  async function beginCheckout(token: string, choice: PlanChoice) {
    setBusy(true)
    setError('')
    try {
      const quoteResponse = await fetch('/api/pricing', { cache: 'no-store' })
      const quote = quoteResponse.ok ? await quoteResponse.json().catch(() => ({})) : {}
      const result = await pragmaApi<{ paymentUrl?: string; redirectTo?: string; success?: boolean }>('auth/plan-choice', {
        method: 'POST', token,
        body: {
          plan: choice,
          tier: choice === 'starter' ? tier : undefined,
          seatCount: ['team', 'enterprise'].includes(choice) ? seatCount : undefined,
          currency: quote?.currency,
          source: 'pragma',
          returnToGetPragma: true,
        },
      })
      if (result.paymentUrl) {
        window.location.assign(result.paymentUrl)
        return
      }
      router.replace('/workspace')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not start Pragma checkout.')
      setBusy(false)
    }
  }

  async function completeAuthentication(token: string, user?: unknown) {
    savePragmaSession(token, user)
    if (plan) {
      await beginCheckout(token, plan)
      return
    }
    if (mode === 'signup') {
      await beginCheckout(token, 'free')
      return
    }
    try {
      const result = await pragmaApi<{ billingAccount?: Record<string, any> }>('billing/account', { token })
      const account = result.billingAccount
      const active = account?.status === 'active' || account?.trialActive === true
      if (account?.source === 'pragma' && active) router.replace('/workspace')
      else router.replace('/pricing?choose=pragma')
    } catch {
      router.replace('/pricing?choose=pragma')
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mode === 'signup' && password !== confirmPassword) {
      setError('The passwords do not match.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const response = await pragmaApi<{ token?: string; user?: unknown; requiresMfa?: boolean; userId?: string }>(`auth/${mode === 'signup' ? 'signup' : 'signin'}`, {
        method: 'POST',
        body: mode === 'signup' ? { name, email, password, source: 'pragma' } : { email, password },
      })
      if (response.requiresMfa) {
        setMfaUserId(response.userId || '')
        setMfa(true)
        setBusy(false)
        return
      }
      if (!response.token) throw new Error('The authentication service did not return a session.')
      if (mode === 'signup') {
        const referralCode = new URLSearchParams(window.location.search).get('ref') || ''
        if (referralCode) await pragmaApi('pragma/referrals/claim-signup', { method: 'POST', token: response.token, body: { referralCode } }).catch(() => null)
      }
      await completeAuthentication(response.token, response.user)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Authentication failed. Please try again.')
      setBusy(false)
    }
  }

  async function verifyMfa(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const response = await pragmaApi<{ token?: string; user?: unknown }>('auth/verify-mfa', {
        method: 'POST', body: { userId: mfaUserId, otp },
      })
      if (!response.token) throw new Error('The security check did not return a session.')
      await completeAuthentication(response.token, response.user)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The code could not be verified.')
      setBusy(false)
    }
  }

  function startProvider(provider: 'google' | 'github') {
    const url = new URL(`${apiBase}/auth/${provider}`)
    url.searchParams.set('getpragma', '1')
    url.searchParams.set('mode', mode)
    url.searchParams.set('redirect', '/auth/callback')
    const referralCode = new URLSearchParams(window.location.search).get('ref')
    if (referralCode) url.searchParams.set('ref', referralCode)
    if (plan) url.searchParams.set('plan', plan)
    if (plan === 'starter') url.searchParams.set('tier', tier)
    window.location.assign(url.toString())
  }

  const heading = mfa ? 'Verify it’s you' : mode === 'signup' ? 'Create your Pragma account' : 'Welcome to Pragma'
  return <section className="auth-page">
    <aside className="auth-art" aria-label="Pragma development workspace artwork">
      <div className="auth-art-mark">P</div><p className="auth-art-caption">Pragma / close to the work</p>
      <img src="/images/start-14.jpg" alt="A developer working across a desk of screens" />
      <div className="auth-art-copy"><span>YOUR PROJECT. YOUR WORKFLOW.</span><h2>Keep your agent close to the work.</h2></div>
    </aside>
    <div className="auth-form-column">
      <div className="auth-topline"><Link href="/" className="auth-brand"><img src="/brand/pragma-mark-light.svg" alt="" /> <img src="/brand/pragma-wordmark-light.svg" alt="Pragma" /></Link><ColorModeSwitch /></div>
      <div className="auth-card">
        <p className="auth-kicker">PRAGMA / ACCOUNT</p><h1>{heading}</h1>
        <p className="auth-intro">{plan ? `Continue with ${planTitle(plan, tier)}. Your plan and payment status will be confirmed by CredVault.` : mode === 'signup' ? 'Create an account to set up your individual or team workspace.' : 'Sign in to open your Pragma workspace or continue to the desktop app.'}</p>
        {!mfa && <div className="auth-socials"><button type="button" onClick={() => startProvider('google')} disabled={busy}><b>G</b> Continue with Google</button><button type="button" onClick={() => startProvider('github')} disabled={busy}><b>⌘</b> Continue with GitHub</button></div>}
        {!mfa && <div className="auth-divider"><span>or use your email</span></div>}
        {error && <p className="auth-error" role="alert">{error}</p>}
        {mfa ? <form onSubmit={verifyMfa} className="auth-fields"><p className="auth-help">Enter the six-digit code requested by your account.</p><label>Security code<input value={otp} onChange={(event) => setOtp(event.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" required /></label><button className="auth-submit" disabled={busy}>{busy ? 'Checking…' : 'Verify code'}</button><button className="auth-secondary" type="button" onClick={() => { setMfa(false); setOtp('') }}>Back to sign in</button></form> : <form onSubmit={submit} className="auth-fields">
          {mode === 'signup' && <label>Name<input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required /></label>}
          <label>Email<input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" required /></label>
          <label>Password<input value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={8} required /></label>
          {mode === 'signup' && <label>Confirm password<input value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} type="password" autoComplete="new-password" minLength={8} required /></label>}
          {mode === 'signin' && <Link className="auth-forgot" href="/forgot-password">Forgot password?</Link>}
          {['team', 'enterprise'].includes(plan || '') && <label>Seats<input type="number" min={1} max={plan === 'team' ? 5 : 1000} value={seatCount} onChange={(event) => setSeatCount(Math.max(1, Number(event.target.value) || 1))} /></label>}
          {plan === 'free' && <p className="auth-notice">Free Pragma access currently includes a Paystack payment-method verification step. Any amount and refund details are shown before you authorize payment.</p>}
          <button className="auth-submit" disabled={busy}>{busy ? 'Continuing…' : mode === 'signup' ? 'Create account' : plan ? `Continue with ${planTitle(plan, tier)}` : 'Sign in'}</button>
        </form>}
        {!mfa && <p className="auth-switch">{mode === 'signup' ? 'Already have an account?' : 'New to Pragma?'} <Link href={`${mode === 'signup' ? '/sign-in' : '/sign-up'}${plan ? `?plan=${plan}${plan === 'starter' ? `&tier=${tier}` : ''}` : ''}`}>{mode === 'signup' ? 'Sign in' : 'Create account'}</Link></p>}
        <p className="auth-legal">By continuing, you agree to Pragma’s <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.</p>
      </div>
      <Link className="auth-back" href="/">← Back to Pragma</Link>
    </div>
  </section>
}
