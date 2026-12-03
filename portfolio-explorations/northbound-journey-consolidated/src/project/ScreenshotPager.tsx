import './screenshot-pager.css'

export function ScreenshotPager({
  title,
  onStep,
}: {
  title: string
  onStep: (step: -1 | 1) => void
}) {
  return (
    <div className="screenshot-pager" role="group" aria-label="Screenshot navigation">
      <button type="button" onClick={() => onStep(-1)} aria-label="Previous screenshot">
        ‹
      </button>
      <span aria-live="polite">{title}</span>
      <button type="button" onClick={() => onStep(1)} aria-label="Next screenshot">
        ›
      </button>
    </div>
  )
}
