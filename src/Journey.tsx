import { initialChapter, initialOffset } from './chapter-history'
import { Suspense, useLayoutEffect, useRef, useState } from 'react'
import CvLink from './CvLink'
import { Experience } from './Fells'
import './crossing.css'
import AboutChapter from './AboutChapter'
import { AttributionHost, ChapterScene, OpeningArtworkCredits } from './ArtworkAttribution'
import { connectChapterNavigation } from './chapter-navigation'
import { SoundControl, useJourneySound } from './audio/SoundControl'
import { createTimeline, locate, offsetAt, stops, type Timeline } from './chapter-timeline'
import { camera } from './geo/projection'
import { Forest, Lake, Plane } from './Landscape'
import { Opening, useOpening } from './Opening'
import { geography } from './chapter-modules'

import './geographic-stage.css'
import './background-chapter.css'
import './phone-stage.css'

const phoneLayout = '(max-width: 680px), (pointer: coarse) and (orientation: landscape) and (max-width: 960px) and (max-height: 540px)'
const openingScrollThreshold = 24
const phoneReadingProperties = [
  [1, '--about-reading'], [3, '--world-reading-px'], [4, '--lisbon-reading-px'],
  [5, '--northward-reading-px'], [6, '--finland-reading-px'],
] as const
const names = [
  'Into the North',
  'Across the Water',
  'Beyond the Fells',
  'Two Places. One Journey.',
  'Lisbon',
  'Northward',
  'A New Home',
  'Across the Fjord',
  'A Common Language',
  'Along the Coast',
  'Beyond the Horizon',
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
export default function Journey({ fallback }: { fallback: (chapter: number) => void }) {
  const [attributionHost, setAttributionHost] = useState<HTMLDivElement | null>(null)
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const positionedEntry = useRef(false)
  const intro = useRef<HTMLDivElement>(null)
  const invitation = useRef<HTMLAnchorElement>(null)
  const [offerInvitation] = useState(
    () => window.scrollY < openingScrollThreshold && (!initialChapter || initialChapter === 'forest'),
  )
  const [current, setCurrent] = useState(0)
  const [isPhone, setIsPhone] = useState(() => matchMedia(phoneLayout).matches)
  const [geoProgress, setGeoProgress] = useState<number | null>(null)
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const destination = initialChapter ? stops.indexOf(initialChapter) : 0
  const opening = useOpening(stage, destination, current, reduced, fallback)
  const soundReady = Boolean(destination) || opening.phase !== 'loading'
  const { status, action, progress, mixer } = useJourneySound(soundReady)
  const skipOpening = opening.phase === 'loading' && !destination ? opening.skip : undefined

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
    const link = invitation.current
    if (!link) return

    const checkClearance = () => {
      if (link.inert) {
        observer.disconnect()
        return
      }
      const gap = link.getBoundingClientRect().top - intro.current!.getBoundingClientRect().bottom
      link.toggleAttribute('data-fits', gap >= 6)
    }
    const observer = new ResizeObserver(checkClearance)
    observer.observe(intro.current!)
    observer.observe(link.parentElement!)
    observer.observe(stage.current!)
    observer.observe(link)
    checkClearance()
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    let frame = 0
    const anchors = Array.from(
      track.current!.querySelectorAll<HTMLElement>('.destination'),
    )
    let timeline: Timeline | undefined
    let roadTop = 0
    let viewportHeight = 0
    let viewportWidth = 0
    let previousPaintHeight = 0
    let needsMeasure = true
    let previousProgress: number | undefined
    let previousScenery: number | undefined
    const shell = stage.current!
    const road = track.current!
    const phone = matchMedia(phoneLayout)
    const ruler = road.querySelector<HTMLElement>('.viewport-ruler')!
    const visible = window.visualViewport
    let visibleHeight = 0
    const fitPhone = () => {
      road.toggleAttribute('data-phone', phone.matches)
      shell.toggleAttribute('data-phone', phone.matches)
      if (!phone.matches) {
        visibleHeight = 0
        road.style.removeProperty('--phone-height')
        return
      }
      // Pinching changes visualViewport.height too. Leave page geometry to native zoom.
      if (visible && visible.scale !== 1 && visibleHeight) return
      const next = Math.round(visible && visible.scale === 1 ? visible.height : window.innerHeight)
      if (next !== visibleHeight) {
        visibleHeight = next
        road.style.setProperty('--phone-height', next + 'px')
      }
    }
    const career = shell.querySelector<HTMLElement>('.career-layout')!
    const careerWindow = career.parentElement!
    const measure = () => {
      const currentY = window.scrollY
      const previousTop = roadTop
      const previousTimeline = timeline
      roadTop = road.getBoundingClientRect().top + currentY
      const previousOffset = currentY - roadTop
      const previousPosition = previousTimeline && locate(previousTimeline, previousOffset)
      const width = shell.clientWidth
      fitPhone()
      const paintHeight = shell.clientHeight
      const height = phone.matches ? ruler.clientHeight : paintHeight
      const extraVisibleHeight = phone.matches ? visibleHeight - height : 0
      const overflow = (content: HTMLElement | null) => {
        if (!content) return 0
        if (phone.matches) readingObserver.observe(content)
        // Measure against the toolbar-expanded aperture, even while the bars retract.
        return Math.max(0, content.offsetHeight - content.parentElement!.clientHeight + extraVisibleHeight)
      }
      const phoneOverflow = (selector: string) => phone.matches
        ? overflow(shell.querySelector<HTMLElement>(selector))
        : 0
      const styles = getComputedStyle(road)
      const project = shell.querySelector<HTMLElement>('.fjord-layout')
      const clearing = shell.querySelector<HTMLElement>('.vokri-layout')
      const coast = shell.querySelector<HTMLElement>('.swimcity-layout')
      const contact = shell.querySelector<HTMLElement>('.contact-layout')
      const next = createTimeline(height, {
        lake: phoneOverflow('.about-copy'),
        world: phoneOverflow('.entry-3 .geo-profile'),
        northward: phoneOverflow('.entry-5 .geo-profile'),
        contact: overflow(contact),
        swimcity: overflow(coast),
        vokri: overflow(clearing),
        mapsculpt: overflow(project),
        fells: overflow(career),
        portugal: phone.matches ? phoneOverflow('.entry-4 .geo-profile') : parseFloat(styles.getPropertyValue('--lisbon-reading-distance')),
        finland: phone.matches ? phoneOverflow('.entry-6 .geo-profile') : parseFloat(styles.getPropertyValue('--finland-reading-distance')),
      })
      const changed = !previousTimeline || previousTop !== roadTop || viewportHeight !== height ||
        next.windows.some((w, i) => w.readingDistance !== previousTimeline.windows[i].readingDistance)
      if (!changed && phone.matches && width === viewportWidth && paintHeight === previousPaintHeight) return previousTimeline
      viewportWidth = width
      previousPaintHeight = paintHeight
      if (!phone.matches && previousTimeline && (
        previousTop !== roadTop || viewportHeight !== height ||
        next.windows.slice(0, 8).some(({ anchor }, i) => anchor !== previousTimeline.windows[i].anchor)
      )) navigation.cancel()
      viewportHeight = height
      road.style.setProperty('--road-height', next.scrollLength + height + 'px')
      road.style.setProperty('--scroll-length', next.scrollLength + 'px')
      anchors.forEach((anchor, index) => {
        anchor.style.top = next.windows[index].anchor + 'px'
      })
      shell.style.setProperty('--contact-reading-start', String(roadTop + next.windows[10].anchor))
      shell.style.setProperty('--swimcity-reading-start', String(roadTop + next.windows[9].anchor))
      shell.style.setProperty('--vokri-reading-start', String(roadTop + next.windows[8].anchor))
      shell.style.setProperty('--fjord-reading-start', String(roadTop + next.windows[7].anchor))
      const lisbon = camera(width, paintHeight, 4, 0, 0)
      const finland = camera(width, paintHeight, 6, 0, 0)
      shell.style.setProperty('--lisbon-map-bottom', lisbon.y + lisbon.maskY + 'px')
      shell.style.setProperty('--finland-map-bottom', finland.y + finland.maskY + 'px')

      if (!positionedEntry.current) {
        positionedEntry.current = true
        // The entry module can arrive after native hash/scroll restoration.
        if (initialChapter && !currentY) {
          window.scrollTo({ top: roadTop + next.windows[destination].anchor + initialOffset, behavior: 'instant' })
        }
      }
      if (previousTimeline && previousPosition && !shell.querySelector('.geo-grip[data-dragging]')) {
        let offset = offsetAt(next, previousPosition)
        if (phone.matches) {
          const index = previousPosition.chapter
          const read = previousOffset - previousTimeline.windows[index].anchor
          // New content can mount after direct hash entry. Preserve the heading at
          // an anchor and the reader's pixel offset when the active exhibit changes.
          if (read <= previousTimeline.windows[index].readingDistance + 1) {
            offset = next.windows[index].anchor + Math.min(next.windows[index].readingDistance, Math.max(0, read))
          }
        }
        if (Math.abs(offset - previousOffset) > 1) {
          window.scrollTo({ top: roadTop + offset, behavior: 'instant' })
        }
      }
      if (previousTimeline && next.windows.some((window, i) => previousTimeline.windows[i].anchor !== window.anchor)) navigation.refreshDestination(next)
      return next
    }
    const update = (now: number) => {
      frame = 0
      if (needsMeasure || !timeline) {
        timeline = measure()
        needsMeasure = false
      }
      const travelling = navigation.advance(now)
      const offset = window.scrollY - roadTop
      const link = invitation.current
      if (offset >= openingScrollThreshold && link && !link.inert) link.inert = true
      const { progress: p } = locate(timeline, offset)
      const index = Math.round(p)
      const shown = reduced ? index : p
      const scenery = Math.min(2, shown)
      if (scenery !== previousScenery) {
        position(shell, scenery, reduced)
        previousScenery = scenery
      }
      if (p !== previousProgress) {
        previousProgress = p
        progress.current = p
        mixer.current?.position(p)
        shell.dataset.geography = String(shown > 2)
        shell.style.setProperty('--depart', String(ease((shown - 2) / 0.56)))
        shell.style.setProperty('--chapter-position', String(p))
        shell.style.setProperty('--journey-progress', String(p / (stops.length - 1)))
        setGeoProgress((previous) =>
          p >= 1.65 ? Math.max(2, shown) : previous === null ? null : 2,
        )
        setCurrent(index)
      }
      if (phone.matches) {
        for (const [chapter, property] of phoneReadingProperties) {
          const { anchor, readingDistance } = timeline.windows[chapter]
          shell.style.setProperty(property, Math.max(0, Math.min(offset - anchor, readingDistance)) + 'px')
        }
      }
      const [fellsReadingStart, fellsReadingEnd] = timeline.windows[2].boundaries
      const [lisbonReadingStart, lisbonReadingEnd] = timeline.windows[4].boundaries
      const [finlandReadingStart] = timeline.windows[6].boundaries
      shell.style.setProperty(
        '--career-reading',
        String(Math.max(0, Math.min(fellsReadingEnd - fellsReadingStart, offset - fellsReadingStart))),
      )
      shell.style.setProperty(
        '--lisbon-reading',
        String(readingProgress(offset, lisbonReadingStart, lisbonReadingEnd - lisbonReadingStart)),
      )
      shell.style.setProperty(
        '--finland-reading',
        String(readingProgress(offset, finlandReadingStart, timeline.windows[6].readingDistance)),
      )
      const projectReadingStart = timeline.windows[7].anchor
      shell.style.setProperty('--fjord-reading', Math.max(0, Math.min(offset - projectReadingStart, timeline.windows[7].readingDistance)) + 'px')
      const contactReadingStart = timeline.windows[10].anchor
      shell.style.setProperty('--contact-reading', Math.max(0, Math.min(offset - contactReadingStart, timeline.windows[10].readingDistance)) + 'px')
      const coastReadingStart = timeline.windows[9].anchor
      shell.style.setProperty('--swimcity-reading', Math.max(0, Math.min(offset - coastReadingStart, timeline.windows[9].readingDistance)) + 'px')
      const vokriReadingStart = timeline.windows[8].anchor
      shell.style.setProperty('--vokri-reading', Math.max(0, Math.min(offset - vokriReadingStart, timeline.windows[8].readingDistance)) + 'px')
      shell.dataset.sleep = String(document.hidden || reduced || p >= 1.91)
      if (travelling) request()
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const resize = () => {
      needsMeasure = true
      request()
    }
    const navigation = connectChapterNavigation(
      road,
      () => timeline && { timeline, roadTop, height: viewportHeight },
      request,
    )
    const readingObserver = new ResizeObserver(resize)
    update(performance.now())
    readingObserver.observe(ruler)
    const toolbarResize = () => { if (phone.matches) fitPhone() }
    visible?.addEventListener('resize', toolbarResize)
    const changePhoneLayout = () => {
      setIsPhone(phone.matches)
      resize()
    }
    phone.addEventListener('change', changePhoneLayout)
    window.addEventListener('projectlayout', resize)
    readingObserver.observe(career)
    readingObserver.observe(careerWindow)
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', request)
    return () => {
      cancelAnimationFrame(frame)
      navigation.disconnect()
      window.removeEventListener('projectlayout', resize)
      readingObserver.disconnect()
      visible?.removeEventListener('resize', toolbarResize)
      phone.removeEventListener('change', changePhoneLayout)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', request)
    }
  }, [destination, reduced, progress, mixer])
  const PersonalGeography = geography.Component
  return (
    <main className="road" ref={track} onFocusCapture={skipOpening}>
      <a className="skip" href="/" data-chapter="lake">
        Skip to about me
      </a>
      {stops.map((id) => (
        <span
          key={id}
          id={id}
          tabIndex={-1}
          className="destination"
        />
      ))}
      <i className="viewport-ruler" aria-hidden="true" />
      <div className="stage-pin">
        <div className="stage" ref={stage} data-entry={destination ? 'settled' : opening.phase}>
          <Lake memoryVisible={current === 1} />
          <div className="wash" />
          <div className="wash fell-wash" />
          <AttributionHost value={attributionHost}>
            <ChapterScene titleId="intro-title" active={current === 0} art={isPhone ? undefined : 'forest'}>
              <div className="intro" ref={intro}>
                <p className="eyebrow">
                  <i />Personal Portfolio
                  <i />
                </p>
                <h1 id="intro-title">
                  Miguel <em>Duarte</em>
                </h1>
                <p className="identity">Senior Frontend / Full Stack Engineer</p>
                <p className="origin">From Lisbon. Based in Helsinki.</p>
              </div>
            </ChapterScene>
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
          </AttributionHost>
          <div className="stage-attributions" ref={setAttributionHost} />
          <header>
            <a
              className="signature"
              href="/" data-chapter="forest"
              aria-label="Miguel Duarte, introduction"
            >
              m<span>/</span>d<span>.</span>
            </a>
            <nav aria-label="Portfolio">
              <a href="/" data-chapter="lake">About</a>
              <a href="/" data-chapter="fells">Experience</a>
              <a href="/" data-chapter="mapsculpt">Projects</a>
              <a href="/" data-chapter="contact">Contact</a>
              <div className="nav-actions">
                {soundReady && (
                  <SoundControl
                    status={status}
                    onPress={() => action.current?.()}
                  />
                )}
                <CvLink className="cv" />
              </div>
            </nav>
          </header>
          <nav className="route" aria-label="Jump to chapter">
            {stops.map((id, i) => (
              <a
                key={id}
                href="/" data-chapter={id}
                aria-label={names[i]}
                aria-current={current === i ? 'step' : undefined}
              >
                <span>{String(i + 1).padStart(2, '0')}</span>
                <i />
              </a>
            ))}
          </nav>
          <footer>
            {offerInvitation && (
              <a className="micro opening-invitation" href="/" data-chapter="lake" ref={invitation}>
                Scroll to explore
              </a>
            )}
            <div className="chapter">
              <span className="micro">
                Chapter {String(current + 1).padStart(2, '0')} <b>/</b> {stops.length}
              </span>
              <strong>{names[current]}</strong>
              {isPhone && current === 0 && <OpeningArtworkCredits />}
              {current === stops.length - 1 && <a className="contact-return" href="/" data-chapter="forest">Return to the beginning</a>}
            </div>
          </footer>
        </div>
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
