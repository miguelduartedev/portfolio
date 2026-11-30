import { Plane } from './Landscape'
export function Highlands() {
  return (
    <div className="highlands" aria-hidden="true">
      {['fells-sky', 'fells-summits', 'fells-slope', 'fells-rock'].map(
        (name) => (
          <Plane key={name} name={name} small />
        ),
      )}
    </div>
  )
}
export function Experience({ active }: { active: boolean }) {
  return (
    <section
      className="fell-content"
      inert={!active}
      aria-labelledby="experience-title"
    >
      <div className="fell-title">
        <p className="eyebrow">
          <i />
          Experience
          <i />
        </p>
        <h2 id="experience-title">
          Lisbon to <em>Helsinki.</em>
        </h2>
        <p>
          I build interfaces in React and TypeScript, from shared design systems
          to data-rich applications.
        </p>
      </div>
      <div className="work-stops">
        <article>
          <p className="micro">Lisbon · 2019–2023</p>
          <h3>Talkdesk</h3>
          <p>
            Frontend engineer working on web applications and the Storybook
            design system.
          </p>
        </article>
        <article>
          <p className="micro">Helsinki · 2023–2026</p>
          <h3>Savantiq</h3>
          <p>
            Led frontend development for a B2B product and contributed across
            its Python backend.
          </p>
        </article>
      </div>
    </section>
  )
}
