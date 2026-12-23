'use client'

import { Suspense } from 'react'
import { AuthCallback } from '@/components/auth-callback'

export default function AuthCallbackPage() {
  return <Suspense fallback={<section className="auth-status-page"><div className="auth-status-card"><h1>Signing you in</h1><p>Finishing your secure sign-in…</p></div></section>}><AuthCallback /></Suspense>
}
