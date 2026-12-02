import type { ReactNode } from 'react'
import './artwork-attribution.css'

const works = {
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
    source: 'https://www.nasjonalmuseet.no/en/collection/object/NG.M.03063',
  },
  madeira: {
    title: 'View of Funchal, Madeira',
    artist: 'Johan Fredrik Eckersberg',
    year: 1854,
    source: 'https://www.nasjonalmuseet.no/en/collection/object/NG.M.03396',
  },
  finland: {
    title: 'View from Haminalahti',
    artist: 'Ferdinand von Wright',
    year: 1853,
    source: 'https://www.kansallisgalleria.fi/en/object/392139',
  },
} as const

type Work = keyof typeof works

const sceneArt = {
  forest: ['koli', 'forest', 'pielisjarvi', 'lake'],
  lake: ['lake', 'edelfelt'],
  fells: ['highlands', 'koli'],
  world: ['highlands'],
  portugal: ['madeira'],
  finland: ['finland'],
} as const satisfies Record<string, readonly Work[]>

type PaintedScene = keyof typeof sceneArt

function ArtworkAttribution({ scene }: { scene: PaintedScene }) {
  return (
    <p className="artwork-attribution" data-scene={scene}>
      {sceneArt[scene].map((id) => {
        const { artist, title, year, source } = works[id]
        return (
          <span
            key={id}
            className={scene === 'fells' && id === 'koli' ? 'portrait-pine-credit' : undefined}
          >
            <cite>
              <a href={source} target="_blank" rel="noopener noreferrer">{title}</a>
            </cite>
            {' — '}<span>{artist}, {year}</span>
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
      {active && art && <ArtworkAttribution scene={art} />}
    </section>
  )
}
