'use client'

import { useEffect, useRef, useState } from 'react'
import { companyLogos, builderStories } from './home-data'

const appUrl = process.env.NEXT_PUBLIC_PRAGMA_APP_URL || 'https://getpragma.net'
const prompt = 'Explore this project and help me add validation to the signup form.'
const steps = [
  ['Understand the project', 'Inspect the form and its existing validation.'],
  ['Work through the change', 'Keep the change alongside the relevant code.'],
  ['Review the result', 'Inspect the diff and run the project checks.'],
]

function useReducedMotion() {
  const [reduced, setReduced] = useState(true)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return reduced
}

function PixelSymbol({ kind }: { kind: 'agent' | 'terminal' | 'review' }) {
  const patterns = {
    agent: ['000111000','001111100','011111110','111010111','111111111','011101110','001111100','000101000','000101000'],
    terminal: ['111111111','100000001','101000001','100100001','101000001','100011101','100000001','100000001','111111111'],
    review: ['001111100','001000100','001010100','001001100','001000100','001110100','001000100','001000100','001111100'],
  }
  return <span className="home-pixel" aria-hidden="true">{patterns[kind].join('').split('').map((pixel, i) => <i key={i} className={pixel === '1' ? 'on' : ''} />)}</span>
}

export function TypedWorkflow() {
  const reduced = useReducedMotion()
  const root = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)
  const [tick, setTick] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .25 })
    if (root.current) observer.observe(root.current)
    return () => observer.disconnect()
  }, [])
  const complete = reduced || tick >= prompt.length + 66
  useEffect(() => {
    if (reduced || paused || !visible || complete) return
    const timer = window.setInterval(() => {
      if (!document.hidden) setTick(value => Math.min(value + 1, prompt.length + 66))
    }, 45)
    return () => window.clearInterval(timer)
  }, [reduced, paused, visible, complete])
  return <section ref={root} className="typed-section" id="see-pragma" aria-labelledby="preview-title">
    <div className="typed-heading"><div><p className="eyebrow">A THOUGHT BECOMES A STARTING POINT</p><h2 id="preview-title">What would you like to build?</h2></div>{!reduced && <button type="button" className="motion-toggle" onClick={() => complete ? (setTick(0), setPaused(false)) : setPaused(value => !value)}>{complete ? 'Replay preview' : paused ? 'Resume preview' : 'Pause preview'}</button>}</div>
    <div className="typed-workspace"><div className="typed-toolbar"><img src="/brand/pragma-mark-light.svg" alt="" /><span>Pragma / project workspace</span><span className="preview-label">Illustrative workflow</span></div>
      <div className="typed-request"><span className="request-marker" aria-hidden="true">↗</span><p aria-label={prompt}><span aria-hidden="true">{reduced ? prompt : prompt.slice(0, tick)}<span className={complete || reduced || paused ? 'typing-caret is-idle' : 'typing-caret'} /></span></p></div>
      <div className="preview-stages">{steps.map(([title, detail], index) => <div key={title} className={`preview-stage${reduced || tick >= prompt.length + index * 22 ? ' is-ready' : ''}`}><PixelSymbol kind={(['agent', 'terminal', 'review'] as const)[index]} /><span className="stage-number">0{index + 1}</span><h3>{title}</h3><p>{detail}</p></div>)}</div>
      <p className="preview-caption">An example of the development flow. This preview does not run an agent or change files.</p>
    </div>
  </section>
}

type Face = { front: number; back: number; flipped: boolean }
function useFlippingSlots(count: number, total: number, paused: boolean) {
  const reduced = useReducedMotion()
  const cursor = useRef({ slot: 0, next: count })
  const [faces, setFaces] = useState<Face[]>(() => Array.from({ length: count }, (_, index) => ({ front: index, back: count % total, flipped: false })))
  useEffect(() => {
    if (reduced || paused) return
    const timer = window.setInterval(() => {
      if (document.hidden) return
      const { slot, next } = cursor.current
      let entry = next % total
      const used = new Set(faces.map(face => face.flipped ? face.back : face.front))
      while (used.has(entry)) entry = (entry + 1) % total
      const nextEntry = entry
      setFaces(current => current.map((face, index) => index === slot ? { ...face, back: nextEntry, flipped: true } : face))
      window.setTimeout(() => setFaces(current => current.map((face, index) => index === slot && face.flipped ? { front: nextEntry, back: nextEntry, flipped: false } : face)), 900)
      cursor.current = { slot: (slot + 1) % count, next: next + 1 }
    }, 4200)
    return () => window.clearInterval(timer)
  }, [count, total, paused, reduced, faces])
  return faces
}

