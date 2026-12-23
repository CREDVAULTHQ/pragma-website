'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import Image from 'next/image'
import { pragmaApi } from '@/lib/pragma-api'

type Platform = 'macos' | 'windows' | 'linux'
type Release = { downloads?: { macos?: string; windows?: string; linuxDeb?: string; linuxRpm?: string; linuxTar?: string; linuxAppImage?: string } }

const systems: { id: Platform; name: string; icon: string; note: string; files: (keyof NonNullable<Release['downloads']>)[] }[] = [
  { id: 'macos', name: 'macOS', icon: '/platform-icons/macos.svg', note: 'Universal disk image for Mac', files: ['macos'] },
  { id: 'windows', name: 'Windows', icon: '/platform-icons/windows.svg', note: 'Windows installer for x64', files: ['windows'] },
  { id: 'linux', name: 'Linux', icon: '/platform-icons/linux.svg', note: 'AppImage, Debian, RPM, or tarball when published', files: ['linuxAppImage', 'linuxDeb', 'linuxRpm', 'linuxTar'] },
]

function detectPlatform(): Platform | null {
  const navigatorWithClientHints = navigator as Navigator & { userAgentData?: { platform?: string } }
  const platform = `${navigatorWithClientHints.userAgentData?.platform || ''} ${navigator.platform || ''} ${navigator.userAgent}`.toLowerCase()
  if (/iphone|ipad|android/.test(platform)) return null
  if (/mac/.test(platform)) return 'macos'
  if (/win/.test(platform)) return 'windows'
  if (/linux|x11/.test(platform)) return 'linux'
  return null
}

export function DownloadPlatforms() {
  const recommended = useSyncExternalStore(() => () => {}, detectPlatform, () => null)
  const [release, setRelease] = useState<Release | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    pragmaApi<Release>('releases/pragma')
      .then(setRelease)
      .catch(() => setFailed(true))
  }, [])

  return <div className="download-grid" aria-label="Pragma downloads by operating system">
    {systems.map((system, index) => {
      const available = Boolean(release?.downloads && system.files.some((file) => Boolean(release.downloads?.[file])))
      const isRecommended = system.id === recommended
      return <article className={`download-option${isRecommended ? ' download-option-recommended' : ''}`} key={system.id}>
        <div className="download-option-heading">
          <Image className="platform-icon" src={system.icon} alt="" width={36} height={36} aria-hidden="true" />
          <small className="feature-no">0{index + 1} / DESKTOP</small>
        </div>
        <h2>{system.name}</h2>
        <p>{system.note}</p>
        {isRecommended && <p className="download-recommendation">Recommended for this device</p>}
        {available ? <a className="download-action" href={`/api/download/${system.id}`}>Download for {system.name} ↗</a> : <span className="download-unavailable">{failed ? 'Could not check the latest release' : release ? 'Installer not currently published' : 'Checking the latest release…'}</span>}
      </article>
    })}
  </div>
}
