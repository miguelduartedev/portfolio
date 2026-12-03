import { narrowProject, vokriPortrait, vokriScreenSizes } from '../journey-assets'
import { memo, useState } from 'react'
import { ChapterScene } from '../ArtworkAttribution'
import { ProjectWindow } from '../project/ProjectWindow'
import { useScreenshotLightbox } from '../project/ScreenshotLightbox'
import { ScreenshotPager } from '../project/ScreenshotPager'
import { Challenge } from './Challenge'
import './vokri.css'

const base = import.meta.env.BASE_URL + 'vokri/'
const screens = [
  ['course', 'Finnish course'],
  ['home', 'Home with daily goals'],
  ['history', 'Learning-time history'],
  ['swedish', 'Swedish vocabulary introduction'],
  ['sentence', 'Swedish sentence builder'],
  ['cards', 'Cards — Discover'],
  ['dark', 'Home in dark appearance'],
] as const
const features = [
  ['Structured learning', 'Lessons, grammar and practical exercises.'],
  ['Vocabulary practice', 'Flashcards, collections and spaced repetition.'],
  ['Offline-first', 'Study locally with SQLite persistence.'],
  ['Learning progress', 'Daily goals and a record of study time.'],
]
function Gallery() {
  const [index, setIndex] = useState(1)
  const at = (step: number) => (index + step + screens.length) % screens.length
  const [, title] = screens[index]
  const { open, lightbox } = useScreenshotLightbox()
  return (
    <div className="vk-gallery">
      <div className="vk-phones">
        {[-1, 0, 1].map((step) => {
          const [name, desc] = screens[at(step)]
          const position = step === 0 ? 'front' : step < 0 ? 'left' : 'right'
          const src = base + 'screens/' + name
          return (
            <button
              type="button"
              className={'vk-phone ' + position}
              key={step}
              aria-haspopup="dialog"
              aria-label={'Enlarge screenshot: ' + desc}
              onClick={(event) => open(event.currentTarget, {
                src: src + '.webp',
                alt: desc,
                label: 'Vokri screenshot: ' + desc,
                width: 1170,
                height: 2532,
              })}
            >
              <img
                key={name}
                srcSet={src + '-small.webp 390w, ' + src + '.webp 1170w'}
                sizes={vokriScreenSizes}
                alt={desc}
                width={390}
                height={844}
              />
            </button>
          )
        })}
      </div>
      <ScreenshotPager title={title} onStep={step => setIndex(at(step))} />
      {lightbox}
    </div>
  )
}
function Vokri({ active, paint }: { active: boolean; paint: boolean }) {
  const [playing, setPlaying] = useState(false)
  return (
    <>
      {paint && (
        <div className="vk-environment" aria-hidden="true">
          <div className="vk-paint">
            {['woodland', 'clearing', 'birch'].map((name) => (
              <picture key={name}>
                <source media={vokriPortrait} srcSet={base + name + '-portrait.webp'} />
                <source
                  media={narrowProject}
                  srcSet={base + name + '-small.webp'}
                />
                <source srcSet={base + name + '.webp'} />
                <img alt="" />
              </picture>
            ))}
          </div>
        </div>
      )}
      <ChapterScene titleId="vokri-title" active={active} art="clearing">
        <ProjectWindow name="vokri">
          <div className="vk-story">
            <p className="eyebrow">
              <i />
              Personal projects
            </p>
            <h2 id="vokri-title">Vokri.</h2>
            <p className="vk-sub">A little progress every day.</p>
            <p>
              I built Vokri to support my own studies of Finnish and Swedish. It
              combines structured lessons, vocabulary practice, spaced
              repetition and grammar references in an offline-first mobile
              application.
            </p>
            <p>
              Designed and developed independently, Vokri brings together my
              interest in languages, mobile development and thoughtful digital
              experiences.
            </p>
            <dl>
              {features.map(([heading, copy]) => (
                <div key={heading}>
                  <dt>{heading}</dt>
                  <dd>{copy}</dd>
                </div>
              ))}
            </dl>
            <div className="project-links">
              <a href="https://github.com/miguelduartedev/vokri" target="_blank" rel="noreferrer">GitHub</a>
            </div>
          </div>
          <section
            className="vk-exhibit"
            aria-label="Vokri design showcase and vocabulary sample"
          >
            <button
              className="vk-switch"
              aria-expanded={playing}
              aria-controls="vokri-exercise"
              onClick={() => setPlaying(!playing)}
            >
              {playing ? 'Back to app designs' : 'Try your Finnish'}
            </button>
            <div className="vk-display">
              <div className="vk-view" inert={playing} data-visible={!playing}>
                <Gallery />
              </div>
              <div
                className="vk-view"
                id="vokri-exercise"
                inert={!playing}
                data-visible={playing}
              >
                <Challenge />
              </div>
            </div>
          </section>
        </ProjectWindow>
      </ChapterScene>
    </>
  )
}
export default memo(Vokri)
