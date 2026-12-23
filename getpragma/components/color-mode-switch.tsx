'use client'

import { useEffect, useState } from 'react'

const storageKey = 'pragma-color-mode'
type Mode = 'system' | 'light' | 'dark'

export function ColorModeSwitch() {
  const [mode, setMode] = useState<Mode>('system')
  useEffect(() => {
    const saved = localStorage.getItem(storageKey) as Mode | null
    const next = saved === 'light' || saved === 'dark' ? saved : 'system'
    // Hydrate the label to match the already-applied OS/browser preference.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode(next)
    if (next === 'system') delete document.documentElement.dataset.theme
    else document.documentElement.dataset.theme = next
  }, [])
  function cycle() {
    const next: Mode = mode === 'system' ? 'dark' : mode === 'dark' ? 'light' : 'system'
    setMode(next)
    if (next === 'system') {
      localStorage.removeItem(storageKey)
      delete document.documentElement.dataset.theme
    } else {
      localStorage.setItem(storageKey, next)
      document.documentElement.dataset.theme = next
    }
  }
  return <button className="color-mode-switch" type="button" onClick={cycle} aria-label={`Color theme: ${mode}. Change theme`} title={`Theme: ${mode}`}>
    <span aria-hidden="true">{mode === 'dark' ? '◐' : mode === 'light' ? '☼' : '◑'}</span><span>{mode === 'system' ? 'System' : mode === 'dark' ? 'Dark' : 'Light'}</span>
  </button>
}
