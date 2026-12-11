'use client'

import Image from 'next/image'
import { HairFigure } from '@/components/figures/hair-figure'
import hourglass from '@/components/figures/hairline/hourglass'
import { FlaskConical, ThermometerSun } from 'lucide-react'
import type { ReactNode } from 'react'

const ICON = { className: 'tile-icon', strokeWidth: 1.25, 'aria-hidden': true } as const

const FIGS: { art: ReactNode; big: string; title: string; text: string }[] = [
  { art: <Image src="/shade-card.webp" alt="A QUIQ test beside its printed card of five shades" width={2162} height={1984} className="tile-img" sizes="320px" />, big: '5 shades', title: 'A level, not just yes or no', text: 'A pregnancy test says yes or no. These show how much, on a card of five shades.' },
  { art: <HairFigure fig={hourglass} label="An hourglass draining" />, big: 'Minutes', title: 'Not days', text: 'The strip does the work as the drop flows along it. Nothing to post to a lab.' },
  { art: <ThermometerSun {...ICON} />, big: '2–40 °C', title: 'Made for Indian weather', text: 'Designed to keep on a shelf, not in a fridge.' },
  { art: <FlaskConical {...ICON} />, big: 'Lab match', title: 'Calibrated against a lab', text: 'Each test is being compared with lab results on the same blood samples.' },
]

// What QUIQ is, as a bento: the drop, four ideas drawn as instruments, and the price we are working towards.
export function Bento() {
  return (
    <ul className="bento">
      <li className="tile tile-drop">
        <Image src="/home/drop.webp" alt="" fill sizes="(min-width: 60rem) 60vw, 100vw" className="tile-photo" />
        <div className="tile-copy">
          <p className="tile-big num">10 µL</p>
          <p>About one drop from a fingertip. That is all the blood a test needs.</p>
        </div>
      </li>
      {FIGS.map((f) => (
        <li key={f.big} className="tile tile-fig">
          {f.art}
          <div className="tile-copy">
            <p className="tile-big">{f.big}</p>
            <h3 className="tile-title">{f.title}</h3>
            <p>{f.text}</p>
          </div>
        </li>
      ))}
      <li className="tile tile-price">
        <p className="tile-big num">₹99</p>
        <p>The price per test we are working towards, so checking a level is as easy as buying a strip of tablets.</p>
      </li>
    </ul>
  )
}
