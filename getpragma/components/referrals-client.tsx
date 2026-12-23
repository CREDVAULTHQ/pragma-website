'use client'
/* eslint @typescript-eslint/no-explicit-any: off */

import { FormEvent, useEffect, useState } from 'react'
import { pragmaApi, getPragmaToken } from '@/lib/pragma-api'

type Data = Record<string, any>
const rewards = [
  { count: 1, label: 'Exclusive theme' }, { count: 5, label: 'Keycaps + stickers' },
  { count: 10, label: 'T-shirt' }, { count: 20, label: 'Notebook' },
  { count: 35, label: 'Baseball cap' }, { count: 50, label: 'Hoodie' },
  { count: 75, label: 'Premium Hydro Flask' }, { count: 100, label: 'Backpack' },
]

export function ReferralsClient() {
  const [token, setToken] = useState('')
  const [status, setStatus] = useState<Data | null>(null)
  const [teamMode, setTeamMode] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [individualType, setIndividualType] = useState('')
  const [individualOther, setIndividualOther] = useState('')
  const [discoverySource, setDiscoverySource] = useState('')
  const [socialAccounts, setSocialAccounts] = useState('')
  const [promotionPlan, setPromotionPlan] = useState('')
  const [brandAgreement, setBrandAgreement] = useState(false)
  const [rewardPreference, setRewardPreference] = useState('account_credit')
  const [inviteEmails, setInviteEmails] = useState('')

  async function load() {
    const session = getPragmaToken()
    if (!session) { setError('Sign in to view your private referral account.'); setLoading(false); return }
    setToken(session)
    setError('')
    try {
      let result: Data
      try {
        result = await pragmaApi<Data>('pragma/referrals/team/current/status', { token: session })
        setTeamMode(true)
      } catch {
        result = await pragmaApi<Data>('pragma/referrals/me', { token: session })
        setTeamMode(false)
      }
      const next = result.status || {}
      setStatus(next)
      setRewardPreference(next.rewardPreference || 'account_credit')
      const profile = next.referralProfile || {}
      setIndividualType(profile.individualType || '')
      setIndividualOther(profile.individualOther || '')
      setDiscoverySource(profile.discoverySource || '')
      setSocialAccounts(profile.socialAccounts || '')
      setPromotionPlan(profile.promotionPlan || '')
      setBrandAgreement(Boolean(profile.brandAgreementAcceptedAt))
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Referral information could not be loaded.')
    } finally { setLoading(false) }
  }
  useEffect(() => {
    // Loading referral records is an async browser API interaction.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
  }, [])

  const isAdmin = teamMode && ['owner', 'admin'].includes(String(status?.teamRole || '').toLowerCase())
  const needsAgreement = !teamMode && (individualType === 'influencer' || discoverySource === 'social_media')
  const eligible = Boolean(status?.eligibleToRefer)
  const counts = status?.counts || {}
  const total = Number(counts.total || 0)
  const paid = Number(counts.paid || 0)
  const qualifying = Number(counts.confirmed || status?.numberClaimed || 0)
  const nextReward = rewards.find((reward) => reward.count > qualifying)
  const currency = String(status?.unlockCurrency || 'USD')
  const amount = (value: unknown) => new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(Number(value || 0))

  async function saveProfile(event: FormEvent) {
    event.preventDefault(); setSaving(true); setError(''); setNotice('')
    try {
      const path = teamMode ? 'pragma/referrals/team/current/profile' : 'pragma/referrals/me/profile'
      const body = teamMode ? { discoverySource } : { individualType, individualOther, discoverySource, socialAccounts, promotionPlan, brandAgreementAccepted: brandAgreement }
      const response = await pragmaApi<Data>(path, { method: 'PATCH', token, body })
      setStatus(response.status || status); setNotice('Referral profile saved.')
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Could not save the referral profile.') }
    finally { setSaving(false) }
  }

  async function unlock() {
    setSaving(true); setError(''); setNotice('')
    try {
      const response = await pragmaApi<Data>(teamMode ? 'pragma/referrals/team/current/unlock' : 'pragma/referrals/unlock', { method: 'POST', token })
      if (response.paymentUrl || response.redirectTo) window.location.assign(response.paymentUrl || response.redirectTo)
      else if (response.alreadyUnlocked) { setNotice('Referral access is already active.'); await load() }
      else setNotice('The unlock request was accepted. Refresh to see the updated access status.')
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Could not start the referral unlock.') }
    finally { setSaving(false) }
  }

  async function saveReward(value: string) {
    setRewardPreference(value)
    try { const result = await pragmaApi<Data>('pragma/referrals/me/reward-preference', { method: 'PATCH', token, body: { rewardPreference: value } }); setStatus(result.status || status) }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Could not save the reward preference.') }
  }

  async function sendInvites(event: FormEvent) {
    event.preventDefault(); setSaving(true); setError(''); setNotice('')
    try {
      const emails = inviteEmails.split(/[\s,;]+/).map((email) => email.trim()).filter(Boolean)
      const result = await pragmaApi<Data>('pragma/referrals/team/current/invite', { method: 'POST', token, body: { emails } })
      setNotice(`Sent ${result.successfulEmails?.length || 0} team referral invitation(s).`); setInviteEmails('')
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Could not send team invitations.') }
    finally { setSaving(false) }
  }

  async function copyLink() {
    if (!status?.referralUrl || !eligible) return
    await navigator.clipboard.writeText(status.referralUrl); setNotice('Referral link copied.')
  }

  if (loading) return <p className="workspace-loading">Loading your private referral account…</p>
  return <div className="workspace-feature-page">
    <header className="workspace-heading"><div><p className="auth-kicker">PRAGMA / REFERRALS</p><h1>{teamMode ? status?.teamName || 'Team referrals' : 'Your referrals'}</h1><p>Check access, share your link, and track qualifying referrals and rewards.</p></div></header>
    {error && <p className="workspace-alert" role="alert">{error}</p>}{notice && <p className="workspace-alert success" role="status">{notice}</p>}
    {!teamMode && <form className="workspace-section workspace-form" onSubmit={saveProfile}><div className="workspace-section-title"><div><p className="auth-kicker">REFERRAL PROFILE</p><h2>Tell us how you’ll share Pragma</h2></div></div>
      <label>Referrer type<select value={individualType} onChange={(event) => setIndividualType(event.target.value)} required><option value="">Choose one</option><option value="solo_developer">Solo developer</option><option value="hobbyist">Hobbyist</option><option value="influencer">Influencer / creator</option><option value="other">Other</option></select></label>
      {individualType === 'other' && <label>Your role or community<input value={individualOther} onChange={(event) => setIndividualOther(event.target.value)} maxLength={240} required /></label>}
      <label>Where did you first hear about Pragma?<select value={discoverySource} onChange={(event) => setDiscoverySource(event.target.value)} required><option value="">Choose a source</option><option value="friend_or_colleague">Friend or colleague</option><option value="social_media">Social media</option><option value="search_engine">Search engine</option><option value="blog_or_newsletter">Blog or newsletter</option><option value="event_or_meetup">Event or meetup</option><option value="online_community">Online community</option><option value="creator_or_influencer">Creator or influencer</option><option value="other">Other</option></select></label>
      {needsAgreement && <><label>Social platforms and handles<textarea value={socialAccounts} onChange={(event) => setSocialAccounts(event.target.value)} maxLength={600} required /></label><label>How will you promote Pragma?<textarea value={promotionPlan} onChange={(event) => setPromotionPlan(event.target.value)} maxLength={1000} required /></label><label className="workspace-check"><input type="checkbox" checked={brandAgreement} onChange={(event) => setBrandAgreement(event.target.checked)} /> I’ll describe Pragma accurately, disclose referral rewards, and follow platform rules.</label></>}
      {teamMode && !isAdmin && <p>Only a team owner or admin can edit this shared referral profile.</p>}
      <button className="button button-dark" disabled={saving || (teamMode && !isAdmin)}>{saving ? 'Saving…' : 'Save referral profile'}</button>
    </form>}
    {teamMode && <form className="workspace-section workspace-form" onSubmit={saveProfile}><p className="auth-kicker">TEAM REFERRAL PROFILE</p><h2>Where did your team hear about Pragma?</h2><label>Discovery source<select value={discoverySource} onChange={(event) => setDiscoverySource(event.target.value)} required><option value="">Choose a source</option><option value="friend_or_colleague">Friend or colleague</option><option value="social_media">Social media</option><option value="search_engine">Search engine</option><option value="blog_or_newsletter">Blog or newsletter</option><option value="event_or_meetup">Event or meetup</option><option value="online_community">Online community</option><option value="creator_or_influencer">Creator or influencer</option><option value="other">Other</option></select></label><button className="button button-dark" disabled={saving || !isAdmin}>{saving ? 'Saving…' : isAdmin ? 'Save team profile' : 'Team admin required'}</button></form>}
    <section className="workspace-section"><p className="auth-kicker">ACCESS</p><h2>{eligible ? 'Referral access is active' : 'Referral access is in its trust period'}</h2><p>{eligible ? 'Your referral link is ready.' : `${Number(status?.waitingDaysRemaining ?? status?.waitingPeriodDays ?? 42)} days remain before free referral access.`}</p>{status?.waitingPeriodEndsAt && <p>Free access date: {new Date(status.waitingPeriodEndsAt).toLocaleDateString()}</p>}
      {!eligible && (!teamMode || isAdmin) && <button type="button" className="button button-dark" disabled={saving} onClick={() => void unlock()}>Unlock early for {amount(status?.unlockAmount || 9)}</button>}
      {eligible && status?.referralUrl && <div className="referral-link-box"><code>{status.referralUrl}</code><button type="button" onClick={() => void copyLink()}>Copy referral link</button></div>}
      {eligible && teamMode && isAdmin && <form className="workspace-form" onSubmit={sendInvites}><label>Invite prospects by email<textarea value={inviteEmails} onChange={(event) => setInviteEmails(event.target.value)} placeholder="person@example.com, another@example.com" /></label><button className="button button-dark" disabled={saving || !inviteEmails.trim()}>{saving ? 'Sending…' : 'Send team referral invitations'}</button></form>}
      {eligible && !teamMode && <label className="reward-select">Reward preference<select value={rewardPreference} onChange={(event) => void saveReward(event.target.value)}><option value="account_credit">CredVault account credit</option><option value="theme_rewards">Pragma themes and workspace rewards</option><option value="cash_review">Cash payout review for paid referrals</option></select></label>}
    </section>
    <div className="workspace-summary-grid"><article className="workspace-summary"><span>TOTAL REFERRED</span><strong>{total}</strong><p>Attributed to your link</p></article><article className="workspace-summary"><span>PAID USERS</span><strong>{paid}</strong><p>{total ? `${Math.round(paid / total * 100)}% conversion` : 'No referrals yet'}</p></article><article className="workspace-summary"><span>PENDING / APPROVED REWARD</span><strong>{amount(status?.earning?.willGet || status?.rewards?.pending)}</strong><p>Subject to review</p></article><article className="workspace-summary"><span>REJECTED REWARD</span><strong>{amount(status?.earning?.lost || status?.rewards?.rejected)}</strong><p>Referrals marked lost</p></article></div>
    <section className="workspace-section"><div className="workspace-section-title"><div><p className="auth-kicker">MERCH GOALS</p><h2>{qualifying} qualifying referrals</h2></div><span>{nextReward ? `${nextReward.count - qualifying} to ${nextReward.label}` : 'Every goal reached'}</span></div><div className="referral-goals">{rewards.map((reward) => <article className={qualifying >= reward.count ? 'reached' : ''} key={reward.count}><small>{reward.count} referrals</small><strong>{reward.label}</strong><span>{qualifying >= reward.count ? 'Reached' : `${reward.count - qualifying} more to go`}</span></article>)}</div></section>
    <section className="workspace-section"><div className="workspace-section-title"><h2>Referred users</h2></div>{!status?.referrals?.length ? <p className="workspace-empty">No referred users yet.</p> : <div className="workspace-record-list">{status.referrals.map((referral: Data) => <article className="workspace-record" key={referral.id}><div><strong>{referral.name || 'Referred user'}</strong><p>{referral.email || 'Email protected'} · {referral.status}</p></div><span>{referral.rewardOutcome === 'lost' ? `Lost ${amount(referral.rewardAmount)}` : referral.rewardOutcome === 'will_get' ? `Pending ${amount(referral.rewardAmount)}` : 'Waiting for paid conversion'}</span></article>)}</div>}<p className="workspace-lede">Paid referrals may earn {status?.revenueSharePercent || 5}% of qualifying paid revenue, capped at {amount(status?.rewardCap || 100)}. Rewards require real usage, paid conversion, and review.</p></section>
  </div>
}
