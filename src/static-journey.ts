import { bookmarkedChapter, historyEntry } from './chapter-history'

export function showStaticJourney(chapter = location.hash.slice(1)) {
  const fallback = document.querySelector('noscript')
  if (!fallback?.textContent) return
  // The trusted no-JavaScript version also covers failures of the animated app.
  const content = document.createElement('template')
  content.innerHTML = fallback.textContent
  fallback.replaceWith(content.content)
  document.getElementById(chapter)?.scrollIntoView()
  // Keep the native anchors functional even when the interactive bundle fails.
  window.addEventListener('hashchange', () => {
    const id = bookmarkedChapter()
    if (!id) return
    history.replaceState(historyEntry(id), '', location.pathname + location.search)
    document.getElementById(id)?.scrollIntoView()
  })
}
