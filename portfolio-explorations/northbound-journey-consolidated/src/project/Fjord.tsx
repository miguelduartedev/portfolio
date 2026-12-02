import { memo, useLayoutEffect, useRef } from 'react'
import { ChapterScene } from '../ArtworkAttribution'
import Exhibit from './Exhibit'
import './fjord.css'

const features = [
  [
    'Create & publish',
    'Share an interactive map or embed it on another website.',
  ],
  [
    'Export Studio',
    'Export PNG, JPEG, WebP, PDF or PowerPoint. Save an editable project to revisit later.',
  ],
  [
    'Elevation maps',
    'Colour physical maps by elevation and bring out the terrain with shaded relief.',
  ],
  [
    'Data Explorer',
    'Compare countries and explore geographical patterns in statistical data.',
  ],
]
function Fjord({ active }: { active: boolean }) {
  const content = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() =>
      window.dispatchEvent(new Event('fjordlayout')),
    )
    observer.observe(content.current!)
    observer.observe(content.current!.parentElement!)
    return () => observer.disconnect()
  }, [])
  return (
    <>
      <div className="fjord-paint" aria-hidden="true">
        {['distance', 'shore', 'rocks'].map((name) => (
          <picture key={name}>
            <source
              media="(max-width:680px)"
              srcSet={
                import.meta.env.BASE_URL + 'fjord/' + name + '-small.webp'
              }
            />
            <img
              src={import.meta.env.BASE_URL + 'fjord/' + name + '.webp'}
              alt=""
            />
          </picture>
        ))}
      </div>
      <ChapterScene titleId="project-title" active={active} art="fjord">
        <div
          className="fjord-window"
          onFocusCapture={(event) => {
            if (!event.target.matches(':focus-visible')) return
            const pane = event.currentTarget
            const bounds = pane.getBoundingClientRect()
            const target = event.target.getBoundingClientRect()
            const delta =
              target.top < bounds.top
                ? target.top - bounds.top - 5
                : target.bottom > bounds.bottom
                  ? target.bottom - bounds.bottom + 5
                  : 0
            if (!delta) return
            const style = getComputedStyle(pane)
            const start = Number(
              style.getPropertyValue('--fjord-reading-start'),
            )
            const current = parseFloat(
              style.getPropertyValue('--fjord-reading'),
            )
            const maximum = content.current!.offsetHeight - pane.clientHeight
            window.scrollTo({
              top: start + Math.max(0, Math.min(maximum, current + delta)),
              behavior: 'instant',
            })
          }}
        >
          <div className="fjord-layout" ref={content}>
            <div className="fjord-story">
              <p className="eyebrow">
                <i />
                Personal projects
              </p>
              <h2 id="project-title">MapSculpt.</h2>
              <p className="fjord-sub">Create, explore and share maps.</p>
              <p>
                Born from my interest in geography, MapSculpt is a browser-based
                platform for creating custom maps, visualising geographical data
                and exploring the world through cartography.
              </p>
              <p>
                I design, develop and maintain the platform independently,
                combining software engineering, cartography, data visualisation
                and product design.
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
                Visit MapSculpt ↗
              </a>
            </div>
            <Exhibit />
          </div>
        </div>
      </ChapterScene>
    </>
  )
}

export default memo(Fjord)
