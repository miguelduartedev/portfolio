import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { plates, imageOf } from './plates'
import { Icon } from './Marks'

export default function Artwork() {
  const [index, setIndex] = useState(0)
  const [inspecting, setInspecting] = useState(false)
  const [previous, setPrevious] = useState<number | null>(null)
  const touched = useRef<{ x: number; y: number; dragged: boolean } | null>(
    null,
  )
  const surface = useRef<HTMLButtonElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const point = useRef({ x: 0.41, y: 0.46 })
  const plate = plates[index]
  const serial = String(index + 1).padStart(2, '0')
  const choose = (direction: number) => {
    setInspecting(false)
    setPrevious(
      document.documentElement.classList.contains('still') ? null : index,
    )
    setIndex((index + direction + plates.length) % plates.length)
  }

  function locate(x: number, y: number) {
    const frame = surface.current
    const art = image.current
    if (!frame || !art?.naturalWidth) return
    const width = frame.clientWidth
    const height = frame.clientHeight
    const fit = Math.max(width / art.naturalWidth, height / art.naturalHeight)
    const scale = 2.15
    const diameter = Math.min(width * 0.44, 204)
    const radius = diameter / 2
    const px = Math.max(radius, Math.min(width - radius, x * width))
    const py = Math.max(radius, Math.min(height - radius, y * height))
    point.current = { x: px / width, y: py / height }
    const artWidth = art.naturalWidth * fit
    const artHeight = art.naturalHeight * fit
    const offsetX = ((width - artWidth) * plate.focus[0]) / 100
    const offsetY = ((height - artHeight) * plate.focus[1]) / 100
    const style = frame.style
    style.setProperty('--lx', px + 'px')
    style.setProperty('--ly', py + 'px')
    style.setProperty('--lens-size', diameter + 'px')
    style.setProperty(
      '--bg-size',
      artWidth * scale + 'px ' + artHeight * scale + 'px',
    )
    style.setProperty(
      '--bg-pos',
      radius -
        (px - offsetX) * scale +
        'px ' +
        (radius - (py - offsetY) * scale) +
        'px',
    )
  }

  useEffect(() => {
    if (!inspecting || !surface.current) return
    const observer = new ResizeObserver(() =>
      locate(point.current.x, point.current.y),
    )
    observer.observe(surface.current)
    return () => observer.disconnect()
  }, [inspecting, plate])

  function track(e: PointerEvent<HTMLButtonElement>, press = false) {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width
    const y = (e.clientY - rect.top) / rect.height
    if (press && e.pointerType === 'touch')
      touched.current = { x: e.clientX, y: e.clientY, dragged: false }
    if (
      touched.current &&
      Math.hypot(e.clientX - touched.current.x, e.clientY - touched.current.y) >
        6
    )
      touched.current.dragged = true
    if (inspecting || press) locate(x, y)
    if (
      !inspecting &&
      e.pointerType === 'mouse' &&
      !document.documentElement.classList.contains('still')
    ) {
      e.currentTarget.style.setProperty(
        '--sway-x',
        ((x - 0.5) * 4).toFixed(2) + 'px',
      )
      e.currentTarget.style.setProperty(
        '--sway-y',
        ((y - 0.5) * 3).toFixed(2) + 'px',
      )
    }
  }

  function key(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === 'Escape') setInspecting(false)
    if (
      !inspecting ||
      !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)
    )
      return
    e.preventDefault()
    const { x, y } = point.current
    locate(
      x + (e.key === 'ArrowRight' ? 0.065 : e.key === 'ArrowLeft' ? -0.065 : 0),
      y + (e.key === 'ArrowDown' ? 0.065 : e.key === 'ArrowUp' ? -0.065 : 0),
    )
  }

  return (
    <figure
      className="gallery"
      aria-label="Finnish landscape painting collection"
      style={{ '--focus': plate.focus.join('% ') + '%' } as React.CSSProperties}
    >
      <div className="gallery-top micro">
        <span>
          <i className="cross" />
          Landscape studies
        </span>
        <span>
          Koli, Finland <i className="mini-rule" />
        </span>
      </div>
      <div className="mount">
        <div className="plate-paper">
          <button
            ref={surface}
            type="button"
            className={'art-surface' + (inspecting ? ' inspecting' : '')}
            aria-label={
              (inspecting ? 'Close detail lens on ' : 'Inspect brushwork of ') +
              plate.title
            }
            aria-pressed={inspecting}
            aria-describedby="lens-help"
            onClick={(e) => {
              if (touched.current?.dragged) {
                touched.current = null
                return
              }
              touched.current = null
              if (e.detail === 0)
                locate(plate.focus[0] / 100, plate.focus[1] / 100)
              setInspecting(!inspecting)
            }}
            onKeyDown={key}
            onPointerDown={(e) => track(e, true)}
            onPointerMove={track}
            onPointerLeave={(e) => {
              e.currentTarget.style.removeProperty('--sway-x')
              e.currentTarget.style.removeProperty('--sway-y')
            }}
            style={
              {
                '--lens-image': 'url(' + imageOf(plate) + ')',
                '--lens-lines': 'url(/art/' + plate.id + '-lines.webp)',
              } as React.CSSProperties
            }
          >
            {previous !== null && (
              <img
                className="previous-print"
                src={imageOf(plates[previous], 800)}
                alt=""
                style={{
                  objectPosition: plates[previous].focus.join('% ') + '%',
                }}
              />
            )}
            <span
              className={'image-field' + (previous !== null ? ' turning' : '')}
              key={plate.id}
              onAnimationEnd={() => setPrevious(null)}
            >
              <img
                ref={image}
                className="paint"
                src={imageOf(plate)}
                srcSet={
                  imageOf(plate, 800) + ' 800w, ' + imageOf(plate) + ' 1600w'
                }
                sizes="(max-width: 800px) 90vw, 56vw"
                alt={plate.alt}
                fetchPriority={index === 0 ? 'high' : 'auto'}
              />
              {index === 0 && (
                <span className="lake-glint" aria-hidden="true" />
              )}
              <img
                className="drawing"
                src={'/art/' + plate.id + '-lines.webp'}
                alt=""
                aria-hidden="true"
              />
            </span>
            <span aria-hidden="true" className="lens">
              <span className="lens-trace" />
              <span className="lens-cross"></span>
              <span className="lens-ratio">2.15×</span>
            </span>
            <span className="inspect-label" aria-hidden="true">
              <Icon name={inspecting ? 'close' : 'lens'} size={14} />
              {inspecting ? 'Close lens' : 'Inspect detail'}
            </span>
          </button>
          <span className="sr-only" id="lens-help">
            {plate.alt} Activate the split lens. It magnifies the brushwork on
            the left and shows a tracing of the same marks on the right. Move
            the pointer, drag a finger or use the arrow keys to explore.
            Activate again or press Escape to close.
          </span>
          <div className="print-foot" aria-hidden="true">
            <span>
              {inspecting ? (
                <>
                  PIGMENT <i /> LINE STUDY
                </>
              ) : (
                <>
                  FIG. {serial}
                  <i /> E. JÄRNEFELT
                </>
              )}
            </span>
            <span className="swatches">
              {plate.palette.map((color) => (
                <i key={color} style={{ background: color }} />
              ))}
            </span>
          </div>
        </div>
      </div>
      <figcaption>
        <div className="caption-text" aria-live="polite" aria-atomic="true">
          <span className="caption-title">
            {plate.title}
            <em>, {plate.year}</em>
          </span>
          <span className="caption-author">
            Eero Järnefelt <i>·</i> Finnish National Gallery
          </span>
        </div>
        <div className="plate-controls">
          <button aria-label="Previous painting" onClick={() => choose(-1)}>
            <Icon name="left" size={16} />
          </button>
          <span className="micro">
            {serial}
            <i> / </i>03
          </span>
          <button aria-label="Next painting" onClick={() => choose(1)}>
            <Icon name="right" size={16} />
          </button>
        </div>
      </figcaption>
    </figure>
  )
}
