import type { CSSProperties, ReactNode } from 'react'
import GeographicPlate from './geo/GeographicPlate'
import './personal-geography.css'

const base = import.meta.env.BASE_URL
const rise = (p: number, from: number, to: number) => {
  const t = Math.max(0, Math.min(1, (p - from) / (to - from)))
  return t * t * (3 - 2 * t)
}
function Painting({
  place,
  name,
}: {
  place: 'funchal' | 'haminalahti'
  name: string
}) {
  const path = base + 'geography/' + place + '/' + name
  const responsiveMadeira = place === 'funchal'
  return (
    <picture className={'painting paint-' + name} aria-hidden="true">
      <source
        media="(max-width: 640px) and (orientation: portrait)"
        srcSet={path + '-mobile.webp'}
      />
      {responsiveMadeira && <source srcSet={path + '.webp'} />}
      <img
        alt=""
        draggable="false"
        src={responsiveMadeira ? undefined : path + '.webp'}
      />
    </picture>
  )
}

function Compass() {
  // A fragment of a divided circle from a drafting instrument. No north bearing is implied.
  return (
    <svg
      className="compass-leaf"
      viewBox="-110 -110 220 220"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      {[84, 91, 96].map((r) => (
        <circle key={r} r={r} strokeWidth=".45" />
      ))}
      {Array.from({ length: 120 }, (_, i) => (
        <path
          key={i}
          transform={'rotate(' + i * 3 + ')'}
          d={'M0 -95v' + (i % 10 === 0 ? 11 : i % 5 === 0 ? 7 : 3)}
          strokeWidth=".6"
        />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={'rotate(' + i * 45 + ')'}>
          <path
            d={'M0 0 L-5 -14 L0 ' + (i % 2 ? '-44' : '-74') + ' L5 -14 Z'}
            strokeWidth=".7"
          />
          <path
            d={'M0 0 L-5 -14 L0 ' + (i % 2 ? '-44' : '-74') + 'Z'}
            fill="currentColor"
            stroke="none"
          />
        </g>
      ))}
      <circle r="4" fill="currentColor" />
    </svg>
  )
}

function Entry({
  id,
  progress,
  children,
}: {
  id: number
  progress: number
  children: ReactNode
}) {
  const opacity =
    rise(progress, id - 0.55, id - 0.07) *
    (1 - rise(progress, id + 0.08, id + 0.44))
  return (
    <section
      className={'geo-entry entry-' + id}
      aria-labelledby={'geo-title-' + id}
      inert={Math.round(progress) !== id}
      style={{
        opacity,
        visibility: opacity ? 'visible' : 'hidden',
        transform:
          'translateY(' +
          ((1 - rise(progress, id - 0.55, id - 0.07)) * 5 -
            rise(progress, id + 0.08, id + 0.44) * 4) +
          'svh)',
      }}
    >
      {children}
    </section>
  )
}

export default function PersonalGeography({
  progress: p,
}: {
  progress: number
}) {
  const enter = rise(p, 2, 2.95),
    city = rise(p, 3.17, 3.99),
    depart = rise(p, 4.01, 4.83)
  const madeiraVisible = p > 2.65 && p < 4.91
  const paper = rise(p, 4.11, 4.91),
    finn = rise(p, 5.04, 5.99)
  const vars = {
    '--world-in': enter,
    '--globe-drop': enter * (1 - rise(p, 3, 3.98)),
    '--city': city,
    '--city-out': depart,
    '--madeira-hills': rise(p, 3.15, 3.78),
    '--madeira-villas': rise(p, 3.24, 3.97),
    '--madeira-garden': rise(p, 3.34, 4),
    '--madeira-depart': rise(p, 4.02, 4.78),
    '--madeira-map': rise(p, 3.58, 4) * (1 - rise(p, 4, 4.65)),
    '--paper': paper,
    '--fin': finn,
    '--coast': rise(p, 5.07, 5.81),
    '--wood': rise(p, 5.2, 5.9),
    '--terrace': rise(p, 5.32, 5.97),
    '--spruce': rise(p, 5.43, 6),
    '--dial': enter * (1 - city) * 0.54 + paper * (1 - finn) * 0.27,
    '--dial-drift': city + depart * 0.25 + finn * 0.6,
  } as CSSProperties
  return (
    <div
      className="personal-geography"
      style={vars}
      data-region={Math.round(p)}
      aria-hidden={p <= 2}
    >
      {madeiraVisible && (
        <div className="madeira-environment">
          <Painting place="funchal" name="sky" />
          <Painting place="funchal" name="hills" />
          <Painting place="funchal" name="villas" />
        </div>
      )}
      <div className="atlas-paper" />
      {p >= 4.75 && (
        <div className="finnish-environment">
          {['distance', 'woodland', 'terrace'].map((name) => (
            <Painting key={name} place="haminalahti" name={name} />
          ))}
        </div>
      )}
      <div className="geographic-depth">
        <div className="geographic-surface">
          <GeographicPlate progress={p} active={p > 2} />
        </div>
        {p < 3.96 && (
          <div className="geographic-rock" aria-hidden="true">
            {['fells-rock', 'fells-pointing-hand'].map((name) => {
              const path = base + 'scene/' + name
              return (
                <picture key={name}>
                  <source
                    media="(max-width:640px)"
                    srcSet={path + '-small.webp'}
                  />
                  <img alt="" src={path + '.webp'} />
                </picture>
              )
            })}
          </div>
        )}
      </div>
      <Compass />
      {madeiraVisible && (
        <div className="madeira-foreground">
          <Painting place="funchal" name="garden" />
        </div>
      )}
      {p >= 4.75 && <Painting place="haminalahti" name="pine" />}
      <Entry id={3} progress={p}>
        <p className="geo-kicker">A professional journey</p>
        <h2 id="geo-title-3">
          Two places.
          <br />
          <em>One journey.</em>
        </h2>
        <p>My career began in Lisbon and continued in Helsinki.</p>
        <small>38°43′ N &nbsp;—&nbsp; 60°10′ N</small>
      </Entry>
      <Entry id={4} progress={p}>
        <p className="geo-kicker">Portugal · 38°43′ N, 9°08′ W</p>
        <h2 id="geo-title-4">
          Lisbon<em>.</em>
        </h2>
        <p className="geo-dateline">
          Talkdesk <span>Oct 2019 – Mar 2023</span>
        </p>
        <p>
          My career began here. I helped build our shared Storybook design
          system and modernised React interfaces during the rebrand.
        </p>
      </Entry>
      <Entry id={5} progress={p}>
        <p className="geo-kicker">Lisbon &nbsp;→&nbsp; Helsinki</p>
        <h2 id="geo-title-5">
          <em>Northward.</em>
        </h2>
        <p className="geo-dateline">23 April 2023</p>
        <p>I moved from Lisbon to Helsinki.</p>
        <small>Great-circle connection</small>
      </Entry>
      <Entry id={6} progress={p}>
        <p className="geo-kicker">Finland · 60°10′ N, 24°56′ E</p>
        <h2 id="geo-title-6">
          A new <em>home.</em>
        </h2>
        <p className="geo-dateline">
          Digipool <span>Jul – Aug 2023</span>
        </p>
        <p>
          I built a Finnish telecom comparison tool in collaboration with the
          client.
        </p>
        <p className="geo-dateline">
          Savantiq <span>Sep 2023 – May 2026</span>
        </p>
        <p>
          I led frontend development on a B2B product and worked on its Python
          and Django backend.
        </p>
      </Entry>
    </div>
  )
}
