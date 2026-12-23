'use client'

import { Suspense } from 'react'
import { PaymentReturn } from '@/components/payment-return'

export default function PaymentReturnPage() {
  return <Suspense fallback={<section className="auth-status-page"><div className="auth-status-card"><h1>Checking payment</h1></div></section>}><PaymentReturn /></Suspense>
}
