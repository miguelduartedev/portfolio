import type { ReactNode } from 'react'
import './artwork-attribution.css'

const works = {
  rondane: { title: 'Winter Night in the Mountains', artist: 'Harald Sohlberg', year: 1914, source: 'https://www.nasjonalmuseet.no/en/collection/object/NG.M.01185' },
  danishCoast: { title: 'A Danish Coast', artist: 'Johan Thomas Lundbye', year: 1843, source: 'https://open.smk.dk/en/artwork/image/KMS412' },
  clearing: { title: 'The Fighting Capercaillies', artist: 'Ferdinand von Wright', year: 1886, source: 'https://www.kansallisgalleria.fi/en/object/389906' },
  fjord: { title: 'Balestrand', artist: 'Hans Gude', year: 1848, source: 'https://www.nasjonalmuseet.no/en/collection/object/NMK.2021.0108' },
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

function ArtworkAttribution({ scene }: { scene: PaintedScene }) {
  const { stop, works: ids } = sceneArt[scene]
  const position: Record<string, number> = { '--artwork-stop': stop }
  return (
    <p
      className="artwork-attribution"
      data-scene={scene}
      style={position}
    >
      {ids.map((id) => {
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
            {id === 'danishCoast' && ' · Statens Museum for Kunst'}
            {id === 'fjord' && <> · <a href={import.meta.env.BASE_URL + 'credits.html#balestrand'} target="_blank" rel="noopener noreferrer">Photo credit</a></>}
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
      {art && <ArtworkAttribution scene={art} />}
    </section>
  )
}
