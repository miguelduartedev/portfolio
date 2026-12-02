import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import './journey.css'
import Journey from './Journey'

const root = createRoot(document.getElementById('root')!)
// Mount the scroll track before the browser restores the document's offset.
flushSync(() => root.render(<Journey />))
