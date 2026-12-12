// Writes a placeholder wiki when none has been built, so the site builds without the private wiki repo.
// Never overwrites a wiki made by build.mjs. See docs/wiki-integration.md.
import fs from 'node:fs'
import path from 'node:path'

const out = path.resolve(import.meta.dirname, '../../content/wiki/pages.json')
const placeholder = {
  Main_Page: { title: 'Main Page', html: '<p>The wiki is not connected to this site yet.</p>', categories: [] },
}

fs.mkdirSync(path.dirname(out), { recursive: true })
try {
  fs.writeFileSync(out, JSON.stringify(placeholder), { flag: 'wx' })
  console.log('No wiki content found: wrote the placeholder page.')
} catch (e) {
  if (e.code !== 'EEXIST') throw e
}
