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
          srcSet={'/scene/' + name + '-small.webp'}
        />
      )}
      <img draggable="false" alt="" src={'/scene/' + name + '.webp'} />
    </picture>
  )
}

export function Lake() {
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
      <Plane name="pine-east" small />
      <Plane name="pine-west" small />
      <Plane name="granite" small />
      <Plane name="pine-near" small />
    </>
  )
}
