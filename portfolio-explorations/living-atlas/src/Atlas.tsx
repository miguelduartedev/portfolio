import { useRef, useState, useEffect, useLayoutEffect } from 'react'
import regions from './regions.json'
import { Geography, routeKilometres } from './Geography'
import { coordinate } from './atlas-instruments'
import { radians } from './projection'

const ids = ['world', 'work', 'experience']
const plates = ['The World', 'A Cartographer’s Workshop', 'Two Points on a Map']
const cv = 'https://flowcv.com/resume/ufj2gfikvl'
const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n))
const smooth = (from: number, to: number, n: number) => {
  const t = clamp((n - from) / (to - from), 0, 1)
  return t * t * (3 - 2 * t)
}

function Compass() {
  return (
    <svg className="compass" viewBox="0 0 40 40" aria-hidden="true">
      <circle
        cx="20"
        cy="20"
        r="15"
        fill="none"
        stroke="currentColor"
        strokeWidth=".85"
      />
      <path
        d="m20 1 3.1 15.9L39 20l-15.9 3.1L20 39l-3.1-15.9L1 20l15.9-3.1Z"
        fill="currentColor"
      />
      <path d="m20 5 0 15 2.1-2.1Z M20 20 5 20l12.1 2.1Z" fill="#f4efdf" />
    </svg>
  )
}

