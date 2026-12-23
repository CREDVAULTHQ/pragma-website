import { notFound } from 'next/navigation'
import { WorkspaceClient } from '@/components/workspace-client'

const allowed = new Set(['runs', 'environments', 'agents', 'schedules', 'workflows', 'data', 'billing', 'usage', 'referrals', 'appearance', 'settings'])
export default async function WorkspaceSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params
  if (!allowed.has(section)) notFound()
  return <WorkspaceClient section={section} />
}
