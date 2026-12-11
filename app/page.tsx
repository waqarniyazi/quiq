import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { About, Hero, How, Inside, Integrated, Kit, ResearchTeaser, Tests, Updates, Where } from '@/components/home/sections'

export const revalidate = 3600

export default function Home() {
  return (
    <>
      <Header />
      <main id="main" className="home">
        <Hero />
        <About />
        <How />
        <Kit />
        <Inside />
        <Tests />
        <Where />
        <ResearchTeaser />
        <Updates />
        <Integrated />
      </main>
      <Footer />
    </>
  )
}
