import { useState } from 'react'
import data from './data/finland.json'
import { Icon } from './Marks'

const inks = ['#c7ccb7', '#a5b39b', '#809880', '#527663', '#2f5145']
const views = ['Specimen', 'Editor', 'Export'] as const

export default function Project() {
  const [view, setView] = useState<(typeof views)[number]>('Specimen')
  const [regionId, setRegionId] = useState('FI-01')
  const [metric, setMetric] = useState<'density' | 'change'>('density')
  const region = data.regions.find((r) => r.id === regionId)!
  const density = metric === 'density'
  const breaks = density ? [10, 25, 40, 75] : [-10, 0, 10, 20]
  const bins = density
    ? ['<10', '10–<25', '25–<40', '40–<75', '≥75']
    : ['<−10', '−10–<0', '0–<10', '10–<20', '≥20']
  return (
    <section
      className="project"
      id="work"
      aria-labelledby="project-title"
      tabIndex={-1}
    >
      <div className="wrap">
        <div className="project-index micro">
          <span>
            <i className="edition-dash" />
            Selected work
          </span>
          <span>
            Project 01 <i>/</i> Cartography
          </span>
        </div>
        <div className="project-body">
          <article className="project-copy">
            <h2 id="project-title">
              Map<span>Sculpt</span>
            </h2>
            <p className="project-lead">A canvas for making your own maps.</p>
            <p>
              I built MapSculpt to make the maps I wanted to see. Pick a
              geography, colour its regions and add a legend. The finished map
              is yours to export.
            </p>
            <a
              href="https://mapsculpt.net/"
              target="_blank"
              rel="noreferrer"
              className="project-link"
            >
              Open MapSculpt <Icon name="upRight" />
            </a>
            <dl className="project-meta">
              <div>
                <dt>Role</dt>
                <dd>Independent developer</dd>
              </div>
              <div>
                <dt>Medium</dt>
                <dd>Interactive web application</dd>
              </div>
              <div>
                <dt>Specimen</dt>
                <dd>Finland · 19 regions</dd>
              </div>
            </dl>
          </article>
          <div className="project-exhibit">
            <div
              className="exhibit-navigation"
              role="group"
              aria-label="Project view"
            >
              {views.map((v, i) => (
                <button
                  key={v}
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                >
                  <span className="micro">0{i + 1}</span>
                  {v}
                </button>
              ))}
            </div>
            <div className="map-sheet">
              {view === 'Specimen' ? (
                <>
                  <div className="sheet-top micro">
                    <span>
                      MapSculpt <i>/</i> Field specimen
                    </span>
                    <span>FI — 19</span>
                  </div>
                  <div className="chart-body">
                    <div className="map-info">
                      <h3>
                        Finland<span>.</span>
                      </h3>
                      <label htmlFor="metric">Map layer</label>
                      <select
                        id="metric"
                        value={metric}
                        onChange={(e) =>
                          setMetric(e.target.value as typeof metric)
                        }
                      >
                        <option value="density">Population density</option>
                        <option value="change">Population change</option>
                      </select>
                      <p className="metric-date">
                        {density
                          ? '2025 · Residents per km² of land'
                          : '2000–2024 · Percentage change'}
                      </p>
                      <div
                        className="map-legend"
                        aria-label="Map colour legend"
                      >
                        {bins.map((bin, i) => (
                          <span key={bin}>
                            <i style={{ background: inks[i] }} />
                            {bin}
                          </span>
                        ))}
                      </div>
                      <div className="region-info">
                        <label htmlFor="region">Inspect a region</label>
                        <select
                          id="region"
                          value={regionId}
                          onChange={(e) => setRegionId(e.target.value)}
                        >
                          {data.regions.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name}
                            </option>
                          ))}
                        </select>
                        <output aria-live="polite">
                          {density
                            ? region.density
                            : (region.change > 0 ? '+' : '') + region.change}
                          <small>{density ? ' / km²' : ' %'}</small>
                        </output>
                      </div>
                    </div>
                    <svg
                      className="finland"
                      viewBox={data.viewBox}
                      role="img"
                      aria-label={
                        'Map of Finland showing regional ' +
                        (density ? 'population density' : 'population change') +
                        '. Choose a region using the adjacent menu.'
                      }
                    >
                      {data.regions.map((r) => (
                        <path
                          d={r.d}
                          key={r.id}
                          data-region={r.id}
                          style={
                            {
                              '--region-colour':
                                inks[
                                  breaks.filter((b) => r[metric] >= b).length
                                ],
                            } as React.CSSProperties
                          }
                          className={r.id === regionId ? 'active-region' : ''}
                          onClick={() => setRegionId(r.id)}
                        >
                          <title>
                            {r.name} · {r[metric]}
                            {density ? ' residents per km²' : '%'}
                          </title>
                        </path>
                      ))}
                      <path
                        d={region.d}
                        className="region-outline"
                        fill="none"
                        pointerEvents="none"
                      />
                    </svg>
                  </div>
                </>
              ) : (
                <figure className={'product-image ' + view.toLowerCase()}>
                  <img
                    src={
                      view === 'Editor'
                        ? '/maps/mapsculpt-editor.webp'
                        : '/maps/mapsculpt-density.webp'
                    }
                    alt={
                      view === 'Editor'
                        ? 'The actual MapSculpt editor open on the Finnish regional population density map, with styling tools beside the map.'
                        : 'MapSculpt’s exported Finnish population density map with all 19 regions and its original legend.'
                    }
                  />
                  <figcaption>
                    {view === 'Editor'
                      ? 'Live editor capture'
                      : 'Original PNG export'}{' '}
                    <i>·</i> MapSculpt
                  </figcaption>
                </figure>
              )}
            </div>
            <p className="map-credit">
              MapSculpt / Miguel Duarte. Boundaries and StatFin 11ra data
              adapted from Statistics Finland under{' '}
              <a
                href="https://creativecommons.org/licenses/by/4.0/"
                target="_blank"
                rel="noreferrer"
              >
                CC BY 4.0
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
