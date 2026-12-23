export const dynamic = 'force-dynamic'

const apiBase = (process.env.CREDVAULT_API_URL || 'https://credvault.net/api').replace(/\/+$/, '')

export async function GET(request: Request) {
  const headers = new Headers({ Accept: 'application/json' })
  const forwardedFor = request.headers.get('x-forwarded-for')
  if (forwardedFor) headers.set('x-forwarded-for', forwardedFor)
  const realIp = request.headers.get('x-real-ip')
  if (realIp) headers.set('x-real-ip', realIp)

  try {
    const upstream = await fetch(`${apiBase}/geolocation/pricing`, { headers, cache: 'no-store' })
    const body = await upstream.json()
    return Response.json(body, { status: upstream.status, headers: { 'Cache-Control': 'private, no-store' } })
  } catch {
    return Response.json({ success: false, error: 'Live pricing is temporarily unavailable.' }, { status: 502, headers: { 'Cache-Control': 'private, no-store' } })
  }
}
