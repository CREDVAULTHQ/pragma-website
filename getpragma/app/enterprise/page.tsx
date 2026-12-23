import Image from 'next/image'
import Link from 'next/link'

export const metadata = {
  title: 'Pragma for Enterprise',
  description: 'Bring Pragma’s project-aware development workflow to your engineering organization.',
}

const enterpriseFeatures = [
  {
    index: '#1 / OPERATIONAL HEALTH',
    title: 'Keep the work visible',
    body: 'Give developers a place to work through projects with agent assistance and review the resulting changes.',
    image: '/images/audience/anime-retro-start-4.jpg',
    alt: 'An engineer working with a complex system',
  },
  {
    index: '#2 / AI ADOPTION',
    title: 'Bring AI into the development workflow',
    body: 'Help teams apply AI alongside the code, terminal, and project tools involved in their work.',
    image: '/images/audience/anime-retro-start-6.gif',
    alt: 'Hands working across a control console',
  },
  {
    index: '#3 / ACCESS AND ACCOUNTABILITY',
    title: 'Make ownership clear',
    body: 'Use the workspace and team plan paths to discuss how Pragma fits your organization’s access and development needs.',
    image: '/images/audience/anime-retro-start-7.gif',
    alt: 'Hands working at a keyboard',
  },
]

export default function EnterprisePage() {
  return (
    <main className="audience-page enterprise-page">
      <section id="top" className="audience-hero enterprise-hero">
        <Image
          className="audience-hero-art"
          src="/images/audience/anime-retro-start-3.jpg"
          alt="A team studying a complex central system together"
          fill
          priority
          sizes="100vw"
        />
        <div className="audience-hero-copy">
          <p className="eyebrow">FOR ENTERPRISE TEAMS</p>
          <h1>See the whole engineering picture.</h1>
          <p>Bring project-aware AI development into your organization. Give teams a clear way to work, review changes, and decide how Pragma fits their environment.</p>
          <div className="audience-actions">
            <Link className="button button-dark" href="/contact">Talk to our team ↗</Link>
            <a className="audience-text-link" href="#enterprise-view">Explore the view ↓</a>
          </div>
        </div>
        <a className="audience-scroll" href="#enterprise-view">SCROLL TO EXPLORE ↓</a>
      </section>

      <section id="enterprise-view" className="audience-content enterprise-features">
        <header className="audience-section-heading">
          <p className="eyebrow">THE ORGANIZATION VIEW</p>
          <h2>One picture for the decisions ahead.</h2>
          <p>A shared view for development workflows, AI adoption, and access.</p>
        </header>
        <div className="audience-feature-grid audience-feature-images">
          {enterpriseFeatures.map((feature) => (
            <article className="audience-feature" key={feature.index}>
              <p className="audience-feature-index">{feature.index}</p>
              <h3>{feature.title}</h3>
              <p>{feature.body}</p>
              <figure className="audience-feature-image">
                <Image src={feature.image} alt={feature.alt} width={900} height={620} loading="lazy" unoptimized={feature.image.endsWith('.gif')} />
              </figure>
            </article>
          ))}
        </div>
      </section>

      <section className="audience-cta enterprise-cta">
        <Image src="/images/pragma-4.jpg" alt="A developer facing wide displays of code" width={735} height={490} loading="lazy" />
        <div>
          <p className="eyebrow">MAKE THE NEXT DECISION WITH CONTEXT</p>
          <h2>Bring your team’s questions to the table.</h2>
          <p>Talk with Pragma about your goals, current development environment, and the right plan for your organization.</p>
          <div className="audience-actions">
            <Link className="button button-light" href="/contact">Start a conversation ↗</Link>
            <Link className="audience-cta-link" href="/pricing">Review Pragma plans →</Link>
          </div>
        </div>
      </section>
    </main>
  )
}
