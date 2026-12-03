import { memo } from 'react'
import { narrowScene } from './journey-assets'

type PlaneProps = { name: string; small?: boolean; className?: string }
export function Plane({ name, small, className = '' }: PlaneProps) {
  return (
    <picture
      className={'plane ' + name + ' ' + className}
      data-plane={name}
      aria-hidden="true"
    >
      {small && (
        <source
          media={narrowScene}
          srcSet={import.meta.env.BASE_URL + 'scene/' + name + '-small.webp'}
        />
      )}
      <source srcSet={import.meta.env.BASE_URL + 'scene/' + name + '.webp'} />
      <img draggable="false" alt="" />
    </picture>
  )
}

export const Lake = memo(function Lake({ memoryVisible }: { memoryVisible: boolean }) {
  return (
    <div className="water-world" aria-hidden="true">
      {[
        'lake-atmosphere',
        'lake-ridge',
        'lake-east-island',
        'lake-west-island',
      ].map((name) => (
        <Plane key={name} name={name} small />
      ))}
      {memoryVisible && (
        <img
          className="edelfelt-shore"
          src={import.meta.env.BASE_URL + 'scene/edelfelt-shore.webp'}
          alt=""
          draggable="false"
        />
      )}
      <div className="highlands">
        {['fells-sky', 'fells-summits', 'fells-slope', 'fells-rock'].map(
          (name) => (
            <Plane key={name} name={name} small />
          ),
        )}
      </div>
      <div className="air">
        <div />
      </div>
    </div>
  )
})

export const Forest = memo(function Forest() {
  return (
    <>
      <Plane name="wooded-bank" small />
      <div className="forest-east">
        <Plane name="pine-east" small />
      </div>
      <div className="fell-foreground">
        <Plane name="pine-east" small />
      </div>
      <Plane name="pine-west" small />
      <Plane name="granite" small />
      <Plane name="pine-near" small />
    </>
  )
})
