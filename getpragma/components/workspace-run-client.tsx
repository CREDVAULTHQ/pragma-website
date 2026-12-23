'use client'
/* eslint @typescript-eslint/no-explicit-any: off */

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { getPragmaToken } from '@/lib/pragma-api'

type Payload = Record<string, any>
const isOpen = (status: string) => !['completed', 'failed', 'cancelled', 'expired'].includes(status)

export function WorkspaceRunClient({ runId }: { runId: string }) {
  const [token, setToken] = useState('')
  const [run, setRun] = useState<Payload | null>(null)
  const [actions, setActions] = useState<Payload[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const load = useCallback(async (session: string) => {
    const response = await fetch(`/api/backend/pragma/cloud/runs/${encodeURIComponent(runId)}`, { headers: { Authorization: `Bearer ${session}` }, cache: 'no-store' })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || 'Could not load this run.')
    setRun(result.run || result)
    if (result.run?.executionMode === 'private_harness' && result.run?.status === 'awaiting_approval') {
      const pending = await fetch(`/api/backend/pragma/cloud/runs/${encodeURIComponent(runId)}/confirmation`, { headers: { Authorization: `Bearer ${session}` }, cache: 'no-store' })
      const details = await pending.json()
      if (!pending.ok) throw new Error(details.error || 'Could not load pending actions.')
      setActions(details.actions || [])
    } else setActions([])
  }, [runId])

  useEffect(() => {
    const session = getPragmaToken()
    if (!session) { window.location.replace(`/sign-in?redirect=${encodeURIComponent(`/workspace/runs/${runId}`)}`); return }
    // Load the authenticated run record after session hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToken(session)
    void load(session).catch((caught) => setError(caught instanceof Error ? caught.message : 'Could not load this run.'))
  }, [load, runId])

  useEffect(() => {
    if (!token || !run || !isOpen(String(run.status || ''))) return
    const timer = window.setInterval(() => { void load(token).catch((caught) => setError(caught instanceof Error ? caught.message : 'Could not refresh this run.')) }, 2000)
    return () => window.clearInterval(timer)
  }, [load, run, token])

  async function respond(actionEventId: string, accept: boolean) {
    setBusy(true); setError('')
    try {
      const response = await fetch(`/api/backend/pragma/cloud/runs/${encodeURIComponent(runId)}/confirmation`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ actionEventId, accept }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Could not update this approval.')
      await load(token)
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Could not update this approval.') }
    finally { setBusy(false) }
  }

  return <div className="workspace-feature-page">
    <header className="workspace-heading"><div><p className="auth-kicker">PRAGMA / RUN DETAIL</p><h1>Cloud run</h1><p>Review the agent’s progress, requests, and result.</p></div><Link className="button button-light" href="/workspace/runs">← Back to runs</Link></header>
    {error && <p className="workspace-alert" role="alert">{error}</p>}
    {!run && !error && <p className="workspace-empty">Loading run…</p>}
    {run && <>
      <section className="workspace-section"><div className="workspace-section-title"><h2>Run status</h2><span className="workspace-record-status">{run.status || 'Unknown'}</span></div><div className="workspace-summary-grid"><article className="workspace-summary"><span>SOURCE</span><strong>{run.source || '—'}</strong><p>Execution mode: {run.executionMode === 'private_harness' ? 'CompOS Harness' : 'GitHub context'}</p></article><article className="workspace-summary"><span>CREATED</span><strong>{run.createdAt ? new Date(run.createdAt).toLocaleString() : '—'}</strong><p>Completed: {run.completedAt ? new Date(run.completedAt).toLocaleString() : '—'}</p></article><article className="workspace-summary"><span>GITHUB CONTEXT</span><strong>{run.githubContext?.filesFetched ?? '—'} files</strong><p>{(run.githubContext?.repos || []).join(', ') || 'No repository context recorded'}</p></article></div></section>
      {run.status === 'awaiting_approval' && <section className="workspace-section"><div className="workspace-section-title"><div><p className="auth-kicker">REVIEW REQUIRED</p><h2>Actions awaiting approval</h2></div></div>{!actions.length ? <p className="workspace-empty">Loading pending actions…</p> : actions.map((action: Payload) => <article className="approval-action" key={action.id}><div><strong>{action.toolName}</strong><p>{action.summary || 'The agent requested a tool action.'}</p>{action.action && <pre className="workspace-data">{JSON.stringify(action.action, null, 2)}</pre>}</div><div className="approval-buttons"><button disabled={busy} onClick={() => void respond(action.id, true)}>Approve</button><button disabled={busy} onClick={() => void respond(action.id, false)}>Reject</button></div></article>)}</section>}
      <section className="workspace-section"><h2>Prompt</h2><pre className="workspace-data">{run.prompt || 'No prompt recorded.'}</pre></section>
      <section className="workspace-section"><h2>Output</h2><pre className="workspace-data">{run.output || run.error || 'Still running or waiting for an AI provider response.'}</pre></section>
    </>}
  </div>
}
