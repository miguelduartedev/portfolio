import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react"
import { Arrow, LensIcon } from "./Marks"

function Plate({ drawing = false }: { drawing?: boolean }) {
  const base = drawing ? "drawing" : "northern-water"
  return (
    <picture>
      <source media="(max-width: 680px)" srcSet={`${import.meta.env.BASE_URL}art/${base}-small.webp`} />
      <img
        className="print"
        src={`${import.meta.env.BASE_URL}art/${base}.webp`}
        alt=""
        fetchPriority={drawing ? "low" : "high"}
      />
    </picture>
  )
}
function motionPreference() {
  try {
    return localStorage.getItem("northbound-motion") === "paused"
  } catch {
    return false
  }
}
function MotionIcon({ playing }: { playing: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      {playing ? (
        <>
          <path d="M4.5 3h2v10h-2zM9.5 3h2v10h-2z" />
        </>
      ) : (
        <path d="m5 2 8 6-8 6z" />
      )}
    </svg>
  )
}

export function Scene() {
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  )
  const [paused, setPaused] = useState(motionPreference),
    [lens, setLens] = useState(false),
    [needsDrawing, prepare] = useState(false)
  const hero = useRef<HTMLElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    art = useRef<HTMLDivElement>(null)
  const view = useRef({ x: 0, y: 0, progress: 0 }),
    point = useRef({ x: 0.59, y: 0.68 })
  const [format, setFormat] = useState(0)
  const motion = !paused && !reduced
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)")
    const change = () => setReduced(media.matches)
    media.addEventListener("change", change)
    return () => media.removeEventListener("change", change)
  }, [])
  useEffect(() => {
    if (!motion || !canvas.current || !art.current) return
    const abort = new AbortController(),
      target = canvas.current,
      print = art.current.querySelector("img")!
    let clean = false
    const launch = () => {
      if (!clean)
        void import("./water")
          .then((module) =>
            module.animatePrint(target, print, view.current, abort.signal),
          )
          .catch(() => {})
    }
    const timer = window.setTimeout(launch, 220)
    const media = matchMedia("(max-width:680px)")
    const change = () => {
      abort.abort()
      setFormat((v) => v + 1)
    }
    media.addEventListener("change", change)
    return () => {
      clean = true
      clearTimeout(timer)
      abort.abort()
      media.removeEventListener("change", change)
    }
  }, [motion, format])
  useEffect(() => {
    const el = hero.current!
    if (!motion) {
      view.current.progress = 0
      el.style.setProperty("--edge", "-15%")
      el.style.setProperty("--rise", "0px")
      el.removeAttribute("data-travel")
      return
    }
    let frame = 0,
      visible = true
    const update = () => {
      frame = 0
      if (!visible) return
      const box = el.getBoundingClientRect(),
        progress = Math.min(1, Math.max(0, -box.top / (box.height * 0.9)))
      view.current.progress = progress
      el.style.setProperty("--edge", (-15 + progress * 151).toFixed(2) + "%")
      el.style.setProperty("--rise", (progress * 22).toFixed(2) + "px")
      el.toggleAttribute("data-travel", progress > 0.17)
      if (progress > 0.015) prepare(true)
    }
    const schedule = () => {
      if (visible && !frame) frame = requestAnimationFrame(update)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) schedule()
    })
    observer.observe(el)
    schedule()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [motion])
  useEffect(() => {
    if (!lens) return
    const cancel = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setLens(false)
    }
    window.addEventListener("keydown", cancel)
    return () => window.removeEventListener("keydown", cancel)
  }, [lens])

  function position(x: number, y: number) {
    const p = {
      x: Math.max(0.03, Math.min(0.97, x)),
      y: Math.max(0.05, Math.min(0.95, y)),
    }
    point.current = p
    hero.current?.style.setProperty("--lx", p.x * 100 + "%")
    hero.current?.style.setProperty("--ly", p.y * 100 + "%")
  }
  function inspect(e: PointerEvent<HTMLElement>) {
    if ((e.target as Element).closest("button")) return
    const box = e.currentTarget.getBoundingClientRect(),
      x = (e.clientX - box.left) / box.width,
      y = (e.clientY - box.top) / box.height
    if (e.pointerType === "mouse" && motion) {
      view.current.x = x * 2 - 1
      view.current.y = y * 2 - 1
    }
    if (lens) position(x, y)
  }
  function toggleLens() {
    prepare(true)
    setLens(!lens)
    if (!lens) position(0.59, 0.68)
  }
  function keyboard(e: KeyboardEvent<HTMLButtonElement>) {
    if (!lens) return
    const shifts: Record<string, [number, number]> = {
      ArrowLeft: [-0.045, 0],
      ArrowRight: [0.045, 0],
      ArrowUp: [0, -0.045],
      ArrowDown: [0, 0.045],
    }
    const shift = shifts[e.key]
    if (shift) {
      e.preventDefault()
      position(point.current.x + shift[0], point.current.y + shift[1])
    }
  }
  function toggleMotion() {
    const next = !paused
    setPaused(next)
    try {
      localStorage.setItem("northbound-motion", next ? "paused" : "playing")
    } catch {
      /* Per-visit control works when storage is unavailable. */
    }
  }
  return (
    <>
      <section
        ref={hero}
        className={
          "hero" + (motion ? " living" : "") + (lens ? " inspecting" : "")
        }
        aria-labelledby="name"
        onPointerMove={inspect}
        onPointerDown={inspect}
        onPointerLeave={() => {
          view.current.x = 0
          view.current.y = 0
        }}
      >
        <div
          className="art-viewport"
          ref={art}
          role="img"
          aria-label="An engraved Nordic lake, with granite fells in the mist and a windswept pine on the near shore."
        >
          <div className="plate">
            <Plate />
            {motion && <canvas aria-hidden="true" ref={canvas} />}
          </div>
        </div>
        {needsDrawing && (
          <div aria-hidden="true" className="etch-pass">
            <div className="art-viewport">
              <div className="plate">
                <Plate drawing />
              </div>
            </div>
          </div>
        )}
        <div className="paper-pass" aria-hidden="true" />
        {lens && (
          <div className="lens-paper" aria-hidden="true">
            <div className="art-viewport">
              <div className="plate">
                <Plate drawing />
              </div>
            </div>
            <div className="survey-grid" />
          </div>
        )}
        {lens && (
          <div aria-hidden="true" className="instrument">
            <i />
            <b />
            <span>Line plate · B</span>
          </div>
        )}
        <div className="intro">
          <div className="folio-label micro">
            <i />
            Personal portfolio <span>/</span> Vol. 01
          </div>
          <h1 id="name">
            Miguel{" "}
            <em>
              Duarte<span>.</span>
            </em>
          </h1>
          <p>
            A software engineer from Lisbon, based in Helsinki.
            <br className="wide" /> I build for the web and make maps along the
            way.
          </p>
        </div>
        <div className="hero-foot">
          <div className="plate-title">
            <span className="micro">Fig. 01</span>
            <i />
            Northern waters
          </div>
          <div className="tools">
            {lens && (
              <span className="lens-help" id="lens-help">
                <span className="fine-hint">Point or use arrow keys</span>
                <span className="touch-hint">Tap the print to inspect</span>
              </span>
            )}
            <button
              className="lens-toggle"
              aria-pressed={lens}
              aria-describedby={lens ? "lens-help" : undefined}
              onKeyDown={keyboard}
              onClick={toggleLens}
            >
              <LensIcon />
              Survey lens
            </button>
            <button
              aria-label={
                reduced
                  ? "Motion off by system preference"
                  : paused
                    ? "Resume motion"
                    : "Pause motion"
              }
              title={
                reduced
                  ? "Reduced motion is enabled"
                  : paused
                    ? "Resume motion"
                    : "Pause motion"
              }
              disabled={reduced}
              className="motion-toggle"
              aria-pressed={!motion}
              onClick={toggleMotion}
            >
              <MotionIcon playing={motion} />
            </button>
          </div>
        </div>
      </section>
      <div className="register">
        <a href="#work">
          <span className="circle-arrow">
            <Arrow direction="down" size={15} />
          </span>
          Selected work
        </a>
        <div className="route micro" aria-label="From Lisbon to Helsinki">
          <b>LIS</b>
          <span />
          <b>HEL</b>
        </div>
        <span className="coordinates micro">60°10′ N &nbsp; 24°56′ E</span>
      </div>
    </>
  )
}
