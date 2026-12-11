import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import CategoryCard from '@/components/research/category-card'
import PaginatedGrid from '@/components/research/paginated-grid'
import ResearchSearch from '@/components/research/research-search'
import type { SearchIndexCategory } from '@/components/research/research-search'
import { countResearchItems, getResearchCategories } from '@/lib/research/data'

export default async function ResearchPage() {
  const researchCategories = await getResearchCategories()
  const totalResearchItems = countResearchItems(researchCategories)

  // Icons cannot cross to the client component, so the search index is text-only.
  const searchIndex: SearchIndexCategory[] = researchCategories.map((category) => ({
    slug: category.slug,
    number: category.number,
    title: category.title,
    summary: category.summary,
    items: category.items.map((item) => ({
      name: item.name,
      slug: item.slug,
      tagline: item.tagline,
      vendor: item.vendor,
    })),
  }))

  return (
    <div className="min-h-screen bg-black text-white">
      <Header />

      <main className="pt-24 pb-16">
        <section className="px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="text-center pt-12 pb-14">
              <h1 className="text-[length:var(--text-section)] font-semibold tracking-[var(--tracking-display)] leading-none text-[var(--color-ink)] mb-6">
                Research
              </h1>
              <p style={{ marginInline: 'auto' }} className="max-w-[52ch] text-[length:var(--text-lead)] text-[var(--color-ink-2)] leading-relaxed">
                What we have learned building a rapid self-test — {researchCategories.length} areas
                of the diagnostics stack, {totalResearchItems} entries, every claim traced to a
                source. Open to anyone who wants to understand how these tests actually work.
              </p>
            </div>

            <ResearchSearch index={searchIndex}>
              <PaginatedGrid pageSize={12}>
                {researchCategories.map((category, index) => (
                  <CategoryCard key={category.slug} category={category} priority={index < 2} />
                ))}
              </PaginatedGrid>
            </ResearchSearch>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
