export const finaleWindow = { enter: 9.975, leave: 9.92 }

const cues = {
  chime: [
    { start: 0.20, seconds: 4.6, level: 0.66 },
    { start: 5.0, seconds: 5.1, level: 0.66 },
  ],
  owl: [{ start: 10.3, seconds: 2.4, level: 0.69 }],
} as const

const delays = {
  arrival: [1800, 2650],
  firstOwl: [7400, 10200],
  afterOwl: [30000, 46500],
  afterChime: [34000, 53000],
  resume: [7500, 14000],
} as const

type Cue = keyof typeof cues
type PlayingCue = {
  source: AudioBufferSourceNode
  gain: GainNode
}

export function createFinaleCues(context: AudioContext, output: GainNode) {
  let timer: number | undefined
  let request: AbortController | undefined
  let buffer: AudioBuffer | undefined
  let playing: PlayingCue | undefined
  let active = false
  let visited = false
  let firstOwl = true
  let next: Cue = 'chime'
  let chimeIndex = 0

  function stopCue(fade: number) {
    if (!playing) return
    const { source, gain } = playing
    const now = context.currentTime
    if (fade && context.state === 'running') {
      gain.gain.setTargetAtTime(0, now, fade / 5)
      source.stop(now + fade)
      return
    }

    playing = undefined
    source.onended = null
    source.stop()
    source.disconnect()
    gain.disconnect()
  }

  function playCue() {
    if (!buffer || playing || context.state !== 'running') return
    const cue = next === 'chime' ? cues.chime[chimeIndex] : cues.owl[0]
    const source = context.createBufferSource()
    const gain = context.createGain()
    gain.gain.value = cue.level
    source.buffer = buffer
    source.connect(gain)
    gain.connect(output)
    playing = { source, gain }
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
      if (playing?.source === source) playing = undefined
    }
    source.start(0, cue.start, cue.seconds)
  }

  function schedule([minimum, maximum]: readonly [number, number]) {
    timer = window.setTimeout(() => {
      timer = undefined
      if (!active || document.hidden) return
      playCue()
      if (next === 'chime') {
        next = 'owl'
        chimeIndex = (chimeIndex + 1) % cues.chime.length
        schedule(firstOwl ? delays.firstOwl : delays.afterChime)
      } else {
        next = 'chime'
        firstOwl = false
        schedule(delays.afterOwl)
      }
    }, minimum + Math.random() * (maximum - minimum))
  }

  async function prepare(signal: AbortSignal) {
    try {
      const response = await fetch('/audio/winter-details.m4a', { signal })
      if (!response.ok) throw new Error('Finale details request failed')
      const data = await response.arrayBuffer()
      if (signal.aborted) return
      const decoded = await context.decodeAudioData(data)
      if (!signal.aborted) buffer = decoded
    } catch {
      // The winter bed works on its own if the optional details fail.
      if (!signal.aborted) window.clearTimeout(timer)
    } finally {
      if (request?.signal === signal) request = undefined
    }
  }

  function pause(fade: number) {
    active = false
    window.clearTimeout(timer)
    timer = undefined
    request?.abort()
    request = undefined
    buffer = undefined
    stopCue(fade)
  }

  return {
    play() {
      if (active || document.hidden) return
      active = true
      request = new AbortController()
      void prepare(request.signal)
      schedule(visited ? delays.resume : delays.arrival)
      visited = true
    },
    pause() {
      pause(document.hidden ? 0 : 0.12)
    },
    leave() {
      if (!visited) return
      pause(0.35)
      visited = false
      firstOwl = true
      next = 'chime'
      chimeIndex = 0
    },
    dispose() {
      pause(0)
    },
  }
}
