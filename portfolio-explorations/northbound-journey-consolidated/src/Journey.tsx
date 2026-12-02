import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import { Experience } from './Fells'
import './crossing.css'
import AboutChapter from './AboutChapter'
import { camera } from './geo/projection'
import { Forest, Lake, Plane } from './Landscape'
import { Opening, useOpening } from './Opening'

import './geographic-stage.css'
import './background-chapter.css'

const PersonalGeography = lazy(() => import('./PersonalGeography'))
export const cv = 'https://flowcv.com/resume/ufj2gfikvl'
const stops = [
  'forest',
  'lake',
  'fells',
  'world',
  'portugal',
  'northward',
  'finland',
]
const names = [
  'Into the North',
  'Across the Water',
  'Beyond the Fells',
  'Two Places. One Journey.',
  'Lisbon',
  'Northward',
  'A New Home',
]
const onwards = [
  'Scroll to travel',
  'On to the fells',
  'Discover the globe',
  'Towards Lisbon',
  'Follow the route',
  'Arrive in Finland',
  'Return to forest',
]
const ease = (v: number) => {
  const t = Math.min(1, Math.max(0, v))
  return t * t * (3 - 2 * t)
}
const readingProgress = (offset: number, start: number, distance: number) =>
  distance > 0 ? Math.min(1, Math.max(0, (offset - start) / distance)) : 0
