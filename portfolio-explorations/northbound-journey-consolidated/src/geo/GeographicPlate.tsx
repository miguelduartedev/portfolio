import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createGlPlate } from './plate-renderer'
import { createCpuPlate } from './cpu-plate'
import { camera, ease, radians } from './projection'
import { GeographicInk, routeReveal } from './ink'
import './geography.css'
import { portrait } from '../journey-assets'

type Props = {
  progress: number
  active: boolean
}
const base = import.meta.env.BASE_URL + 'geography/'
const atlasTextures = [
  'world.webp', 'europe.webp', 'iberian-coverage.png', 'nordic-coverage.png',
]
const endOfGlobe = 3.005
const dragGlobePixelBudget = 3_000_000
const fullTerrainPixelBudget = 6_000_000
const wrap = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180

export default function GeographicPlate(props: Props) {
  const [poster, setPoster] = useState(true)
  const root = useRef<HTMLDivElement>(null)
  const grip = useRef<HTMLDivElement>(null)
  const surface = useRef<HTMLDivElement>(null)
  const state = useRef(props)
  const invalidate = useRef<() => void>(() => {})
  const interactive =
    props.active && props.progress >= 2.85 && props.progress <= endOfGlobe
  const scene =
    props.progress < 3.52
      ? 'world'
      : props.progress < 4.5
        ? 'lisboa'
        : props.progress < 5.5
          ? 'northward'
          : 'finland'

  useLayoutEffect(() => {
    state.current = props
    invalidate.current()
  }, [props.progress, props.active])

  useEffect(() => {
    const host = root.current!,
      mount = surface.current!,
      hit = grip.current!
    let alive = true,
      frame = 0,
      isVisible = true
    let releaseTimer: number | undefined
    let longitude = 8,
      latitude = 26,
      ready = false
    let renderer: ReturnType<typeof createCpuPlate> | null = null
    let kind: 'webgl' | 'cpu' | 'static' = 'static'
    let ink: GeographicInk | null = null
    let textureCanvas: HTMLCanvasElement | null = null
    const marks = document.createElement('canvas')
    const images: HTMLImageElement[] = []
    let attempted = false
    const coverageFailures = new Set<number>()
    let regionalFailed = false
    let drewAtlas = false
    let drag: {
      id: number
      x: number
      y: number
      lon: number
      lat: number
      claimed: boolean
    } | null = null

    function wake() {
      window.clearTimeout(releaseTimer)
      if (!state.current.active) {
        if (attempted) releaseTimer = window.setTimeout(release, 2200)
        return
      }
      if (
        alive &&
        state.current.active &&
        isVisible &&
        !document.hidden &&
        !frame
      )
        frame = requestAnimationFrame(paint)
    }

    function install(software: boolean) {
      renderer?.destroy()
      textureCanvas?.removeEventListener('webglcontextlost', lost)
      textureCanvas?.remove()
      textureCanvas = document.createElement('canvas')
      mount.prepend(textureCanvas)
      renderer = null
      if (!software) {
        try {
          renderer = createGlPlate(textureCanvas)
        } catch {
          /* Try the same projections in 2D. */
        }
      }
      if (renderer) {
        kind = 'webgl'
        textureCanvas.addEventListener('webglcontextlost', lost)
      } else {
        // A canvas previously bound to WebGL cannot be rebound to a 2D context.
        textureCanvas.remove()
        textureCanvas = document.createElement('canvas')
        mount.prepend(textureCanvas)
        try {
          renderer = createCpuPlate(textureCanvas)
          kind = 'cpu'
        } catch {
          kind = 'static'
        }
      }
      try {
        const ctx = marks.getContext('2d')
        if (!ctx || !renderer) throw Error()
        ink = new GeographicInk(ctx, camera(1, 1, 3, longitude, latitude))
        images.forEach((img, i) => {
          if (img.complete && img.naturalWidth) renderer!.load(i, img)
        })
      } catch {
        renderer?.destroy()
        renderer = null
        kind = 'static'
      }
      host.dataset.renderer = kind
      if (kind === 'static') setPoster(true)
      wake()
    }

    function release() {
      releaseTimer = undefined
      if (!attempted) return
      cancelAnimationFrame(frame)
      frame = 0
      textureCanvas?.removeEventListener('webglcontextlost', lost)
      renderer?.destroy()
      renderer = null
      if (textureCanvas) {
        textureCanvas.width = textureCanvas.height = 1
        textureCanvas.remove()
        textureCanvas = null
      }
      marks.width = marks.height = 1
      marks.remove()
      for (const img of images) img.onload = img.onerror = null
      images.length = 0
      ink = null
      attempted = ready = drewAtlas = regionalFailed = false
      coverageFailures.clear()
      host.dataset.ready = 'false'
      host.dataset.renderer = kind = 'static'
      if (alive) setPoster(true)
    }

    function lost(event: Event) {
      event.preventDefault()
      install(true)
    }

    function init() {
      attempted = true
      mount.append(marks)
      install(false)
      if (!renderer) return
      loadTexture(0)
    }
    function loadTexture(i: number) {
      const img = new Image()
      images[i] = img
      img.onload = () => {
        if (!alive || !renderer) return
        try {
          renderer.load(i, img)
        } catch {
          if (kind === 'webgl') install(true)
        }
        if (i === 0) ready = true
        wake()
      }
      img.onerror = () => {
        if (!alive) return
        if (!i) host.dataset.renderer = kind = 'static'
        if (i === 1) regionalFailed = true
        if (i >= 2) coverageFailures.add(i)
        wake()
      }
      img.src = base + atlasTextures[i]
    }

    function paint() {
      frame = 0
      const { progress: p, active } = state.current
      if (!alive || !active || !isVisible || document.hidden) return
      if (!attempted) init()
      if (renderer && !images[1] && p >= 2.92) {
        loadTexture(1)
        loadTexture(2)
      }
      if (renderer && !images[3] && p >= 4.65) loadTexture(3)
      const width = host.clientWidth,
        height = host.clientHeight
      if (!width || !height) return
      const c = camera(width, height, p, longitude, latitude)
      const detailReady = Boolean(images[1]?.naturalWidth)
      const coverageIndex = p >= 5.5 ? 3 : 2
      const regionalArrival = (p >= 3.88 && p <= 4.12) || p >= 5.88
      // Hold the poster on a direct arrival while the local atlas loads.
      const coveragePending =
        !images[coverageIndex]?.naturalWidth && !coverageFailures.has(coverageIndex)
      const regionalLoading =
        !drewAtlas && kind !== 'static' && regionalArrival &&
        (coveragePending || (!detailReady && !regionalFailed))
      if (!images[2]?.naturalWidth) c.lisbon = 0
      if (!images[3]?.naturalWidth) c.finland = 0
      const canDraw = ready && !regionalLoading && kind !== 'static'
      if (host.dataset.ready !== String(canDraw)) setPoster(!canDraw)
      host.dataset.regionalLoading = String(regionalLoading)
      const vars = host.style
      vars.setProperty('--geo-x', c.x + 'px')
      vars.setProperty('--geo-y', c.y + 'px')
      vars.setProperty('--geo-r', c.globeRadius + 'px')
      vars.setProperty('--geo-mx', c.maskX + 'px')
      vars.setProperty('--geo-my', c.maskY + 'px')
      vars.setProperty('--geo-focus', String(c.focus))
      vars.setProperty('--geo-finland', String(c.finland))
      host.dataset.longitude = (c.lon / radians).toFixed(4)
      host.dataset.latitude = (c.lat / radians).toFixed(4)
      host.dataset.route = routeReveal(p).toFixed(4)
      host.dataset.flatten = c.flatten.toFixed(4)
      host.dataset.ready = String(canDraw)
      if (canDraw && renderer && textureCanvas && ink) {
        const deviceRatio = window.devicePixelRatio || 1
        const ratio =
          kind === 'cpu'
            ? Math.min(deviceRatio, 1)
            : Math.min(
                deviceRatio,
                2,
                Math.sqrt(fullTerrainPixelBudget / (width * height)),
              )
        // Keep scroll-driven projection on the same backing store from globe to map.
        // Direct dragging is the only interaction that uses a smaller terrain buffer.
        const draggingGlobe =
          kind === 'webgl' && p <= endOfGlobe && drag?.claimed
        const terrainRatio = draggingGlobe
          ? Math.min(
              ratio,
              1.5,
              Math.sqrt(dragGlobePixelBudget / (width * height)),
            )
          : ratio
        const bw = Math.round(width * terrainRatio)
        const bh = Math.round(height * terrainRatio)
        if (textureCanvas.width !== bw || textureCanvas.height !== bh) {
          textureCanvas.width = bw
          textureCanvas.height = bh
        }
        const inkWidth = Math.round(width * ratio)
        const inkHeight = Math.round(height * ratio)
        if (marks.width !== inkWidth || marks.height !== inkHeight) {
          marks.width = inkWidth
          marks.height = inkHeight
        }
        renderer.draw(
          c,
          terrainRatio,
          detailReady ? ease(3.21, 3.8, p) : 0,
        )
        ink.draw(c, ratio, kind === 'cpu')
        drewAtlas = true
      }
    }

    function down(e: PointerEvent) {
      if (
        e.button !== 0 ||
        state.current.progress > endOfGlobe ||
        kind === 'static'
      )
        return
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        lon: longitude,
        lat: latitude,
        claimed: e.pointerType !== 'touch',
      }
      if (drag.claimed) hit.setPointerCapture(e.pointerId)
      hit.dataset.dragging = 'true'
    }
    function move(e: PointerEvent) {
      if (
        !drag ||
        drag.id !== e.pointerId ||
        state.current.progress > endOfGlobe
      )
        return
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y
      if (!drag.claimed) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return
        if (Math.abs(dy) > Math.abs(dx)) {
          end(e)
          return
        }
        drag.claimed = true
        hit.setPointerCapture(e.pointerId)
      }
      const degreesPerPixel =
        72 /
        camera(host.clientWidth, host.clientHeight, 3, longitude, latitude)
          .globeRadius
      longitude = wrap(drag.lon - dx * degreesPerPixel)
      latitude = Math.max(-82, Math.min(82, drag.lat + dy * degreesPerPixel))
      wake()
    }
    function end(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return
      drag = null
      delete hit.dataset.dragging
      if (hit.hasPointerCapture(e.pointerId))
        hit.releasePointerCapture(e.pointerId)
      wake()
    }
    function key(e: KeyboardEvent) {
      if (kind === 'static') return
      switch (e.key) {
        case 'ArrowLeft':
          longitude = wrap(longitude - 12)
          break
        case 'ArrowRight':
          longitude = wrap(longitude + 12)
          break
        case 'ArrowUp':
          latitude = Math.min(82, latitude + 8)
          break
        case 'ArrowDown':
          latitude = Math.max(-82, latitude - 8)
          break
        case 'Home':
          longitude = 8
          latitude = 26
          break
        default:
          return
      }
      e.preventDefault()
      wake()
    }
    function visibility() {
      if (document.hidden || !isVisible) {
        cancelAnimationFrame(frame)
        frame = 0
      } else wake()
    }
    hit.addEventListener('pointerdown', down)
    hit.addEventListener('pointermove', move)
    hit.addEventListener('pointerup', end)
    hit.addEventListener('pointercancel', end)
    hit.addEventListener('lostpointercapture', end)
    hit.addEventListener('keydown', key)
    const resize = new ResizeObserver(wake)
    resize.observe(host)
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      visibility()
    })
    observer.observe(host)
    document.addEventListener('visibilitychange', visibility)
    invalidate.current = wake
    wake()
    return () => {
      alive = false
      invalidate.current = () => {}
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
      document.removeEventListener('visibilitychange', visibility)
      hit.removeEventListener('pointerdown', down)
      hit.removeEventListener('pointermove', move)
      hit.removeEventListener('pointerup', end)
      hit.removeEventListener('pointercancel', end)
      hit.removeEventListener('lostpointercapture', end)
      hit.removeEventListener('keydown', key)
      clearTimeout(releaseTimer)
      release()
    }
  }, [])

  return (
    <div
      ref={root}
      className="geographic-plate"
      data-scene={scene}
      data-active={props.active}
      aria-hidden={!props.active}
    >
      {props.active && poster && (
        <picture className="geo-static-plate">
          <source
            media={portrait}
            srcSet={base + 'static/' + scene + '-mobile.webp'}
          />
          <source srcSet={base + 'static/' + scene + '.webp'} />
          <img alt="" />
        </picture>
      )}
      <div ref={surface} className="geo-print" aria-hidden="true" />
      <div
        ref={grip}
        className="geo-grip"
        role="group"
        aria-roledescription="rotatable globe"
        aria-label="Rotate the globe with the arrow keys. Home restores the initial view."
        aria-hidden={!interactive}
        tabIndex={interactive ? 0 : -1}
        data-interactive={interactive}
      />
    </div>
  )
}
