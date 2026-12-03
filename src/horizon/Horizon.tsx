import { narrowProject } from '../journey-assets'
import { memo } from 'react'
import { ChapterScene } from '../ArtworkAttribution'
import CvLink from '../CvLink'
import { ProjectWindow } from '../project/ProjectWindow'
import './horizon.css'

const base = import.meta.env.BASE_URL + 'horizon/'

function Rondane() {
  return <div className="rondane" aria-hidden="true">
    <div className="rondane-paint">
      {['rondane', 'western-trees', 'eastern-trees'].map(name =>
        <picture key={name} className={'plane-' + name}>
          <source media={narrowProject} srcSet={base + name + '-small.webp'} />
          <source srcSet={base + name + '.webp'} />
          <img alt="" draggable="false" />
        </picture>,
      )}
    </div>
  </div>
}

function Horizon({ active }: { active: boolean }) {
  return <>
    <Rondane />
    <ChapterScene titleId="contact-title" active={active} art="horizon">
      <ProjectWindow name="contact">
        <div className="contact-heading">
          <p className="eyebrow"><i />The next chapter<i /></p>
          <h2 id="contact-title">Let's work <em>together.</em></h2>
          <p className="contact-subtitle">There is always more to explore.</p>
        </div>
        <div className="contact-details">
          <p>I'm interested in building thoughtful digital products with people who care about what they create.</p>
          <p>Based in Helsinki, I'm open to new opportunities in Finland, across the Nordics, and with remote teams worldwide.</p>
          <div className="contact-actions">
            <a href="mailto:miguelduarte.contact@gmail.com">Get in touch</a>
            <CvLink label="View CV" />
          </div>
          <div className="contact-profiles">
            <a href="https://www.linkedin.com/in/miguelduartedev/" target="_blank" rel="noreferrer">LinkedIn</a>
            <span aria-hidden="true">·</span>
            <a href="https://github.com/miguelduartedev/" target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </div>
      </ProjectWindow>
    </ChapterScene>
  </>
}
export default memo(Horizon)
