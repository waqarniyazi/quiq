import Image from 'next/image'
import Link from 'next/link'

const COLUMNS = [
  { title: 'Explore', links: [['How it works', '/#how'], ['The kit', '/#kit'], ['The tests', '/#tests'], ['Research', '/research'], ['Blog', '/blog']] },
  { title: 'Company', links: [['About', '/about'], ['Contact', '/contact'], ['LinkedIn', 'https://www.linkedin.com/company/quiqhealth']] },
  { title: 'Legal', links: [['Privacy', '/privacy'], ['Terms', '/terms'], ['Cookies', '/cookies']] },
]

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link href="/" className="wordmark wordmark-lg" aria-label="QUIQ home"><Image src="/quiq-logo.png" alt="QUIQ" width={1316} height={367} /></Link>
          <p>At-home blood tests you read by eye, in development for India.</p>
          <a href="mailto:info@quiq.health">info@quiq.health</a>
        </div>
        {COLUMNS.map((c) => (
          <nav key={c.title} aria-label={c.title} className="footer-col">
            <h2>{c.title}</h2>
            <ul>
              {c.links.map(([label, href]) => (
                <li key={href}>
                  {href.startsWith('http') ? <a href={href} rel="noopener">{label}</a> : <Link href={href}>{label}</Link>}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="container footer-base">
        <p>
          © {new Date().getFullYear()} Santa Clara Wellness Pvt. Ltd., Mumbai. QUIQ tests are in development and not
          yet for sale. Nothing on this site is medical advice. Kit and fingertip images are generated renders.
        </p>
      </div>
    </footer>
  )
}
