import Image from 'next/image'
import Link from 'next/link'

export const metadata = { title: 'About Pragma' }

export default function AboutPage() {
  return <div className="pragma-about">
    <section className="about-hero"><Image className="about-hero-art" src="/images/start-13.jpg" alt="A hand holding a softly glowing orb" fill priority sizes="100vw" /><div className="about-hero-copy"><p className="eyebrow">WHY PRAGMA EXISTS</p><h1>More people should be able to turn ideas into useful things.</h1><p>We are building Pragma to make the work of creating software more possible for the people with the ideas.</p><div className="hero-actions"><Link className="button button-dark" href="/download">Build with Pragma ↗</Link><a className="button button-light" href="#purpose">Our purpose ↓</a></div></div><a className="about-scroll" href="#purpose">Scroll to explore ↓</a></section>
    <section id="purpose" className="about-purpose"><p className="eyebrow">THE REASON BEHIND THE WORK</p><h2>Good ideas are everywhere. The ability to build them should be too.</h2><p>Pragma brings an AI coding agent close to the code, terminal, and project tools developers already use. We want the work of building useful technology to feel more within reach, while developers remain able to inspect and direct what happens.</p></section>
    <section className="about-future"><Image src="/images/start-16.jpg" alt="A detailed machine representing the systems behind what people build" fill sizes="100vw" /><div><p className="eyebrow">WHAT WE ARE WORKING TOWARD</p><h2>A more capable way to make technology.</h2><p>We are bringing together project context, agents, development tools, and collaboration so builders can move from an idea to working software with more clarity.</p></div></section>
    <section className="about-principles"><p className="eyebrow">HOW WE BUILD PRAGMA</p><div className="about-principle-grid"><article><small>01 / CLOSE TO THE WORK</small><h3>Start with the project.</h3><p>Pragma keeps the agent near the code and tools involved in the task.</p></article><article><small>02 / KEEP IT VISIBLE</small><h3>Make changes reviewable.</h3><p>Developers should be able to inspect edits and choose what happens next.</p></article><article><small>03 / MAKE ROOM TO BUILD</small><h3>Support more builders.</h3><p>We want thoughtful tools to help more people make technology that solves real problems.</p></article></div></section>
  </div>
}
