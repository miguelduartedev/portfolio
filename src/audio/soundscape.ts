import { ease, routeReveal } from '../geo/projection'

export const soundMix = {
  master: 0.1035,
  attackSeconds: 4.2,
  muteSeconds: 0.045,
  smoothingSeconds: 0.135,
  releaseAfterMs: 675,
  maxVoices: 3,
  buses: { environment: 1, music: 0.24, transition: 0.4 },
}

type Bus = keyof typeof soundMix.buses
type Range = readonly [start: number, end: number]
type Blend = { range: Range; headroomDb: number; progress?: (chapter: number) => number }

type Passage = {
  level: number
  resident: Range
  enter?: Blend
  exit?: Blend
}

// The AAC exports carry 16,384 samples of cyclic audio on either side of
// the authored loop. Start and wrap inside that padding.
export const loopStart = 16_384 / 44_100

type Bed = {
  file: string
  bus: Bus
  seconds: number
  passages: readonly Passage[]
}

const shoreline: Blend = { range: [0.10, 1.10], headroomDb: 0.45 }
const pineCrossing: Blend = { range: [1.13, 2.13], headroomDb: 0.45 }
const leaveFinnishWoodland: Blend = { range: [6.26, 6.77], headroomDb: 0 }
const lakeToFjord: Blend = { range: [6.33, 6.88], headroomDb: 0.35 }
const fjordToClearing: Blend = { range: [7.23, 7.84], headroomDb: 0.35 }

function finnishArrival(chapter: number) {
  // A trace arrives with the last part of the plotted route. The full bed
  // develops when the atlas moves from the route to the Finnish landscape.
  return 0.18 * ease(0.82, 1, routeReveal(chapter)) + 0.82 * ease(5.11, 5.94, chapter)
}

export const winterAirFile = '/audio/winter-air.m4a'

export const beds: readonly Bed[] = [
  {
    file: '/audio/woodland.m4a', bus: 'environment', seconds: 48,
    passages: [
      { level: 0.87, resident: [0, 1.13], exit: shoreline },
      { level: 0.65, resident: [4.67, 6.80],
        enter: { range: [0, 1], headroomDb: 0, progress: finnishArrival }, exit: leaveFinnishWoodland },
    ],
  },
  {
    file: '/audio/freshwater.m4a', bus: 'environment', seconds: 44,
    passages: [
      { level: 0.93, resident: [0.025, 2.17], enter: shoreline, exit: pineCrossing },
      { level: 0.58, resident: [5.26, 6.91],
        enter: { range: [5.43, 5.98], headroomDb: 0 }, exit: lakeToFjord },
    ],
  },
  {
    file: '/audio/fells-wind.m4a', bus: 'environment', seconds: 39,
    passages: [
      { level: 0.8, resident: [1.07, 3.13], enter: pineCrossing,
        exit: { range: [2.18, 3.10], headroomDb: 0 } },
    ],
  },
  {
    file: '/audio/lisbon.m4a', bus: 'environment', seconds: 47,
    passages: [
      { level: 0.88, resident: [3.27, 4.71],
        enter: { range: [3.43, 3.98], headroomDb: 0 },
        exit: { range: [0.02, 0.58], headroomDb: 0, progress: routeReveal } },
    ],
  },
  {
    file: '/audio/fjord.m4a', bus: 'environment', seconds: 40,
    passages: [
      { level: 0.87, resident: [6.27, 7.88], enter: lakeToFjord, exit: fjordToClearing },
    ],
  },
  {
    file: '/audio/clearing.m4a', bus: 'environment', seconds: 66,
    passages: [
      {
        level: 0.85, resident: [7.12, 8.96], enter: fjordToClearing,
        exit: { range: [8.24, 8.93], headroomDb: 0.85 },
      },
    ],
  },
  {
    file: '/audio/baltic-coast.m4a', bus: 'environment', seconds: 42,
    passages: [
      {
        level: 0.88, resident: [8.07, 9.98],
        enter: { range: [8.14, 8.85], headroomDb: 0.85 },
        exit: { range: [9.18, 9.94], headroomDb: 0 },
      },
    ],
  },
  {
    file: winterAirFile, bus: 'environment', seconds: 46,
    passages: [
      {
        level: 0.42, resident: [9.70, 10],
        // Let the coastal wash subside before the quiet air becomes audible.
        enter: { range: [9.78, 10], headroomDb: 0 },
      },
    ],
  },
]

export function activePassage(bed: Bed, progress: number) {
  return bed.passages.find(({ resident: [start, end] }) => progress >= start && progress <= end)
}

function blendGain(progress: number, blend: Blend, entering: boolean) {
  const phase = ease(...blend.range, blend.progress?.(progress) ?? progress)
  const weight = entering ? phase : 1 - phase
  // Leave a little room at the centre for the energy shared by both recordings.
  const headroom = blend.headroomDb * 4 * phase * (1 - phase)
  return Math.sin(Math.PI * weight / 2) * 10 ** (-headroom / 20)
}

export function passageGain(passage: Passage | undefined, progress: number) {
  if (!passage) return 0
  const incoming = passage.enter ? blendGain(progress, passage.enter, true) : 1
  const outgoing = passage.exit ? blendGain(progress, passage.exit, false) : 1
  return passage.level * incoming * outgoing
}
