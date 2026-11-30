import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { loadTerrain, Surface, type Landmark } from './terrain'
import { smooth, project } from './camera'

const stops = [
  ['atlas', 'Atlas sheet'],
  ['work', 'Raised relief'],
  ['experience', 'Fjord passage'],
  ['contact', 'Horizon'],
] as const
const cv = 'https://flowcv.com/resume/ufj2gfikvl'
const sectionUV = (t: number) => [0.275 + t * 0.48, 0.53 - t * 0.06]
const sectionLength = Math.hypot(0.48, 0.06) * 48
const clamp = (v: number) => Math.max(0, Math.min(1, v))

function Compass() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth=".65">
        <path d="M8 54a42 42 0 0 1 84 0M15 54a35 35 0 0 1 70 0M3 54h94M50 7v83" />
        {Array.from({ length: 19 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${i * 10 - 90} 50 54)`}
            d={i % 3 ? 'M50 12v3' : 'M50 12v6'}
          />
        ))}
        <path d="m50 21 5 36-5-4-5 4z" fill="currentColor" />
        <circle cx="50" cy="54" r="3" fill="#eeeade" />
      </g>
      <text
        x="50"
        y="6"
        textAnchor="middle"
        fontFamily="monospace"
        fontSize="7"
        fill="currentColor"
      >
        GN
      </text>
    </svg>
  )
}

export function Atlas() {
  const stage = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null)
  const labels = useRef<HTMLDivElement>(null),
    line = useRef<SVGPathElement>(null)
  const hydro = useRef<HTMLSpanElement>(null)
  const profile = useRef<SVGPathElement>(null),
    cursor = useRef<HTMLSpanElement>(null)
  const [chapter, setChapter] = useState(0),
    [marks, setMarks] = useState<Landmark[]>([])
  const [status, setStatus] = useState<'loading' | 'live' | 'static'>('loading')
  const [ink, setInk] = useState(true),
    [sample, setSample] = useState(50)
  const [system, setSystem] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [still, setStill] = useState(false)
  const settings = useRef({ ink, sample, reduced: still || system })
  const redraw = useRef(() => {}),
    model = useRef<Surface | null>(null)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setSystem(media.matches)
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  useLayoutEffect(() => {
    settings.current = { ink, sample, reduced: still || system }
    redraw.current()
  }, [ink, sample, still, system, marks])
  useLayoutEffect(() => {
    const el = stage.current!,
      c = canvas.current!,
      road = el.parentElement!
    const abort = new AbortController()
    let frame = 0,
      moving = false,
      settleTimer = 0,
      surface: Surface | null = null,
      names: Landmark[] = []
    const request = () => {
      if (!document.hidden && !frame) frame = requestAnimationFrame(draw)
    }
    function draw() {
      frame = 0
      const w = el.clientWidth,
        h = el.clientHeight
      const raw = 3 * clamp(scrollY / Math.max(1, road.offsetHeight - h))
      const p = settings.current.reduced || !surface ? Math.round(raw) : raw
      const part = Math.round(p)
      setChapter(part)
      const a = 1 - smooth(0.09, 0.39, p)
      const b = smooth(0.68, 0.94, p) * (1 - smooth(1.1, 1.48, p))
      const e = smooth(1.7, 1.98, p) * (1 - smooth(2.13, 2.52, p))
      const f = smooth(2.65, 2.98, p)
      const nature = smooth(1.13, 2.02, p),
        night = smooth(2, 3, p)
      const leafIn = smooth(1.26, 1.72, p) * (1 - smooth(1.82, 2.15, p))
      const leafEnd = smooth(2.32, 3, p)
      for (const [key, val] of Object.entries({
        a,
        b,
        e,
        f,
        p,
        nature,
        night,
        leafIn,
        leafEnd,
      })) {
        el.style.setProperty('--' + key, String(val))
      }
      if (!surface) return
      const view = surface.render(p, w, h, settings.current.ink, moving)
      el.style.setProperty(
        '--bearing',
        Math.atan2(-view.right[2], -view.up[2]) + 'rad',
      )
      const labelAlpha = 1 - smooth(1.13, 1.53, p)
      const boxes: number[][] = []
      Array.from(labels.current?.children ?? []).forEach((node, i) => {
        const mark = names[i]
        if (!mark) return
        const pt = surface!.locate(mark, view, w, h),
          element = node as HTMLElement
        const half = Math.min(82, mark.name.length * 4 + 7)
        const collision = boxes.some(
          ([x, y, ww]) =>
            Math.abs(pt.x - x) < half + ww && Math.abs(pt.y - y) < 22,
        )
        const visible = pt.visible && !collision && labelAlpha > 0
        if (visible) boxes.push([pt.x, pt.y, half])
        element.style.opacity = visible ? String(labelAlpha) : '0'
        if (visible) element.style.transform = `translate(${pt.x}px,${pt.y}px)`
      })
      if (hydro.current) {
        // Letter along the charted water north of the Lyngseidet crossing.
        const centre = project(view, [2.7, 0, -3.5], w, h)
        const next = project(view, [3.3, 0, -5.3], w, h)
        const angle = Math.atan2(next.y - centre.y, next.x - centre.x)
        hydro.current.style.transform = `translate(${centre.x}px,${centre.y}px) rotate(${angle}rad) translate(-50%,-50%)`
      }
      const surveyAlpha = Math.max(a, b)
      if (line.current && surveyAlpha > 0) {
        const path = []
        for (let i = 0; i <= 96; i++) {
          const [u, v] = sectionUV(i / 96),
            y = surface.height(u, v) * view.rise
          const pt = project(view, [(u - 0.5) * 48, y, (v - 0.5) * 48], w, h)
          path.push((i ? 'L' : 'M') + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1))
        }
        line.current.setAttribute('d', path.join(' '))
      }
      const [u, v] = sectionUV(settings.current.sample / 100)
      const pt = surface.locate({ u, v } as Landmark, view, w, h)
      if (cursor.current) {
        cursor.current.style.opacity = pt.visible ? String(b) : '0'
        cursor.current.style.transform = `translate(${pt.x}px,${pt.y}px)`
      }
    }
    function unavailable() {
      surface?.dispose()
      model.current = surface = null
      setStatus('static')
    }
    function lost(event: Event) {
      event.preventDefault()
      unavailable()
    }
    c.addEventListener('webglcontextlost', lost)
    if (
      !c.getContext('webgl2', {
        alpha: true,
        antialias: false,
        depth: true,
        powerPreference: 'low-power',
        premultipliedAlpha: false,
      })
    ) {
      unavailable()
    } else
      loadTerrain(abort.signal)
        .then((data) => {
          try {
            if (abort.signal.aborted) return
            surface = new Surface(c, data)
            model.current = surface
            names = data.grid.landmarks
            const heights = Array.from({ length: 161 }, (_, i) => {
              const [u, v] = sectionUV(i / 160)
              return `${i * 1.5},${45 - surface!.height(u, v) * 24}`
            })
            profile.current?.setAttribute(
              'd',
              'M0,45 L' + heights.join(' L') + ' L240,45Z',
            )
            setMarks(names)
            setStatus('live')
            el.dataset.quality = surface.low ? 'economy' : 'full'
            request()
          } finally {
            data.texture.close()
          }
        })
        .catch(() => {
          if (!abort.signal.aborted) unavailable()
        })
    redraw.current = request
    const onVisible = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame)
        frame = 0
      } else request()
    }
    const scroll = () => {
      moving = true
      request()
      clearTimeout(settleTimer)
      settleTimer = window.setTimeout(() => {
        moving = false
        request()
      }, 160)
    }
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', request)
    document.addEventListener('visibilitychange', onVisible)
    const anchor = document.getElementById(location.hash.slice(1))
    anchor?.scrollIntoView()
    draw()
    return () => {
      abort.abort()
      clearTimeout(settleTimer)
      cancelAnimationFrame(frame)
      surface?.dispose()
      model.current = null
      c.removeEventListener('webglcontextlost', lost)
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', request)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])
  const [su, sv] = sectionUV(sample / 100)
  const metres = Math.round((model.current?.height(su, sv) ?? 0) * 1000)
  const stillNames = ['atlas', 'relief', 'landscape', 'horizon']
  return (
    <main className="road">
      {stops.map(([id], i) => (
        <span className={'anchor anchor-' + i} key={id} id={id} tabIndex={-1} />
      ))}
      <div
        className="stage"
        ref={stage}
        data-part={chapter}
        data-ready={status === 'live'}
        data-static={status !== 'live'}
      >
        <a className="skip" href="#work">
          Skip to work
        </a>
        <div className="sky" aria-hidden="true" />
        <div className="twilight" aria-hidden="true" />
        <canvas
          ref={canvas}
          className="terrain"
          aria-label="Lyngenfjord in northern Norway. Its surveyed heights rise from a flat topographic sheet as the view descends towards Kåfjorden."
          role="img"
        />
        {status !== 'live' && (
          <picture className="still">
            <source
              media="(max-width:700px)"
              srcSet={'./stills/' + stillNames[chapter] + '-mobile.webp'}
            />
            <img
              src={'./stills/' + stillNames[chapter] + '.webp'}
              alt="Survey of Lyngenfjord in northern Norway"
            />
          </picture>
        )}
        <div className="grain" aria-hidden="true" />
        <div className="geographic" ref={labels} aria-hidden="true">
          {marks.map((m) => (
            <span key={m.name} className={'place ' + m.kind}>
              <i />
              {m.name}
            </span>
          ))}
        </div>
        <span className="hydronym" ref={hydro} aria-hidden="true">
          Lyngen
        </span>
        <svg className="section-line" aria-hidden="true">
          <path ref={line} />
        </svg>
        <span ref={cursor} className="survey-point" aria-hidden="true" />
        <div className="wash" aria-hidden="true" />
        <header>
          <a className="wordmark" href="#atlas">
            <svg viewBox="0 0 35 28" aria-hidden="true">
              <path
                d="m1 24 13-21 7 12 4-7 9 16z M7 24l7-11 7 11m-8 0 4-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
            The Northern Atlas
          </a>
          <nav aria-label="Portfolio">
            <a href="#work">Work</a>
            <a href="#experience">Experience</a>
            <a className="cv" href={cv}>
              CV ↗
            </a>
          </nav>
        </header>
        <div className="sheet-id" aria-hidden="true">
          <i /> Lyngen / Troms <span>69°35′ N · 20°13′ E</span>
        </div>
        <div className="instrument" aria-hidden="true">
          <Compass />
        </div>
        <section
          className="intro panel"
          inert={chapter !== 0}
          aria-label="Introduction"
        >
          <div className="caption">
            <i /> Topographic survey <span>50 m contours</span>
          </div>
          <h1>
            Miguel <em>Duarte</em>
          </h1>
          <p>
            <strong>Software engineer.</strong> From Lisbon. Based in Helsinki.
          </p>
        </section>
        <section
          className="work panel"
          inert={chapter !== 1}
          aria-label="Selected work"
        >
          <div className="caption">
            <i /> Selected work · Finland
          </div>
          <h2>
            Map<em>Sculpt</em>
          </h2>
          <p>
            My map-making studio for colouring regions, annotating data and
            exporting finished maps.
          </p>
          <div className="work-links">
            <a href="https://mapsculpt.net/">Open MapSculpt ↗</a>
            <a href="./mapsculpt.webp">Finland specimen ↗</a>
          </div>
        </section>
        <div
          className="profile"
          hidden={status !== 'live'}
          inert={chapter !== 1 || status !== 'live'}
        >
          <div className="profile-head">
            <span>Terrain section</span>
            <b>A — A′</b>
          </div>
          <svg
            className="profile-plot"
            viewBox="0 0 240 48"
            role="img"
            aria-label="Elevation profile across the fjord"
          >
            <path className="ticks" d="M0 45H240 M0 21h5 M235 21h5" />
            <path ref={profile} />
            <line x1={sample * 2.4} x2={sample * 2.4} y1="7" y2="45" />
          </svg>
          <div className="profile-foot">
            <span>0</span>
            <span>{sectionLength.toFixed(1)} km</span>
          </div>
          {chapter === 1 && status === 'live' && (
            <div className="inspect">
              <label htmlFor="section-sample">
                Survey point <output>{metres} m</output>
              </label>
              <input
                id="section-sample"
                type="range"
                min="0"
                max="100"
                value={sample}
                aria-valuetext={`${((sample / 100) * sectionLength).toFixed(1)} kilometres along section, ${metres} metres elevation`}
                onChange={(e) => setSample(Number(e.target.value))}
              />
              <button
                type="button"
                aria-pressed={ink}
                onClick={() => setInk(!ink)}
              >
                Contour ink <b>{ink ? 'On' : 'Off'}</b>
              </button>
            </div>
          )}
        </div>
        <div className="botany" aria-hidden="true">
          <img src="./archive/birch.webp" alt="" />
          <span>
            Betula nana <em>Lindman, pl. 372</em>
          </span>
        </div>
        <section
          className="career panel"
          inert={chapter !== 2}
          aria-label="Professional experience"
        >
          <div className="caption">
            <i /> Professional passage
          </div>
          <h2>
            Lisbon <em>to</em> Helsinki
          </h2>
          <div className="roles">
            <div>
              <small>2019–2023 · Lisbon</small>
              <h3>Talkdesk</h3>
              <p>Web applications and a shared Storybook design system.</p>
            </div>
            <div>
              <small>2023–2026 · Helsinki</small>
              <h3>Savantiq</h3>
              <p>
                Frontend ownership for a B2B product and Python backend
                development.
              </p>
            </div>
          </div>
        </section>
        <section
          className="contact panel"
          inert={chapter !== 3}
          aria-label="Contact"
        >
          <div className="caption">
            <i /> Kåfjorden · Troms
          </div>
          <h2>
            Beyond the <em>horizon.</em>
          </h2>
          <p>I build software for the things I love to explore.</p>
          <a href="mailto:miguelduarte.contact@gmail.com">
            Get in touch ↗
          </a>{' '}
          <a href="https://github.com/miguelduartedev">GitHub ↗</a>{' '}
          <a href={cv}>CV ↗</a>
        </section>
        <footer>
          <nav aria-label="Atlas acts">
            {stops.map(([id, label], i) => (
              <a
                key={id}
                href={'#' + id}
                aria-label={label}
                aria-current={chapter === i ? 'step' : undefined}
              >
                <span>0{i + 1}</span>
                <b>{label}</b>
              </a>
            ))}
          </nav>
          <a className="advance" href={'#' + stops[(chapter + 1) % 4][0]}>
            {chapter === 3 ? 'Return to atlas ↑' : 'Scroll to explore ↓'}
          </a>
          <div className="utility">
            <button
              disabled={system}
              aria-pressed={still || system}
              onClick={() => setStill(!still)}
            >
              Motion {still || system ? 'off' : 'on'}
            </button>
            <a href="./credits.html">Sources</a>
          </div>
        </footer>
      </div>
    </main>
  )
}