export function position(el: HTMLElement, p: number, still = false) {
  const leave = ease((p - 0.06) / 0.84)
  // The lake reaches its V1 resting position before the V2 crossing begins.
  const climb = ease((p - 1.12) / 0.74)
  const shore = ease((p - 1.07) / 0.52)
  const ascent = ease((p - 1.16) / 0.56)
  const vars = {
    p,
    out: leave,
    climb,
    shore,
    ascent,
    intro: 1 - ease((p - 0.12) / 0.47),
    lake: ease((p - 0.65) / 0.28) * (1 - ease((p - 1.12) / 0.23)),
    'memory-in': ease((p - 0.58) / 0.40),
    'memory-out': ease((p - 1.08) / 0.3),
    end: ease((p - 1.57) / 0.28),
    veil: 1 - leave,
  }
  for (const [key, value] of Object.entries(vars))
    el.style.setProperty('--' + key, String(value))
  el.dataset.still = String(still)
  el.dataset.crossing = p <= 1.16 ? 'lake' : p >= 1.72 ? 'fells' : 'passing'
}
export default function Journey() {
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const lisbonReadingEnd = useRef<HTMLSpanElement>(null)
  const [current, setCurrent] = useState(0)
  const [geoProgress, setGeoProgress] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const opening = useOpening(
    stage,
    !reduced && window.scrollY === 0 && ['', '#forest'].includes(location.hash),
  )
  const skipOpening = opening.phase === 'loading' ? opening.skip : undefined

  useLayoutEffect(() => {
    const chapter = window.location.hash.slice(1)
    if (stops.includes(chapter))
      document.getElementById(chapter)?.scrollIntoView()
  }, [])
  useLayoutEffect(() => {
    const q = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setReduced(q.matches)
    q.addEventListener('change', change)
    return () => q.removeEventListener('change', change)
  }, [])
  useLayoutEffect(() => {
    if (!skipOpening) return
    const onScroll = () => {
      if (window.scrollY > 0) skipOpening()
    }
    if (reduced) skipOpening()
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [reduced, skipOpening])

  useLayoutEffect(() => {
    let frame = 0
    const anchors = Array.from(
      track.current!.querySelectorAll<HTMLElement>('.destination'),
    )
    let offsets: number[] = []
    let careerReadingDistance = 0
    let readingEnd = 0
    let finlandReadingDistance = 0
    const shell = stage.current!
    const road = track.current!
    const career = shell.querySelector<HTMLElement>('.career-layout')!
    const careerWindow = career.parentElement!
    const measure = () => {
      const previousTop = -road.getBoundingClientRect().top
      const currentAnchor = anchors.find(
        (anchor) =>
          anchor.id === location.hash.slice(1) &&
          Math.abs(anchor.offsetTop - previousTop) < 2,
      )
      careerReadingDistance = Math.max(
        0,
        career.offsetHeight - careerWindow.clientHeight,
      )
      road.style.setProperty('--career-reading-distance', careerReadingDistance + 'px')
      offsets = anchors.map((anchor) => anchor.offsetTop)
      if (currentAnchor && Math.abs(currentAnchor.offsetTop - previousTop) > 1)
        currentAnchor.scrollIntoView({ behavior: 'instant' })
      readingEnd = lisbonReadingEnd.current!.offsetTop
      finlandReadingDistance =
        track.current!.clientHeight - shell.clientHeight - offsets[6]
      const lisbon = camera(shell.clientWidth, shell.clientHeight, 4, 0, 0)
      const finland = camera(shell.clientWidth, shell.clientHeight, 6, 0, 0)
      shell.style.setProperty('--lisbon-map-bottom', lisbon.y + lisbon.maskY + 'px')
      shell.style.setProperty('--finland-map-bottom', finland.y + finland.maskY + 'px')
    }
    measure()
    const update = () => {
      frame = 0
      const offset = Math.max(0, -road.getBoundingClientRect().top)
      let segment = 2
      while (segment < stops.length - 2 && offset > offsets[segment + 1])
        segment++
      const careerEnd = offsets[2] + careerReadingDistance
      const segmentStart =
        segment === 2 ? careerEnd : segment === 4 ? readingEnd : offsets[segment]
      // Reading intervals hold the settled camera while the text moves.
      // Preserve the approved 320svh timeline before entering the unequal atlas legs.
      const p =
        offset <= offsets[2]
          ? (2 * offset) / offsets[2]
          : Math.min(
              6,
              segment +
                Math.max(0, offset - segmentStart) /
                  (offsets[segment + 1] - segmentStart),
            )
      const index = Math.round(p)
      const shown = reduced ? index : p
      position(shell, Math.min(2, shown), reduced)
      shell.dataset.geography = String(shown > 2)
      shell.style.setProperty('--depart', String(ease((shown - 2) / 0.56)))
      shell.style.setProperty('--journey-progress', String(p / 6))
      shell.style.setProperty(
        '--career-reading',
        String(Math.max(0, Math.min(careerReadingDistance, offset - offsets[2]))),
      )
      shell.style.setProperty(
        '--lisbon-reading',
        String(readingProgress(offset, offsets[4], readingEnd - offsets[4])),
      )
      shell.style.setProperty(
        '--finland-reading',
        String(readingProgress(offset, offsets[6], finlandReadingDistance)),
      )
      setGeoProgress((previous) =>
        p >= 1.65 ? Math.max(2, shown) : previous === null ? null : 2,
      )
      setCurrent(index)
      shell.dataset.sleep = String(
        document.hidden || paused || reduced || p >= 1.91,
      )
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const resize = () => {
      measure()
      request()
    }
    update()
    const readingObserver = new ResizeObserver(resize)
    readingObserver.observe(career)
    readingObserver.observe(careerWindow)
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', update)
    return () => {
      cancelAnimationFrame(frame)
      readingObserver.disconnect()
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', update)
    }
  }, [paused, reduced])
  return (
    <main className="road" ref={track} onFocusCapture={skipOpening}>
      <a className="skip" href="#lake">
        Skip to about me
      </a>
      {stops.map((id, i) => (
        <span
          key={id}
          id={id}
          tabIndex={-1}
          className={'destination stop-' + i}
        />
      ))}
      <span
        className="lisbon-reading-end"
        ref={lisbonReadingEnd}
        aria-hidden="true"
      />
      <div className="stage" ref={stage} data-entry={opening.phase}>
        <Lake memoryVisible={current === 1} />
        <div className="wash" />
        <div className="wash fell-wash" />
        <section className="intro" aria-hidden={current !== 0}>
          <p className="eyebrow">
            <i />A northbound journey
            <i />
          </p>
          <h1>
            Miguel <em>Duarte</em>
          </h1>
          <p className="identity">Software engineer</p>
          <p className="origin">From Lisbon. Based in Helsinki.</p>
        </section>
        <Plane name="pine-near" className="passing-tree" small />
        <AboutChapter active={current === 1} />
        <Experience active={current === 2} />
        <Forest />
        <div className="edges" />
        <div className="edges fell-edges" />
        {geoProgress !== null && (
          <Suspense fallback={null}>
            <PersonalGeography progress={geoProgress} />
          </Suspense>
        )}
        <header>
          <a
            className="signature"
            href="#forest"
            aria-label="Miguel Duarte, introduction"
          >
            m<span>/</span>d<span>.</span>
          </a>
          <nav aria-label="Portfolio">
            <a href="#lake">About</a>
            <a href="#fells">Experience</a>
            <a className="cv" href={cv} target="_blank" rel="noreferrer">
              CV ↗
            </a>
          </nav>
        </header>
        <nav className="route" aria-label="Jump to chapter">
          {stops.map((id, i) => (
            <a
              key={id}
              href={'#' + id}
              aria-label={names[i]}
              aria-current={current === i ? 'step' : undefined}
            >
              <span>0{i + 1}</span>
              <i />
            </a>
          ))}
        </nav>
        <footer>
          <div className="chapter">
            <span className="micro">
              Chapter 0{current + 1} <b>/</b> 07
            </span>
            <strong>{names[current]}</strong>
          </div>
          <a
            className="travel micro"
            href={'#' + stops[(current + 1) % stops.length]}
          >
            <i>{current === 6 ? '↑' : '↓'}</i>
            {onwards[current]}
          </a>
          <div className="tools">
            <a
              className="micro"
              href={import.meta.env.BASE_URL + 'credits.html'}
              target="_blank"
              rel="noreferrer"
            >
              Art credits ↗
            </a>
            <button
              className="motion micro"
              disabled={reduced}
              aria-pressed={paused || reduced}
              aria-label={
                current === 2 && !reduced
                  ? paused
                    ? 'Resume motion'
                    : 'Pause motion'
                  : undefined
              }
              onClick={() => setPaused(!paused)}
            >
              {current === 2
                ? reduced
                  ? 'Reduced motion'
                  : paused
                    ? 'Enable motion'
                    : 'Still mode'
                : reduced
                  ? 'Still mode'
                  : paused
                    ? '▷  Resume motion'
                    : 'Ⅱ  Pause motion'}
            </button>
          </div>
        </footer>
      </div>
      {opening.phase !== 'settled' && !reduced && (
        <Opening
          percent={opening.percent}
          leaving={opening.phase === 'reveal'}
        />
      )}
    </main>
  )
}
