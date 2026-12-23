import Image from 'next/image'
import Link from 'next/link'
import { BuilderPanels, BuilderStories, TrustedCompanies } from '@/components/home-sections'

export default function HomePage() {
  return <div className="pragma-home">
    <section className="hero hero-typed" aria-labelledby="home-title"><div className="hero-copy"><p className="eyebrow">PRAGMA / A PLACE TO BUILD</p><h1 id="home-title">Build software.<br /><span>Stay with your ideas.</span><i className="hero-caret" aria-hidden="true" /></h1><p>Work with AI agents in a desktop environment that brings your project, terminal, and code together.</p><div className="hero-actions"><Link className="button button-dark" href="/download">Get Pragma <span aria-hidden="true">↗</span></Link><a className="button button-light" href="#trusted-title">See how Pragma fits <span aria-hidden="true">↓</span></a></div><p className="hero-meta">macOS · Windows · Linux</p></div></section>
    <TrustedCompanies />
    <section className="home-statement"><p className="eyebrow">MADE FOR THE WAY IDEAS BECOME SOFTWARE</p><h2>Less switching.<br />More following the thought.</h2><p>Start with a question about your code. Work through a change with an agent. Run it in your terminal and inspect the result. Pragma keeps those moments connected, so you can stay with what you are building.</p></section>
    <BuilderPanels />
    <section className="home-workflow" aria-labelledby="work-title"><div className="home-workflow-art"><Image src="/images/pragma-3.jpg" alt="Pixel-art developer desk with project context and tools" width={720} height={1080} /></div><div className="home-workflow-copy"><p className="eyebrow">AI THAT UNDERSTANDS THE WORK</p><h2 id="work-title">Your AI should understand the work around your project.</h2><p>Pragma brings your project context and tools together, so your agent can help you move from a question to the next useful step.</p><div className="home-workflow-lines"><p><span>01 / UNDERSTAND</span>Explore the project and get the context behind the task.</p><p><span>02 / MOVE FORWARD</span>Work through the next step with your agent and tools.</p><p><span>03 / REVIEW</span>See what changed and decide what to keep.</p></div><Link className="muted-link" href="/features">Explore Pragma <span aria-hidden="true">↗</span></Link></div></section>
    <section className="home-friction" aria-labelledby="space-title"><div><p className="eyebrow">FROM REQUEST TO FOLLOW-THROUGH</p><h2 id="space-title">Ask for the outcome.<br />Let Pragma help move the work forward.</h2><p>Your agent can work through the task with you, show what it did, and bring decisions back when your input matters.</p></div><Image src="/images/pragma-2.jpg" alt="Developer moving through a complex task with AI assistance" width={736} height={736} /></section>
    <BuilderStories />
    <section className="home-closing"><p className="eyebrow">YOUR NEXT IDEA STARTS SOMEWHERE</p><h2>Bring it to Pragma.</h2><Link className="button button-dark" href="/download">Get Pragma <span aria-hidden="true">↗</span></Link></section>
  </div>
}
