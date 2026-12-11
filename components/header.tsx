'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

const NAV = [
  { label: 'How it works', href: '/#how' },
  { label: 'The tests', href: '/#tests' },
  { label: 'The kit', href: '/#kit' },
  { label: 'Research', href: '/research' },
  { label: 'Blog', href: '/blog' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const path = usePathname()

  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 24)
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [path])

  useEffect(() => {
    document.documentElement.toggleAttribute('data-menu-open', open)
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
    <header className="site-header" data-scrolled={scrolled || undefined} data-open={open || undefined}>
      <div className="container site-header-bar">
        <Link href="/" className="wordmark" aria-label="QUIQ home"><Image src="/quiq-logo.png" alt="QUIQ" width={1316} height={367} priority /></Link>
        <nav className="site-nav" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={path === n.href ? 'page' : undefined}>{n.label}</Link>
          ))}
        </nav>
        <Link href="/#updates" className="button button-small site-cta">Get updates</Link>
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
          <span className="menu-bar" aria-hidden="true" />
          <span className="menu-bar" aria-hidden="true" />
        </button>
      </div>
    </header>
    {/* outside the header: its backdrop-filter would make it the containing block of this fixed panel */}
      <div id="mobile-menu" className="mobile-menu" data-open={open || undefined} inert={!open}>
        <nav aria-label="Mobile">
          <ol>
            {[...NAV, { label: 'Get updates', href: '/#updates' }].map((n, i) => (
              <li key={n.href} style={{ ['--i' as string]: i }}>
                <Link href={n.href} onClick={() => setOpen(false)}>{n.label}</Link>
              </li>
            ))}
          </ol>
        </nav>
        <p className="mobile-menu-foot">
          <a href="mailto:info@quiq.health">info@quiq.health</a>
        </p>
      </div>
    </>
  )
}
