import { narrowProject } from '../journey-assets'
import { memo } from 'react'
import { ChapterScene } from '../ArtworkAttribution'
import { ProjectWindow } from './ProjectWindow'
import Exhibit from './Exhibit'
import './fjord.css'

const features = [
  [
    'Create & publish',
    'Create custom maps, publish them interactively or embed them on other websites.',
  ],
  [
    'Export Studio',
    'Export maps as PNG, JPEG, WebP, PDF or PowerPoint, or save editable projects.',
  ],
  [
    'Elevation maps',
    'Create detailed terrain maps with custom elevation colours and shaded relief.',
  ],
  [
    'Data Explorer',
    'Explore, visualise and compare real-world geographic and statistical data.',
  ],
]
function Fjord({ active, paint }: { active: boolean; paint: boolean }) {
  return (
    <>
      {paint && (
        <div className="fjord-paint" aria-hidden="true">
          {['distance', 'shore', 'rocks'].map((name) => (
            <picture key={name}>
              <source
                media={narrowProject}
                srcSet={
                  import.meta.env.BASE_URL + 'fjord/' + name + '-small.webp'
                }
              />
              <source srcSet={import.meta.env.BASE_URL + 'fjord/' + name + '.webp'} />
              <img alt="" />
            </picture>
          ))}
        </div>
      )}
      <ChapterScene titleId="project-title" active={active} art="fjord">
        <ProjectWindow name="fjord">
          <div className="fjord-story">
            <p className="eyebrow">
              <i />
              Personal projects
            </p>
            <h2 id="project-title">MapSculpt.</h2>
            <p className="fjord-sub">Create, explore and share maps.</p>
            <p>
              Born from my interest in geography, MapSculpt is a multilingual web
              platform for creating custom maps, visualising geographical data and
              exploring the world through cartography.
            </p>
            <p>
              Designed, developed and maintained independently, it offers over 100
              interactive map editors, advanced export tools, interactive map
              publishing and geographic data exploration, with a growing audience
              of 5,000 monthly visitors.
            </p>
            <dl>
              {features.map(([title, copy]) => (
                <div key={title}>
                  <dt>{title}</dt>
                  <dd>{copy}</dd>
                </div>
              ))}
            </dl>
            <a
              className="fjord-product"
              href="https://mapsculpt.net/"
              target="_blank"
              rel="noreferrer"
            >
              Visit MapSculpt
            </a>
          </div>
          <Exhibit />
        </ProjectWindow>
      </ChapterScene>
    </>
  )
}

export default memo(Fjord)
