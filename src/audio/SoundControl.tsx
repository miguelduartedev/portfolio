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
    let pendingResume: Promise<void> | undefined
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
        if (!disposed && shouldPlay.current) report('retry')
      } finally {
        loadingMixer = false
      }
    }

    function sync() {
      if (disposed || !readyRef.current || document.hidden || !shouldPlay.current || !context) return
      if (context.state !== 'running') {
        report('enable')
        return
      }
      if (mixer.current) mixer.current.play()
      else {
        report('loading')
        void startMixer(context)
      }
    }

    function resume(fromGesture = false) {
      if (disposed || document.hidden || !shouldPlay.current) return
      if (!fromGesture && (!readyRef.current || pendingResume)) return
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
        // A blocked autoplay promise can stay pending. A trusted gesture can
        // retry synchronously while the browser still grants activation.
        const attempt = context.resume()
        pendingResume = attempt
        void attempt.then(sync, () => {
          if (!disposed && shouldPlay.current && pendingResume === attempt) report('enable')
        }).finally(() => {
          if (pendingResume === attempt) pendingResume = undefined
        })
      } catch {
        report('unavailable')
      }
    }

    const onVisibility = () => {
      if (document.hidden) {
        window.clearTimeout(pauseTimer)
        mixer.current?.pause()
        if (context?.state === 'running') void context.suspend().catch(() => undefined)
      } else {
        resume()
      }
    }

    function onInteraction(event: Event) {
      if (!event.isTrusted || !shouldPlay.current || context?.state === 'running' ||
        playbackStatus.current === 'unavailable') return
      // The sound button handles its own click so it cannot activate and then
      // immediately mute playback during the same gesture.
      if (event.target instanceof Element && event.target.closest('.journey-sound')) return
      if ('pointerType' in event) {
        const activationEvent = event.pointerType === 'mouse' ? 'pointerdown' : 'pointerup'
        if (event.type !== activationEvent) return
      }
      if (event instanceof KeyboardEvent && (event.repeat || event.key === 'Escape' || event.metaKey || event.ctrlKey || event.altKey)) return
      resume(true)
    }

    action.current = () => {
      if (!readyRef.current || playbackStatus.current === 'unavailable') return
      const next = playbackStatus.current !== 'on' && playbackStatus.current !== 'loading'
      shouldPlay.current = next
      try {
        localStorage.setItem(preferenceKey, next ? 'on' : 'off')
      } catch { /* Playback is still available when storage is disabled. */ }
      if (next) {
        mixer.current?.retry()
        resume(true)
      } else {
        mixer.current?.pause()
        pauseTimer = window.setTimeout(() => {
          if (context?.state === 'running') void context.suspend().catch(() => undefined)
        }, 190)
        report('off')
      }
    }

    autoplay.current = () => resume()
    document.addEventListener('visibilitychange', onVisibility, { signal: listeners.signal })
    for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown']) {
      document.addEventListener(type, onInteraction, { capture: true, passive: true, signal: listeners.signal })
    }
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

export function SoundControl({ status, onPress }: {
  status: Status
  onPress: () => void
}) {
  const label = statusText[status]
  const active = status === 'on'
  const action = active || status === 'loading' ? 'Mute sound' : status === 'off' ? 'Unmute sound' : label

  return (
    <button
      type="button"
      className="journey-sound"
      title={action}
      aria-label={action}
      aria-disabled={status === 'unavailable'}
      onClick={onPress}
    >
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4z" />
        {active ? <path d="M15 9a4.25 4.25 0 0 1 0 6m3-9a8.5 8.5 0 0 1 0 12" /> : <path d="m16 10 5 5m0-5-5 5" />}
      </svg>
      <span className="journey-sound-status" aria-live="polite">{label}</span>
    </button>
  )
}
