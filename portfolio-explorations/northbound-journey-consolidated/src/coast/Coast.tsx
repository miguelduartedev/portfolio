import { narrowProject } from '../journey-assets'
import { memo, useState } from 'react'
import { ChapterScene } from '../ArtworkAttribution'
import SourcePopover, { ccBy, SourceLink } from '../SourcePopover'
import { ProjectWindow } from '../project/ProjectWindow'
import { useScreenshotLightbox } from '../project/ScreenshotLightbox'
import { ScreenshotPager } from '../project/ScreenshotPager'
import './coast.css'

const base = import.meta.env.BASE_URL + 'coast/'
const screens = {
  details: { title: 'Mustikkamaa', description: 'Mustikkamaa on SwimCity, with sample swimming conditions' },
  explore: { title: 'Explore', description: 'SwimCity iOS map with sample summer water temperatures around Helsinki' },
  list: { title: 'Beach list', description: 'SwimCity beach list with example temperatures, algae observations and update times' },
} as const
const screenIds = ['details', 'explore', 'list'] as const
const appUrl = 'https://swimcity-web.vercel.app/'

const features = [
  ['Municipal open data', 'City of Helsinki Service Map API'],
  ['Location-aware discovery', 'Nearby beaches and directions'],
  ['Cross-platform development', 'iOS, Android and web'],
  ['Observation handling', 'Data freshness and seasonal availability'],
]

function Sources() {
  return (
    <SourcePopover label="Sources" className="coast-sources">
      Data administrator: <SourceLink href="https://www.hel.fi/palvelukarttaws/restpages/index_en.html">City of Helsinki Service Map</SourceLink>
      {' · '}<SourceLink href={ccBy}>CC BY 4.0</SourceLink>
      <br />
      <SourceLink href="https://commons.wikimedia.org/wiki/File:Lifebuoy_at_Mustikkamaa_beach.jpg">JIP</SourceLink>
      {' · '}<SourceLink href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</SourceLink>
      {' · '}<a href={base + 'mustikkamaa-adapted.jpg'} download>Adapted photo</a>
      <br />
      City of Helsinki photos · <SourceLink href={ccBy}>CC BY 4.0</SourceLink>
      <br />
      <SourceLink href="https://palvelukartta.hel.fi/en/unit/40142">KopterCam</SourceLink>
      {' · '}<SourceLink href="https://palvelukartta.hel.fi/en/unit/40258">Jani Karlsson</SourceLink>
      {' · '}<SourceLink href="https://palvelukartta.hel.fi/en/unit/41960">Aki Rask</SourceLink>
      <br />Adapted photos · Sample conditions
    </SourcePopover>
  )
}

function Gallery() {
  const [index, setIndex] = useState(0)
  const selected = screenIds[index]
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
              aria-label={'Enlarge ' + title + ' screenshot' + ' with sample conditions'}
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
        <ScreenshotPager
          title={screens[selected].title}
          onStep={step => setIndex(current => (current + step + screenIds.length) % screenIds.length)}
        />
        <Sources />
      </div>
      {lightbox}
    </section>
  )
}

function Coast({ active, paint }: { active: boolean; paint: boolean }) {
  return <>
    {paint && (
      <div className="coast-paint" aria-hidden="true">
        {['distance', 'cliff', 'shore'].map(layer => <picture key={layer}>
          <source media={narrowProject} srcSet={base + layer + '-small.webp'} />
          <source srcSet={base + layer + '.webp'} />
          <img alt="" />
        </picture>)}
      </div>
    )}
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
