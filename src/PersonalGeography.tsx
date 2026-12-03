import SourcePopover, { ccBy, SourceLink } from './SourcePopover'
import { memo, Suspense, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import { ChapterScene, StageAttribution } from './ArtworkAttribution'
import GeographicPlate from './geo/GeographicPlate'
import './personal-geography.css'
import { coast, fjord, horizon, vokri } from './chapter-modules'
import { narrowPortrait, narrowScene } from './journey-assets'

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
  return (
    <picture className={'painting paint-' + name} aria-hidden="true">
      <source
        media={narrowPortrait}
        srcSet={path + '-mobile.webp'}
      />
      <source srcSet={path + '.webp'} />
      <img
        alt=""
        draggable="false"
      />
    </picture>
  )
}

const Compass = memo(function Compass() {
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
})

function Entry({
  id,
  progress,
  art,
  children,
}: {
  id: number
  progress: number
  art?: 'world' | 'portugal' | 'finland'
  children: ReactNode
}) {
  const opacity =
    rise(progress, id - 0.55, id - 0.07) *
    (1 - rise(progress, id + 0.08, id + 0.44))
  return (
    <ChapterScene
      titleId={'geo-title-' + id}
      active={Math.round(progress) === id}
      art={art}
    >
      <div
        className={'geo-entry entry-' + id}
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
      </div>
    </ChapterScene>
  )
}

