import { lazy, Suspense, useState } from 'react'
import finland from '../data/finland.json'

const Explorer = lazy(() =>
  import('./Explorer').catch(() => ({
    default: () => (
      <p>
        The statistical map could not load.{' '}
        <a href="https://data.worldbank.org/indicator/NY.GDP.PCAP.CD">
          Explore the World Bank indicator
        </a>
        .
      </p>
    ),
  })),
)
const modes = ['Map editor', 'Elevation', 'Data Explorer'] as const
const inks = ['#d9dfc5', '#b6caae', '#88a896', '#597f72', '#335e54']
const colours = ['#568878', '#bd7957', '#d2ad61', '#708da9']
const colourNames = ['Spruce', 'Terracotta', 'Ochre', 'Slate']
const base = import.meta.env.BASE_URL + 'fjord/'

export default function Exhibit() {
  const [mode, setMode] = useState<(typeof modes)[number]>('Map editor')
  const [regionId, selectRegion] = useState('FI-01')
  const [paint, setPaint] = useState<Record<string, string>>({})
  const [bands, setBands] = useState(false)
  const [country, setCountry] = useState('FI')
  const region = finland.regions.find((r) => r.id === regionId)!
  return (
    <section className="specimen" aria-label="Interactive MapSculpt exhibit">
      <div className="specimen-modes" role="group" aria-label="Exhibit mode">
        {modes.map((name) => (
          <button
            key={name}
            aria-pressed={mode === name}
            onClick={() => setMode(name)}
          >
            {name}
          </button>
        ))}
      </div>
      {mode === 'Map editor' ? (
        <>
          <div className="specimen-editor">
            <svg
              viewBox={finland.viewBox}
              role="img"
              aria-label="Finland’s 19 regions. Select a region on the map or in the menu."
            >
              {finland.regions.map((r) => (
                <path
                  key={r.id}
                  d={r.d}
                  fill={
                    paint[r.id] ??
                    inks[[10, 25, 40, 75].filter((n) => r.density >= n).length]
                  }
                  stroke={r.id === regionId ? '#203f35' : '#f8f2de'}
                  strokeWidth={r.id === regionId ? 5 : 2}
                  data-selected={r.id === regionId}
                  onClick={() => selectRegion(r.id)}
                >
                  <title>{r.name}</title>
                </path>
              ))}
            </svg>
            <div className="specimen-inspector">
              <h3>Finland</h3>
              <label>
                Region
                <select
                  aria-label="Region"
                  value={regionId}
                  onChange={(e) => selectRegion(e.target.value)}
                >
                  {finland.regions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </label>
              <output aria-live="polite">{region.density} people/km²</output>
              <span>Region colour</span>
              <div className="swatches">
                {colours.map((c, i) => (
                  <button
                    key={c}
                    aria-label={'Paint region ' + colourNames[i]}
                    aria-pressed={paint[regionId] === c}
                    style={{ backgroundColor: c }}
                    onClick={() => setPaint({ ...paint, [regionId]: c })}
                  />
                ))}
              </div>
              <button className="print-link" onClick={() => setPaint({})}>
                Reset colours
              </button>
            </div>
          </div>
          <p className="exhibit-key">Population density · people/km²</p>
          <div className="print-legend">
            {['<10', '10–24.9', '25–39.9', '40–74.9', '75+'].map((v, i) => (
              <span key={v}>
                <i style={{ background: inks[i] }} />
                {v}
              </span>
            ))}
          </div>
          <div className="print-source">
            <a
              href="https://stat.fi/en/statistics/vaerak"
              target="_blank"
              rel="noreferrer"
            >
              Statistics Finland · 2025
            </a>
            <a
              href="https://mapsculpt.net/finland-regions"
              target="_blank"
              rel="noreferrer"
            >
              Open full editor ↗
            </a>
          </div>
        </>
      ) : mode === 'Elevation' ? (
        <>
          <div className="print-heading">
            <h3>{bands ? 'Finland' : 'Switzerland'}</h3>
            <label>
              Terrain study
              <select
                aria-label="Terrain study"
                value={bands ? 'bands' : 'relief'}
                onChange={(e) => setBands(e.target.value === 'bands')}
              >
                <option value="relief">Alpine relief</option>
                <option value="bands">Finnish elevation bands</option>
              </select>
            </label>
          </div>
          <img
            className="terrain-print"
            src={base + (bands ? 'finnish-bands.webp' : 'swiss-relief.webp')}
            alt={
              bands
                ? 'Finnish elevation bands, from below 50 metres to 500 metres and above'
                : 'Shaded relief of Switzerland with mapped lakes in blue'
            }
          />
          <p className="exhibit-key">Metres above sea level</p>
          {bands ? (
            <div className="print-legend">
              {['<50', '50–99', '100–149', '150–249', '250–499', '500+'].map(
                (s, i) => (
                  <span key={s}>
                    <i
                      style={{
                        background: [
                          '#f3e7ae',
                          '#ced692',
                          '#a6c785',
                          '#79ac75',
                          '#45876c',
                          '#226257',
                        ][i],
                      }}
                    />
                    {s}
                  </span>
                ),
              )}
            </div>
          ) : (
            <div className="relief-key">
              <span>≤200</span>
              <i />
              <span>2,300</span>
              <i />
              <span>≥4,400</span>
            </div>
          )}
          <p className="print-source">
            NOAA ETOPO 2022 · Natural Earth · MapSculpt
          </p>
        </>
      ) : (
        <Suspense fallback={<p>Loading statistical map…</p>}>
          <Explorer country={country} select={setCountry} />
        </Suspense>
      )}
    </section>
  )
}
