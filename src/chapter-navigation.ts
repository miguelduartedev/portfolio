import { bookmarkedChapter, historyEntry, initialChapter } from './chapter-history'
import { locate, stops, type Timeline } from './chapter-timeline'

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

  for (const { boundaries: [start, readingEnd] } of timeline.windows) {
    passThrough(start, readingEnd)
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
    origin: Element | null
    keyboard: boolean
    expectedY: number
  } | undefined

  // Chapter content can mount after its rail entry and geometric marker.
  // Observe only while a keyboard/direct arrival is awaiting readable content.
  let pending: { id: string; origin: Element | null } | undefined
  let entryFocus = initialChapter
  let focusFrame = 0
  let scrollOrigin: Element | null = null
  const stopWatching = () => {
    cancelAnimationFrame(focusFrame)
    focusFrame = 0
    pending = undefined
    scrollOrigin = null
    observer.disconnect()
  }
  const orient = () => {
    const current = road.querySelector<HTMLAnchorElement>('.route [aria-current]')?.dataset.chapter
    if (pending && current !== pending.id) return
    if (pending?.id === 'forest' && road.querySelector('.stage[data-entry="loading"]')) return
    const focused = document.activeElement
    const origin = pending?.origin ?? scrollOrigin
    if (focused && focused !== document.body && focused !== origin &&
        !(pending && focused.id === pending.id)) {
      stopWatching()
      return
    }
    if (!pending && (!scrollOrigin || (scrollOrigin.isConnected && !scrollOrigin.closest('[inert]')))) return
    const scene = road.querySelector('.chapter-scene:not([inert])')
    const heading = document.getElementById(scene?.getAttribute('aria-labelledby') ?? '')
    if (!heading) return
    const followScroll = Boolean(scrollOrigin)
    heading.tabIndex = -1
    heading.focus({ preventScroll: true })
    // WebKit can still treat a just-activated heading as inert until layout.
    if (document.activeElement !== heading) {
      if (!focusFrame) focusFrame = requestAnimationFrame(orient)
      return
    }
    stopWatching()
    if (followScroll) watchScroll(heading)
  }
  const observer = new MutationObserver(orient)
  const watch = () => observer.observe(road, {
    subtree: true, childList: true, attributes: true, attributeFilter: ['inert', 'aria-current', 'data-entry'],
  })
  const watchScroll = (origin: Element) => {
    scrollOrigin = origin
    watch()
  }
  const arrive = (id: string, origin: Element | null) => {
    stopWatching()
    pending = { id, origin }
    watch()
    queueMicrotask(() => { if (!signal.aborted && pending) orient() })
  }

  const savePosition = () => {
    const current = layout()
    if (!current) return
    const y = window.scrollY - current.roadTop
    const { chapter } = locate(current.timeline, y + 1)
    const offset = Math.max(0, Math.round(y - current.timeline.windows[chapter].anchor))
    if (history.state?.northbound?.chapter === stops[chapter] && history.state.northbound.offset === offset) return
    history.replaceState(historyEntry(stops[chapter], offset), '')
  }

  const cancel = () => {
    if (!travel) return
    travel = undefined
    delete road.dataset.navigatingTo
  }

  const chapterLink = (target: EventTarget | null) =>
    target instanceof Element ? target.closest<HTMLAnchorElement>('a[data-chapter]') : null

  road.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.altKey || event.shiftKey) return
    const target = chapterLink(event.target)
    const current = layout()
    if (!target || !current) return
    const index = stops.findIndex(id => id === target.dataset.chapter)
    const anchor = document.getElementById(stops[index])
    if (!anchor) return
    event.preventDefault()
    if (road.querySelector('.geo-grip[data-dragging]')) return
    stopWatching()
    const keyboard = event.detail === 0 || target.matches('.skip')
    const origin = document.activeElement
    const { timeline, roadTop, height } = current
    const end = timeline.windows[index].anchor
    const from = Math.max(0, Math.min(timeline.scrollLength, window.scrollY - roadTop))
    if (Math.abs(end - from) <= 1) {
      cancel()
      if (keyboard) arrive(anchor.id, origin)
      return
    }
    if (travel) history.replaceState(historyEntry(anchor.id), '')
    else {
      savePosition()
      history.pushState(historyEntry(anchor.id), '')
    }
    if (motion.matches || target.matches('.skip') || road.querySelector('.stage[data-still="true"]')) {
      cancel()
      window.scrollTo({ top: roadTop + end, behavior: 'instant' })
      if (keyboard) arrive(anchor.id, origin)
      else anchor.focus({ preventScroll: true })
      return
    }
    const curve = travelCurve(timeline, from, end)
    road.dataset.navigatingTo = anchor.id
    travel = {
      curve,
      anchor,
      origin,
      keyboard,
      start: performance.now(),
      duration: Math.min(2150, Math.max(280, 240 + 315 * curve.distance / height)),
      roadTop,
      expectedY: window.scrollY,
    }
    requestFrame()
  }, { signal })

  const interrupt = () => {
    entryFocus = undefined
    stopWatching()
    cancel()
  }
  const passive = { passive: true, signal } as const
  window.addEventListener('wheel', interrupt, passive)
  window.addEventListener('touchmove', interrupt, passive)
  window.addEventListener('pointerdown', (event) => {
    stopWatching()
    entryFocus = undefined
    if (travel && !chapterLink(event.target)) cancel()
  }, { ...passive, capture: true })
  window.addEventListener('keydown', (event) => {
    entryFocus = undefined
    stopWatching()
    if (scrollKeys.has(event.key)) cancel()
    if (event.key === 'Tab' && travel) travel.origin = null
    const origin = document.activeElement
    if (event.key !== 'Escape' && scrollKeys.has(event.key) && origin?.closest(':is(.chapter-scene, .artwork-attribution):not([inert])')) {
      watchScroll(origin)
    }
  }, { ...passive, capture: true })
  document.addEventListener('scrollend', () => { if (!travel) savePosition() }, { signal })
  window.addEventListener('pagehide', savePosition, { signal })
  window.addEventListener('popstate', () => {
    stopWatching()
    cancel()
  }, { signal })
  window.addEventListener('hashchange', () => {
    const id = bookmarkedChapter()
    if (!id) return
    history.replaceState(historyEntry(id), '', location.pathname + location.search)
    document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
    arrive(id, document.activeElement)
  }, { signal })
  // WebKit can move focus to the original fragment after the stage has mounted.
  road.addEventListener('focusin', event => {
    const marker = event.target
    if (entryFocus && marker instanceof HTMLElement && marker.classList.contains('destination') && marker.id === entryFocus) {
      arrive(entryFocus, marker)
    }
  }, { signal })
  if (initialChapter && (document.activeElement === document.body || document.activeElement?.id === initialChapter)) {
    arrive(initialChapter, document.activeElement)
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancel()
      savePosition()
    }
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
        cancel()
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
        const { anchor, keyboard, origin } = travel
        travel = undefined
        delete road.dataset.navigatingTo
        if (origin && (origin === document.activeElement ||
            (document.activeElement === document.body && (!origin.isConnected || origin.closest('[inert]'))))) {
          if (keyboard) arrive(anchor.id, origin)
          else anchor.focus({ preventScroll: true })
        }
      }
      return Boolean(travel)
    },
    cancel,
    disconnect() {
      stopWatching()
      cancel()
      stopWatching()
      listeners.abort()
    },
  }
}
