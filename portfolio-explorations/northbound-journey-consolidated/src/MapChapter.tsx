import { useState } from 'react'
import data from './data/finland.json'
const inks = ['#dae0c7', '#bdcbae', '#90ad99', '#608c7d', '#3f7164']
export default function MapChapter({ active }: { active: boolean }) {
  const [id, setId] = useState('FI-01')
  const region = data.regions.find((r) => r.id === id)!
  return (
    <section
      className="map-chapter"
      aria-labelledby="map-title"
      inert={!active}
    >
      <div className="chart-grid" />
      <div className="map-title">
        <p className="eyebrow">
          <i />
          Selected work · Cartography
          <i />
        </p>
        <h2 id="map-title">
          Map<em>Sculpt</em>
        </h2>
        <p>My studio for making maps, one region at a time.</p>
      </div>
      <svg
        className="chart"
        viewBox={data.viewBox}
        role="img"
        aria-label="Population density in Finland’s 19 regions. Choose a region using the adjacent menu."
      >
        {data.regions.map((r) => (
          <path
            key={r.id}
            d={r.d}
            onClick={() => setId(r.id)}
            fill={inks[[10, 25, 40, 75].filter((t) => r.density >= t).length]}
            className={r.id === id ? 'selected' : ''}
          >
            <title>
              {r.name} · {r.density} residents/km²
            </title>
          </path>
        ))}
      </svg>
      <div className="map-data">
        <div>
          <label className="micro" htmlFor="region">
            Finland · 19 regions
          </label>
          <select
            id="region"
            value={id}
            onChange={(e) => setId(e.target.value)}
          >
            {data.regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <span className="micro">Density · 2025</span>
          <output aria-live="polite">
            {region.density} <small>people/km²</small>
          </output>
        </div>
      </div>
      <div className="map-actions">
        <a href="https://mapsculpt.net/" target="_blank" rel="noreferrer">
          Open MapSculpt ↗
        </a>
        <a href={import.meta.env.BASE_URL + 'maps/mapsculpt-density.webp'} target="_blank" rel="noreferrer">
          View map export ↗
        </a>
      </div>
    </section>
  )
}
