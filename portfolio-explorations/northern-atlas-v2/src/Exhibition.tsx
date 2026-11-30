import { useState } from "react";
import sheet from "./finland.json";
import margin from "./margins.json";
import { Registration } from "./Instruments";
const palette = ["#c5cdb0", "#9eb393", "#7d9d80", "#547c65", "#315742"];
export function Exhibition({ active }: { active: boolean }) {
  const [id, select] = useState("FI-01");
  const chosen = sheet.regions.find((r) => r.id === id)!;
  const [x, y] = (margin.anchors as Record<string, number[]>)[id];
  const left = x > 500;
  return (
    <section className="exhibit" inert={!active} aria-labelledby="maps-title">
      <div className="specimen-grid" aria-hidden="true" />
      <div className="specimen-sign">
        <Registration />
        <span>
          FI / 19
          <br />
          Regional plate · 2025
        </span>
      </div>
      <div className="country-type" aria-hidden="true">
        <span>Finland</span>
        <em>Suomi</em>
      </div>
      <svg
        className="regions"
        viewBox={sheet.viewBox}
        role="img"
        aria-label="Population density by Finnish region. Select a region on the map or with the region menu."
      >
        {sheet.regions.map((r) => (
          <path
            key={r.id}
            d={r.d}
            data-region={r.id}
            fill={
              r.id === id
                ? "#a45939"
                : palette[[10, 25, 40, 75].filter((v) => r.density >= v).length]
            }
            stroke="#f4efdf"
            strokeWidth="1.5"
            onClick={() => select(r.id)}
          >
            <title>
              {r.name} · {r.density} residents per km²
            </title>
          </path>
        ))}
        <g
          className="region-callout"
          transform={`translate(${x} ${y}) scale(${left ? -1 : 1} 1)`}
          pointerEvents="none"
        >
          <circle r="5" />
          <path d="M5 0 27 -21h14" />
          <text
            transform={`translate(46 -17) scale(${left ? -1 : 1} 1)`}
            textAnchor={left ? "end" : "start"}
          >
            {chosen.name}
          </text>
        </g>
      </svg>
      <div className="project-copy">
        <div className="folio">
          <i /> Selected work
        </div>
        <h2 id="maps-title">MapSculpt</h2>
        <p>
          My map-making studio. Colour regions, annotate your data and export a
          finished map.
        </p>
        <a href="https://mapsculpt.net/">Explore MapSculpt ↗</a>
      </div>
      <div className="measure">
        <label htmlFor="region">
          Inspect a region <span>{id}</span>
        </label>
        <select id="region" value={id} onChange={(e) => select(e.target.value)}>
          {sheet.regions.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <output aria-live="polite">
          {chosen.density.toLocaleString("en-US")} <small>people / km²</small>
        </output>
        <div className="ramp" aria-label="Density classes">
          {["<10", "10–<25", "25–<40", "40–<75", "≥75"].map((bin, i) => (
            <span key={bin}>
              <i style={{ background: palette[i] }} />
              {bin}
            </span>
          ))}
        </div>
        <div className="spec-links">
          <a href="https://pxdata.stat.fi/PxWeb/pxweb/en/StatFin/StatFin__vaerak/11ra.px/">
            StatFin 11ra ↗
          </a>
          <a href="./specimen/finland.webp">Original export ↗</a>
        </div>
      </div>
    </section>
  );
}
