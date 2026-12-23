import { notFound } from 'next/navigation'
import { WorkspaceRunClient } from '@/components/workspace-run-client'

export default async function WorkspaceRunPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[a-zA-Z0-9_-]{1,180}$/.test(id)) notFound()
  return <WorkspaceRunClient runId={id} />
}
