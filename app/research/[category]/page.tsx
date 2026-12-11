import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import Breadcrumbs from '@/components/research/breadcrumbs'
import ItemCard from '@/components/research/item-card'
import { getCategory, getResearchCategories } from '@/lib/research/data'
import LancetShowcase from '@/components/research/showcase/lancet-showcase'
import PipetteShowcase from '@/components/research/showcase/pipette-showcase'

/** Categories presented as slide-style showcases rather than the standard entry grid. */
const SHOWCASES: Record<string, () => React.JSX.Element> = {
  lancet: LancetShowcase,
  'pipette-buffer': PipetteShowcase,
}

interface CategoryPageProps {
  params: Promise<{ category: string }>
}

export async function generateStaticParams() {
  const categories = await getResearchCategories()
  return categories.map((category) => ({ category: category.slug }))
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category: slug } = await params
  const category = await getCategory(slug)

  if (!category) return { title: 'Not found' }

  const url = `https://quiqhealth.in/research/${category.slug}`

  return {
    title: `${category.title} – QUIQ Research`,
    description: category.summary,
    openGraph: { title: category.title, description: category.summary, url },
    twitter: { title: category.title, description: category.summary },
    alternates: { canonical: url },
  }
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category: slug } = await params
  const [category, researchCategories] = await Promise.all([getCategory(slug), getResearchCategories()])

  if (!category) notFound()

  const Icon = category.icon
  const Showcase = SHOWCASES[category.slug]

  if (Showcase) {
    return (
      <div className="min-h-screen bg-black text-white">
        <Header />
        <main className="pt-24 pb-16">
          <section className="px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl pt-10">
              <Breadcrumbs
                crumbs={[
                  { label: 'Research', href: '/research' },
                  { label: category.title },
                ]}
              />
              <Showcase />
            </div>
          </section>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <Header />

      <main className="pt-24 pb-16">
        <section className="px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl pt-10">
            <Breadcrumbs
              crumbs={[
                { label: 'Research', href: '/research' },
                { label: category.title },
              ]}
            />

            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-xl bg-white/[0.05] flex items-center justify-center flex-shrink-0">
                <Icon className="w-5 h-5 text-[var(--color-ink-2)]" />
              </div>
              <span className="text-sm text-white/25 tabular-nums">
                {String(category.number).padStart(2, '0')} / {researchCategories.length}
              </span>
            </div>

            <h1 className="text-[length:var(--text-section)] font-semibold tracking-[var(--tracking-display)] text-[var(--color-ink)] mb-5 leading-tight">
              {category.title}
            </h1>
            <p className="text-lg text-[var(--color-ink-2)] leading-relaxed mb-8">{category.summary}</p>

            <div className="p-6 md:p-8 rounded-2xl border border-white/[0.06] bg-white/[0.02] mb-14">
              <p className="text-[15px] text-white/55 leading-[1.8]">{category.deepDive}</p>
            </div>

            <h2 className="text-sm font-medium uppercase tracking-wider text-[var(--color-muted)] mb-6">
              {category.items.length} {category.items.length === 1 ? 'Entry' : 'Entries'}
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              {category.items.map((item, index) => (
                <ItemCard key={item.slug} item={item} categorySlug={category.slug} priority={index < 2} />
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
