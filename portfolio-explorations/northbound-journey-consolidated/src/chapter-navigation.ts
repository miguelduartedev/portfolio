import { activeChapter, locate, stops, type Timeline } from './chapter-timeline'

const scrollKeys = new Set([
  'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Escape',
])

function travelCurve(timeline: Timeline, from: number, to: number) {
  const low = Math.min(from, to)
  const high = Math.max(from, to)
  const segments: {
    start: number
    end: number
    weight: number
    slope: number
    distance: number
  }[] = []
  let distance = 0

  const add = (a: number, b: number, firstWeight = 1, lastWeight = 1) => {
    const start = Math.max(a, low)
    const end = Math.min(b, high)
    if (end <= start) return
    const slope = (lastWeight - firstWeight) / (b - a)
    const weight = firstWeight + slope * (start - a)
    distance += (weight + slope * (end - start) / 2) * (end - start)
    segments.push({ start, end, weight, slope, distance })
  }

  let cursor = low
  const passThrough = (start: number, end: number) => {
    if (end <= start || end <= low || start >= high) return
    add(cursor, start)
    const ramp = Math.min(16, (end - start) / 4)
    add(start, start + ramp, 1, 0.15)
    add(start + ramp, end - ramp, 0.15, 0.15)
    add(end - ramp, end, 0.15, 1)
    cursor = end
  }

  for (const { boundaries: [start, restEnd, readingEnd] } of timeline.windows) {
    // Keep room for the easing at the departure and destination anchors.
    const endpointInRest = [from, to].some((y) => y >= start && y <= restEnd)
    passThrough(endpointInRest ? restEnd : start, readingEnd)
  }
  add(cursor, high)

  return {
    distance,
    at(t: number) {
      if (t <= 0) return from
      if (t >= 1) return to
      const eased = t * t * (3 - 2 * t)
      const travelled = (from < to ? eased : 1 - eased) * distance
      const index = segments.findIndex((segment) => segment.distance >= travelled)
      const segment = segments[index]
      const remaining = travelled - (segments[index - 1]?.distance ?? 0)
      // Invert the cumulative distance of a segment with linearly changing weight.
      const offset = (2 * remaining) /
        (segment.weight + Math.sqrt(Math.max(0, segment.weight ** 2 + 2 * segment.slope * remaining)))
      return Math.min(segment.end, segment.start + offset)
    },
  }
}

type Layout = { timeline: Timeline; roadTop: number; height: number }

export function connectChapterNavigation(
  road: HTMLElement,
  layout: () => Layout | undefined,
  requestFrame: () => void,
) {
  const listeners = new AbortController()
  const { signal } = listeners
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let travel: {
    curve: ReturnType<typeof travelCurve>
    anchor: HTMLElement
    start: number
    duration: number
    roadTop: number
    expectedY: number
  } | undefined

  const cancel = (updateHash = true) => {
    if (!travel) return
    const { anchor } = travel
    travel = undefined
    const current = layout()
    if (!updateHash || !current || location.hash !== '#' + anchor.id) return
    const { progress } = locate(current.timeline, window.scrollY - current.roadTop)
    history.replaceState(history.state, '', '#' + stops[activeChapter(progress)])
  }

  const chapterLink = (target: EventTarget | null) => {
    const link = target instanceof Element ? target.closest<HTMLAnchorElement>('a[href]') : null
    if (!link || !road.contains(link) || link.matches('.skip, [download]')) return
    if (link.target && link.target !== '_self') return
    if (link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search) return
    const index = stops.findIndex((stop) => '#' + stop === link.hash)
    if (index >= 0) return { index, hash: link.hash }
  }

  road.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.altKey || event.shiftKey) return
    const target = chapterLink(event.target)
    const current = layout()
    if (!target || !current) return
    if (road.querySelector('.geo-grip[data-dragging]')) {
      event.preventDefault()
      return
    }
    if (motion.matches || road.querySelector('.stage[data-still="true"]')) return

    const { timeline, roadTop, height } = current
    const anchor = document.getElementById(stops[target.index])
    if (!anchor) return
    const end = timeline.windows[target.index].anchor
    const from = Math.max(0, Math.min(timeline.scrollLength, window.scrollY - roadTop))
    if (Math.abs(end - from) <= 1) {
      cancel(false)
      return
    }

    event.preventDefault()
    if (travel) history.replaceState(history.state, '', target.hash)
    else if (location.hash !== target.hash) history.pushState(history.state, '', target.hash)
    const curve = travelCurve(timeline, from, end)
    travel = {
      curve,
      anchor,
      start: performance.now(),
      duration: Math.min(2150, Math.max(280, 240 + 315 * curve.distance / height)),
      roadTop,
      expectedY: window.scrollY,
    }
    requestFrame()
  }, { signal })

  const interrupt = () => cancel()
  const passive = { passive: true, signal } as const
  window.addEventListener('wheel', interrupt, passive)
  window.addEventListener('touchmove', interrupt, passive)
  window.addEventListener('pointerdown', (event) => {
    if (travel && !chapterLink(event.target)) cancel()
  }, { ...passive, capture: true })
  window.addEventListener('keydown', (event) => {
    if (scrollKeys.has(event.key)) cancel()
  }, { ...passive, capture: true })
  window.addEventListener('popstate', () => cancel(false), { signal })
  window.addEventListener('hashchange', () => cancel(false), { signal })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancel()
  }, { signal })
  motion.addEventListener('change', interrupt, { signal })

  return {
    refreshDestination(timeline: Timeline) {
      if (!travel) return
      const { anchor } = travel
      const index = stops.findIndex(id => id === anchor.id)
      const now = performance.now()
      travel.curve = travelCurve(timeline, window.scrollY - travel.roadTop, timeline.windows[index].anchor)
      travel.expectedY = window.scrollY
      travel.duration = Math.max(200, travel.start + travel.duration - now)
      travel.start = now
    },
    advance(now: number) {
      if (!travel) return false
      if (document.documentElement.hasAttribute('data-screenshot-lightbox-open')) {
        cancel(false)
        return false
      }
      // Native scrollbar dragging can move the page without a DOM pointer event.
      if (Math.abs(window.scrollY - travel.expectedY) > 1) {
        cancel()
        return false
      }
      const progress = Math.min(1, (now - travel.start) / travel.duration)
      window.scrollTo({ top: travel.roadTop + travel.curve.at(progress), behavior: 'instant' })
      travel.expectedY = window.scrollY
      if (progress === 1) {
        const { anchor } = travel
        travel = undefined
        anchor.focus({ preventScroll: true })
      }
      return Boolean(travel)
    },
    cancel,
    disconnect() {
      cancel()
      listeners.abort()
    },
  }
}
