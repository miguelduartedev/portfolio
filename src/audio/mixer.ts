import { createFinaleCues, finaleWindow } from './finale-cues'
import { activePassage, beds, loopStart, passageGain, soundMix, winterAirFile } from './soundscape'

type Voice = {
  gain: GainNode
  target: number
  source?: AudioBufferSourceNode
  request?: AbortController
  release?: number
  failed: boolean
}

export function createMixer(context: AudioContext, report: (state: 'on' | 'loading' | 'retry') => void) {
  const master = context.createGain()
  master.gain.value = 0
  master.connect(context.destination)

  const buses = {
    environment: context.createGain(),
    music: context.createGain(),
    transition: context.createGain(),
  }
  for (const bus of Object.keys(buses) as (keyof typeof buses)[]) {
    buses[bus].gain.value = soundMix.buses[bus]
    buses[bus].connect(master)
  }

  const voices: Voice[] = beds.map(bed => {
    const gain = context.createGain()
    gain.gain.value = 0
    gain.connect(buses[bed.bus])
    return { gain, target: 0, failed: false }
  })
  const winter = voices[beds.findIndex(bed => bed.file === winterAirFile)]
  let finale: ReturnType<typeof createFinaleCues> | undefined
  let progress = 0
  let active = false
  let decoding = false
  let fadedIn = false

  const targetGain = (voice: Voice, gain: number) => {
    if (gain === voice.target) return
    voice.target = gain
    const now = context.currentTime
    voice.gain.gain.cancelScheduledValues(now)
    voice.gain.gain.setTargetAtTime(gain, now, soundMix.smoothingSeconds)
  }

  function release(voice: Voice) {
    window.clearTimeout(voice.release)
    voice.release = undefined
    voice.request?.abort()
    voice.request = undefined
    if (voice.source) {
      voice.source.stop()
      voice.source.disconnect()
      voice.source = undefined
    }
    voice.gain.gain.cancelScheduledValues(context.currentTime)
    voice.gain.gain.value = 0
    voice.target = 0
  }

  function releaseAfterFade(voice: Voice) {
    voice.release = window.setTimeout(() => {
      release(voice)
      if (active) reconcile()
    }, soundMix.releaseAfterMs)
  }

  function reportPlayback(gains: number[]) {
    const audible = gains.map(gain => gain > 0.001)
    const playing = voices.some((voice, i) => audible[i] && voice.source)
    if (playing && !fadedIn) {
      fadedIn = true
      const now = context.currentTime
      master.gain.cancelScheduledValues(now)
      master.gain.setTargetAtTime(soundMix.master, now, soundMix.attackSeconds / 3)
    }
    if (!audible.some(Boolean) || playing) report('on')
    else if (voices.some((voice, i) => audible[i] && !voice.failed)) report('loading')
    else report('retry')
  }

  async function load(index: number) {
    const voice = voices[index]
    const request = new AbortController()
    voice.request = request
    decoding = true
    try {
      const response = await fetch(beds[index].file, { signal: request.signal })
      if (!response.ok) throw new Error('Audio request failed')
      const data = await response.arrayBuffer()
      if (request.signal.aborted) return
      const buffer = await context.decodeAudioData(data)
      if (request.signal.aborted) return
      const source = context.createBufferSource()
      source.buffer = buffer
      source.loop = true
      source.loopStart = loopStart
      source.loopEnd = loopStart + beds[index].seconds
      source.connect(voice.gain)
      voice.source = source
      source.start(0, loopStart)
    } catch {
      if (!request.signal.aborted) voice.failed = true
    } finally {
      if (voice.request === request) voice.request = undefined
      decoding = false
      if (active) reconcile()
    }
  }

  function reconcile() {
    const passages = beds.map(bed => activePassage(bed, progress))
    const gains = passages.map(passage => passageGain(passage, progress))
    let next = -1
    voices.forEach((voice, index) => {
      if (passages[index]) {
        window.clearTimeout(voice.release)
        voice.release = undefined
        if (!voice.source && !voice.failed && (next === -1 || gains[index] > gains[next])) next = index
      } else {
        voice.request?.abort()
        if (voice.source && voice.release === undefined) {
          releaseAfterFade(voice)
        }
      }
      if (voice.source) targetGain(voice, gains[index])
    })
    if (!decoding && next !== -1 && voices.filter(voice => voice.source).length < soundMix.maxVoices) {
      void load(next)
    }
    reportPlayback(gains)
    if (progress >= finaleWindow.enter && winter.source) {
      finale ??= createFinaleCues(context, buses.transition)
      finale.play()
    }
  }

  return {
    position(value: number) {
      if (value === progress) return
      progress = value
      if (value < finaleWindow.leave) finale?.leave()
      if (active) reconcile()
    },
    play() {
      if (active) return
      active = true
      reconcile()
    },
    pause() {
      active = false
      fadedIn = false
      finale?.pause()
      const now = context.currentTime
      master.gain.cancelScheduledValues(now)
      master.gain.setTargetAtTime(0, now, soundMix.muteSeconds)
      for (const voice of voices) {
        voice.request?.abort()
        window.clearTimeout(voice.release)
        releaseAfterFade(voice)
      }
    },
    retry() {
      for (const voice of voices) voice.failed = false
      if (active) reconcile()
    },
    dispose() {
      active = false
      finale?.dispose()
      voices.forEach(release)
      master.disconnect()
    },
  }
}
