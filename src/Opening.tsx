import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { prepareJourney, watchResponsiveAssets } from './journey-assets'

const minimumDisplay = 460
const openingBudget = 9000
const destinationBudget = 6000

export function useOpening(
  stage: RefObject<HTMLDivElement | null>,
  destination: number,
  current: number,
  reduced: boolean,
  fallback: (chapter: number) => void,
) {
  const [phase, setPhase] = useState<'loading' | 'reveal' | 'settled'>(reduced ? 'settled' : 'loading')
  const [percent, setPercent] = useState(0)
  const [expired, setExpired] = useState(false)
  const preparation = useRef<ReturnType<typeof prepareJourney> | null>(null)
  const skip = useCallback(() => setPhase('settled'), [])

  useEffect(() => {
    let active = true
    let releaseScheduled = false
    const started = performance.now()
    let hold: number | undefined
    let frame = 0
    const release = () => {
      if (!active || releaseScheduled) return
      releaseScheduled = true
      hold = window.setTimeout(() => {
        setPhase(value => value === 'loading' ? 'reveal' : value)
      }, Math.max(0, (destination ? 0 : minimumDisplay) - (performance.now() - started)))
    }
    const deadline = window.setTimeout(() => {
      setExpired(true)
      setPhase(value => value === 'loading' ? 'reveal' : value)
    }, destination ? destinationBudget : openingBudget)

    let allProgress = 0
    const journey = prepareJourney(destination, progress => {
      if (!active) return
      allProgress = progress
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setPercent(Math.min(99, progress)))
      if (destination && journey.destinationReady()) release()
    })
    preparation.current = journey
    const stopWatching = watchResponsiveAssets()

    // Keep the settled opening sharp. Later scenes arrive from the compressed
    // browser cache and decode their own mounted image elements.
    const opening = destination ? [] : Array.from(stage.current!.querySelectorAll<HTMLImageElement>(
      '.water-world > [data-plane] img, :scope > [data-plane]:not(.passing-tree) img, .forest-east img',
    ))
    void Promise.all([journey.complete, ...opening.map(image => image.decode().catch(() => undefined))]).then(() => {
      if (!active) return
      clearTimeout(deadline)
      cancelAnimationFrame(frame)
      setPercent(allProgress)
      release()
    })

    return () => {
      active = false
      stopWatching()
      clearTimeout(deadline)
      clearTimeout(hold)
      cancelAnimationFrame(frame)
    }
  }, [destination, stage])

  useEffect(() => {
    if (reduced) skip()
  }, [reduced, skip])

  useLayoutEffect(() => {
    const status = preparation.current?.status(current)
    if (phase !== 'loading' && (status === 'failed' || (expired && status === 'pending'))) fallback(current)
  }, [current, expired, fallback, percent, phase])

  return { phase, percent, skip }
}

export function Opening({
  percent,
  leaving,
}: {
  percent: number
  leaving: boolean
}) {
  return (
    <div className="opening" data-leaving={leaving} aria-hidden={leaving}>
      <div className="opening-readout">
        <p className="eyebrow">
          <i />
          Into the North
          <i />
        </p>
        <div
          role="progressbar"
          aria-label="Preparing the journey"
          aria-valuenow={percent}
        >
          <div className="opening-number">
            {percent}
            <span>%</span>
          </div>
          <div className="opening-meter" aria-hidden="true">
            <span style={{ width: `${percent}%` }} />
          </div>
        </div>
      </div>
    </div>
  )
}
