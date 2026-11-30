import { useEffect, useRef, useState } from 'react'
import { Mark, Compass, Icon } from './Marks'
import Artwork from './Artwork'
import Project from './Project'
import { plates, cv, imageOf, recordOf } from './plates'

type Panel = 'About' | 'Colophon'
function HelsinkiTime() {
  const [date, setDate] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) setDate(new Date())
    }, 15000)
    const update = () => {
      if (!document.hidden) setDate(new Date())
    }
    document.addEventListener('visibilitychange', update)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
  return (
    <span className="clock">
      <i />
      Helsinki, FI <span className="clock-line" />{' '}
      <time dateTime={date.toISOString()}>
        {new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Europe/Helsinki',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(date)}
      </time>
    </span>
  )
}

function InfoPanel({ panel, close }: { panel: Panel; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
      if (el.open) el.close()
    }
  }, [])
  return (
    <dialog
      className="info-panel"
      aria-labelledby="panel-title"
      ref={dialog}
      onClose={close}
      onClick={(e) => {
        if (e.target === e.currentTarget && e.clientX !== 0) {
          const r = e.currentTarget.getBoundingClientRect()
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            dialog.current?.close()
        }
      }}
    >
      <div className="panel-rail micro">
        <span>Northbound / Field edition</span>
        <button
          autoFocus
          onClick={() => dialog.current?.close()}
          aria-label="Close dialog"
        >
          <Icon name="close" />
        </button>
      </div>
      <h2 id="panel-title">
        {panel === 'About' ? 'About Miguel' : 'Colophon'}
      </h2>
      {panel === 'About' ? (
        <div className="about-content">
          <p className="about-lead">
            Lisbon is where I grew up. Helsinki is where I build.
          </p>
          <p>
            I’m a software engineer working with React, TypeScript and design
            systems. At Talkdesk I built interfaces for a shared design system.
            At Savantiq in Helsinki I took ownership of the frontend and worked
            across the product and its backend.
          </p>
          <p>
            My own projects start with things I want to understand. MapSculpt
            grew out of a fascination with geography. Vokri helps me practise
            Finnish and Swedish.
          </p>
          <a className="solid-link" href={cv} target="_blank" rel="noreferrer">
            Read my CV <Icon name="upRight" size={16} />
          </a>
        </div>
      ) : (
        <>
          <p className="panel-intro">
            Three views of Koli by Eero Järnefelt, from the Finnish National
            Gallery. Each reproduction is released under{' '}
            <a
              href="https://creativecommons.org/publicdomain/zero/1.0/"
              target="_blank"
              rel="noreferrer"
            >
              CC0 1.0
            </a>
            .
          </p>
          <div className="credit-list">
            {plates.map((plate, i) => (
              <div key={plate.id}>
                <img src={imageOf(plate, 800)} alt="" />
                <div>
                  <span className="micro">
                    Plate 0{i + 1} / {plate.year}
                  </span>
                  <h3>{plate.title}</h3>
                  <p>
                    Photograph by {plate.photographer}.{' '}
                    <a href={recordOf(plate)} target="_blank" rel="noreferrer">
                      Museum record ↗
                    </a>{' '}
                    ·{' '}
                    <a href={imageOf(plate)} target="_blank" rel="noreferrer">
                      Full plate ↗
                    </a>
                  </p>
                </div>
              </div>
            ))}
          </div>
          <p className="fineprint">
            The split lens enlarges the paint beside a line study of the same
            detail. The scroll study traces changes in the painting’s luminance.
            The map uses regional boundaries and population data from Statistics
            Finland, adapted under{' '}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noreferrer"
            >
              CC BY 4.0
            </a>
            . The editor capture and export are from Miguel Duarte’s MapSculpt.
          </p>
          <p className="fineprint">
            Typeset in{' '}
            <a href="/fonts/DM-Sans-OFL.txt" target="_blank" rel="noreferrer">
              DM Sans
            </a>{' '}
            and{' '}
            <a
              href="/fonts/Instrument-Serif-OFL.txt"
              target="_blank"
              rel="noreferrer"
            >
              Instrument Serif
            </a>
            , both under the SIL Open Font License.
          </p>
        </>
      )}
    </dialog>
  )
}

