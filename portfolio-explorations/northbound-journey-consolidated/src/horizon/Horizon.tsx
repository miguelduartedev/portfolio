import { memo, useState } from 'react'
import { ChapterScene } from '../ArtworkAttribution'
import { cv } from '../Journey'
import { ProjectWindow } from '../project/ProjectWindow'
import './horizon.css'

const base = import.meta.env.BASE_URL + 'horizon/'

function Rondane({ visible }: { visible: boolean }) {
  return <div className="rondane" data-visible={visible} aria-hidden="true">
    <div className="rondane-paint">
      {['rondane', 'western-trees', 'eastern-trees'].map(name =>
        <picture key={name} className={'plane-' + name}>
          <source media="(max-width:680px)" srcSet={base + name + '-small.webp'} />
          <img alt="" draggable="false" src={base + name + '.webp'} />
        </picture>,
      )}
    </div>
  </div>
}

function Passage({ ready }: { ready: boolean }) {
  return <div className="horizon-passage" data-ready={ready} aria-hidden="true">
    {['coastal-bank', 'near-woodland'].map(name =>
      <picture key={name} className={'passage-' + name}>
        <source media="(max-width:680px)" srcSet={base + name + '-small.webp'} />
        <img alt="" draggable="false" src={base + name + '.webp'} />
      </picture>,
    )}
  </div>
}

function Horizon({ active, nightVisible, contentReady }: {
  active: boolean
  nightVisible: boolean
  contentReady: boolean
}) {
  const [artworkReady, setArtworkReady] = useState(false)
  return <>
    <div onLoad={event => {
      const images = Array.from(event.currentTarget.querySelectorAll('img'))
      if (images.every(image => image.complete && image.naturalWidth)) setArtworkReady(true)
    }}>
      <Rondane visible={nightVisible} />
      <Passage ready={artworkReady} />
    </div>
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
          <div className="contact-actions" inert={!contentReady}>
            <a href="mailto:miguelduarte.contact@gmail.com">Get in touch</a>
            <a href={cv} target="_blank" rel="noreferrer">View CV</a>
          </div>
          <div className="contact-profiles" inert={!contentReady}>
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
