import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Opening } from "./Opening";
import { Exhibition } from "./Exhibition";
import { Mattes } from "./Mattes";
import { Compass, Registration } from "./Instruments";
const acts = [
  ["atlas", "The atlas"],
  ["lake", "Into the north"],
  ["work", "The cartographer"],
  ["experience", "Beyond the horizon"],
] as const;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
function ease(a: number, b: number, t: number) {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
}
const cv = "https://flowcv.com/resume/ufj2gfikvl";
function Artwork({
  name,
  folder = "paint",
  className = "",
  description = "",
}: {
  name: string;
  folder?: string;
  className?: string;
  description?: string;
}) {
  return (
    <picture className={className}>
      <source
        media="(max-width:700px)"
        srcSet={`./${folder}/${name}-mobile.webp`}
      />
      <img
        draggable="false"
        alt={description}
        src={`./${folder}/${name}.webp`}
      />
    </picture>
  );
}
export function Atlas() {
  const stage = useRef<HTMLDivElement>(null);
  const [part, setPart] = useState(0),
    [paused, setPaused] = useState(false);
  const [reduce, setReduce] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const still = paused || reduce;
  useLayoutEffect(() => {
    const target = acts.find(([id]) => "#" + id === location.hash);
    if (target) document.getElementById(target[0])?.scrollIntoView();
  }, []);
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)"),
      change = () => setReduce(m.matches);
    m.addEventListener("change", change);
    return () => m.removeEventListener("change", change);
  }, []);
  useLayoutEffect(() => {
    const el = stage.current!,
      road = el.parentElement!;
    const masks = Array.from(
      el.querySelectorAll<SVGPathElement>("[data-matte]"),
    );
    let frame = 0;
    function draw() {
      frame = 0;
      const raw =
        3 * clamp(scrollY / Math.max(1, road.offsetHeight - el.clientHeight));
      const p = still ? Math.round(raw) : raw;
      setPart(Math.round(p));
      const first = 0.42 * clamp(p / 0.95) + 0.58 * ease(0.015, 0.96, p),
        second = ease(1.06, 1.98, p),
        last = ease(2.07, 2.98, p);
      const values = {
        p,
        first,
        second,
        last,
        mapText: 1 - ease(0.06, 0.41, p),
        lakeText: ease(0.78, 0.97, p) * (1 - ease(1.12, 1.41, p)),
        workText: ease(1.68, 1.97, p) * (1 - ease(2.14, 2.52, p)),
        endText: ease(2.72, 2.99, p),
      };
      for (const [key, value] of Object.entries(values))
        el.style.setProperty("--" + key, String(value));
      masks[0]?.setAttribute(
        "transform",
        `translate(${1.01 - 1.45 * first} 0)`,
      );
      masks[1]?.setAttribute(
        "transform",
        `translate(0 ${1.01 - 1.34 * second})`,
      );
      masks[2]?.setAttribute("transform", `translate(${1.68 - 1.95 * last} 0)`);
      el.dataset.time = p.toFixed(5);
    }
    function request() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
    }
    draw();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    document.addEventListener("visibilitychange", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      document.removeEventListener("visibilitychange", request);
    };
  }, [still]);
  return (
    <main className="road">
      {acts.map(([id], i) => (
        <span key={id} id={id} className={"anchor stop-" + i} tabIndex={-1} />
      ))}
      <div ref={stage} className="stage" data-part={part} data-still={still}>
        <Mattes />
        <a className="skip" href="#work">
          Skip to selected work
        </a>
        <div className="atlas-print">
          <Artwork
            folder="print"
            name="atlas"
            className="atlas-scan"
            description="Engraved historical map of Scandinavia"
          />
        </div>
        <div className="chart-light" aria-hidden="true" />
        <div className="rose" data-depth="compass">
          <Compass />
        </div>
        <section
          className="identity"
          aria-label="Introduction"
          inert={part !== 0}
        >
          <p className="imprint">
            <i /> A cartographic portfolio
          </p>
          <h1>
            <span>Miguel</span> <span>Duarte</span>
          </h1>
          <p className="identity-role">
            <strong>Software engineer</strong>
            <br />
            From Lisbon. Based in Helsinki.
          </p>
        </section>
        <div className="plate-note">
          <Opening />
          <Registration />
          <span>
            Scandinavia
            <br />
            <i>Historical atlas · 1850</i>
          </span>
        </div>
        <div className="pine-study" data-depth="botanical">
          <Artwork name="pine-study" folder="print" />
          <span>Pinus sylvestris</span>
        </div>
        <div className="wilderness" aria-hidden="true">
          <div className="lake-world">
            <Artwork name="lake-base" className="artboard lake-base" />
            <Artwork name="lake-bank" className="artboard lake-bank" />
          </div>
        </div>
        <div
          className="pine-plane"
          data-depth="painted-pine"
          aria-hidden="true"
        >
          <Artwork name="pine" />
        </div>
        <section
          className="lake-caption"
          inert={part !== 1}
          aria-label="Into the North"
        >
          <p className="folio">II &nbsp; / &nbsp; Into the North</p>
          <h2>
            Lakeside <em>Landscape</em>
          </h2>
          <p>Akseli Gallen-Kallela · 1911</p>
        </section>
        <div className="work-reveal">
          <Exhibition active={part === 2} />
        </div>
        <div className="night-reveal" aria-hidden="true">
          <Artwork name="night-base" className="artboard night-base" />
          <Artwork name="night-trees" className="artboard night-trees" />
          <Artwork name="night-rail" className="artboard night-rail" />
        </div>
        <section
          className="arrival"
          aria-label="Experience and contact"
          inert={part !== 3}
        >
          <div className="arrival-title">
            <p className="folio">IV &nbsp; / &nbsp; Beyond the horizon</p>
            <h2>
              Lisbon <em>to</em> Helsinki
            </h2>
          </div>
          <div className="history">
            <article>
              <small>Lisbon · 2019—2023</small>
              <h3>Talkdesk</h3>
              <p>Web applications and a shared Storybook design system.</p>
            </article>
            <article>
              <small>Helsinki · 2023—2026</small>
              <h3>Savantiq</h3>
              <p>
                Frontend ownership for a B2B product and Python backend
                development.
              </p>
            </article>
          </div>
          <div className="correspondence">
            <p>I build software for the places and ideas I love to explore.</p>
            <div>
              <a href="mailto:miguelduarte.contact@gmail.com">Get in touch ↗</a>
              <a href="https://github.com/miguelduartedev">GitHub ↗</a>
              <a href={cv}>CV ↗</a>
            </div>
          </div>
        </section>
        <header>
          <a
            className="brand"
            href="#atlas"
            aria-label="Miguel Duarte — return to the atlas"
          >
            <b>md.</b>
            <span>The Northern Atlas</span>
          </a>
          <nav aria-label="Portfolio">
            <a href="#work">Work</a>
            <a href="#experience">Experience</a>
            <a href={cv}>CV ↗</a>
          </nav>
        </header>
        <footer>
          <nav aria-label="Chapters">
            {acts.map(([id, label], i) => (
              <a
                key={id}
                href={"#" + id}
                aria-label={label}
                aria-current={i === part ? "step" : undefined}
              >
                <span>{["I", "II", "III", "IV"][i]}</span>
                <b>{label}</b>
              </a>
            ))}
          </nav>
          <a className="next" href={"#" + acts[(part + 1) % 4][0]}>
            {part === 3 ? "Return to atlas ↑" : "Scroll to explore ↓"}
          </a>
          <div className="options">
            <button
              disabled={reduce}
              aria-pressed={still}
              onClick={() => setPaused((v) => !v)}
            >
              Motion {still ? "off" : "on"}
            </button>
            <a href="./credits.html">Credits</a>
          </div>
        </footer>
      </div>
    </main>
  );
}