export default function App() {
  const [panel, setPanel] = useState<Panel | null>(null)
  const opener = useRef<HTMLButtonElement>(null)
  function openPanel(which: Panel, trigger: HTMLButtonElement) {
    opener.current = trigger
    setPanel(which)
  }
  function closePanel() {
    setPanel(null)
    opener.current?.focus({ preventScroll: true })
  }
  const [reduce, setReduce] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [paused, setPaused] = useState(() => {
    try {
      return localStorage.getItem('field-motion') === 'paused'
    } catch {
      return false
    }
  })
  const hero = useRef<HTMLElement>(null)
  const staticMode = reduce || paused
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduce(mq.matches)
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  useEffect(() => {
    const area = hero.current!
    const sheet = document.querySelector<HTMLElement>('.map-sheet')!
    document.documentElement.classList.toggle('still', staticMode)
    if (staticMode) {
      sheet.style.removeProperty('--map-wash')
      area.style.removeProperty('--trace')
      area.style.removeProperty('--lift')
      return
    }
    let frame = 0
    let visible = true
    const updateVisibility = () =>
      area.classList.toggle('offscreen', !visible || document.hidden)
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        updateVisibility()
      },
      { rootMargin: '-64px 0px 0px' },
    )
    observer.observe(area.querySelector('.art-surface')!)
    const draw = () => {
      frame = 0
      const box = area.getBoundingClientRect()
      const progress = Math.min(
        1,
        Math.max(0, (-box.top + 25) / (box.height * 0.66)),
      )
      const sheetTop = sheet.getBoundingClientRect().top
      const wash = Math.max(
        0,
        Math.min(
          1,
          (window.innerHeight - sheetTop - 30) / (window.innerHeight * 0.35),
        ),
      )
      sheet.style.setProperty('--map-wash', (100 * wash).toFixed(1) + '%')
      area.style.setProperty('--trace', String(progress))
      area.style.setProperty('--lift', -progress * 10 + 'px')
    }
    const request = () => {
      if (!document.hidden && !frame) frame = requestAnimationFrame(draw)
    }
    draw()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    document.addEventListener('visibilitychange', updateVisibility)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      document.removeEventListener('visibilitychange', updateVisibility)
    }
  }, [staticMode])
  useEffect(() => {
    const timer = window.setTimeout(
      () => document.documentElement.classList.add('opened'),
      1000,
    )
    return () => window.clearTimeout(timer)
  }, [])
  function togglePause() {
    const next = !paused
    setPaused(next)
    try {
      localStorage.setItem('field-motion', next ? 'paused' : 'on')
    } catch {
      /* Storage is optional. */
    }
  }
  return (
    <>
      <a className="skip" href="#work">
        Skip to selected work
      </a>
      <header className="masthead">
        <div className="wrap header-inner">
          <a
            className="brand"
            href="#top"
            aria-label="Northbound, Field Edition. Back to the introduction"
          >
            <Mark />
            <span>
              Northbound<span className="brand-period">.</span>
            </span>
          </a>
          <span className="edition-name">Field Edition</span>
          <HelsinkiTime />
          <nav aria-label="Main navigation">
            <a className="nav-link" href="#work">
              Work
            </a>
            <button
              className="nav-link"
              onClick={(e) => openPanel('About', e.currentTarget)}
            >
              About
            </button>
            <a className="cv-link" href={cv} target="_blank" rel="noreferrer">
              View CV <Icon name="upRight" size={14} />
            </a>
          </nav>
        </div>
      </header>
      <main>
        <section className="hero" aria-labelledby="name" ref={hero}>
          <div className="wrap">
            <div className="spread">
              <div className="intro">
                <div className="intro-kicker micro">
                  <i className="edition-dash" />
                  Engineering portfolio <span>/</span> 2026
                </div>
                <h1 id="name" aria-label="Miguel Duarte">
                  <span>Miguel</span>
                  <em>
                    Duarte<span className="name-period">.</span>
                  </em>
                </h1>
                <p className="profession">
                  Software engineer. <em>Curious builder.</em>
                </p>
                <p className="intro-body">
                  From Lisbon, now in Helsinki. I build interactive maps and
                  tools for learning languages.
                </p>
                <a className="solid-link" href="#work">
                  Explore my work <Icon name="down" size={16} />
                </a>
              </div>
              <Artwork />
            </div>
            <div className="field-rail">
              <div className="route">
                <Compass />
                <div className="route-stop">
                  <b>Lisbon</b>
                  <span>38°43′ N</span>
                </div>
                <span className="route-line">
                  <i />
                </span>
                <div className="route-stop">
                  <b>Helsinki</b>
                  <span>60°10′ N</span>
                </div>
              </div>
              <div className="rail-right">
                <button
                  className="motion-control"
                  onClick={togglePause}
                  disabled={reduce}
                  aria-pressed={staticMode}
                  aria-label={
                    reduce
                      ? 'Reduced motion enabled by system'
                      : paused
                        ? 'Resume artwork motion'
                        : 'Pause artwork motion'
                  }
                >
                  <Icon name={staticMode ? 'play' : 'pause'} size={13} />
                  <span>
                    {reduce
                      ? 'Reduced motion'
                      : paused
                        ? 'Motion off'
                        : 'Motion on'}
                  </span>
                </button>
                <span className="rail-divider" />
                <a className="scroll-link micro" href="#work">
                  Scroll <Icon name="down" size={14} />
                </a>
              </div>
            </div>
          </div>
        </section>
        <Project />
      </main>
      <footer className="wrap footer">
        <a className="footer-brand" href="#top">
          <Mark />
          Miguel Duarte
        </a>
        <button
          className="nav-link"
          onClick={(e) => openPanel('Colophon', e.currentTarget)}
        >
          Artwork &amp; colophon
        </button>
        <a className="top-link" href="#top">
          Back to top <Icon name="up" size={14} />
        </a>
      </footer>
      {panel && <InfoPanel panel={panel} close={closePanel} />}
    </>
  )
}
