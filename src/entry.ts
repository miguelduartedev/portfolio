import { showStaticJourney } from './static-journey'

// Fragment identifiers are client-side, including bookmarks from the former portfolio.
const oldBookmarks: Record<string, string> = {
  '#welcome': '#forest', '#about': '#lake', '#skills': '#fells', '#projects': '#mapsculpt',
}
const destination = oldBookmarks[location.hash]
if (destination) history.replaceState(history.state, '', destination)

void import('./main').catch(() => showStaticJourney())
