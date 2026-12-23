import { ReferralLandingClient } from '@/components/referral-landing-client'

export default async function ReferralPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  if (!/^[a-zA-Z0-9_-]{1,180}$/.test(code)) return <ReferralLandingClient code="" />
  return <ReferralLandingClient code={code} />
}
