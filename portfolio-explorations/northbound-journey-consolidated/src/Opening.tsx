import { useCallback, useEffect, useState, type RefObject } from 'react'

const maxWait = 5000
const minimumDisplay = 460

export function useOpening(
  stage: RefObject<HTMLDivElement | null>,
  enabled: boolean,
) {
  const [phase, setPhase] = useState<'loading' | 'reveal' | 'settled'>(
    enabled ? 'loading' : 'settled',
  )
  const [percent, setPercent] = useState(0)

  useEffect(() => {
    if (phase !== 'loading') return

    const images = stage.current!.querySelectorAll<HTMLImageElement>(
      '.water-world > [data-plane] img, :scope > [data-plane]:not(.passing-tree) img, .forest-east img',
    )
    const startedAt = performance.now()
    let remaining = images.length
    let active = true
    let hold: number | undefined

    // Give a stalled image a deadline so it cannot block the portfolio.
    const deadline = window.setTimeout(() => setPhase('reveal'), maxWait)
    const finish = () => {
      clearTimeout(deadline)
      hold = window.setTimeout(
        () => setPhase('reveal'),
        Math.max(120, minimumDisplay - (performance.now() - startedAt)),
      )
    }
    if (remaining === 0) finish()

    for (const image of images) {
      const settle = () => {
        if (!active) return
        remaining -= 1
        setPercent(
          Math.round(((images.length - remaining) * 100) / images.length),
        )
        if (remaining === 0) finish()
      }

      // Decode the browser's chosen picture source. A failed image still settles.
      void image.decode().then(settle, settle)
    }

    return () => {
      active = false
      clearTimeout(deadline)
      clearTimeout(hold)
    }
  }, [phase, stage])

  const skip = useCallback(() => setPhase('settled'), [])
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
          aria-label="Loading opening artwork"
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
