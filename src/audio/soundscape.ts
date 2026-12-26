export const soundMix = {
  master: 0.1035,
  attackSeconds: 4.2,
  muteSeconds: 0.045,
  smoothingSeconds: 0.135,
  releaseAfterMs: 675,
  buses: { environment: 1, music: 0.24, transition: 0.4 },
}

type Bus = keyof typeof soundMix.buses
type Range = readonly [start: number, end: number]
type Blend = { range: Range; headroomDb: number }

// The AAC exports carry 16,384 samples of cyclic audio on either side of
// the authored loop. Start and wrap inside that padding.
export const loopStart = 16_384 / 44_100

type Bed = {
  file: string
  bus: Bus
  level: number
  seconds: number
  resident: Range
  enter?: Blend
  exit: Blend
}

const shoreline: Blend = { range: [0.10, 1.10], headroomDb: 0.45 }
const pineCrossing: Blend = { range: [1.13, 2.13], headroomDb: 0.45 }

export const beds: readonly Bed[] = [
  { file: '/audio/woodland.m4a', bus: 'environment', level: 0.87, seconds: 48,
    resident: [0, 1.13], exit: shoreline },
  { file: '/audio/freshwater.m4a', bus: 'environment', level: 0.93, seconds: 44,
    resident: [0.025, 2.17], enter: shoreline, exit: pineCrossing },
  { file: '/audio/fells-wind.m4a', bus: 'environment', level: 0.8, seconds: 39,
    resident: [1.07, 2.99], enter: pineCrossing, exit: { range: [2.18, 2.98], headroomDb: 0 } },
]

function easeBetween(progress: number, [start, end]: Range) {
  const t = Math.max(0, Math.min(1, (progress - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

function blendGain(progress: number, blend: Blend, entering: boolean) {
  const phase = easeBetween(progress, blend.range)
  const weight = entering ? phase : 1 - phase
  // Leave a little room at the centre for the energy shared by both recordings.
  const headroom = blend.headroomDb * 4 * phase * (1 - phase)
  return Math.sin(Math.PI * weight / 2) * 10 ** (-headroom / 20)
}

export function bedGain(bed: Bed, progress: number) {
  const incoming = bed.enter ? blendGain(progress, bed.enter, true) : 1
  return bed.level * incoming * blendGain(progress, bed.exit, false)
}
