import { memo, useState } from 'react'
import { ChapterScene } from '../ArtworkAttribution'
import { ProjectWindow } from '../project/ProjectWindow'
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
  const [id, title] = screens[index]
  return (
    <div className="vk-gallery">
      <div className="vk-phones">
        {[-1, 0, 1].map((step) => {
          const [name, desc] = screens[at(step)]
          const img = (
            <img
              key={name}
              src={base + 'screens/' + name + '-small.webp'}
              srcSet={
                base +
                'screens/' +
                name +
                '-small.webp 390w, ' +
                base +
                'screens/' +
                name +
                '.webp 1170w'
              }
              sizes="(max-width:680px) 174px, 210px"
              alt={desc}
              width={390}
              height={844}
            />
          )
          return step === 0 ? (
            <a
              className="vk-phone front"
              key={step}
              href={base + 'screens/' + id + '.webp'}
              target="_blank"
              rel="noreferrer"
              aria-label={'Inspect ' + title + ' at full resolution'}
            >
              {img}
            </a>
          ) : (
            <button
              className={'vk-phone ' + (step < 0 ? 'left' : 'right')}
              key={step}
              onClick={() => setIndex(at(step))}
              aria-label={'Show ' + desc}
            >
              {img}
            </button>
          )
        })}
      </div>
      <div className="vk-controls">
        <button
          onClick={() => setIndex(at(-1))}
          aria-label="Previous app design"
        >
          ‹
        </button>
        <span aria-live="polite">{title}</span>
        <button onClick={() => setIndex(at(1))} aria-label="Next app design">
          ›
        </button>
      </div>
    </div>
  )
}
function Vokri({ active }: { active: boolean }) {
  const [playing, setPlaying] = useState(false)
  return (
    <>
      <div className="vk-environment" aria-hidden="true">
        <div className="vk-paint">
          {['woodland', 'clearing', 'birch'].map((name) => (
            <picture key={name}>
              <source
                media="(max-width:680px)"
                srcSet={base + name + '-small.webp'}
              />
              <img src={base + name + '.webp'} alt="" />
            </picture>
          ))}
        </div>
      </div>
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
