import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import SourcePopover, { SourceLink } from './SourcePopover'
import './artwork-attribution.css'

export const AttributionHost = createContext<HTMLDivElement | null>(null)

export function StageAttribution({ children }: { children: ReactNode }) {
  const host = useContext(AttributionHost)
  return host && createPortal(children, host)
}

const works = {
  rondane: { title: 'Winter Night in the Mountains', artist: 'Harald Sohlberg', year: 1914, source: 'https://www.nasjonalmuseet.no/en/collection/object/NG.M.01185' },
  danishCoast: { title: 'A Danish Coast', artist: 'Johan Thomas Lundbye', year: 1843, source: 'https://open.smk.dk/en/artwork/image/KMS412' },
  clearing: { title: 'The Fighting Capercaillies', artist: 'Ferdinand von Wright', year: 1886, source: 'https://www.kansallisgalleria.fi/en/object/389906' },
  fjord: { title: 'Balestrand', artist: 'Hans Gude', year: 1848, source: 'https://commons.wikimedia.org/wiki/File:Hans_Gude_-_Balestrand_-_NMK.2021.0108_-_National_Museum_of_Art,_Architecture_and_Design.jpg' },
  koli: {
    title: 'Landscape from Koli',
    artist: 'Eero Järnefelt',
    year: 1928,
    source: 'https://www.finna.fi/Record/kansallisgalleria.1D3C355938AB2BB2E5C2AD23CEC0DE6F?lng=en-gb',
  },
  forest: {
    title: 'Forest Landscape from Haminalahti',
    artist: 'Ferdinand von Wright',
    year: 1880,
    source: 'https://commons.wikimedia.org/wiki/File:Ferdinand_von_Wright_-_Forest_Landscape_from_Haminalahti_-_A_IV_3987_-_Finnish_National_Gallery.jpg',
  },
  pielisjarvi: {
    title: 'Autumn Landscape of Lake Pielisjärvi',
    artist: 'Eero Järnefelt',
    year: 1899,
    source: 'https://www.finna.fi/Record/muusa.urn%3Auuid%3AAD614C43-925C-4889-847E-F7C6A267150A?lng=en-gb',
  },
  lake: {
    title: 'Lake View',
    artist: 'Akseli Gallen-Kallela',
    year: 1901,
    source: 'https://commons.wikimedia.org/wiki/File:Lake_View_by_Akseli_Gallen-Kallela,_1901.jpg',
  },
  edelfelt: {
    title: 'Boys Playing on the Shore',
    artist: 'Albert Edelfelt',
    year: 1884,
    source: 'https://www.kansallisgalleria.fi/en/object/431018',
  },
  highlands: {
    title: 'Norwegian Highlands',
    artist: 'Hans Gude',
    year: 1858,
    source: 'https://commons.wikimedia.org/wiki/File:Hans_Gude_-_Norwegian_Highlands_-_NG.M.03063_-_National_Museum_of_Art,_Architecture_and_Design.jpg',
  },
  madeira: {
    title: 'View of Funchal, Madeira',
    artist: 'Johan Fredrik Eckersberg',
    year: 1854,
    source: 'https://commons.wikimedia.org/wiki/File:Johan_Fredrik_Eckersberg_-_View_of_Funchal,_Madeira_-_NG.M.03396_-_National_Museum_of_Art,_Architecture_and_Design.jpg',
  },
  finland: {
    title: 'View from Haminalahti',
    artist: 'Ferdinand von Wright',
    year: 1853,
    source: 'https://www.kansallisgalleria.fi/en/object/392139',
  },
} as const

type Work = keyof typeof works

const photographers: Partial<Record<Work, string>> = {
  highlands: 'Jacques Lathion',
  madeira: 'Børre Høstland',
  fjord: 'Børre Høstland',
}

const licence = 'https://creativecommons.org/licenses/by/4.0/'

const sceneArt = {
  horizon: { stop: 10, works: ['rondane'] },
  coast: { stop: 9, works: ['danishCoast'] },
  clearing: { stop: 8, works: ['clearing'] },
  fjord: { stop: 7, works: ['fjord'] },
  forest: { stop: 0, works: ['koli', 'forest', 'pielisjarvi', 'lake'] },
  lake: { stop: 1, works: ['lake', 'edelfelt'] },
  fells: { stop: 2, works: ['highlands', 'koli'] },
  world: { stop: 3, works: ['highlands'] },
  portugal: { stop: 4, works: ['madeira'] },
  finland: { stop: 6, works: ['finland'] },
} as const satisfies Record<string, { stop: number; works: readonly Work[] }>

