import { useState } from 'react'
import data from './data/finland.json'
import './atlas.css'

const bins = [
  { min: 0, label: '<10', color: '#c4ceb5' },
  { min: 10, label: '10–<25', color: '#9eaf92' },
  { min: 25, label: '25–<40', color: '#78957c' },
  { min: 40, label: '40–<75', color: '#537b68' },
  { min: 75, label: '75+', color: '#315d50' },
]

export default function MapChapter({ active }: { active: boolean }) {
  const [id, setId] = useState('FI-01')
  const region = data.regions.find((item) => item.id === id)!

  return (
    <section
      className="map-chapter lake-atlas"
      aria-labelledby="map-title"
      inert={!active}
    >
      <article className="atlas-paper">
        <div className="atlas-imprint">
          <h2 id="map-title">MapSculpt</h2>
          <span>Regional atlas · 2025</span>
        </div>
        <div className="atlas-survey">
          <div className="atlas-cartouche">
            <h3>
              Finland<span lang="fi">Suomi</span>
            </h3>
            <p>Population density</p>
          </div>
          <svg
            className="chart"
            viewBox={data.viewBox}
            role="img"
            aria-label="Population density in Finland’s 19 regions. Use the region menu to select a region."
          >
            {data.regions.map((item) => {
              const bin =
                bins[
                  bins.filter((level) => item.density >= level.min).length - 1
                ]
              return (
                <path
                  key={item.id}
                  d={item.d}
                  fill={bin.color}
                  className={item.id === id ? 'selected' : ''}
                  onClick={() => setId(item.id)}
                >
                  <title>
                    {item.name} · {item.density} people/km²
                  </title>
                </path>
              )
            })}
          </svg>
          <div className="atlas-north" aria-label="North">
            <span>N</span>
            <svg aria-hidden="true" viewBox="0 0 22 35">
              <path
                d="M11 1 19 30 11 23 3 30Z"
                fill="none"
                stroke="currentColor"
              />
              <path d="M11 1v22l-8 7Z" fill="currentColor" />
            </svg>
          </div>
          <div className="atlas-reading">
            <label htmlFor="region">
              Region <span>{region.id}</span>
            </label>
            <select
              id="region"
              value={id}
              onChange={(event) => setId(event.target.value)}
            >
              {data.regions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            <output htmlFor="region" aria-live="polite">
              {region.density} <small>people/km²</small>
            </output>
          </div>
        </div>
        <div
          className="atlas-legend"
          aria-label="Population density scale in residents per square kilometre"
        >
          {bins.map((bin) => (
            <span key={bin.min}>
              <i style={{ background: bin.color }} />
              {bin.label}
            </span>
          ))}
          <span className="atlas-legend-selected">
            <i />
            Selected
          </span>
        </div>
        <div className="atlas-colophon">
          <a href="https://pxdata.stat.fi/PxWeb/pxweb/en/StatFin/StatFin__vaerak/11ra.px/">
            Statistics Finland · 11ra
          </a>
          <a
            href="maps/mapsculpt-density.webp"
            target="_blank"
            rel="noreferrer"
          >
            Map export ↗
          </a>
          <a href="https://mapsculpt.net/" target="_blank" rel="noreferrer">
            Open MapSculpt ↗
          </a>
        </div>
      </article>
    </section>
  )
}
