'use client'
/* eslint @typescript-eslint/no-explicit-any: off */

import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react'
import { pragmaApi, getPragmaToken } from '@/lib/pragma-api'

type Payload = Record<string, any>
const preferences = [
  ['returnEmailOptIn', 'Remind me to return after 30 days away'],
  ['tipsEmailOptIn', 'Send me Pragma setup and feature tips'],
  ['releaseEmailOptIn', 'Send me Pragma release updates'],
  ['referralEmailOptIn', 'Tell me when I am eligible for Pragma referrals'],
] as const

export function SettingsClient() {
  const [token, setToken] = useState('')
  const [profile, setProfile] = useState<Payload>({})
  const [name, setName] = useState('')
  const [photoUrl, setPhotoUrl] = useState('')
  const [emailPreferences, setEmailPreferences] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')

  const load = useCallback(async (session: string) => {
    setLoading(true)
    try {
      const [account, pragmaProfile, prefs] = await Promise.all([
        pragmaApi<Payload>('auth/profile', { token: session }),
        pragmaApi<Payload>('pragma/profile', { token: session }).catch(() => ({} as Payload)),
        pragmaApi<Payload>('pragma/profile/email-preferences', { token: session }).catch(() => ({} as Payload)),
      ])
      const user = account.user || account
      setProfile(user)
      setName(user.name || '')
      setPhotoUrl(pragmaProfile.photoUrl || '')
      setEmailPreferences(Object.fromEntries(preferences.map(([key]) => [key, prefs[key] === true])))
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not load account settings.')
    } finally { setLoading(false) }
  }, [])

  useEffect(() => {
    const session = getPragmaToken()
    if (!session) return
    // Hydrate from browser session storage after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToken(session)
    void load(session)
  }, [load])

  async function saveProfile(event: FormEvent) {
    event.preventDefault()
    if (!token || !name.trim()) return
    setSaving(true); setNotice('')
    try {
      const result = await pragmaApi<Payload>('auth/profile', { method: 'PATCH', token, body: { name: name.trim() } })
      setProfile(result.user || { ...profile, name: name.trim() })
      setNotice('Your profile was saved.')
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not save your profile.') }
    finally { setSaving(false) }
  }

  async function updatePreference(key: string, value: boolean) {
    const previous = emailPreferences[key] === true
    setEmailPreferences((current) => ({ ...current, [key]: value })); setNotice('')
    try {
      await pragmaApi('pragma/profile/email-preferences', { method: 'PATCH', token, body: { [key]: value } })
      setNotice(value ? 'Email preference enabled.' : 'Email preference turned off.')
    } catch (error) {
      setEmailPreferences((current) => ({ ...current, [key]: previous }))
      setNotice(error instanceof Error ? error.message : 'Could not save email preferences.')
    }
  }

  async function uploadPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setNotice('Choose a JPEG, PNG, or WebP photo up to 5 MB.'); return
    }
    setSaving(true); setNotice('')
    try {
      const data = new FormData(); data.append('avatar', file)
      const response = await fetch('/api/backend/pragma/profile/avatar', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: data })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Could not upload your photo.')
      setPhotoUrl(result.photoUrl || '')
      window.dispatchEvent(new CustomEvent('pragma-photo-updated', { detail: { photoUrl: result.photoUrl || null } }))
      setNotice('Profile photo updated.')
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not upload your photo.') }
    finally { setSaving(false) }
  }

  async function removePhoto() {
    setSaving(true); setNotice('')
    try {
      await pragmaApi('pragma/profile/avatar', { method: 'DELETE', token })
      setPhotoUrl('')
      window.dispatchEvent(new CustomEvent('pragma-photo-updated', { detail: { photoUrl: null } }))
      setNotice('Profile photo removed.')
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not remove your photo.') }
    finally { setSaving(false) }
  }

  if (loading) return <p className="workspace-empty">Loading account settings…</p>
  return <div className="workspace-feature-page">
    {notice && <p className="workspace-alert" role="status">{notice}</p>}
    <section className="workspace-section settings-card">
      <div className="workspace-section-title"><div><p className="auth-kicker">PERSONAL ACCOUNT</p><h2>Profile</h2></div></div>
      <div className="settings-avatar-row">
        {photoUrl ? <img className="settings-avatar" src={photoUrl} alt="Your profile" /> : <span className="settings-avatar settings-avatar-fallback">{(name || profile.email || 'U').slice(0, 1).toUpperCase()}</span>}
        <div><strong>Profile photo</strong><p>JPEG, PNG, or WebP up to 5 MB.</p><label className="button button-light">Upload photo<input type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={saving} onChange={(event) => void uploadPhoto(event)} /></label>{photoUrl && <button className="button button-light" type="button" disabled={saving} onClick={() => void removePhoto()}>Remove photo</button>}</div>
      </div>
      <form className="settings-form" onSubmit={(event) => void saveProfile(event)}>
        <label>Name<input value={name} maxLength={80} required autoComplete="name" onChange={(event) => setName(event.target.value)} /></label>
        <label>Email<input value={profile.email || ''} type="email" disabled /><small>Email changes are managed through account support.</small></label>
        <label>Sign-in method<input value={profile.authProvider ? `${profile.authProvider[0].toUpperCase()}${profile.authProvider.slice(1)}` : 'Email and password'} disabled /></label>
        <button className="button button-dark" type="submit" disabled={saving || !name.trim()}>{saving ? 'Saving…' : 'Save profile'}</button>
      </form>
    </section>
    <section className="workspace-section settings-card">
      <div className="workspace-section-title"><div><p className="auth-kicker">EMAIL</p><h2>Email preferences</h2></div></div>
      <p className="workspace-lede">Choose which optional Pragma messages you receive. You can change these later.</p>
      <div className="settings-preferences">{preferences.map(([key, label]) => <label key={key}><input type="checkbox" checked={emailPreferences[key] === true} disabled={saving} onChange={(event) => void updatePreference(key, event.target.checked)} /><span>{label}</span></label>)}</div>
      <a className="workspace-inline-link" href="/email-preferences?product=pragma">Manage preferences in one place →</a>
    </section>
  </div>
}
