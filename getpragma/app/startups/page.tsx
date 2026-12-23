import Image from 'next/image'
import Link from 'next/link'

export const metadata = {
  title: 'Pragma for Startups',
  description: 'Build and grow your software product with Pragma’s project-aware development environment.',
}

const startupFeatures = [
  {
    index: '#1 / BUILD TOGETHER',
    title: 'Keep the team in one working loop',
    body: 'Use Pragma for agent-assisted coding, terminal work, and reviewing changes in the context of your project.',
    image: '/images/audience/anime-retro-start-2.jpg',
    alt: 'A developer coding at a workstation in a dark city',
  },
  {
    index: '#2 / MAKE THE FOUNDATION',
    title: 'Build on the product you have',
    body: 'Bring your current codebase into the work. Ask Pragma to understand it, then shape the next part of your product.',
    image: '/images/audience/anime-retro-start-1.jpg',
    alt: 'A portable electronic device opened for hands-on prototyping',
  },
  {
    index: '#3 / KEEP LEARNING',
    title: 'Make each release a step forward',
    body: 'Keep product decisions and implementation close as your team learns what customers need next.',
    image: '/images/audience/anime-retro-start-5.jpg',
    alt: 'A developer focused on a product build in a retro-futurist workspace',
  },
]

export default function StartupsPage() {
  return (
    <main className="audience-page startup-page">
      <section id="top" className="audience-hero startup-hero">
        <Image
          className="audience-hero-art"
          src="/images/audience/anime-retro-start-5.jpg"
          alt="A developer working at multiple monitors in a futuristic city"
          fill
          priority
          sizes="100vw"
        />
        <div className="audience-hero-copy">
          <p className="eyebrow">FOR STARTUPS</p>
          <h1>Build something your team can keep shipping.</h1>
          <p>Bring AI-assisted development and the tools around your code into one practical path from the first idea to a growing product.</p>
          <div className="audience-actions">
            <Link className="button button-dark" href="/download">Start building ↗</Link>
            <a className="audience-text-link" href="#startup-features">Explore features ↓</a>
          </div>
        </div>
        <a className="audience-scroll" href="#startup-features">SCROLL TO EXPLORE ↓</a>
      </section>

      <section id="startup-features" className="audience-content startup-features">
        <header className="audience-section-heading">
          <p className="eyebrow">A PATH FROM IDEA TO PRODUCT</p>
          <h2>Build. Learn. Keep moving.</h2>
        </header>
        <div className="audience-feature-grid audience-feature-images">
          {startupFeatures.map((feature) => (
            <article className="audience-feature" key={feature.index}>
              <p className="audience-feature-index">{feature.index}</p>
              <h3>{feature.title}</h3>
              <p>{feature.body}</p>
              <figure className="audience-feature-image">
                <Image src={feature.image} alt={feature.alt} width={900} height={620} loading="lazy" />
              </figure>
            </article>
          ))}
        </div>
      </section>

      <section className="audience-cta startup-cta">
        <Image src="/images/audience/anime-retro-start-2.jpg" alt="A developer coding at a workstation in a dark city" width={900} height={620} loading="lazy" />
        <div>
          <p className="eyebrow">YOUR NEXT CHAPTER</p>
          <h2>Take the next idea further.</h2>
          <p>Start with the product work your team needs today. Bring Pragma into the loop as your product and team grow.</p>
          <Link className="button button-light" href="/download">Build with Pragma ↗</Link>
        </div>
      </section>
    </main>
  )
}
