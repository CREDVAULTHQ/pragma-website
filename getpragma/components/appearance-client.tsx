'use client'
/* eslint @typescript-eslint/no-explicit-any: off */

import { ChangeEvent, FormEvent, useEffect, useState } from 'react'
import { getPragmaToken, pragmaApi } from '@/lib/pragma-api'

type Theme = Record<string, any> & { themeId: string; name: string; background?: string; price?: string; owned?: boolean; active?: boolean }
type PaystackPopInstance = { resumeTransaction: (accessCode: string, callbacks: { onSuccess: (transaction: { reference: string }) => void; onCancel: () => void }) => void }
type PaystackWindow = Window & { PaystackPop?: new () => PaystackPopInstance }

export function AppearanceClient() {
  const [token, setToken] = useState('')
  const [themes, setThemes] = useState<Theme[]>([])
  const [active, setActive] = useState<Theme | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [wallpaperName, setWallpaperName] = useState('')
  const [wallpaperFile, setWallpaperFile] = useState<File | null>(null)

  async function load() {
    const session = getPragmaToken()
    setToken(session)
    const catalog = await pragmaApi<{ themes?: Theme[] }>('pragma/themes/catalog').catch(() => ({ themes: [] }))
    let items = catalog.themes || []
    if (session) {
      try {
        const library = await pragmaApi<{ themes?: Theme[]; pendingDesktopSync?: boolean }>('pragma/themes/library', { token: session })
        items = library.themes || items
        if (library.pendingDesktopSync) setNotice('Appearance is saved to your account; desktop sync is still pending.')
      } catch { setNotice('Sign in to load your personal theme library.') }
    }
    setThemes(items)
    setActive(items.find((theme) => theme.active) || items[0] || null)
    if (session) {
      const withImages = await Promise.all(items.map(async (theme) => {
        if (!theme.wallpaperAssetId) return theme
        try {
          const response = await fetch(`/api/backend/pragma/themes/assets/${encodeURIComponent(theme.wallpaperAssetId)}`, { headers: { Authorization: `Bearer ${session}` }, cache: 'no-store' })
          if (!response.ok) return theme
          return { ...theme, imageUrl: URL.createObjectURL(await response.blob()) }
        } catch { return theme }
      }))
      setThemes(withImages)
      setActive(withImages.find((theme) => theme.active) || withImages[0] || null)
    }
    setLoading(false)
  }
  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'https://js.paystack.co/v2/inline.js'
    script.async = true
    document.head.appendChild(script)
    // The catalog and account library are external API state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
    return () => { script.remove() }
  }, [])

  async function applyTheme(theme: Theme) {
    if (!token) { setError('Sign in to save a personal appearance.'); return }
    setBusy(true); setError(''); setNotice('')
    try {
      const result = await pragmaApi<any>(`pragma/themes/library/${encodeURIComponent(theme.themeId)}/apply`, { method: 'POST', token })
      setNotice(result.desktopSync?.status === 'pending' ? 'Theme saved to your account. Desktop will apply it when it syncs; the desktop app has not confirmed the change yet.' : 'Theme saved to your account.')
      await load()
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Could not apply this theme.') }
    finally { setBusy(false) }
  }

  async function buyTheme(theme: Theme) {
    if (!token) { setError('Sign in before buying a theme.'); return }
    setBusy(true); setError(''); setNotice('')
    try {
      const payment = await pragmaApi<any>(`pragma/themes/purchase/${encodeURIComponent(theme.themeId)}`, { method: 'POST', token })
      if (payment.alreadyOwned) { setNotice('This theme is already in your library.'); await load(); return }
      const paystack = (window as PaystackWindow).PaystackPop
      if (!paystack || !payment.accessCode) throw new Error('Paystack is still loading or did not return an access code. Try again shortly.')
      await new Promise<void>((resolve, reject) => {
        new paystack().resumeTransaction(payment.accessCode, {
          onSuccess: async (transaction) => {
            try { await pragmaApi(`payment/verify/${encodeURIComponent(transaction.reference)}`, { method: 'POST', token }); await load(); setNotice('Payment verified; the theme is in your library.'); resolve() }
            catch (caught) { reject(caught) }
          },
          onCancel: () => { setNotice('Theme purchase cancelled.'); resolve() },
        })
      })
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Theme purchase could not be completed.') }
    finally { setBusy(false) }
  }

  async function saveWallpaper(event: FormEvent) {
    event.preventDefault()
    if (!token || !wallpaperFile) { setError('Sign in and choose an image first.'); return }
    setBusy(true); setError(''); setNotice('')
    try {
      const body = new FormData()
      body.set('name', wallpaperName || wallpaperFile.name.replace(/\.[^.]+$/, ''))
      body.set('source', 'getpragma-upload')
      body.set('wallpaper', wallpaperFile)
      const response = await fetch('/api/backend/pragma/themes/custom', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error || result.message || 'Unable to save wallpaper.')
      setWallpaperFile(null); setWallpaperName(''); setNotice('Wallpaper saved. Desktop sync is pending until the Pragma app confirms it applied.')
      await load()
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to save wallpaper.') }
    finally { setBusy(false) }
  }

  async function restoreDefault() {
    if (!token) return
    setBusy(true); setError(''); setNotice('')
    try { await pragmaApi('pragma/themes/desktop/default', { method: 'POST', token }); setNotice('Default appearance reset requested. The desktop app will apply it when it syncs.'); await load() }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Could not restore the default appearance.') }
    finally { setBusy(false) }
  }

  if (loading) return <p className="workspace-loading">Loading your personal appearance…</p>
  return <div className="workspace-feature-page">
    <header className="workspace-heading"><div><p className="auth-kicker">PRAGMA / PERSONAL APPEARANCE</p><h1>Make Pragma yours</h1><p>Choose an account theme or upload a private wallpaper. Your selection belongs to your account, not your teammates.</p></div></header>
    {error && <p className="workspace-alert" role="alert">{error}</p>}{notice && <p className="workspace-alert success" role="status">{notice}</p>}
    <section className="workspace-appearance-preview" style={{ background: active?.imageUrl ? `linear-gradient(90deg,#10131acc,#10131a33),url("${active.imageUrl}") center/cover` : active?.background || '#151725' }}><p>LIVE PREVIEW</p><h2>{active?.name || 'Pragma workspace'}</h2><span>{active?.mood || 'Your selected appearance'}</span></section>
    <section className="workspace-section"><div className="workspace-section-title"><div><p className="auth-kicker">THEME GALLERY</p><h2>Choose an appearance</h2></div><button type="button" className="button button-light" disabled={busy || !token} onClick={() => void restoreDefault()}>Restore desktop default</button></div>
      {!themes.length ? <p className="workspace-empty">No published themes are available right now.</p> : <div className="workspace-theme-grid">{themes.map((theme) => <article className={`workspace-theme ${active?.themeId === theme.themeId ? 'selected' : ''}`} key={theme.themeId}>
        <button type="button" className="workspace-theme-swatch" style={{ background: theme.imageUrl ? `url("${theme.imageUrl}") center/cover` : theme.background || '#191b25' }} onClick={() => setActive(theme)} aria-label={`Preview ${theme.name}`} />
        <div><small>{theme.access || 'theme'} · {theme.price || 'Free'}</small><h3>{theme.name}</h3><p>{theme.description || theme.mood}</p><div className="workspace-theme-actions"><button type="button" disabled={busy || !token} onClick={() => setActive(theme)}>Preview</button>{theme.owned ? <button type="button" className="button button-dark" disabled={busy || !token || theme.active} onClick={() => void applyTheme(theme)}>{theme.active ? 'Active' : 'Add / Apply'}</button> : <button type="button" className="button button-dark" disabled={busy || !token} onClick={() => void buyTheme(theme)}>Buy {theme.price}</button>}</div></div>
      </article>)}</div>}
    </section>
    <form className="workspace-section workspace-form" onSubmit={saveWallpaper}><div className="workspace-section-title"><div><p className="auth-kicker">YOUR WALLPAPER</p><h2>Upload personal artwork</h2></div></div><p>PNG, JPEG, or WebP. The backend optimizes the image and stores it privately to your Pragma account. Maximum file size is 8 MB.</p><label>Wallpaper name<input value={wallpaperName} onChange={(event) => setWallpaperName(event.target.value)} maxLength={80} placeholder="My workspace" /></label><label>Image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event: ChangeEvent<HTMLInputElement>) => setWallpaperFile(event.target.files?.[0] || null)} /></label><button className="button button-dark" disabled={busy || !token || !wallpaperFile}>{busy ? 'Saving…' : 'Save and apply wallpaper'}</button></form>
  </div>
}
