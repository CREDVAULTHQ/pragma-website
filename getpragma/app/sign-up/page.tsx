import { AuthExperience } from '@/components/auth-experience'

export const metadata = { title: 'Create account' }

export default async function SignUpPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams
  return <AuthExperience mode="signup" plan={typeof query.plan === 'string' ? query.plan : undefined} tier={typeof query.tier === 'string' ? query.tier : undefined} error={typeof query.error === 'string' ? query.error : undefined} />
}
