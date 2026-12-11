import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import pages from '@/content/wiki/pages.json'
import '../wiki.css'

// Built from the Quiq Wiki repo by scripts/wiki/build.mjs. Login and noindex: proxy.ts and next.config.mjs.
type Page = { title: string; html: string; categories: string[] }
const PAGES = pages as Record<string, Page>

const decode = (s: string) => { try { return decodeURIComponent(s) } catch { return s } }
// Same title rules as the build script: spaces as underscores, first letter upper case.
function keyOf(slug: string[] | undefined) {
  const t = decode((slug ?? ['Main_Page']).map(decode).join('/')).replace(/ /g, '_')
  return encodeURIComponent(t.charAt(0).toUpperCase() + t.slice(1))
}

type Props = { params: Promise<{ slug?: string[] }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = PAGES[keyOf((await params).slug)]
  return { title: `${page?.title ?? 'Not found'} · QUIQ Wiki`, robots: { index: false, follow: false } }
}

export default async function WikiPage({ params }: Props) {
  const page = PAGES[keyOf((await params).slug)]
  if (!page) notFound()
  return (
    <div className="wiki">
      <header className="wiki-bar">
        <Link href="/wiki" className="wiki-home" aria-label="Wiki home">
          <Image src="/quiq-logo.png" alt="QUIQ" width={1316} height={367} />
          <span>Wiki</span>
        </Link>
        <span className="wiki-note">Internal. Not for sharing.</span>
      </header>
      <main className="wiki-main">
        {page.title !== 'Main Page' && <h1 className="wiki-title">{page.title}</h1>}
        {/* HTML rendered at build time from our own wiki repo, not from visitors */}
        <article className="wiki-body" dangerouslySetInnerHTML={{ __html: page.html }} />
        {page.categories.length > 0 && (
          <ul className="wiki-cats" aria-label="Categories">
            {page.categories.map((c) => (
              <li key={c}><Link href={`/wiki/${encodeURIComponent(`Category:${c}`.replace(/ /g, '_'))}`}>{c}</Link></li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}
