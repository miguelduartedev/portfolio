import SourcePopover, { ccBy, SourceLink } from '../SourcePopover'
import countries from './world.json'

const breaks = [2500, 10000, 30000, 60000]
const inks = ['#e5dcb2', '#c6cea2', '#91b895', '#609287', '#345e62', '#cecdc4']
const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export default function Explorer({
  country,
  select,
}: {
  country: string
  select: (id: string) => void
}) {
  const area = countries.find((a) => a.id === country)!
  return (
    <div className="data-plate">
      <div className="plate-heading">
        <h3>GDP per capita</h3>
        <p>2024 · Current US$ per person</p>
      </div>
      <svg
        className="world-print"
        viewBox="0 0 1300 605.29"
        role="img"
        aria-label="Select a country on the GDP per capita map or use the country selector below."
      >
        {countries.map((a) => (
          <path
            key={a.id}
            d={a.d}
            fillRule="evenodd"
            fill={
              inks[
                a.value === null
                  ? 5
                  : breaks.filter((n) => a.value! >= n).length
              ]
            }
            onClick={() => select(a.id)}
          >
            <title>{a.name}</title>
          </path>
        ))}
        <path
          className="selected-boundary"
          d={area.d}
          fill="none"
          pointerEvents="none"
        />
      </svg>
      <div
        className="print-legend"
        aria-label="GDP per capita colour scale in US dollars"
      >
        {['<2.5k', '2.5–10k', '10–30k', '30–60k', '60k+', 'No data'].map(
          (v, i) => (
            <span key={v}>
              <i style={{ background: inks[i] }} />
              {v}
            </span>
          ),
        )}
      </div>
      <div className="country-reading">
        <label>
          <span id="atlas-country-label">Select a country</span>
          <select
            aria-labelledby="atlas-country-label"
            value={country}
            onChange={(e) => select(e.target.value)}
          >
            {countries.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </label>
        <output aria-live="polite" aria-atomic="true">
          <span className="sr-only">{area.name}, 2024: </span>
          {area.value === null ? 'No data' : dollars.format(area.value)}
        </output>
      </div>
      <p className="print-source">
        <SourcePopover label="Source: World Bank">
          <SourceLink href="https://data.worldbank.org/indicator/NY.GDP.PCAP.CD">World Development Indicators</SourceLink>
          <br />GDP per capita, 2024 · Adapted
          <br />National statistical offices and central banks, OECD national accounts and World Bank staff estimates.
          <br />
          <SourceLink href={ccBy}>CC BY 4.0</SourceLink>
          {' · '}<SourceLink href="https://www.worldbank.org/ext/en/legal/terms-conditions/datasets">Data providers and terms</SourceLink>
        </SourcePopover>
      </p>
    </div>
  )
}
