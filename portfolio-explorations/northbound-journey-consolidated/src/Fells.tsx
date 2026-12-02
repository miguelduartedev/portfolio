import { ChapterScene } from './ArtworkAttribution'
import './career.css'

export function Experience({ active }: { active: boolean }) {
  return (
    <ChapterScene titleId="experience-title" active={active} art="fells">
      <div className="fell-content">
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
                  Throughout my teens, I experimented with pixel art, web design,
                  photography, animation and music production. My interest in
                  technology and digital creativity eventually led me to study
                  Information Technology at the University of Lisbon.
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
      </div>
    </ChapterScene>
  )
}
