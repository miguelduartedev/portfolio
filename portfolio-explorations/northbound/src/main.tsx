import { useEffect, useState } from "react"
import { createRoot } from "react-dom/client"
import { Arrow, Brand } from "./Marks"
import { Scene } from "./Field"
import { Work } from "./Work"
import "./style.css"
import "./field.css"
const helsinkiClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Helsinki",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})
function Helsinki() {
  const [time, setTime] = useState(() => new Date())
  useEffect(() => {
    let t = window.setInterval(() => setTime(new Date()), 10000)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="helsinki micro">
      <i />
      Helsinki, FI
      <span />{" "}
      <time dateTime={time.toISOString()}>{helsinkiClock.format(time)}</time>
    </div>
  )
}
function App() {
  return (
    <div id="top">
      <a className="skip" href="#work">
        Skip to selected work
      </a>
      <header>
        <Brand />
        <Helsinki />
        <nav aria-label="Main navigation">
          <a className="under" href="#work">
            Work
          </a>
          <a
            className="under contact"
            href="mailto:miguelduarte.contact@gmail.com"
          >
            Contact
          </a>
          <a className="cv" href="https://flowcv.com/resume/ufj2gfikvl">
            View CV <Arrow size={13} />
          </a>
        </nav>
      </header>
      <main>
        <Scene />
        <Work />
      </main>
      <footer>
        <span>
          Miguel Duarte <i>© 2026</i>
        </span>
        <a className="under" href="mailto:miguelduarte.contact@gmail.com">
          Email <Arrow size={13} />
        </a>
        <a href="#top">
          Back to top <Arrow direction="up" size={14} />
        </a>
      </footer>
    </div>
  )
}
createRoot(document.getElementById("root")!).render(<App />)
