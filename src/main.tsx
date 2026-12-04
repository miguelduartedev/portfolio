import { initialChapter } from './chapter-history'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import './journey.css'
import Journey from './Journey'
import { stops } from './chapter-timeline'
import { showStaticJourney } from './static-journey'

const root = createRoot(document.getElementById('root')!, {
  onUncaughtError(error) {
    console.error(error)
    fallback()
  },
})

let staticScheduled = false
function fallback(chapter?: number) {
  if (staticScheduled) return
  staticScheduled = true
  const navigatingTo = document.querySelector<HTMLElement>('.road')?.dataset.navigatingTo
  const current = chapter === undefined
    ? document.querySelector<HTMLAnchorElement>('.route [aria-current]')?.dataset.chapter
    : stops[chapter]
  queueMicrotask(() => {
    root.unmount()
    showStaticJourney(navigatingTo ?? current ?? initialChapter)
  })
}

// Install the scroll track and position its anchors together.
flushSync(() => root.render(<Journey fallback={fallback} />))
