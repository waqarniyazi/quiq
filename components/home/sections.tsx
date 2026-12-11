import Link from 'next/link'
import Image from 'next/image'
import { HeroScene, HowSteps, KitParts, PenParts, ShadeCard } from './interactive'
import { Bento } from './science'
import { StripAnatomy } from './strip-anatomy'
import { getResearchCategories } from '@/lib/research/data'

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero-copy">
        <h1 id="hero-title">A blood test you read by eye.</h1>
        <p className="lead">One fingertip drop. A result at home in minutes. In development for India.</p>
        <div className="actions">
          <a className="button" href="#how">See how it works</a>
          <Link className="button button-ghost" href="/research">Read the research</Link>
        </div>
      </div>
      <HeroScene />
    </section>
  )
}

export function About() {
  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="container">
        <div className="head">
          <h2 id="about-title">Lab-style answers, without the lab.</h2>
          <p className="section-lead">
            QUIQ is a small test you use at home. A drop of blood runs along a paper strip and a coloured line
            appears. How dark it gets tells you roughly how much of something is in your blood.
          </p>
        </div>
        <Bento />
        <p className="note">Design targets for a test still in development. They may change before launch.</p>
      </div>
    </section>
  )
}

export function How() {
  return (
    <section className="section how" id="how" aria-labelledby="how-title">
      <div className="container head">
        <h2 id="how-title">How a test goes, step by step.</h2>
        <p className="section-lead">Three steps, no app and no reader.</p>
      </div>
      <div className="container">
        <HowSteps />
      </div>
      <div className="container">
        <div className="panel shade-wrap">
          <div>
            <h3 className="tile-title">Reading the result</h3>
            <p>
              You compare the test line with a printed card of five shades and pick the closest one. Try it here.
            </p>
          </div>
          <ShadeCard />
        </div>
      </div>
    </section>
  )
}

export function Kit() {
  return (
    <section className="section kit" id="kit" aria-labelledby="kit-title">
      <div className="container">
        <KitParts />
      </div>
    </section>
  )
}

export function Integrated() {
  return (
    <section className="section" id="integrated" aria-labelledby="pen-title">
      <div className="container head">
        <h2 id="pen-title">Integrated test.</h2>
        <p className="section-lead">
          A second format we are developing: the whole test in a single pen-shaped body. Prick, wait, read.
        </p>
      </div>
      <div className="container">
        <PenParts />
        <p className="note">Concept render. The test name printed on it is a placeholder.</p>
      </div>
    </section>
  )
}

export function Inside() {
  return (
    <section className="section" id="inside" aria-labelledby="inside-title">
      <div className="container">
        <div className="head">
          <h2 id="inside-title">What happens inside.</h2>
          <p className="section-lead">
            It is a lateral flow test, the same family as a pregnancy or COVID test. Liquid moves sideways
            through four overlapping layers, with no pump and no power. Pick a part to see what it does.
          </p>
        </div>
        <StripAnatomy />
      </div>
    </section>
  )
}

const TESTS = [
  ['Vitamin D', 'Bones, muscles and immunity.', 'vitamin-d'],
  ['Vitamin B12', 'Energy, nerves and healthy red blood cells.', 'vitamin-b12'],
  ['TSH', 'How hard your brain is asking your thyroid to work.', 'tsh'],
  ['HbA1c', 'Your average blood sugar over about three months.', 'hba1c'],
  ['Ferritin', 'How much iron your body has in store.', 'ferritin'],
  ['PSA', 'A protein doctors use to keep an eye on the prostate.', 'psa'],
  ['Cortisol', 'The hormone behind your stress response.', 'cortisol'],
]

export function Tests() {
  return (
    <section className="section" id="tests" aria-labelledby="tests-title">
      <div className="container">
        <div className="head">
          <h2 id="tests-title">Seven tests, one format.</h2>
          <p className="section-lead">Each test looks for one thing. The kit and the steps stay the same.</p>
        </div>
        <ul className="tests">
          {TESTS.map(([name, text, img]) => (
            <li key={name} className="test-card">
              <Image className="test-pack" src={`/tests/${img}.webp`} alt={`The ${name} self-test pack`} width={400} height={600} sizes="(min-width: 60rem) 20vw, 45vw" />
              <h3 className="tile-title">{name}</h3>
              <p>{text}</p>
            </li>
          ))}
          <li className="test-card test-ask">
            <h3 className="tile-title">Want another test?</h3>
            <p><a href="mailto:info@quiq.health?subject=A%20test%20I%20would%20use">Tell us which one</a> and why. It shapes what we build next.</p>
          </li>
        </ul>
      </div>
    </section>
  )
}

const CHANNELS = [
  ['Amazon', '/brands/Amazon.png'],
  ['Flipkart', '/brands/Flipkart.svg'],
  ['Tata 1mg', '/brands/Tata_1mg.svg'],
  ['Blinkit', '/brands/blinkit.png'],
  ['Zepto', '/brands/zepto.png'],
  ['PharmEasy', '/brands/PharmEasy.png'],
]

export function Where() {
  return (
    <section className="section" id="where" aria-labelledby="where-title">
      <div className="container">
        <div className="head">
          <h2 id="where-title">Where you will find it.</h2>
          <p className="section-lead">The stores and quick-commerce apps lined up for launch.</p>
        </div>
        <ul className="channels">
          {CHANNELS.map(([name, logo]) => (
            <li key={name}><Image src={logo} alt={name} width={160} height={56} /></li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export async function ResearchTeaser() {
  const categories = (await getResearchCategories().catch(() => [])).slice(0, 3)
  return (
    <section className="section" id="research" aria-labelledby="research-title">
      <div className="container">
        <div className="head">
          <h2 id="research-title">We publish what we learn.</h2>
          <p className="section-lead">
            The materials, methods and rules behind a rapid test, written up with sources, for anyone who wants
            to know how these tests work.
          </p>
        </div>
        {categories.length > 0 && (
          <ul className="research-list">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/research/${c.slug}`}>
                  <span className="num research-n">{String(c.number).padStart(2, '0')}</span>
                  <span className="tile-title">{c.title}</span>
                  <span className="research-sum">{c.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link className="button button-ghost" href="/research">All research</Link>
      </div>
    </section>
  )
}

export function Updates() {
  return (
    <section className="section" id="updates" aria-labelledby="updates-title">
      <div className="container">
        <div className="panel updates">
          <div className="updates-copy">
            <h2 id="updates-title">Hear when it launches.</h2>
            <p className="section-lead">Write to us and we will tell you when the first tests are ready.</p>
            <div className="actions">
              <a className="button" href="mailto:info@quiq.health?subject=QUIQ%20launch%20updates">Email us</a>
              <a className="button button-ghost" href="https://www.linkedin.com/company/quiqhealth" rel="noopener">Follow on LinkedIn</a>
            </div>
          </div>
          <div className="updates-photo">
            <Image src="/home/kit.webp" alt="An open kit tin holding three tests, a lancet, a swab, a bandage and a five-shade card" fill sizes="(min-width: 60rem) 40vw, 100vw" />
          </div>
        </div>
      </div>
    </section>
  )
}
