import { useRef, useState } from "react"
import geometry from "./finland.json"
import { Arrow } from "./Marks"
const inks = ["#c6d2b8", "#9cb89c", "#739e83", "#4c7964", "#2b4b40"]
const breaks = [5, 15, 30, 60]
const band = (n: number) => {
  const i = breaks.findIndex((b) => n < b)
  return i < 0 ? 4 : i
}
export function Work() {
  const [id, select] = useState("FI-01"),
    [hover, preview] = useState<string | null>(null)
  const active =
    geometry.regions.find((r) => r.id === (hover || id)) ?? geometry.regions[0]
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <section className="work" id="work" aria-labelledby="project" tabIndex={-1}>
      <div className="section-line">
        <div className="micro section-kicker">
          <i />
          Selected work
        </div>
        <span className="micro">Project 01 / 01</span>
      </div>
      <div className="spread">
        <div className="story">
          <div className="micro type">Cartography &amp; data visualisation</div>
          <h2 id="project">
            MapSculpt<span>.</span>
          </h2>
          <p className="deck">An online map studio.</p>
          <p className="project-copy">
            I built MapSculpt out of a lifelong fascination with geography. It
            lets you colour regions, bring in your own data and export a map
            that tells your story.
          </p>
          <dl>
            <div>
              <dt>Role</dt>
              <dd>Independent developer</dd>
            </div>
            <div>
              <dt>Built with</dt>
              <dd>React, TypeScript, Next.js</dd>
            </div>
            <div>
              <dt>Period</dt>
              <dd>2022 – present</dd>
            </div>
          </dl>
          <div className="project-links">
            <a className="solid" href="https://mapsculpt.net/">
              Open MapSculpt <Arrow />
            </a>
            <a className="under" href="https://mapsculpt.net/about">
              About the project <Arrow size={13} />
            </a>
          </div>
        </div>
        <figure className="specimen">
          <div className="map-board">
            <div className="map-caption micro">
              Map specimen <span>/</span> FI–01
            </div>
            <div className="north-mark" aria-hidden="true">
              N
              <svg viewBox="0 0 18 32">
                <path d="M9 1 2 27l7-6Z" fill="currentColor" />
                <path d="m9 1 7 26-7-6Z" fill="none" stroke="currentColor" />
              </svg>
            </div>
            <div className="map-title">
              Finland<em>Suomi</em>
            </div>
            <svg
              className="finland"
              viewBox={geometry.viewBox}
              aria-label="Population density across Finland’s 19 regions. Use the region selector below for precise values."
              role="img"
              onPointerLeave={() => preview(null)}
            >
              {geometry.regions.map((r) => (
                <path
                  key={r.id}
                  d={r.d}
                  fillRule="evenodd"
                  fill={inks[band(r.density2025)]}
                  data-region={r.id}
                  className={active.id === r.id ? "chosen" : ""}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") preview(r.id)
                  }}
                  onClick={() => {
                    select(r.id)
                    preview(null)
                  }}
                >
                  <title>
                    {r.name}, {r.density2025} residents per square kilometre
                  </title>
                </path>
              ))}
            </svg>
            <span className="gulf" aria-hidden="true">
              Gulf of Bothnia
            </span>
            <div className="legend">
              <strong>Population density</strong>
              <span>Residents / km² · 2025</span>
              <div
                className="ink-strip"
                role="img"
                aria-label="Colour ranges below 5, 5 to under 15, 15 to under 30, 30 to under 60, and 60 or more residents per square kilometre"
              >
                {inks.map((c) => (
                  <i key={c} style={{ background: c }} />
                ))}
              </div>
              <div className="scale">
                {[0, 5, 15, 30, "60+"].map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </div>
            </div>
            <div className="map-readout">
              <div className="micro">
                Region <span>{active.id}</span>
              </div>
              <strong>{active.name}</strong>
              <span>{active.density2025.toFixed(1)} residents / km²</span>
            </div>
          </div>
          <figcaption>
            <label className="region-choice">
              <span>Inspect region</span>
              <select
                aria-label="Inspect a Finnish region"
                value={id}
                onFocus={() => preview(null)}
                onChange={(e) => {
                  select(e.target.value)
                  preview(null)
                }}
              >
                {geometry.regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="export-link under"
              onClick={() => dialog.current?.showModal()}
            >
              Original export <Arrow size={13} />
            </button>
          </figcaption>
          <span className="sr-only" role="status">
            {geometry.regions.find((r) => r.id === id)?.name},{" "}
            {geometry.regions.find((r) => r.id === id)?.density2025} residents
            per square kilometre of land.
          </span>
          <p className="source">
            Geography &amp; data © Statistics Finland ·{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
          </p>
        </figure>
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="export-title"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close()
        }}
      >
        <div className="dialog-head">
          <h3 id="export-title">Original MapSculpt export</h3>
          <button
            aria-label="Close original export"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
        </div>
        <img
          src={`${import.meta.env.BASE_URL}art/finland-export.webp`}
          loading="lazy"
          alt="MapSculpt’s published map of Finland’s 2025 population density, with regional labels and a colour legend."
        />
        <div className="dialog-foot">
          <a href="https://mapsculpt.net/maps/finland-regions">
            View MapSculpt’s Finland guide <Arrow size={14} />
          </a>
        </div>
      </dialog>
    </section>
  )
}
