import { useEffect, useRef, useState } from 'react'
import type { createMixer } from './mixer'
import './sound.css'

type Status = 'enable' | 'off' | 'loading' | 'on' | 'retry' | 'unavailable'
const preferenceKey = 'northbound.sound'

function readPreference() {
  try {
    return localStorage.getItem(preferenceKey) !== 'off'
  } catch {
    return true
  }
}

export function useJourneySound(ready: boolean) {
  const [status, setStatus] = useState<Status>(() => readPreference() ? 'enable' : 'off')
  const progress = useRef(0)
  const mixer = useRef<ReturnType<typeof createMixer> | undefined>(undefined)
  const action = useRef<(() => void) | undefined>(undefined)
  const autoplay = useRef<(() => void) | undefined>(undefined)
  const shouldPlay = useRef(status !== 'off')
  const playbackStatus = useRef(status)
  const readyRef = useRef(false)

  useEffect(() => {
    let context: AudioContext | undefined
    let loadingMixer = false
    let disposed = false
    let unlocked = false
    let resumePending = false
    let pauseTimer: number | undefined
    const listeners = new AbortController()

    const report = (state: Status) => {
      if (playbackStatus.current === state) return
      playbackStatus.current = state
      setStatus(state)
    }

    async function startMixer(current: AudioContext) {
      if (loadingMixer) return
      loadingMixer = true
      try {
        const { createMixer } = await import('./mixer')
        if (disposed || current.state === 'closed') return
        mixer.current = createMixer(current, report)
        mixer.current.position(progress.current)
        sync()
      } catch {
        if (!disposed) report('retry')
      } finally {
        loadingMixer = false
      }
    }

    function sync() {
      if (!readyRef.current || document.hidden || !shouldPlay.current || !context) return
      if (context.state !== 'running') {
        report('enable')
        return
      }
      unlocked = true
      if (mixer.current) mixer.current.play()
      else {
        report('loading')
        void startMixer(context)
      }
    }

    function resume() {
      if (!readyRef.current || document.hidden || resumePending) return
      window.clearTimeout(pauseTimer)
      try {
        if (!context) {
          if (!window.AudioContext) {
            report('unavailable')
            return
          }
          context = new AudioContext()
          context.addEventListener('statechange', sync, { signal: listeners.signal })
        }
        if (context.state === 'running') {
          sync()
          return
        }
        resumePending = true
        // Resume here so the browser can see the activation on a sound-button click.
        void context.resume().then(sync, () => {
          if (!disposed && shouldPlay.current) report('enable')
        }).finally(() => { resumePending = false })
      } catch {
        report('unavailable')
      }
    }

    const onVisibility = () => {
      if (document.hidden) {
        window.clearTimeout(pauseTimer)
        mixer.current?.pause()
        if (context?.state === 'running') void context.suspend().catch(() => undefined)
      } else if (shouldPlay.current && unlocked) {
        resume()
      }
    }

    action.current = () => {
      if (!readyRef.current || playbackStatus.current === 'unavailable') return
      const next = playbackStatus.current !== 'on' && playbackStatus.current !== 'loading'
      shouldPlay.current = next
      try {
        localStorage.setItem(preferenceKey, next ? 'on' : 'off')
      } catch { /* Playback is still available when storage is disabled. */ }
      if (next) {
        // An autoplay resume can still be pending. Retry in this trusted gesture.
        resumePending = false
        mixer.current?.retry()
        resume()
      } else {
        mixer.current?.pause()
        pauseTimer = window.setTimeout(() => {
          if (context?.state === 'running') void context.suspend().catch(() => undefined)
        }, 190)
        report('off')
      }
    }

    autoplay.current = () => { if (shouldPlay.current) resume() }
    document.addEventListener('visibilitychange', onVisibility, { signal: listeners.signal })
    return () => {
      disposed = true
      listeners.abort()
      window.clearTimeout(pauseTimer)
      mixer.current?.dispose()
      mixer.current = undefined
      if (context && context.state !== 'closed') void context.close().catch(() => undefined)
    }
  }, [])

  useEffect(() => {
    readyRef.current = ready
    if (!ready) return
    // Give the revealed hero a paint before an allowed autoplay starts fetching.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => autoplay.current?.())
    })
    return () => cancelAnimationFrame(frame)
  }, [ready])

  return { status, action, progress, mixer }
}

const statusText: Record<Status, string> = {
  enable: 'Enable sound',
  off: 'Sound off',
  loading: 'Starting sound',
  on: 'Sound on',
  retry: 'Retry sound',
  unavailable: 'Sound unavailable',
}

export function SoundControl({ opening, status, onPress }: {
  opening: boolean
  status: Status
  onPress: () => void
}) {
  const label = statusText[status]
  const audible = status === 'on' || status === 'loading'
  const action = audible ? 'Mute sound' : status === 'off' ? 'Enable sound' : label

  return (
    <button
      type="button"
      className="journey-sound"
      data-opening={opening || undefined}
      aria-label={action}
      aria-disabled={status === 'unavailable'}
      onClick={onPress}
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4z" />
        {audible ? <path d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" /> : <path d="m16 10 5 5m0-5-5 5" />}
      </svg>
      <span className={opening ? undefined : 'journey-sound-status'} aria-live="polite">{label}</span>
    </button>
  )
}
