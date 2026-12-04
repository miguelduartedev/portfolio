import { stops } from './chapter-timeline'

const oldBookmarks: Record<string, string> = {
  welcome: 'forest', about: 'lake', skills: 'fells', projects: 'mapsculpt',
}

export function bookmarkedChapter() {
  const name = location.hash.slice(1)
  return stops.find(id => id === (oldBookmarks[name] ?? name))
}

export function historyEntry(chapter: string, offset = 0) {
  return { ...history.state, northbound: { chapter, offset } }
}

// Read before the animated stage mounts, while native fragment targets do not exist.
const bookmark = bookmarkedChapter()
if (bookmark) history.replaceState(historyEntry(bookmark), '', location.pathname + location.search)

export const initialChapter = stops.find(id => id === history.state?.northbound?.chapter)
export const initialOffset = Math.max(0, Number(history.state?.northbound?.offset) || 0)
