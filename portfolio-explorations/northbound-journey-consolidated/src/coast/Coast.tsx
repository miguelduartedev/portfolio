import { memo, useState } from 'react'
import { ChapterScene } from '../ArtworkAttribution'
import { ProjectWindow } from '../project/ProjectWindow'
import { useScreenshotLightbox } from '../project/ScreenshotLightbox'
import './coast.css'

const base = import.meta.env.BASE_URL + 'coast/'
const screens = {
  details: 'Mustikkamaa beach details on iOS, with a wave placeholder, a temperature reading and two unreported observations',
  explore: 'SwimCity web Explore map showing temperature readings around Helsinki',
  list: 'SwimCity iOS beach list with temperatures, algae observations and update times',
}
const features = [
  ['Municipal open data', 'City of Helsinki Service Map API'],
  ['Location-aware discovery', 'Nearby beaches and directions'],
  ['Cross-platform development', 'iOS, Android and web'],
  ['Observation handling', 'Data freshness and seasonal availability'],
]

function Screen({ id, primary = false }: { id: keyof typeof screens; primary?: boolean }) {
  const path = base + 'screens/' + id
  const { open, lightbox } = useScreenshotLightbox()
  const alt = screens[id]
  return (
    <>
      <button
        type="button"
        className={'coast-phone ' + (primary ? 'primary' : 'secondary')}
        aria-haspopup="dialog"
        aria-label={'Enlarge ' + alt}
        onClick={event => open(event.currentTarget, {
          src: path + '.webp', width: 1179, height: 2556, alt, label: alt,
        })}
      >
        <img src={path + '-small.webp'} alt={alt} width={1179} height={2556} />
      </button>
      {lightbox}
    </>
  )
}

function Coast({ active }: { active: boolean }) {
  const [secondary, setSecondary] = useState<'explore' | 'list'>('explore')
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
          <div className="coast-links"><a href="https://swimcity-web.vercel.app/" target="_blank" rel="noreferrer">Visit SwimCity</a><a href="https://github.com/miguelduartedev/SwimCity" target="_blank" rel="noreferrer">GitHub</a></div>
        </div>
        <figure className="coast-gallery">
          <div className="coast-phones"><Screen id="details" primary /><Screen id={secondary} /></div>
          <div className="coast-selector" role="group" aria-label="Secondary screenshot">
            {(['explore','list'] as const).map(id => <button key={id} type="button" aria-pressed={secondary === id} onClick={() => setSecondary(id)}>{id === 'explore' ? 'Explore' : 'Beach list'}</button>)}
          </div>
          <figcaption>Captured observations · Photo placeholders.<br/>For discovery. Follow official swimming guidance. <a href={import.meta.env.BASE_URL + 'credits.html#swimcity'} target="_blank" rel="noreferrer">Sources</a></figcaption>
        </figure>
      </ProjectWindow>
    </ChapterScene>
  </>
}
export default memo(Coast)
