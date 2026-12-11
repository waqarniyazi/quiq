'use client'

import { useEffect, useRef } from 'react'
import HL from './hairline/kernel'

type Fig = { name: string; means: string; range: number[]; tour?: unknown; mount: Function }

// Mounts a Hairline figure and lets an unseen pointer tour it while it is on screen.
export function HairFigure({ fig, label }: { fig: Fig; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const stage = ref.current!
    HL.inject(document)
    const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, stage)
    const handle = fig.mount({ stage, svg, read: { textContent: '' } }, fig.range[1])
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let tour: { stop: () => void } | null = null
    const io = new IntersectionObserver(([e]) => {
      if (still) return
      if (e.isIntersecting && !tour) tour = HL.tour(stage, fig.tour || HL.LAP)
      else if (!e.isIntersecting && tour) { tour.stop(); tour = null }
    })
    io.observe(stage)
    return () => { io.disconnect(); tour?.stop(); handle.destroy(); svg.remove() }
  }, [fig])
  return <div ref={ref} className="hair" data-hairline={fig.name} data-hairline-theme="dark" role="img" aria-label={label} />
}
