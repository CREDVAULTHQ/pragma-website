import { getServerApiBase } from '@/lib/server-api-url'

export async function GET(request: Request, context: { params: Promise<{ provider: string }> }) {
  const { provider } = await context.params
  if (!['google', 'github'].includes(provider)) {
    return Response.json({ error: 'This sign-in provider is not available.' }, { status: 404 })
  }

  const apiBase = getServerApiBase()
  if (!apiBase) return Response.json({ error: 'Pragma account services are not configured.' }, { status: 503 })

  try {
    const incoming = new URL(request.url)
    const upstreamUrl = new URL(`${apiBase}/auth/${provider}`)
    upstreamUrl.search = incoming.search
    const upstream = await fetch(upstreamUrl, { redirect: 'manual', cache: 'no-store' })
    const location = upstream.headers.get('location')
    if (upstream.status >= 300 && upstream.status < 400 && location) {
      return new Response(null, { status: 302, headers: { Location: location, 'Cache-Control': 'no-store' } })
    }
    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        'Content-Type': upstream.headers.get('content-type') || 'application/json',
        'Cache-Control': 'no-store',
      },
    })
  } catch {
    return Response.json({ error: 'Pragma sign-in is temporarily unavailable.' }, { status: 502 })
  }
}
