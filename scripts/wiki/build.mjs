// Renders the Quiq Wiki (github.com/AkhilPamburayam/quiq-wiki, private) into this site.
// Run after pulling the wiki:  pnpm wiki:build [path-to-quiq-wiki]
// Without a path, WIKI_DIR (environment or .env.local) is used, then ~/Projects/quiq-wiki.
// Writes content/wiki/pages.json and copies the files the pages use into public/wiki/files/.
// Both are served only behind the /wiki login in proxy.ts, and both are gitignored: the wiki is private
// and this repo is not the place for it. See docs/wiki-integration.md.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import Parser from 'wikiparser-node'

const WIKI = path.resolve(process.argv[2] || process.env.WIKI_DIR || path.join(os.homedir(), 'Projects/quiq-wiki'))
const SITE = path.resolve(import.meta.dirname, '../..')
const PAGES = path.join(WIKI, 'pages')
const FILES = path.join(WIKI, 'files')
const OUT_FILES = path.join(SITE, 'public/wiki/files')
assert.ok(fs.existsSync(PAGES), `no pages/ in ${WIKI}`)

// MediaWiki titles: underscores and spaces are the same, the first letter is upper case.
const norm = (t) => { const s = t.replace(/_/g, ' ').trim(); return s.charAt(0).toUpperCase() + s.slice(1) }
const slug = (t) => encodeURIComponent(norm(t).replace(/ /g, '_'))

// Templates load by title from a folder whose file names use underscores.
const tpl = fs.mkdtempSync(path.join(os.tmpdir(), 'quiq-wiki-tpl-'))
for (const f of fs.readdirSync(PAGES).filter((f) => f.startsWith('Template:'))) {
  // The infobox caption repeats the page title, which the page heading already shows.
  const text = fs.readFileSync(path.join(PAGES, f), 'utf8').replace(/^\|\+ '''\{\{PAGENAME\}\}'''\n/m, '')
  fs.writeFileSync(path.join(tpl, f.replace(/ /g, '_')), text)
}
Parser.templateDir = tpl

const fileByKey = new Map(fs.readdirSync(FILES).map((f) => [norm(f).toLowerCase(), f]))
const used = new Set()
const fileUrl = (raw) => {
  const f = fileByKey.get(norm(decodeURIComponent(raw)).toLowerCase())
  if (!f) return null
  used.add(f)
  return `/wiki/files/${encodeURIComponent(f)}`
}

const pages = {}
const categories = {}
for (const f of fs.readdirSync(PAGES).filter((f) => f.endsWith('.wiki'))) {
  const title = norm(decodeURIComponent(f.slice(0, -5)))
  const text = fs.readFileSync(path.join(PAGES, f), 'utf8')
  let html = Parser.parse(text).toHtml()
    // files: thumbnails, gallery images, file pages and Media: links all point at the copied file
    .replace(/\/wiki\/Special%3ARedirect%2Ffile%2F([^"?]+)(\?[^"]*)?/g, (m, n) => fileUrl(n) ?? m)
    .replace(/\/wiki\/(?:File|Media)%3A([^"#?]+)/g, (m, n) => fileUrl(n) ?? m)
    // pages that do not exist: drop MediaWiki's edit link
    .replace(/\?action=edit&amp;redlink=1/g, '')
  const cats = [...html.matchAll(/<li><a href="\/wiki\/Category%3A[^"]*" title="Category:([^"]+)">/g)].map((m) => m[1])
  html = html.replace(/<div id="catlinks"[\s\S]*$/, '') // categories are rendered by the page itself
  for (const c of cats) (categories[c] ??= []).push(title)
  pages[slug(title)] = { title, html, categories: cats }
}

// Category pages list their members, as MediaWiki would.
for (const [c, members] of Object.entries(categories)) {
  const key = slug(`Category:${c}`)
  const intro = pages[key]?.html ?? ''
  const list = members.sort().map((m) => `<li><a href="/wiki/${slug(m)}">${m.replace(/</g, '&lt;')}</a></li>`).join('')
  pages[key] = { title: `Category:${c}`, html: `${intro}<h2>Pages in this category</h2><ul class="wiki-cat-list">${list}</ul>`, categories: [] }
}

assert.ok(pages.Main_Page, 'the wiki has no Main Page')
fs.rmSync(OUT_FILES, { recursive: true, force: true })
fs.mkdirSync(OUT_FILES, { recursive: true })
for (const f of used) fs.copyFileSync(path.join(FILES, f), path.join(OUT_FILES, f))
fs.mkdirSync(path.join(SITE, 'content/wiki'), { recursive: true })
fs.writeFileSync(path.join(SITE, 'content/wiki/pages.json'), JSON.stringify(pages))
fs.rmSync(tpl, { recursive: true, force: true })
console.log(`${Object.keys(pages).length} pages, ${Object.keys(categories).length} categories, ${used.size} files`)