export function Atlas() {
  const stage = useRef<HTMLDivElement>(null),
    road = useRef<HTMLElement>(null),
    canvas = useRef<HTMLCanvasElement>(null)
  const viewIndex = useRef<HTMLDivElement>(null)
  const camera = useRef({ yaw: 0, pitch: 0 }),
    engine = useRef<Geography | null>(null),
    invalidate = useRef(() => {})
  const drag = useRef<{
    x: number
    y: number
    yaw: number
    pitch: number
    moved: boolean
  } | null>(null)
  const [chapter, setChapter] = useState(0),
    [selected, setSelected] = useState('FI-01'),
    [auto, setAuto] = useState(false)
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [fallback, setFallback] = useState(false)
  const region = regions.find((r) => r.id === selected)!
  const controls = useRef({ selected, auto, reduced })
  useEffect(() => {
    const q = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => {
      setReduced(q.matches)
      if (q.matches) setAuto(false)
    }
    q.addEventListener('change', change)
    return () => q.removeEventListener('change', change)
  }, [])
  useLayoutEffect(() => {
    const c = canvas.current!,
      s = stage.current!,
      r = road.current!
    try {
      engine.current = new Geography(c)
    } catch {
      setFallback(true)
    }
    let frame = 0,
      last = 0
    function draw(now: number) {
      frame = 0
      if (document.hidden) return
      const raw = clamp(
        (2 * scrollY) / Math.max(1, r.offsetHeight - s.clientHeight),
        0,
        2,
      )
      const { reduced, auto, selected } = controls.current
      const p = reduced ? Math.round(raw) : raw
      setChapter(Math.round(p))
      if (p > 0 && auto) setAuto(false)
      const rotating = auto && !reduced && !drag.current && p === 0
      if (rotating && last)
        camera.current.yaw =
          ((camera.current.yaw + Math.min(now - last, 120) * 0.0025 + 540) %
            360) -
          180
      last = rotating ? now : 0
      s.style.setProperty('--world', String(1 - smooth(0.035, 0.38, p)))
      s.style.setProperty(
        '--work',
        String(smooth(0.6, 0.9, p) * (1 - smooth(1.08, 1.4, p))),
      )
      s.style.setProperty('--experience', String(smooth(1.55, 1.9, p)))
      try {
        const view = engine.current?.render(
          p,
          camera.current.yaw,
          camera.current.pitch,
          selected,
        )
        const index = viewIndex.current
        if (view && index && p < 0.38) {
          index.style.setProperty(
            '--index-x',
            view.x + view.globeRadius + 28 + 37 * p + 'px',
          )
          index.style.setProperty('--index-y', view.y - 18 - 50 * p + 'px')
          const longitude = ((((view.lon / radians + 180) % 360) + 360) % 360) - 180
          const coordinates =
            coordinate(view.lat / radians, 'S', 'N', 1) +
            ' / ' +
            coordinate(longitude, 'W', 'E', 1)
          const label = index.lastElementChild
          if (label && label.textContent !== coordinates) label.textContent = coordinates
        }
      } catch {
        engine.current?.destroy()
        engine.current = null
        setFallback(true)
      }
      if (rotating) request()
    }
    function request() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(draw)
    }
    const lost = () => {
      engine.current?.destroy()
      engine.current = null
      setAuto(false)
      setFallback(true)
    }
    c.addEventListener('webglcontextlost', lost)
    invalidate.current = request
    const id = location.hash.slice(1)
    if (ids.includes(id)) document.getElementById(id)?.scrollIntoView()
    draw(performance.now())
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    document.addEventListener('visibilitychange', request)
    let active = true
    void document.fonts.ready.then(() => {
      if (active) request()
    })
    return () => {
      active = false
      c.removeEventListener('webglcontextlost', lost)
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      document.removeEventListener('visibilitychange', request)
      engine.current?.destroy()
      engine.current = null
    }
  }, [])
  useLayoutEffect(() => {
    controls.current = { selected, auto, reduced }
    invalidate.current()
  }, [selected, auto, reduced])
  function rotate(yaw: number, pitch: number) {
    setAuto(false)
    camera.current = {
      yaw: ((((yaw + 180) % 360) + 360) % 360) - 180,
      pitch: clamp(pitch, -65, 65),
    }
    invalidate.current()
  }
  return (
    <main ref={road} className="atlas-road">
      {ids.map((id, i) => (
        <span key={id} className={'anchor stop' + i} id={id} tabIndex={-1} />
      ))}
      <div ref={stage} className="stage" data-chapter={chapter}>
        <a className="skip" href="#work">
          Skip to selected work
        </a>
        <div className="paper" aria-hidden="true" />
        <header>
          <a className="ident" href="#world">
            <Compass />
            <span>Miguel Duarte</span>
          </a>
          <nav aria-label="Portfolio">
            <a href="#work">Work</a>
            <a href="#experience">Experience</a>
            <a className="cv" href={cv}>
              CV <span>↗</span>
            </a>
          </nav>
        </header>
        <div className="world-name" aria-hidden={chapter !== 0}>
          <span className="small running">
            <i />
            Terrestrial studies
            <i />
          </span>
          <h1>Miguel Duarte</h1>
        </div>
        {fallback && (
          <picture>
            <source
              media="(max-width:700px)"
              srcSet={'./stills/' + ids[chapter] + '-mobile.webp'}
            />
            <img
              className="static-geo"
              src={'./stills/' + ids[chapter] + '.webp'}
              alt="Static geographic composition"
            />
          </picture>
        )}
        <canvas
          ref={canvas}
          className="geography"
          hidden={fallback}
          tabIndex={chapter === 0 ? 0 : -1}
          aria-label="Interactive geographic globe and atlas. Use arrow keys to rotate the globe and Home to reset."
          onKeyDown={(e) => {
            if (chapter !== 0) return
            let { yaw, pitch } = camera.current
            switch (e.key) {
              case 'ArrowLeft':
                yaw -= 15
                break
              case 'ArrowRight':
                yaw += 15
                break
              case 'ArrowUp':
                pitch += 10
                break
              case 'ArrowDown':
                pitch -= 10
                break
              case 'Home':
                yaw = pitch = 0
                break
              default:
                return
            }
            e.preventDefault()
            rotate(yaw, pitch)
          }}
          onPointerDown={(e) => {
            if (chapter === 2 || e.button !== 0) return
            drag.current = {
              x: e.clientX,
              y: e.clientY,
              ...camera.current,
              moved: false,
            }
            e.currentTarget.setPointerCapture(e.pointerId)
            setAuto(false)
          }}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d) return
            const dx = e.clientX - d.x,
              dy = e.clientY - d.y
            if (Math.hypot(dx, dy) > 4) d.moved = true
            if (chapter === 0 && d.moved)
              rotate(d.yaw - dx * 0.32, d.pitch + dy * 0.22)
          }}
          onPointerCancel={() => {
            drag.current = null
          }}
          onLostPointerCapture={() => {
            drag.current = null
          }}
          onPointerUp={(e) => {
            const d = drag.current
            if (d && !d.moved && chapter === 1) {
              const id = engine.current?.hit(e.clientX, e.clientY)
              if (id) setSelected(id)
            }
            drag.current = null
          }}
        />
        {!fallback && (
          <div ref={viewIndex} className="view-index" aria-hidden="true">
            <span>View centre</span>
            <span />
          </div>
        )}
        <section
          className="world-ink chapter-panel"
          inert={chapter !== 0}
          aria-label="The World"
        >
          <div className="identity-note">
            <span className="small">
              <b>01</b> / The World
            </span>
            <h2>
              Software <br />
              engineer<span>.</span>
            </h2>
            <p>
              From Lisbon. <br />
              Based in Helsinki.
            </p>
          </div>
          <figure className="archive">
            <img
              src="./archive/cassini-detail.webp"
              alt="Engraved detail from Giovanni Maria Cassini’s terrestrial globe gores"
            />
            <figcaption>
              <span className="small">Archival study · 1790</span>
              <br />
              G. M. Cassini, Rome
            </figcaption>
          </figure>
          {!fallback && (
            <div className="globe-tools">
              <span>Drag to rotate</span>
              <button
                onClick={() => rotate(0, 0)}
                aria-label="Reset globe orientation"
                title="Reset globe orientation"
              >
                ↺
              </button>
              {!reduced && (
                <button aria-pressed={auto} onClick={() => setAuto(!auto)}>
                  {auto ? 'Pause' : 'Spin'}
                </button>
              )}
            </div>
          )}
        </section>
        <section
          className="work-ink chapter-panel"
          inert={chapter !== 1}
          aria-labelledby="work-title"
        >
          <div className="work-note">
            <span className="small">
              <b>02</b> / A cartographer’s workshop
            </span>
            <h2 id="work-title">MapSculpt</h2>
            <p>
              My map-making studio for colouring regions, visualising data and
              exporting finished maps.
            </p>
            <a className="under" href="https://mapsculpt.net/">
              Open MapSculpt ↗
            </a>
          </div>
          <div className="specimen">
            <div className="small">Regional atlas · 2025</div>
            <h3>
              Finland <em lang="fi">Suomi</em>
            </h3>
            <div className="datum">
              <label htmlFor="region">
                Region <span>{region.id}</span>
              </label>
              <select
                id="region"
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
              >
                {regions.map((r) => (
                  <option value={r.id} key={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              <output aria-live="polite">
                {region.density} <small>people / km²</small>
              </output>
            </div>
            <div
              className="key"
              role="img"
              aria-label="Population density in people per square kilometre, from light to dark: under 10, 10 to below 25, 25 to below 40, 40 to below 75, and 75 or more."
            >
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="key-label" aria-hidden="true">
              <span>&lt;10</span>
              <span>10–&lt;25</span>
              <span>25–&lt;40</span>
              <span>40–&lt;75</span>
              <span>75+</span>
            </div>
            <p className="sources">
              <a href="https://pxdata.stat.fi/PxWeb/pxweb/en/StatFin/StatFin__vaerak/11ra.px/">
                StatFin 11ra
              </a>{' '}
              · <a href="./mapsculpt-density.webp">Map export ↗</a>
            </p>
          </div>
        </section>
        <section
          className="route-ink chapter-panel"
          inert={chapter !== 2}
          aria-labelledby="route-title"
        >
          <div className="route-title">
            <span className="small">
              <b>03</b> / Two points on a map
            </span>
            <h2 id="route-title">
              Lisbon <em>to</em> Helsinki
            </h2>
            <p className="route-legend">
              <i /> Great-circle distance ·{' '}
              {Math.round(routeKilometres).toLocaleString('en-US')} km
            </p>
          </div>
          <div className="career">
            <article>
              <span className="small">Lisbon · 2019–2023</span>
              <h3>Talkdesk</h3>
              <p>
                Frontend engineering for web applications and a shared Storybook
                design system.
              </p>
            </article>
            <article>
              <span className="small">Helsinki · 2023–2026</span>
              <h3>Savantiq</h3>
              <p>
                Led frontend development for a B2B product and contributed to
                its Python backend.
              </p>
            </article>
            <div className="reach">
              <a href={cv}>Full CV ↗</a>
              <a href="mailto:miguelduarte.contact@gmail.com">Get in touch ↗</a>
            </div>
          </div>
        </section>
        <footer>
          <nav aria-label="Atlas chapters">
            {ids.map((id, i) => (
              <a
                key={id}
                href={'#' + id}
                aria-current={chapter === i ? 'step' : undefined}
                aria-label={plates[i]}
              >
                {['I', 'II', 'III'][i]}
              </a>
            ))}
          </nav>
          <a className="travel" href={'#' + ids[(chapter + 1) % 3]}>
            {chapter === 0
              ? 'Scroll to unfold ↓'
              : chapter === 1
                ? 'Lisbon to Helsinki ↓'
                : 'Return to the world ↑'}
          </a>
          <a href="./credits.html">Sources ↗</a>
        </footer>
      </div>
    </main>
  )
}
