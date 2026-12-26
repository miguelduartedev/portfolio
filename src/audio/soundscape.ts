export const soundMix = {
  master: 0.26,
  attackSeconds: 1.65,
  muteSeconds: 0.045,
  smoothingSeconds: 0.085,
  releaseAfterMs: 480,
  buses: { environment: 1, music: 0.24, transition: 0.4 },
}

type Bus = keyof typeof soundMix.buses
type Range = readonly [start: number, end: number]

// The AAC exports carry 16,384 samples of cyclic audio on either side of
// the authored loop. Start and wrap inside that padding.
export const loopStart = 16_384 / 44_100

type Bed = {
  file: string
  bus: Bus
  level: number
  seconds: number
  resident: Range
  enter?: Range
  exit: Range
}

const shoreline = [0.18, 1.12] as const
const pineCrossing = [1.24, 1.94] as const

export const beds: readonly Bed[] = [
  { file: '/audio/woodland.m4a', bus: 'environment', level: 0.9, seconds: 48,
    resident: [0, 1.2], exit: shoreline },
  { file: '/audio/freshwater.m4a', bus: 'environment', level: 0.86, seconds: 44,
    resident: [0.025, 2.12], enter: shoreline, exit: pineCrossing },
  { file: '/audio/fells-wind.m4a', bus: 'environment', level: 0.8, seconds: 39,
    resident: [1.05, 2.98], enter: pineCrossing, exit: [2.26, 2.94] },
]

function easeBetween(progress: number, [start, end]: Range) {
  const t = Math.max(0, Math.min(1, (progress - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

export function bedGain(bed: Bed, progress: number) {
  const incoming = bed.enter ? easeBetween(progress, bed.enter) : 1
  const outgoing = 1 - easeBetween(progress, bed.exit)
  return bed.level * Math.sin(Math.PI * incoming / 2) * Math.sin(Math.PI * outgoing / 2)
}
