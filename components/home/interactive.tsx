'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useState } from 'react'

// WebGL only on the client, after the text has painted.
const DeviceScene = dynamic(() => import('./device-scene'), { ssr: false })

export function HeroScene() {
  return <DeviceScene className="hero-scene" />
}

const STEPS = [
  { name: 'Prick', text: 'A button lancet makes one tiny prick in your fingertip. It clicks once and the needle stays hidden.' },
  { name: 'Touch', text: 'Touch the drop to the round well. A small window turns red when enough blood has gone in.' },
  { name: 'Read', text: 'Two lines appear in the read window. Hold the test line against the shade card to see where you sit.' },
]
// The steps sit beside the same device the hero plays on a loop; nothing is tied to scroll.
export function HowSteps() {
  return (
    <div className="how-grid">
      <ol className="how-steps">
        {STEPS.map((s, i) => (
          <li key={s.name} className="how-step">
            <span className="how-num num">{i + 1}</span>
            <h3>{s.name}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
      <DeviceScene className="how-scene" />
    </div>
  )
}

const SHADE_WORDS = ['lowest', 'low', 'middle', 'high', 'highest']

export function ShadeCard() {
  const [level, setLevel] = useState(3)
  return (
    <div className="shade">
      <div className="shade-read" aria-hidden="true">
        <span className="shade-window">
          <span className="shade-line" style={{ background: `var(--color-band-${level})` }} />
          <span className="shade-line shade-control" />
        </span>
        <ol className="shade-card">
          {[1, 2, 3, 4, 5].map((n) => (
            <li key={n} data-on={n === level || undefined} style={{ background: `var(--color-band-${n})` }}>
              <span className="num">{n}</span>
            </li>
          ))}
        </ol>
      </div>
      <label className="shade-input">
        <span>Make the test line darker or lighter</span>
        <input type="range" min={1} max={5} step={1} value={level} onChange={(e) => setLevel(Number(e.target.value))} />
      </label>
      <p className="shade-out" aria-live="polite">
        The line matches shade <span className="num">{level}</span> of 5, the {SHADE_WORDS[level - 1]} band.
      </p>
    </div>
  )
}

const KIT = [
  ['The tin', 'Metal, resealable, small enough for a drawer.'],
  ['Test cassette', 'Sealed in its own pouch until you use it.'],
  ['Safety lancets', 'One click, the needle never shows.'],
  ['Buffer and dropper', 'A few drops push the sample along the strip.'],
  ['Shade card and guide', 'Pictures for every step, and the card you read against.'],
]

function Parts({ items }: { items: string[][] }) {
  return (
    <ol className="kit-list">
      {items.map(([name, text]) => (
        <li key={name}>
          <span className="kit-name">{name}</span>
          <span className="kit-text">{text}</span>
        </li>
      ))}
    </ol>
  )
}

// The kit tin with every part lifted out, named alongside.
export function KitParts() {
  return (
    <div className="parts parts-kit">
      <div className="parts-copy">
        <h2 id="kit-title">Everything in one tin.</h2>
        <Parts items={KIT} />
        <p className="note">Concept render, planned in packs of 3, 10 and 30. The final kit may look different.</p>
      </div>
      <Image className="parts-img" src="/home/kit-parts.webp" width={1080} height={1920} sizes="(min-width: 60rem) 45vw, 100vw"
        alt="The QUIQ kit taken apart: the lid, a test cassette, three lancets, a buffer bottle, a guide, a dropper, a tray and the tin" />
    </div>
  )
}

// The integrated test as a single assembled unit.
export function PenParts() {
  return (
    <div className="parts parts-pen">
      <Image className="parts-img" src="/home/pen.webp" width={1920} height={1080} sizes="100vw"
        alt="The integrated test: a single pen-shaped body holding the lancet, test strip and buffer chamber" />
    </div>
  )
}
