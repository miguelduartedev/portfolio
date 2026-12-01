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
          media="(max-width: 640px)"
          srcSet={import.meta.env.BASE_URL + 'scene/' + name + '-small.webp'}
        />
      )}
      <img
        draggable="false"
        alt=""
        src={import.meta.env.BASE_URL + 'scene/' + name + '.webp'}
      />
    </picture>
  )
}

export function Lake({ memoryVisible }: { memoryVisible: boolean }) {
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
        <svg
          className="plane lake-west-island edelfelt-boys"
          viewBox="0 0 1768 1105"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <image
            href={import.meta.env.BASE_URL + 'scene/edelfelt-boys.webp'}
            preserveAspectRatio="xMinYMax meet"
          />
        </svg>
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
}

export function Forest() {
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
}