type PaintedScene = keyof typeof sceneArt

export function OpeningArtworkCredits() {
  return (
    <p className="artwork-attribution opening-credits">
      <SourcePopover label="Artwork credits">
        {sceneArt.forest.works.map(id => {
          const { title, artist, year, source } = works[id]
          return (
            <span key={id}>
              <cite><SourceLink href={source}>{title}</SourceLink></cite> — {artist}, {year}
            </span>
          )
        })}
      </SourcePopover>
    </p>
  )
}

function PhotographCredit({ title, label, photographer }: { title: ReactNode; label: string; photographer: string }) {
  const panelId = useId()
  const wrapper = useRef<HTMLSpanElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLSpanElement>(null)
  const pinned = useRef(false)
  const [open, setOpen] = useState(false)

  function dismiss() {
    pinned.current = false
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const listeners = new AbortController()
    const { signal } = listeners

    document.addEventListener('pointerdown', event => {
      if (!wrapper.current?.contains(event.target as Node)) dismiss()
    }, { signal })
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return
      if (panel.current?.contains(document.activeElement)) {
        trigger.current?.focus({ preventScroll: true })
      }
      dismiss()
    }, { signal })

    return () => listeners.abort()
  }, [open])

  return (
    <span
      ref={wrapper}
      onPointerEnter={event => {
        if (event.pointerType === 'mouse') setOpen(true)
      }}
      onPointerLeave={() => {
        if (!pinned.current && !wrapper.current?.querySelector(':focus-visible')) dismiss()
      }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) dismiss()
      }}
    >
      {title}{' — '}
      <button
        ref={trigger}
        type="button"
        className="artwork-credit-trigger"
        aria-label={label + ' · photograph and licence'}
        aria-expanded={open}
        aria-controls={panelId}
        onFocus={event => {
          if (event.currentTarget.matches(':focus-visible')) setOpen(true)
        }}
        onClick={() => {
          if (pinned.current) dismiss()
          else {
            pinned.current = true
            setOpen(true)
          }
        }}
      >{label}</button>
      <span ref={panel} className="artwork-credit-panel" id={panelId} hidden={!open}>
        <span className="artwork-credit-note">
          Photo: {photographer} / Nasjonalmuseet
          <br />
          Adapted · <a href={licence} target="_blank" rel="noopener noreferrer">CC BY 4.0</a>
        </span>
      </span>
    </span>
  )
}

function ArtworkAttribution({ scene, active }: { scene: PaintedScene; active: boolean }) {
  const { stop, works: ids } = sceneArt[scene]
  const position: Record<string, number> = { '--artwork-stop': stop }
  return (
    <p
      className="artwork-attribution"
      data-scene={scene}
      inert={!active}
      style={position}
    >
      {ids.map((id) => {
        const { artist, title, year, source } = works[id]
        const label = artist + ', ' + year
        const photographer = photographers[id]
        const titleLink = (
          <cite>
            <a href={source} target="_blank" rel="noopener noreferrer">{title}</a>
          </cite>
        )
        if (active && photographer) {
          return <PhotographCredit key={id} title={titleLink} label={label} photographer={photographer} />
        }
        return (
          <span
            key={id}
            className={scene === 'fells' && id === 'koli' ? 'portrait-pine-credit' : undefined}
          >
            {titleLink}{' — '}<span>{label}</span>
            {id === 'danishCoast' && ' · Statens Museum for Kunst'}
          </span>
        )
      })}
    </p>
  )
}

export function ChapterScene({
  titleId,
  active,
  art,
  children,
}: {
  titleId: string
  active: boolean
  art?: PaintedScene
  children: ReactNode
}) {
  return (
    <section className="chapter-scene" aria-labelledby={titleId} inert={!active}>
      {children}
      {art && (
        <StageAttribution>
          <ArtworkAttribution scene={art} active={active} />
        </StageAttribution>
      )}
    </section>
  )
}
