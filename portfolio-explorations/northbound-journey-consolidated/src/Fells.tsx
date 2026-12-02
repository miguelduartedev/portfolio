import './career.css'

export function Experience({ active }: { active: boolean }) {
  return (
    <section
      className="fell-content"
      inert={!active}
      aria-labelledby="experience-title"
    >
      <div className="career-window">
        <div className="career-layout">
          <div className="career-heading">
            <p className="eyebrow"><i />Professional background</p>
            <h2 id="experience-title">
              From curiosity <em>to a career.</em>
            </h2>
          </div>
          <div className="career-background">
            <div className="career-narrative">
              <p>
                Throughout my teens, I enjoyed experimenting with different
                forms of digital creativity. I won a couple of pixel art and
                video competitions on Habbo Hotel, designed custom Tumblr
                themes, edited images in Photoshop, created animations in
                After Effects and experimented with music production in FL
                Studio.
              </p>
              <p>
                I was also the go-to person in my family whenever someone had
                a software or hardware issue. When it came to choosing a
                degree, studying Information Technology at the University of
                Lisbon felt like a natural next step.
              </p>
            </div>
            <section className="career-education">
              <h3 className="micro">Education <span>2015–2019</span></h3>
              <p className="career-university">University of Lisbon</p>
              <p>BSc in Information Technology</p>
              <p>Minor in Biology and Bioinformatics</p>
            </section>
          </div>
          <div className="career-figures">
            <p>
              <strong>6+ <span>years</span></strong>
              <span>Professional experience</span>
            </p>
            <p>
              <strong>2 <span>countries</span></strong>
              <span>Portugal &amp; Finland</span>
            </p>
          </div>
          <section className="career-expertise">
            <h3 className="micro">Areas of expertise</h3>
            <dl>
              <div>
                <dt>Frontend Engineering</dt>
                <dd>React · TypeScript · Next.js</dd>
              </div>
              <div>
                <dt>Full-Stack Development</dt>
                <dd>Python · Django · REST APIs</dd>
              </div>
              <div>
                <dt>UI/UX &amp; Design Systems</dt>
                <dd>Figma · Storybook</dd>
              </div>
              <div>
                <dt>Data Visualisation</dt>
                <dd>Interactive maps · Data-rich interfaces</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </section>
  )
}