export default function PersonalGeography({
  progress: p,
}: {
  progress: number
}) {
  const { Component: Fjord } = fjord
  const { Component: Vokri } = vokri
  const { Component: Coast } = coast
  const { Component: Horizon } = horizon
  const [visitedFjord, setVisitedFjord] = useState(false)
  const approachingFjord = p >= 5.85
  useEffect(() => { if (approachingFjord) setVisitedFjord(true) }, [approachingFjord])
  const [visitedVokri, setVisitedVokri] = useState(false)
  const approachingVokri = p >= 6.95
  useEffect(() => { if (approachingVokri) setVisitedVokri(true) }, [approachingVokri])
  const [visitedCoast, setVisitedCoast] = useState(false)
  const approachingCoast = p >= 7.72
  useEffect(() => { if (approachingCoast) setVisitedCoast(true) }, [approachingCoast])
  const enter = rise(p, 2, 2.95),
    city = rise(p, 3.17, 3.99),
    depart = rise(p, 4.01, 4.83)
  const madeiraVisible = p > 2.65 && p < 4.91
  const paper = rise(p, 4.11, 4.91),
    finn = rise(p, 5.04, 5.99)
  const shoreOut = Math.max(0, Math.min(1, (p - 9.04) / (9.76 - 9.04)))
  const vars: Record<string, number> = {
    '--fjord-in': rise(p, 6.26, 6.77),
    '--fjord-pass': rise(p, 6.08, 6.86),
    '--fjord-copy': rise(p, 6.60, 6.97) * (1 - rise(p, 7.04, 7.35)),
    '--rocks-pass': rise(p, 7.10, 7.72),
    '--woodland-in': rise(p, 7.31, 7.70),
    '--vokri-in': rise(p, 7.67, 7.99) * (1 - rise(p, 8.02, 8.32)),
    '--woodland-out': rise(p, 8.23, 8.67),
    '--coast-visible': rise(p, 8.01, 8.20),
    '--birch-pass': rise(p, 8.05, 8.8),
    '--coast-arrival': rise(p, 8.05, 8.90),
    '--coast-copy': rise(p, 8.65, 8.98) * (1 - rise(p, 9.02, 9.29)),
    '--cliff-pass': rise(p, 9.25, 9.67),
    '--shore-out': shoreOut,
    '--horizon-arrival': rise(p, 9.40, 9.92),
    '--contact-in': rise(p, 9.66, 9.99),
    '--map-exit': rise(p, 6.02, 6.31),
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
  }
  return (
    <div
      className="personal-geography"
      style={vars}
      data-region={Math.round(p)}
      data-leaving-coast={p > 9 || undefined}
      data-leaving-clearing={p > 8 || undefined}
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
      {p >= 4.75 && p < 7 && (
        <div className="finnish-environment">
          <div className="finland-distance">
            <Painting place="haminalahti" name="distance" />
            <Painting place="haminalahti" name="right-tree" />
          </div>
          {['woodland', 'terrace'].map((name) => (
            <Painting key={name} place="haminalahti" name={name} />
          ))}
        </div>
      )}
      <div className="geographic-depth">
        <div className="geographic-surface">
          <GeographicPlate progress={Math.min(6,p)} active={p > 2 && p < 6.4} />
        </div>
        {p < 3.96 && (
          <div className="geographic-rock" aria-hidden="true">
            {['fells-rock', 'fells-pointing-hand'].map((name) => {
              const path = base + 'scene/' + name
              return (
                <picture key={name}>
                  <source
                    media={narrowScene}
                    srcSet={path + '-small.webp'}
                  />
                  <source srcSet={path + '.webp'} />
                  <img alt="" />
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
      {(visitedFjord || approachingFjord) && <Suspense fallback={null}><Fjord active={Math.round(p) === 7} paint={approachingFjord && p < 8.20} /></Suspense>}
      {p >= 8.55 && <Suspense fallback={null}><Horizon active={Math.round(p) === 10} /></Suspense>}
      {(visitedCoast || approachingCoast) && <Suspense fallback={null}><Coast active={Math.round(p) === 9} paint={approachingCoast} /></Suspense>}
      {(visitedVokri || approachingVokri) && <Suspense fallback={null}><Vokri active={Math.round(p) === 8} paint={approachingVokri && p < 8.67} /></Suspense>}
      {p >= 4.75 && p < 7 && <Painting place="haminalahti" name="pine" />}
      <Entry id={3} progress={p} art="world">
        <p className="geo-kicker">A professional journey</p>
        <h2 id="geo-title-3">
          Two places.
          <br />
          <em>One journey.</em>
        </h2>
        <p>My career began in Lisbon and continued in Helsinki.</p>
        <small>38°43′ N &nbsp;—&nbsp; 60°10′ N</small>
      </Entry>
      <Entry id={4} progress={p} art="portugal">
        <div className="geo-profile-window">
          <div className="geo-profile">
            <p className="geo-kicker">Portugal · 38°43′ N, 9°08′ W</p>
            <h2 id="geo-title-4">
              Lisbon<em>.</em>
            </h2>
            <h3 className="geo-company">Talkdesk</h3>
            <p className="geo-employment">
              <span>Frontend Engineer</span>{' '}
              <span>
                <time dateTime="2019-10">October 2019</time> –{' '}
                <time dateTime="2023-03">March 2023</time>
              </span>
            </p>
            <div className="geo-contributions">
              <p>
                I began my professional career at Talkdesk, developing web
                applications and building reusable React components for our
                shared Storybook design system.
              </p>
              <p>
                As part of Talkdesk's 2021 rebrand, I helped refactor monolithic
                frontend infrastructure, rebuild legacy components and reduce
                technical debt. I also contributed to the adoption of Next.js
                and Redux Toolkit, helping establish a more scalable and
                maintainable frontend architecture.
              </p>
              <p>
                Beyond architectural improvements, I led initiatives in resource
                filtering, UI/UX and SEO, with a focus on improving usability
                and performance. Automated testing and clean code practices were
                an integral part of my work.
              </p>
            </div>
          </div>
        </div>
      </Entry>
      <Entry id={5} progress={p}>
        <p className="geo-kicker">Moving abroad</p>
        <h2 id="geo-title-5">
          <em>Northward.</em>
        </h2>
        <p className="geo-dateline">April 2023</p>
        <p>I moved from Lisbon to Helsinki.</p>
      </Entry>
      <Entry id={6} progress={p} art="finland">
        <div className="geo-profile-window">
          <div className="geo-profile">
            <p className="geo-kicker">Finland · 60°10′ N, 24°56′ E</p>
            <h2 id="geo-title-6">
              A new <em>home.</em>
            </h2>
            <div className="finland-roles">
              <article>
                <h3 className="geo-company">Digipool</h3>
                <p className="geo-employment">
                  <span>WEB DEVELOPER &amp; UI/UX DESIGNER</span>{' '}
                  <span>
                    <time dateTime="2023-07">July</time> –{' '}
                    <time dateTime="2023-08">August 2023</time>
                  </span>
                </p>
                <div className="geo-contributions">
                  <p>
                    Designed and developed a web tool for comparing packages
                    from Finnish telecommunications providers as a single
                    project under a zero-hour consultancy contract.
                  </p>
                </div>
              </article>
              <article>
                <h3 className="geo-company">Savantiq</h3>
                <p className="geo-employment">
                  <span>Frontend / Full-Stack Developer</span>{' '}
                  <span>
                    <time dateTime="2023-09">September 2023</time> –{' '}
                    <time dateTime="2026-06">June 2026</time>
                  </span>
                </p>
                <div className="geo-contributions">
                  <p>
                    I joined Savantiq as its fourth employee, taking ownership
                    of frontend development for an early-stage B2B product
                    built with React, TypeScript and Next.js, while working
                    across both product and engineering.
                  </p>
                  <p>
                    Before a dedicated designer was hired, I was the primary
                    contributor to UI/UX, shaping product designs while
                    developing complex workflows, reusable components and
                    data-driven interfaces.
                  </p>
                  <p>
                    My responsibilities extended beyond the frontend,
                    contributing to backend development with Python and
                    Django REST Framework, API integrations, automated
                    testing and CI/CD. I also used Codex for agentic
                    development, including feature implementation,
                    refactoring, testing and code review.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </div>
      </Entry>
      {p >= 2.5 && p < 6.31 && (
        <StageAttribution>
          <div className="atlas-data-credit">
            <SourcePopover label="Map data: GeoNames">
              City coordinates: <SourceLink href="https://www.geonames.org/">GeoNames</SourceLink>
              {' · Projected · '}<SourceLink href={ccBy}>CC BY 4.0</SourceLink>
              <br />
              <SourceLink href="https://www.geonames.org/2267057/lisbon.html">Lisbon</SourceLink>
              {' · '}<SourceLink href="https://www.geonames.org/658225/helsinki.html">Helsinki</SourceLink>
            </SourcePopover>
          </div>
        </StageAttribution>
      )}
    </div>
  )
}
