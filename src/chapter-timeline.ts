const chapters = [
  { id: 'forest', transition: 1.6 },
  { id: 'lake', transition: 1.6 },
  { id: 'fells', transition: 1.6 },
  { id: 'world', transition: 2 },
  { id: 'portugal', transition: 2.2 },
  { id: 'northward', transition: 1.8 },
  { id: 'finland', transition: 1.8 },
  { id: 'mapsculpt', transition: 1.8 },
  { id: 'vokri', transition: 1.55 },
  { id: 'swimcity', transition: 1.48 },
  { id: 'contact', transition: 0 },
] as const

export const stops = chapters.map(({ id }) => id)

type Stop = (typeof stops)[number]
type ReadingDistances = Partial<Record<Stop, number>>

export function createTimeline(height: number, reading: ReadingDistances) {
  let offset = 0
  const windows = chapters.map(({ id, transition }) => {
    const start = offset
    const readingDistance = reading[id] ?? 0
    const readingEnd = start + readingDistance
    // Keep the last destination reachable when the browser rounds scroll offsets.
    const end = readingEnd + (transition ? transition * height : 1)
    offset = end
    return {
      boundaries: [start, readingEnd, end] as const,
      readingDistance,
      anchor: start,
    }
  })
  return { windows, scrollLength: offset }
}

export type Timeline = ReturnType<typeof createTimeline>

function arrivalProgress(fraction: number) {
  const arrivalStart = 0.95
  if (fraction <= arrivalStart) return fraction

  // Ease the last few pixels into the settled frame at the same scroll offset.
  const arrival = (fraction - arrivalStart) / (1 - arrivalStart)
  return fraction + 0.0181125 * arrival ** 2 * (1 - arrival)
}

export function locate(timeline: Timeline, offset: number) {
  const { windows, scrollLength } = timeline
  const y = Math.max(0, Math.min(scrollLength, offset))
  let chapter = 0
  while (chapter < windows.length - 1 && y >= windows[chapter].boundaries[2]) {
    chapter++
  }
  const boundaries = windows[chapter].boundaries
  const phase = y < boundaries[1] ? 0 : 1
  const fraction = (y - boundaries[phase]) / (boundaries[phase + 1] - boundaries[phase])
  const progress = chapter + (phase === 1 && chapter < windows.length - 1 ? arrivalProgress(fraction) : 0)
  return { chapter, phase, fraction, progress }
}

export function offsetAt(timeline: Timeline, position: ReturnType<typeof locate>) {
  const { chapter, phase, fraction } = position
  const bounds = timeline.windows[chapter].boundaries
  return bounds[phase] + (bounds[phase + 1] - bounds[phase]) * fraction
}