export function TrustedCompanies() {
  const faces = useFlippingSlots(4, companyLogos.length, false)
  return <section className="home-trusted" aria-labelledby="trusted-title">
    <h2 id="trusted-title">Trusted every day by teams that build world-class software.</h2>
    <div className="trusted-company-grid" aria-label="Company logos, rotating one at a time">{faces.map((face, index) => <div key={index} className="company-flip-slot"><div className={`company-flipper${face.flipped ? ' is-flipped' : ''}`}>{(['front', 'back'] as const).map(side => { const logo = companyLogos[face[side]]; return <div key={side} className={`company-face company-face-${side}`} aria-hidden={side === 'front' ? face.flipped : !face.flipped}><img className={`company-logo-${logo.name.toLowerCase().replaceAll(' ', '-')}`} src={logo.src} alt={logo.name} /></div> })}</div></div>)}</div>
  </section>
}

const audiences = [
  { name: 'Enterprise', detail: 'Bring agent-assisted development to your engineering teams. Give people a shared way to work with projects, tools, and changes.', logos: [ { name: 'Meta', src: '/success-story/Meta.svg' }, { name: 'PayPal', src: '/success-story/Paypal.svg' }, { name: 'Asana', src: '/builder-logos/asana.png' }, { name: 'AWS', src: '/success-story/AWS.png' }, { name: 'MTN', src: '/builder-logos/mtn.png' } ] },
  { name: 'Startup', detail: 'Take the next idea into your codebase. Work with an agent, run your project, and review the changes as your product takes shape.', logos: [ { name: 'Poke', src: '/builder-logos/poke.png', word: true }, { name: 'Caddy', src: '/builder-logos/caddy.png' }, { name: 'Tomo', src: '/builder-logos/tomo.png' }, { name: 'Wispr Flow', src: '/images/wispr-flow-svg.svg' }, { name: 'Workpay', src: '/builder-logos/workpay-mark.svg', word: true } ] },
  { name: 'Hobbyist', detail: 'Start with something you want to make. Explore unfamiliar code, try an idea, and learn as you build with Pragma.', logos: [] },
]

export function BuilderPanels() {
  const [active, setActive] = useState(0)
  return <section className="home-builders" aria-labelledby="builders-title"><div className="home-centered-heading"><p className="eyebrow">PRAGMA / FOR THE PEOPLE BUILDING</p><h2 id="builders-title">For every kind of builder.</h2><p>Choose the scale you are building for.</p></div>
    <div className="builder-panels">{audiences.map((audience, index) => <article key={audience.name} className={`builder-panel builder-panel-${audience.name.toLowerCase()}${active === index ? ' is-active' : ''}`} onMouseEnter={() => setActive(index)} onFocusCapture={() => setActive(index)}>
      <button type="button" className="builder-selector" aria-expanded={active === index} aria-controls={`builder-detail-${index}`} onClick={() => setActive(index)}><span className="builder-number">0{index + 1}</span><span className="builder-vertical">{audience.name}</span></button>
      <div id={`builder-detail-${index}`} className="builder-detail" inert={active !== index}><h3>{audience.name}</h3><p>{audience.detail}</p><div className="builder-logos">{audience.logos.map(logo => <span key={logo.name} className={logo.name === 'Workpay' ? 'builder-company workpay' : 'builder-company'}><img src={logo.src} alt={'word' in logo ? '' : logo.name} />{'word' in logo && <span>{logo.name}</span>}</span>)}</div><a className="builder-learn" href={`${appUrl}/ide-auth?scheme=pragma&mode=signin`}>Learn more <span aria-hidden="true">↗</span><span className="sr-only"> about Pragma for {audience.name.toLowerCase()} — sign in</span></a></div>
    </article>)}</div>
  </section>
}

export function BuilderStories() {
  const [paused, setPaused] = useState(false)
  const [interacting, setInteracting] = useState(false)
  const faces = useFlippingSlots(3, builderStories.length, paused || interacting)
  return <section className="home-stories" aria-labelledby="stories-title"><div className="home-story-heading"><div><p className="eyebrow">CUSTOMER STORIES</p><h2 id="stories-title">Builders using Pragma at work.</h2><p>Meet the people behind the work.</p></div><button type="button" className="motion-toggle" aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? 'Resume stories' : 'Pause stories'}</button></div>
    <div className="home-story-grid" onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)}>{faces.map((face, index) => <div className="home-story-slot" key={index}><div className={`home-story-flipper${face.flipped ? ' is-flipped' : ''}`}>{(['front','back'] as const).map(side => { const person = builderStories[face[side]]; return <article key={side} className={`home-story-face home-story-face-${side}`} aria-hidden={side === 'front' ? face.flipped : !face.flipped}><p className="home-story-summary">{person.summary}</p><div className="home-story-person"><strong>{person.name}</strong><span>{person.role}</span><span>{person.company}</span><img src={person.companyLogo} alt={person.company} loading="lazy" /></div></article> })}</div></div>)}</div>
  </section>
}
