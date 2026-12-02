import { lazy, Suspense, useState, type KeyboardEvent } from 'react'
import EditorPlate from './EditorPlate'

const indicator = 'https://data.worldbank.org/indicator/NY.GDP.PCAP.CD'
const Explorer = lazy(() =>
  import('./Explorer').catch(() => ({
    default: () => (
      <p>
        The statistical map could not load.{' '}
        <a href={indicator}>View the World Bank indicator</a>.
      </p>
    ),
  })),
)
const tabs = ['Map Editor', 'Elevation', 'Data Explorer'] as const
const features = [
  ['Custom choropleth maps', 'Colour regions, visualise data and create publication-ready maps.'],
  ['Terrain and relief maps', 'Explore elevation through custom colours and shaded relief.'],
  ['Geographic data exploration', 'Discover, visualise and compare real-world statistics.'],
] as const
const base = import.meta.env.BASE_URL + 'fjord/'

export default function Exhibit() {
  const [tab, setTab] = useState(0)
  const [country, setCountry] = useState('FI')
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    document.getElementById('plate-tab-' + next)?.focus({ preventScroll: true })
    setTab(next)
  }
  return (
    <section className="specimen" aria-label="MapSculpt exhibit">
      <div
        className="specimen-modes"
        role="tablist"
        aria-label="MapSculpt capabilities"
      >
        {tabs.map((name, i) => (
          <button
            key={name}
            id={'plate-tab-' + i}
            role="tab"
            aria-selected={tab === i}
            aria-controls={'plate-' + i}
            tabIndex={tab === i ? 0 : -1}
            onKeyDown={(e) => navigate(e, i)}
            onClick={() => setTab(i)}
          >
            {name}
          </button>
        ))}
      </div>
      {tabs.map((name, i) => (
        <div
          key={name}
          className="atlas-plate"
          role="tabpanel"
          id={'plate-' + i}
          aria-labelledby={'plate-tab-' + i}
          hidden={tab !== i}
        >
          {tab === i && (
            <>
              <div className="feature-heading">
                <h3>{features[i][0]}</h3>
                <p>{features[i][1]}</p>
              </div>
              {i === 0 ? (
                <EditorPlate />
              ) : i === 1 ? (
                <figure className="relief-plate">
                  <img
                    className="terrain-print"
                    src={base + 'swiss-relief.webp'}
                    width="1024"
                    height="649"
                    alt="Swiss Alpine relief, from the green lowlands to pale mountain summits, with lakes in blue"
                  />
                  <figcaption>
                    <div className="relief-scale">
                      Metres above sea level
                      <div className="relief-ramp" />
                      <div className="relief-labels">
                        <span>≤200</span>
                        <span>2,300</span>
                        <span>≥4,400</span>
                      </div>
                    </div>
                    <p className="print-source">
                      <a
                        href="https://doi.org/10.25921/fd45-gt74"
                        target="_blank"
                        rel="noreferrer"
                      >
                        NOAA ETOPO 2022
                      </a>{' '}
                      · Natural Earth · MapSculpt
                    </p>
                  </figcaption>
                </figure>
              ) : (
                <Suspense
                  fallback={<p role="status">Loading statistical map…</p>}
                >
                  <Explorer country={country} select={setCountry} />
                </Suspense>
              )}
            </>
          )}
        </div>
      ))}
    </section>
  )
}
