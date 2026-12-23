export type ApiOptions = { method?: string; token?: string; body?: unknown }

export async function pragmaApi<T = Record<string, unknown>>(path: string, options: ApiOptions = {}): Promise<T> {
  const cleanPath = path.replace(/^\/+|\/+$/g, '')
  const headers = new Headers({ Accept: 'application/json' })
  if (options.token) headers.set('Authorization', `Bearer ${options.token}`)
  if (options.body !== undefined) headers.set('Content-Type', 'application/json')
  const response = await fetch(`/api/backend/${cleanPath}`, {
    method: options.method || 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: 'no-store',
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result?.message || result?.error || 'The request could not be completed.')
  return result as T
}

export function savePragmaSession(token: string, user?: unknown) {
  localStorage.setItem('token', token)
  if (user) localStorage.setItem('user', JSON.stringify(user))
}

export function clearPragmaSession() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

export function getPragmaToken() {
  return typeof window === 'undefined' ? '' : localStorage.getItem('token') || ''
}

export function productPlanName(account: Record<string, any> | null) {
  const choice = String(account?.planChoice || account?.plan || '').toLowerCase()
  if (choice === 'starter') {
    const tiers: Record<string, string> = { pro: 'Individual Pro', pro_plus: 'Individual Pro+', ultra: 'Individual Ultra' }
    return tiers[String(account?.individualTier || 'pro')] || 'Individual Pro'
  }
  return ({ free: 'Free', team: 'Team', payg: 'Build', enterprise: 'Enterprise' } as Record<string, string>)[choice] || 'Plan not selected'
}
/* eslint @typescript-eslint/no-explicit-any: off */
