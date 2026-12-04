import { initialChapter } from './chapter-history'
import { showStaticJourney } from './static-journey'

void import('./main').catch(() => showStaticJourney(initialChapter))
