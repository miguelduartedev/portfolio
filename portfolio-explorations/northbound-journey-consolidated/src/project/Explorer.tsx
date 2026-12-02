import countries from './world.json'
const breaks = [2500, 10000, 30000, 60000]
const inks = ['#e5dcb2', '#c6cea2', '#91b895', '#609287', '#345e62']
export default function Explorer({
  country,
  select,
}: {
  country: string
  select: (id: string) => void
}) {
  const area = countries.find((a) => a.id === country)!
  return (
    <>
      <div className="print-heading">
        <h3>GDP per capita</h3>
        <label>
          Country or area
          <select
            aria-label="Country or area"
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
      </div>
      <svg
        className="world-print"
        viewBox="0 0 1300 605.29"
        role="img"
        aria-label="World Bank GDP per capita, 2024. Select a country on the map or in the menu."
      >
        {countries.map((a) => (
          <path
            key={a.id}
            d={a.d}
            fillRule="evenodd"
            fill={
              a.value === null
                ? '#cecdc4'
                : inks[breaks.filter((n) => a.value! >= n).length]
            }
            stroke={a.id === country ? '#533728' : '#fff7e5'}
            strokeWidth={a.id === country ? 3 : 0.6}
            data-selected={a.id === country}
            onClick={() => select(a.id)}
          >
            <title>{a.name}</title>
          </path>
        ))}
      </svg>
      <output aria-live="polite">
        {area.name} ·{' '}
        {area.value === null
          ? 'No data'
          : new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
              maximumFractionDigits: 0,
            }).format(area.value)}{' '}
        · 2024
      </output>
      <p className="exhibit-key">Current US dollars per person</p>
      <div className="print-legend">
        {['<2.5k', '2.5k–10k', '10k–30k', '30k–60k', '60k+', 'No data'].map(
          (v, i) => (
            <span key={v}>
              <i style={{ background: inks[i] ?? '#cecdc4' }} />
              {v}
            </span>
          ),
        )}
      </div>
      <p className="print-source">
        <a
          href="https://data.worldbank.org/indicator/NY.GDP.PCAP.CD"
          target="_blank"
          rel="noreferrer"
        >
          World Bank · World Development Indicators
        </a>
      </p>
    </>
  )
}
