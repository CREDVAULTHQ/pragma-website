import { AuthExperience } from '@/components/auth-experience'

export const metadata = { title: 'Sign in' }

export default async function SignInPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams
  return <AuthExperience mode="signin" plan={typeof query.plan === 'string' ? query.plan : undefined} tier={typeof query.tier === 'string' ? query.tier : undefined} error={typeof query.error === 'string' ? query.error : undefined} />
}
