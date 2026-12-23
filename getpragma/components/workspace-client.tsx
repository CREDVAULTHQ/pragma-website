'use client'
/* eslint @typescript-eslint/no-explicit-any: off */

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { clearPragmaSession, getPragmaToken, pragmaApi, productPlanName, savePragmaSession } from '@/lib/pragma-api'
import { ReferralsClient } from '@/components/referrals-client'
import { AppearanceClient } from '@/components/appearance-client'
import { SettingsClient } from '@/components/settings-client'

const sections = [
  ['overview', 'Overview'], ['runs', 'Runs'], ['environments', 'Environments'], ['agents', 'Agents'],
  ['schedules', 'Schedules'], ['workflows', 'Workflows'], ['data', 'Data'], ['billing', 'Billing'],
  ['usage', 'Usage'], ['referrals', 'Referrals'], ['appearance', 'Personal appearance'], ['settings', 'Account settings'],
] as const
type Section = typeof sections[number][0]
type Payload = Record<string, any>
const isActive = (account: Payload | null) => account?.status === 'active' || account?.trialActive === true
const display = (value: unknown, fallback = '—') => value == null || value === '' ? fallback : String(value)
const count = (value: unknown) => Array.isArray(value) ? value.length : 0

export function WorkspaceClient({ section }: { section: string }) {
  const router = useRouter()
  const currentSection = sections.some(([key]) => key === section) ? section as Section : 'overview'
  const [token, setToken] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [profile, setProfile] = useState<Payload | null>(null)
  const [billing, setBilling] = useState<Payload | null>(null)
  const [usage, setUsage] = useState<Payload | null>(null)
  const [teams, setTeams] = useState<Payload[]>([])
  const [currentTenant, setCurrentTenant] = useState('')
  const [cloud, setCloud] = useState<Payload>({})
  const [sectionData, setSectionData] = useState<Payload>({})
  const [switching, setSwitching] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [teamBusy, setTeamBusy] = useState(false)
  const [teamNotice, setTeamNotice] = useState('')

  const load = useCallback(async (sessionToken: string) => {
    setLoading(true)
    setError('')
    const [profileResult, billingResult, usageResult, teamResult, cloudResult] = await Promise.allSettled([
      pragmaApi<Payload>('auth/profile', { token: sessionToken }),
      pragmaApi<Payload>('billing/account', { token: sessionToken }),
      pragmaApi<Payload>('billing/usage/current', { token: sessionToken }),
      pragmaApi<Payload>('pragma/teams', { token: sessionToken }),
      pragmaApi<Payload>('pragma/cloud/overview', { token: sessionToken }),
    ])
    if (profileResult.status === 'rejected' && billingResult.status === 'rejected') {
      setLoading(false)
      clearPragmaSession()
      router.replace('/sign-in?redirect=%2Fworkspace')
      return
    }
    const account = billingResult.status === 'fulfilled' ? billingResult.value.billingAccount || null : null
    if (!account || account.source !== 'pragma' || !isActive(account)) {
      setBilling(account)
      setLoading(false)
      if (account?.status === 'pending') setError('Your plan is waiting for payment confirmation. You can check billing or return to plans.')
      else router.replace('/pricing?choose=pragma')
      return
    }
    setProfile(profileResult.status === 'fulfilled' ? profileResult.value.user || profileResult.value : null)
    setBilling(account)
    setUsage(usageResult.status === 'fulfilled' ? usageResult.value : null)
    const roster = teamResult.status === 'fulfilled' ? teamResult.value : {}
    const availableTeams = Array.isArray(roster.teams) ? roster.teams : []
    setTeams(availableTeams)
    const activeTenant = String(roster.currentTenantId || '')
    setCurrentTenant(activeTenant)
    setCloud(cloudResult.status === 'fulfilled' ? cloudResult.value : {})
    setLoading(false)
  }, [router])

  useEffect(() => {
    const session = getPragmaToken()
    if (!session) {
      const handoffCode = currentSection === 'referrals' ? new URLSearchParams(window.location.search).get('hs') : null
      if (handoffCode) {
        void pragmaApi<Payload>('pragma/referrals/handoff/consume', { method: 'POST', body: { code: handoffCode } }).then((result) => {
          if (!result.token) throw new Error('The secure referral link did not return a session.')
          savePragmaSession(result.token, result.user)
          window.history.replaceState({}, '', '/workspace/referrals')
          setToken(result.token)
          void load(result.token)
        }).catch((caught) => { setError(caught instanceof Error ? caught.message : 'The secure referral link could not be opened.'); setLoading(false) })
        return
      }
      router.replace(`/sign-in?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`)
      return
    }
    // Session state comes from browser storage and is needed by workspace actions.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToken(session)
    // Session hydration is an external browser-storage read; load owns the async state transition.
    void load(session)
  }, [currentSection, load, router])

  useEffect(() => {
    const token = getPragmaToken()
    if (!token || loading || error) return
    let cancelled = false
    async function loadSection() {
      const safe = async (path: string): Promise<Payload> => pragmaApi<Payload>(path, { token }).catch(() => ({} as Payload))
      let result: Payload = {}
      if (currentSection === 'billing') {
        const [invoices, methods] = await Promise.all([safe('billing/invoices'), safe('billing/payment-methods')])
        result = { invoices: invoices.invoices || invoices, paymentMethods: methods.paymentMethods || methods.methods || [] }
      } else if (currentSection === 'data') {
        const [clusters, migrations] = await Promise.all([safe('clusters'), safe('migrations')])
        result = { clusters: clusters.clusters || [], migrations: migrations.migrations || [] }
      } else if (currentSection === 'workflows') {
        const workflows = await safe('workflows')
        result = { workflows: workflows.workflows || [] }
      }
      if (!cancelled) setSectionData(result)
    }
    void loadSection()
    return () => { cancelled = true }
  }, [currentSection, error, loading, token])

  const activeTeam = useMemo(() => teams.find((team) => String(team.tenantId) === currentTenant), [teams, currentTenant])
  const canManageTeam = Boolean(activeTeam?.canInvite && ['owner', 'admin'].includes(String(activeTeam?.role || '').toLowerCase()))
  const planName = productPlanName(billing)
  const requestUsed = usage?.usage?.requests ?? usage?.currentPeriod?.requests ?? billing?.aiRequestsUsedThisMonth
  const requestLimit = activeTeam?.entitlements?.aiRequestsPerMonth ?? billing?.monthlyRequestLimit
  const userName = profile?.name || profile?.email?.split('@')[0] || 'there'

  async function switchWorkspace(tenantId: string) {
    const team = teams.find((item) => String(item.tenantId) === tenantId)
    if (!team || !token || switching) return
    setSwitching(true)
    try {
      const result = await pragmaApi<Payload>(`pragma/teams/${encodeURIComponent(team.uid)}/switch`, { method: 'POST', token, body: {} })
      const nextToken = typeof result.token === 'string' ? result.token : token
      if (typeof result.token === 'string') localStorage.setItem('token', result.token)
      setCurrentTenant(tenantId)
      await load(nextToken)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not switch workspaces.')
    } finally { setSwitching(false) }
  }

  async function signOut() {
    if (token) await pragmaApi('auth/logout', { method: 'POST', token }).catch(() => {})
    clearPragmaSession()
    router.replace('/sign-in')
  }

  async function inviteTeammate(event: FormEvent) {
    event.preventDefault()
    if (!activeTeam?.uid || !canManageTeam || !inviteEmail.trim()) return
    setTeamBusy(true); setTeamNotice('')
    try {
      await pragmaApi(`pragma/teams/${encodeURIComponent(activeTeam.uid)}/invite`, { method: 'POST', token, body: { email: inviteEmail.trim(), role: 'member' } })
      setInviteEmail(''); setTeamNotice('Invitation sent.'); await load(token)
    } catch (caught) { setTeamNotice(caught instanceof Error ? caught.message : 'Could not invite this teammate.') }
    finally { setTeamBusy(false) }
  }

  async function removeTeammate(userId: string) {
    if (!activeTeam?.uid || !canManageTeam || !window.confirm('Remove this member from the active Pragma workspace?')) return
    setTeamBusy(true); setTeamNotice('')
    try { await pragmaApi(`pragma/teams/${encodeURIComponent(activeTeam.uid)}/members/${encodeURIComponent(userId)}`, { method: 'DELETE', token }); setTeamNotice('Member access removed.'); await load(token) }
    catch (caught) { setTeamNotice(caught instanceof Error ? caught.message : 'Could not remove this member.') }
    finally { setTeamBusy(false) }
  }

  async function revokeTeammateInvite(inviteId: string) {
    if (!activeTeam?.uid || !canManageTeam || !window.confirm('Cancel this pending workspace invitation?')) return
    setTeamBusy(true); setTeamNotice('')
    try { await pragmaApi(`pragma/teams/${encodeURIComponent(activeTeam.uid)}/invitations/${encodeURIComponent(inviteId)}/revoke`, { method: 'POST', token, body: {} }); setTeamNotice('Invitation cancelled.'); await load(token) }
    catch (caught) { setTeamNotice(caught instanceof Error ? caught.message : 'Could not cancel this invitation.') }
    finally { setTeamBusy(false) }
  }

  if (loading) return <section className="workspace-loading"><span className="auth-spinner" /><p>Loading your Pragma workspace…</p></section>
  if (error && !billing) return <section className="workspace-message"><p className="auth-kicker">PRAGMA / WORKSPACE</p><h1>Workspace status</h1><p>{error}</p><Link className="button button-dark" href="/pricing">View plans</Link></section>
  if (error && billing?.status === 'pending') return <section className="workspace-message"><p className="auth-kicker">PRAGMA / BILLING</p><h1>Payment confirmation pending</h1><p>{error}</p><Link className="button button-dark" href="/pricing">Review plans</Link></section>

  return <div className="workspace-shell">
    <header className="workspace-topbar"><Link href="/workspace" className="workspace-brand"><img src="/brand/pragma-mark-light.svg" alt=""/><span>Pragma <strong>{planName}</strong></span></Link>
      {teams.length > 0 && <label className="workspace-switcher"><span>Workspace</span><select value={currentTenant} disabled={switching} onChange={(event) => void switchWorkspace(event.target.value)} aria-label="Current workspace">{teams.map((team) => <option key={team.uid} value={team.tenantId}>{team.name}</option>)}</select></label>}
      <div className="workspace-user"><span>{display(profile?.email, 'Signed in')}</span><button type="button" onClick={signOut}>Sign out</button></div>
    </header>
    <div className="workspace-body"><nav className="workspace-nav" aria-label="Pragma workspace">
      <p className="workspace-nav-label">WORKSPACE</p>
      {sections.map(([key, label], index) => <Link key={key} href={key === 'overview' ? '/workspace' : `/workspace/${key}`} className={currentSection === key ? 'active' : ''}><span className="workspace-nav-index">{String(index + 1).padStart(2, '0')}</span>{label}</Link>)}
      <div className="workspace-plan-note"><span className="workspace-plan-pill">{planName}</span><p>{display(billing?.status, 'Active')} · {display(billing?.currency, '—')}</p><Link href="/workspace/billing">Manage billing →</Link></div>
    </nav>
    <main className="workspace-main">
      <div className="workspace-heading"><div><p className="auth-kicker">PRAGMA / {currentSection.toUpperCase()}</p><h1>{currentSection === 'overview' ? `Welcome, ${userName}` : sections.find(([key]) => key === currentSection)?.[1]}</h1><p>{currentSection === 'overview' ? 'Your account, plans, team access, model usage, and development work in one place.' : 'Live information for the active Pragma workspace.'}</p></div></div>
      {currentSection === 'overview' && <>
        <div className="workspace-summary-grid">
          <article className="workspace-summary"><span>PLAN</span><strong>{planName}</strong><p>{display(billing?.status, 'Status unavailable')}</p><Link href="/workspace/billing">Plan and invoices →</Link></article>
          <article className="workspace-summary"><span>SEATS</span><strong>{activeTeam?.members?.length ?? '—'}{activeTeam?.maxSeats ? ` / ${activeTeam.maxSeats}` : ''}</strong><p>{activeTeam?.name || 'Personal workspace'}</p><Link href="/workspace/settings">Account and access →</Link></article>
          <article className="workspace-summary"><span>AI REQUESTS</span><strong>{requestUsed == null ? '—' : Number(requestUsed).toLocaleString()}</strong><p>{requestLimit == null ? 'Usage limit supplied by plan' : `of ${Number(requestLimit).toLocaleString()} this period`}</p><Link href="/workspace/usage">Usage details →</Link></article>
        </div>
        <section className="workspace-section"><div className="workspace-section-title"><div><p className="auth-kicker">FIRST STEPS</p><h2>Set up your workspace</h2></div></div><div className="workspace-steps"><Link href="/workspace/environments"><span>01</span><strong>Create an environment</strong><small>Connect a repository and runtime details for cloud work.</small></Link><Link href="/workspace/runs"><span>02</span><strong>Start a run</strong><small>Review agent runs and their current state.</small></Link><Link href="/download"><span>03</span><strong>Install Pragma</strong><small>Use the desktop app for local project work.</small></Link></div></section>
        <section className="workspace-section"><div className="workspace-section-title"><div><p className="auth-kicker">CLOUD WORK</p><h2>Runs and environments</h2></div><Link href="/workspace/runs">View runs →</Link></div><RecordList rows={cloud.runs || []} empty="No runs have been recorded for this workspace yet." /></section>
        {activeTeam && activeTeam.members?.length > 0 && <section className="workspace-section"><div className="workspace-section-title"><div><p className="auth-kicker">PEOPLE</p><h2>Workspace members</h2></div></div><div className="workspace-table"><div className="workspace-table-head"><span>Member</span><span>Role</span><span>Status</span></div>{activeTeam.members.map((member: Payload, index: number) => <div className="workspace-table-row" key={member.membershipId || member.uid || index}><span>{member.name || member.email || 'Workspace member'}</span><span>{member.role || 'Member'}</span><span>{member.status || 'Active'}</span></div>)}</div></section>}
      </>}
      {currentSection === 'runs' && <><p className="workspace-lede">Cloud runs started for this workspace, with their current state and prompt. Open a run to inspect its output or respond to pending agent approvals.</p>{!cloud.runs?.length ? <p className="workspace-empty">No runs have been recorded for this workspace yet.</p> : <div className="workspace-record-list">{cloud.runs.map((run: Payload, index: number) => <Link className="workspace-record workspace-record-link" href={`/workspace/runs/${encodeURIComponent(String(run.taskId || run.id))}`} key={run.taskId || run.id || index}><div><strong>{display(run.prompt || run.name, 'Agent run')}</strong><p>{display(run.source, 'Pragma')} · {run.createdAt ? new Date(run.createdAt).toLocaleString() : 'Recent activity'}</p></div><span className="workspace-record-status">{display(run.status || run.state, 'Saved')} →</span></Link>)}</div>}</>}
      {currentSection === 'environments' && <><p className="workspace-lede">Repository and runtime environments available to cloud runs.</p><RecordList rows={cloud.environments || []} empty="No environments are configured yet. Create one from the Pragma desktop app." /></>}
      {currentSection === 'agents' && <><p className="workspace-lede">Saved agents belonging to the active workspace.</p><RecordList rows={cloud.agents || []} empty="No saved agents are configured yet." /></>}
      {currentSection === 'schedules' && <><p className="workspace-lede">Scheduled work for the active workspace.</p><RecordList rows={cloud.schedules || []} empty="No schedules are configured yet." /></>}
      {currentSection === 'workflows' && <><p className="workspace-lede">Workspace workflows saved in the CredVault backend.</p><RecordList rows={sectionData.workflows || []} empty="No saved workflows are available in this workspace." /></>}
      {currentSection === 'data' && <><p className="workspace-lede">Live clusters and data flows available to your account.</p><div className="workspace-summary-grid"><article className="workspace-summary"><span>DATABASE CLUSTERS</span><strong>{count(sectionData.clusters)}</strong><p>Visible to the active account</p></article><article className="workspace-summary"><span>DATA FLOWS</span><strong>{count(sectionData.migrations)}</strong><p>Import and migration activity</p></article></div><RecordList rows={sectionData.clusters || []} empty="No clusters are available for this account." /></>}
      {currentSection === 'billing' && <><div className="workspace-summary-grid"><article className="workspace-summary"><span>PLAN</span><strong>{planName}</strong><p>{display(billing?.status, 'Status unavailable')}</p></article><article className="workspace-summary"><span>CURRENCY</span><strong>{display(billing?.currency)}</strong><p>Charge currency recorded by billing</p></article><article className="workspace-summary"><span>PAYMENT METHOD</span><strong>{sectionData.paymentMethods?.length ? 'On file' : 'Not saved'}</strong><p>Paystack manages payment details</p></article></div><section className="workspace-section"><div className="workspace-section-title"><h2>Invoices</h2></div><RecordList rows={sectionData.invoices || []} empty="No invoices have been created for this workspace yet." /></section><Link className="button button-dark" href="/pricing">Compare Pragma plans</Link></>}
      {currentSection === 'usage' && <><div className="workspace-summary-grid"><article className="workspace-summary"><span>MODEL REQUESTS</span><strong>{requestUsed == null ? '—' : Number(requestUsed).toLocaleString()}</strong><p>Current billing period</p></article><article className="workspace-summary"><span>PLAN ALLOWANCE</span><strong>{requestLimit == null ? '—' : Number(requestLimit).toLocaleString()}</strong><p>Allowance reported by the active workspace plan</p></article><article className="workspace-summary"><span>PLAN</span><strong>{planName}</strong><p>{display(billing?.currency)}</p></article></div><pre className="workspace-data">{JSON.stringify(usage?.usage || usage?.summary || {}, null, 2)}</pre></>}
      {currentSection === 'referrals' && <ReferralsClient />}
      {currentSection === 'appearance' && <AppearanceClient />}
      {currentSection === 'settings' && <><SettingsClient /><section className="workspace-section"><div className="workspace-section-title"><div><p className="auth-kicker">ACTIVE WORKSPACE</p><h2>Team and access</h2></div></div><div className="workspace-summary-grid"><article className="workspace-summary"><span>WORKSPACE</span><strong>{activeTeam?.name || 'Personal workspace'}</strong><p>{display(activeTeam?.role, 'Member')}</p></article><article className="workspace-summary"><span>MEMBERS</span><strong>{activeTeam?.members?.length ?? '—'}</strong><p>{activeTeam?.maxSeats ? `${activeTeam?.maxSeats} seats in this plan` : 'Seat limit from plan'}</p></article></div>{teamNotice && <p className="workspace-alert" role="status">{teamNotice}</p>}{canManageTeam && <form className="workspace-form team-invite-form" onSubmit={(event) => void inviteTeammate(event)}><label>Invite a teammate by email<input type="email" value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} placeholder="teammate@example.com" required /></label><button className="button button-dark" disabled={teamBusy || !inviteEmail.trim()}>{teamBusy ? 'Working…' : 'Invite teammate'}</button></form>}{activeTeam?.members?.length ? <div className="workspace-table"><div className="workspace-table-head"><span>Member</span><span>Role</span><span>Joined</span>{canManageTeam && <span>Manage</span>}</div>{activeTeam.members.map((member: Payload, index: number) => <div className="workspace-table-row" key={member.membershipId || member.uid || index}><span>{member.name || member.email || 'Workspace member'}</span><span>{member.role || 'Member'}</span><span>{member.joinedAt ? new Date(member.joinedAt).toLocaleDateString() : 'Active'}</span>{canManageTeam && member.role !== 'owner' && <span><button className="workspace-small-danger" type="button" disabled={teamBusy} onClick={() => void removeTeammate(String(member.uid || member.membershipId))}>Remove</button></span>}</div>)}</div> : <p className="workspace-empty">Personal workspace access is managed by your account.</p>}{activeTeam?.pendingInvites?.length > 0 && <><h3>Pending invitations</h3><div className="workspace-table">{activeTeam?.pendingInvites?.map((invite: Payload) => <div className="workspace-table-row" key={invite.inviteId}><span>{invite.email}</span><span>{invite.role}</span><span>{invite.expiresAt ? `Expires ${new Date(invite.expiresAt).toLocaleDateString()}` : 'Pending'}</span>{canManageTeam && <span><button className="workspace-small-danger" type="button" disabled={teamBusy} onClick={() => void revokeTeammateInvite(String(invite.inviteId))}>Revoke</button></span>}</div>)}</div></>}</section><button className="workspace-signout" type="button" onClick={signOut}>Sign out of Pragma</button></>}
      <footer className="workspace-footer"><span>Pragma workspace · live account data</span><Link href="/docs">Open Pragma documentation →</Link></footer>
    </main></div>
  </div>
}

function RecordList({ rows, empty }: { rows: Payload[]; empty: string }) {
  if (!rows.length) return <p className="workspace-empty">{empty}</p>
  return <div className="workspace-record-list">{rows.map((row, index) => <article className="workspace-record" key={row.uid || row.taskId || row.id || index}><div><strong>{display(row.name || row.prompt || row.title, 'Pragma activity')}</strong><p>{display(row.description || row.repository || row.environmentName || row.updatedAt, 'Active workspace record')}</p></div><span className="workspace-record-status">{display(row.status || row.state, 'Saved')}</span></article>)}</div>
}
