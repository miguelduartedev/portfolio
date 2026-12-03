import { memo, useEffect, useRef, useState } from 'react'
import { ChapterScene } from '../ArtworkAttribution'
import { ProjectWindow } from '../project/ProjectWindow'
import { useScreenshotLightbox } from '../project/ScreenshotLightbox'
import './coast.css'

const base = import.meta.env.BASE_URL + 'coast/'
const screens = {
  details: { title: 'Mustikkamaa', description: 'Mustikkamaa on SwimCity, with sample swimming conditions' },
  explore: { title: 'Explore', description: 'SwimCity iOS map of water temperatures around Helsinki' },
  list: { title: 'Beach list', description: 'SwimCity beach list with example temperatures, algae observations and update times' },
} as const
const screenIds = ['details', 'explore', 'list'] as const
type ScreenId = (typeof screenIds)[number]
const appUrl = 'https://swimcity-web.vercel.app/'

const features = [
  ['Municipal open data', 'City of Helsinki Service Map API'],
  ['Location-aware discovery', 'Nearby beaches and directions'],
  ['Cross-platform development', 'iOS, Android and web'],
  ['Observation handling', 'Data freshness and seasonal availability'],
]

function Sources() {
  const box = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const pinned = useRef(false)

  function dismiss() {
    pinned.current = false
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const listeners = new AbortController()
    const { signal } = listeners
    document.addEventListener('pointerdown', event => {
      if (!box.current?.contains(event.target as Node)) dismiss()
    }, { signal })
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return
      if (box.current?.contains(document.activeElement) && document.activeElement !== trigger.current) {
        trigger.current?.focus({ preventScroll: true })
      }
      dismiss()
    }, { signal })
    return () => listeners.abort()
  }, [open])

  return (
    <div
      className="coast-sources"
      ref={box}
      onPointerEnter={event => {
        if (event.pointerType === 'mouse') setOpen(true)
      }}
      onPointerLeave={() => {
        if (!pinned.current && !box.current?.querySelector(':focus-visible')) dismiss()
      }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) dismiss()
      }}
    >
      <button
        type="button"
        ref={trigger}
        aria-expanded={open}
        aria-controls="swimcity-sources"
        onFocus={event => {
          if (event.currentTarget.matches(':focus-visible')) setOpen(true)
        }}
        onClick={() => {
          if (pinned.current) dismiss()
          else {
            pinned.current = true
            setOpen(true)
          }
        }}
      >
        Sources
      </button>
      <div className="coast-source-panel" id="swimcity-sources" hidden={!open}>
        <div>
          <a href="https://www.hel.fi/palvelukarttaws/restpages/index_en.html" target="_blank" rel="noreferrer">City of Helsinki Service Map</a> · CC BY 4.0
          <br />
          <a href={import.meta.env.BASE_URL + 'credits.html#swimcity'} target="_blank" rel="noreferrer">Photos · JIP, KopterCam, Jani Karlsson and Aki Rask</a>
        </div>
      </div>
    </div>
  )
}

function Gallery() {
  const [selected, setSelected] = useState<ScreenId>('details')
  const { open, lightbox } = useScreenshotLightbox()
  const positions = selected === 'explore'
    ? { details: 'left', explore: 'front', list: 'right' }
    : selected === 'list'
      ? { details: 'right', explore: 'left', list: 'front' }
      : { details: 'front', explore: 'left', list: 'right' }

  return (
    <section className="coast-gallery" aria-label="SwimCity app screenshots">
      <a className="coast-gallery-cta" href={appUrl} target="_blank" rel="noreferrer">
        Explore Helsinki beaches
      </a>
      <div className="coast-phones">
        {screenIds.map(id => {
          const { title, description } = screens[id]
          const path = base + 'screens/' + id
          return (
            <button
              key={id}
              type="button"
              className={'coast-phone ' + positions[id]}
              aria-haspopup="dialog"
              aria-label={'Enlarge ' + title + ' screenshot' + (id === 'explore' ? '' : ' with sample conditions')}
              onClick={event => open(event.currentTarget, {
                src: path + '.webp', width: 1179, height: 2556, alt: description, label: description,
              })}
            >
              <img src={path + '-small.webp'} alt={description} width={1179} height={2556} />
            </button>
          )
        })}
      </div>
      <div className="coast-gallery-controls">
        <div className="coast-selector" role="group" aria-label="Featured screenshot">
          {screenIds.map(id => (
            <button key={id} type="button" aria-pressed={selected === id} onClick={() => setSelected(id)}>
              {screens[id].title}
            </button>
          ))}
        </div>
        <Sources />
      </div>
      {lightbox}
    </section>
  )
}

function Coast({ active }: { active: boolean }) {
  return <>
    <div className="coast-paint" aria-hidden="true">
      {['distance', 'cliff', 'shore'].map(layer => <picture key={layer}>
        <source media="(max-width:680px)" srcSet={base + layer + '-small.webp'} />
        <img src={base + layer + '.webp'} alt="" />
      </picture>)}
    </div>
    <ChapterScene titleId="swimcity-title" active={active} art="coast">
      <ProjectWindow name="swimcity">
        <div className="coast-story">
          <p className="eyebrow"><i />Personal projects</p>
          <h2 id="swimcity-title">SwimCity.</h2>
          <p className="coast-sub">Find your next swimming spot.</p>
          <p>I built SwimCity to find beaches around Helsinki, check water temperatures and see when algae was last reported.</p>
          <p>It brings the city’s open data into one place, with native maps on mobile, Leaflet on the web and directions from your location.</p>
          <dl>{features.map(([heading, detail]) => <div key={heading}><dt>{heading}</dt><dd>{detail}</dd></div>)}</dl>
          <p className="coast-stack">React Native · Expo · TypeScript · TanStack Query · Zustand</p>
          <div className="coast-links"><a href={appUrl} target="_blank" rel="noreferrer">Visit SwimCity</a><a href="https://github.com/miguelduartedev/SwimCity" target="_blank" rel="noreferrer">GitHub</a></div>
        </div>
        <Gallery />
      </ProjectWindow>
    </ChapterScene>
  </>
}
export default memo(Coast)
