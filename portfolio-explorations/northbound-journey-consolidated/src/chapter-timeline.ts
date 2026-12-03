const chapters = [
  { id: 'forest', rest: 0.10, transition: 1.6 },
  { id: 'lake', rest: 0.18, transition: 1.6 },
  { id: 'fells', rest: 0.18, transition: 1.6 },
  { id: 'world', rest: 0.15, transition: 2 },
  { id: 'portugal', rest: 0.20, transition: 2.2 },
  { id: 'northward', rest: 0.10, transition: 1.8 },
  { id: 'finland', rest: 0.14, transition: 1.8 },
  { id: 'mapsculpt', rest: 0.16, transition: 1.8 },
  { id: 'vokri', rest: 0.16, transition: 1.55 },
  { id: 'swimcity', rest: 0.12, transition: 1.48 },
  { id: 'contact', rest: 0.12, transition: 0 },
] as const

const restScale = 0.75
const transitionScale = 0.96
const finalRest = 0.09 * restScale
const transitionRamp = 0.04
export const stops = chapters.map(({ id }) => id)

// The final chapter becomes active once the winter landscape is in view.
export function activeChapter(progress: number) {
  if (progress < 9) return Math.round(progress)
  return progress < 9.84 ? 9 : 10
}

type Stop = (typeof stops)[number]
type ReadingDistances = Partial<Record<Stop, number>>

export function createTimeline(height: number, reading: ReadingDistances) {
  let offset = 0
  const windows = chapters.map(({ id, rest, transition }, index) => {
    const start = offset
    const restEnd = start + rest * restScale * height
    const readingDistance = reading[id] ?? 0
    const readingEnd = restEnd + readingDistance + (id === 'finland' || id === 'mapsculpt' || id === 'vokri' || id === 'swimcity' ? finalRest * height : 0)
    const end = readingEnd + (transition ? transition * transitionScale : finalRest) * height
    offset = end
    return {
      // The four boundaries enclose rest, reading and travel (final rest at the horizon).
      boundaries: [start, restEnd, readingEnd, end] as const,
      readingDistance,
      anchor: index === 0 ? 0 : (start + restEnd) / 2,
    }
  })
  return { windows, scrollLength: offset }
}

export type Timeline = ReturnType<typeof createTimeline>

// Taper the animation velocity into and out of each resting interval.
function transitionProgress(fraction: number) {
  const scale = 1 - transitionRamp
  if (fraction < transitionRamp) return fraction ** 2 / (2 * transitionRamp * scale)
  if (fraction > 1 - transitionRamp) return 1 - (1 - fraction) ** 2 / (2 * transitionRamp * scale)
  return (fraction - transitionRamp / 2) / scale
}

export function locate(timeline: Timeline, offset: number) {
  const { windows, scrollLength } = timeline
  const y = Math.max(0, Math.min(scrollLength, offset))
  let chapter = 0
  while (chapter < windows.length - 1 && y >= windows[chapter].boundaries[3]) {
    chapter++
  }
  const boundaries = windows[chapter].boundaries
  const phase = y < boundaries[1] ? 0 : y < boundaries[2] ? 1 : 2
  const fraction = (y - boundaries[phase]) / (boundaries[phase + 1] - boundaries[phase])
  const progress = chapter + (phase === 2 && chapter < windows.length - 1 ? transitionProgress(fraction) : 0)
  return { chapter, phase, fraction, progress }
}

export function offsetAt(timeline: Timeline, position: ReturnType<typeof locate>) {
  const { chapter, phase, fraction } = position
  const bounds = timeline.windows[chapter].boundaries
  return bounds[phase] + (bounds[phase + 1] - bounds[phase]) * fraction
}
