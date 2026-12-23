import { getServerApiBase } from '@/lib/server-api-url'

type ReleaseMetadata = {
  downloads?: {
    macos?: string
    windows?: string
    linuxDeb?: string
    linuxRpm?: string
    linuxTar?: string
    linuxAppImage?: string
  }
}

type DownloadKey = keyof NonNullable<ReleaseMetadata['downloads']>
const downloadKeys: Record<string, DownloadKey[]> = {
  macos: ['macos'],
  windows: ['windows'],
  linux: ['linuxAppImage', 'linuxDeb', 'linuxRpm', 'linuxTar'],
}

export async function GET(_request: Request, context: { params: Promise<{ platform: string }> }) {
  const { platform } = await context.params
  const keys = downloadKeys[platform]
  if (!keys) return Response.json({ error: 'Choose macOS, Windows, or Linux.' }, { status: 404 })

  const apiBase = getServerApiBase()
  if (!apiBase) return Response.json({ error: 'Pragma downloads are not configured.' }, { status: 503 })

  try {
    const response = await fetch(`${apiBase}/releases/pragma`, { cache: 'no-store' })
    if (!response.ok) return Response.json({ error: 'The latest Pragma release could not be checked.' }, { status: 502 })
    const release = await response.json() as ReleaseMetadata
    const rawUrl = keys.map((key) => release.downloads?.[key]).find((value) => typeof value === 'string' && value)
    if (!rawUrl) return Response.json({ error: `There is no published ${platform} installer right now.` }, { status: 404 })

    const target = new URL(rawUrl, `${apiBase}/`)
    if (target.protocol !== 'https:') return Response.json({ error: 'The release service returned an unsafe download address.' }, { status: 502 })
    return new Response(null, { status: 302, headers: { Location: target.toString(), 'Cache-Control': 'private, no-store' } })
  } catch {
    return Response.json({ error: 'Pragma downloads are temporarily unavailable.' }, { status: 502 })
  }
}
