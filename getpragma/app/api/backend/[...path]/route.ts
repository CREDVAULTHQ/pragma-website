import { getServerApiBase } from '@/lib/server-api-url'
const allowedPaths = [
  /^auth\/(?:signin|signup|verify-mfa|profile|logout|plan-choice|forgot-password|reset-password)$/,
  /^billing\/(?:account|usage\/current|usage\/history|estimate|invoices|payment-methods|payment-methods\/authorize|payment-methods\/verify|credits\/purchase|pragma\/credits\/auto-reload)$/,
  /^billing\/payment-methods\/[a-zA-Z0-9_-]+(?:\/set-default)?$/,
  /^billing\/invoice\/[a-zA-Z0-9_-]+(?:\/download)?$/,
  /^payment\/verify\/[a-zA-Z0-9_-]+$/,
  /^pragma\/teams(?:\/(?:personal\/switch|[a-zA-Z0-9_-]+(?:\/switch|\/invite|\/members\/[a-zA-Z0-9_-]+|\/invitations\/[a-zA-Z0-9_-]+\/revoke)))?$/,
  /^pragma\/(?:profile|profile\/email-preferences|profile\/avatar)$/,
  /^pragma\/themes\/(?:catalog|library|library\/[a-zA-Z0-9_-]+\/(?:add|apply)|custom|desktop\/(?:default|applied)|assets\/[a-zA-Z0-9_-]+|purchase\/[a-zA-Z0-9_-]+)$/,
  /^pragma\/referrals\/(?:team\/current\/(?:status|profile|invite|unlock)|handoff\/consume|landing\/[a-zA-Z0-9_-]+|me(?:\/profile|\/reward-preference)?|invite|unlock|claim-signup)$/,
  /^pragma\/usage\/github-activity$/,
  /^pragma\/cloud\/(?:overview|runs|environments|agents|schedules|runs\/[a-zA-Z0-9_-]+(?:\/confirmation)?)$/,
  /^releases\/pragma$/,
  /^integrations\/github\/status$/,
  /^clusters$/,
  /^migrations(?:\/test-connection)?$/,
  /^data\/clusters\/[a-zA-Z0-9_-]+(?:\/collections(?:\/[a-zA-Z0-9_. -]+(?:\/documents(?:\/[a-zA-Z0-9_-]+)?)?)?)?$/,
  /^workflows$/,
]

async function proxy(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params
  const upstreamPath = path.join('/')
  if (!allowedPaths.some((pattern) => pattern.test(upstreamPath))) {
    return Response.json({ error: 'This Pragma service route is not available.' }, { status: 404 })
  }
  const apiBase = getServerApiBase()
  if (!apiBase) return Response.json({ error: 'Pragma account services are not configured.' }, { status: 503 })
  const headers = new Headers({ Accept: request.headers.get('accept') || 'application/json' })
  for (const name of ['authorization', 'content-type']) {
    const value = request.headers.get(name)
    if (value) headers.set(name, value)
  }
  try {
    const url = new URL(request.url)
    const upstream = await fetch(`${apiBase}/${upstreamPath}${url.search}`, {
      method: request.method,
      headers,
      body: request.method === 'GET' || request.method === 'HEAD' ? undefined : await request.arrayBuffer(),
      cache: 'no-store',
    })
    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        'Content-Type': upstream.headers.get('content-type') || 'application/json',
        'Cache-Control': 'private, no-store',
      },
    })
  } catch {
    return Response.json({ error: 'Pragma account services are temporarily unavailable.' }, { status: 502 })
  }
}

export const GET = proxy
export const POST = proxy
export const PATCH = proxy
export const DELETE = proxy
