'use client'

import { useEffect, useRef, useState } from 'react'
import { STRIP, STRIP_SVG } from './strip-figure'

type Part = { id: string; name: string; job: string }
const layer = (id: string) => STRIP.layers.find((l) => l.id === id)!
// In the order the liquid meets them, with the case first and the card that holds it all last.
const PARTS: Part[] = [layer('cover'), layer('sample'), layer('conjugate'), layer('membrane'), ...STRIP.lines, layer('wick'), layer('card')]
const LOOP = 16 // seconds
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const ease = (v: number) => v * v * (3 - 2 * v)
const seg = (t: number, a: number, b: number) => ease(clamp01((t - a) / (b - a)))

// One pass of the figure at time t (s): drop, flow, lines, then the strip comes apart and goes back.
type Anchor = { x: number; y: number; ly: number; left: boolean }
const GAP = 9 // % of the stage height between two labels on one side

// Labels sit in a column on each side, in the order of their parts from top to bottom, spread so none overlap.
function spread(points: { x: number; y: number }[]): Anchor[] {
  const out = points.map((p) => ({ ...p, ly: p.y, left: p.x < 50 }))
  for (const left of [true, false]) {
    const side = out.filter((a) => a.left === left).sort((a, b) => a.y - b.y)
    side.forEach((a, i) => { a.ly = Math.max(a.y, i ? side[i - 1].ly + GAP : 6) })
    const over = side.length ? side[side.length - 1].ly - 94 : 0
    if (over > 0) side.forEach((a) => { a.ly -= over })
  }
  return out
}

function pose(t: number) {
  return {
    drop: seg(t, 0.4, 1.4),
    flow: seg(t, 1.6, 6.5),
    apart: seg(t, 7, 8.4) * (1 - seg(t, 14.6, 15.8)),
  }
}

export function StripAnatomy() {
  const box = useRef<HTMLDivElement>(null)
  const [sel, setSel] = useState(4) // the test line
  const held = useRef(false)
  const [anchors, setAnchors] = useState<Anchor[] | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const root = box.current!
    // Hydration can swap the server-rendered SVG for a fresh copy, so look the nodes up again when ours is detached.
    let n: ReturnType<typeof find> | null = null
    const find = () => {
      const svg = root.querySelector('svg')!
      return {
        svg,
        groups: Object.fromEntries(STRIP.layers.map((l) => [l.id, svg.querySelector<SVGGElement>(`[data-part="${l.id}"]`)!])),
        wet: svg.querySelector<SVGPathElement>('[data-wet]')!,
        bands: [...svg.querySelectorAll<SVGGElement>('[data-band]')],
        drop: svg.querySelector<SVGCircleElement>('[data-drop]')!,
      }
    }
    const nodes = () => (n && n.svg.isConnected ? n : (n = find()))
    const { up, ux, wet: w, drop: d } = STRIP
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches

    const draw = (p: ReturnType<typeof pose>) => {
      const { groups, wet, bands, drop } = nodes()
      for (const l of STRIP.layers) {
        const z = l.lift * p.apart
        groups[l.id].setAttribute('transform', `translate(${up[0] * z} ${up[1] * z})`)
      }
      const len = w.len * p.flow
      const pt = (q: readonly number[], s: number) => `${q[0] + ux[0] * s},${q[1] + ux[1] * s}`
      wet.setAttribute('d', p.flow > 0 ? `M${pt(w.a, 0)}L${pt(w.a, len)}L${pt(w.b, len)}L${pt(w.b, 0)}Z` : '')
      bands.forEach((b, i) => {
        const u = (STRIP.lines[i].x - w.x0) / w.len
        b.style.opacity = String(clamp01((p.flow - u) * 6))
      })
      const dz = (d.to - d.from) * p.drop
      drop.setAttribute('transform', `translate(${up[0] * dz} ${up[1] * dz})`)
      drop.style.opacity = String(p.drop < 1 ? 1 : 0)
    }

    // Measure every part once, taken apart, as a share of the stage; the labels point at these spots.
    draw({ drop: 1, flow: 1, apart: 1 })
    const stage = root.getBoundingClientRect()
    const svg = nodes().svg
    setAnchors(spread(PARTS.map((p) => {
      const r = svg.querySelector(`[data-part="${p.id}"], [data-band="${p.id}"]`)!.getBoundingClientRect()
      return { x: ((r.left + r.width / 2 - stage.left) / stage.width) * 100, y: ((r.top + r.height / 2 - stage.top) / stage.height) * 100 }
    })))
    if (still) { setOpen(true); return }

    let raf = 0, last = 0, t = 0, on = false
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      t = held.current ? Math.max(t, 8.4) : (t + dt) % LOOP
      if (held.current && t > 14) t = 8.4 // hold apart while someone is exploring
      const p = pose(t)
      draw(p)
      setOpen(p.apart > 0.97)
      if (!held.current && t > 8.4 && t < 14.6) setSel(Math.min(PARTS.length - 1, Math.floor((t - 8.4) / 0.8)))
      raf = on ? requestAnimationFrame(tick) : 0
    }
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting
      if (on && !raf) { last = 0; raf = requestAnimationFrame(tick) }
    })
    io.observe(root)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [])

  useEffect(() => {
    const root = box.current!
    const pick = (e: Event) => {
      const g = (e.target as Element).closest<SVGGElement>('[data-part]')
      const i = PARTS.findIndex((p) => p.id === g?.dataset.part)
      if (i < 0) return
      if (e instanceof KeyboardEvent && e.key !== 'Enter' && e.key !== ' ') return
      e.preventDefault()
      held.current = true
      setSel(i)
    }
    root.addEventListener('click', pick)
    root.addEventListener('keydown', pick)
    return () => { root.removeEventListener('click', pick); root.removeEventListener('keydown', pick) }
  }, [])

  const part = PARTS[sel]
  const lit = part.id === 'test' || part.id === 'control' ? 'membrane' : part.id

  return (
    <figure className="iso strip-fig" data-lit={lit} data-band-lit={part.id}>
      <div className="iso-plate">
        <div className="iso-plate-corners" aria-hidden="true">
          <span className="iso-plate-corner" data-corner="fig">Fig 1</span>
          <span className="iso-plate-corner" data-corner="title">Inside a lateral flow test</span>
          <span className="iso-plate-corner" data-corner="hint">Pick a layer</span>
          <span className="iso-plate-corner" data-corner="readout">{part.name}</span>
        </div>
        <div className="strip-stage" data-open={open || undefined}>
          <div ref={box} className="iso-stage" dangerouslySetInnerHTML={{ __html: STRIP_SVG }} />
          {anchors && (
            <>
              <svg className="strip-leaders" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                {anchors.map((a, i) => (
                  <polyline key={PARTS[i].id} data-on={i === sel || undefined} vectorEffect="non-scaling-stroke"
                    points={`${a.left ? 14 : 86},${a.ly} ${a.left ? 18 : 82},${a.ly} ${a.x},${a.y}`} />
                ))}
              </svg>
              <ol className="strip-labels">
                {anchors.map((a, i) => (
                  <li key={PARTS[i].id} data-side={a.left ? 'left' : 'right'} style={{ top: `${a.ly}%` }}>
                    <button type="button" aria-pressed={i === sel} onClick={() => { held.current = true; setSel(i) }}>
                      {PARTS[i].name}
                    </button>
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      </div>
      <figcaption className="strip-parts">
        <p aria-live="polite"><strong>{part.name}.</strong> {part.job}</p>
      </figcaption>
    </figure>
  )
}
