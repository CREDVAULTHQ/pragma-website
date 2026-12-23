import { redirect } from 'next/navigation'

export default async function ReferralPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams
  const ref = typeof query.ref === 'string' ? query.ref : typeof query.code === 'string' ? query.code : undefined
  redirect(ref ? `/sign-up?ref=${encodeURIComponent(ref)}` : '/sign-up')
}
