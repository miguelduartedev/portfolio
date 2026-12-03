import { memo } from 'react'
import { ChapterScene } from '../ArtworkAttribution'
import { cv } from '../Journey'
import { ProjectWindow } from '../project/ProjectWindow'
import './horizon.css'

const base = import.meta.env.BASE_URL + 'greenland/'

function Greenland() {
  return <div className="greenland" aria-hidden="true">
    <img className="open-water" alt="" src={base + 'offshore.webp'} />
    <div className="greenland-paint">
      {['distance', 'ice', 'rocks'].map(name =>
        <picture key={name} className={'plane-' + name}>
          <source media="(max-width:680px)" srcSet={base + name + '-small.webp'} />
          <img alt="" draggable="false" src={base + name + '.webp'} />
        </picture>,
      )}
    </div>
  </div>
}

function Horizon({ active }: { active: boolean }) {
  return <>
    <Greenland />
    <ChapterScene titleId="contact-title" active={active} art="horizon">
      <ProjectWindow name="contact">
        <div className="contact-heading">
          <p className="eyebrow"><i />The next chapter<i /></p>
          <h2 id="contact-title">Let's work <em>together.</em></h2>
          <p className="contact-subtitle">There is always more to explore.</p>
        </div>
        <div className="contact-details">
          <p>I'm interested in building thoughtful digital products with people who care about what they create.</p>
          <p>Based in Helsinki, I'm open to new opportunities across the Nordics and remote teams in Europe.</p>
          <div className="contact-actions">
            <a href="mailto:miguelduarte.contact@gmail.com">Get in touch</a>
            <a href={cv} target="_blank" rel="noreferrer">View CV</a>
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
