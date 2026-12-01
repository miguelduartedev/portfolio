import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createGlPlate } from './plate-renderer'
import { createCpuPlate } from './cpu-plate'
import { camera, ease, radians } from './projection'
import { GeographicInk, routeReveal } from './ink'
import './geography.css'

type Props = {
  progress: number
  paused: boolean
  reduced: boolean
  active: boolean
}
const base = import.meta.env.BASE_URL + 'geography/'
const wrap = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180

export default function GeographicPlate(props: Props) {
  const [poster, setPoster] = useState(true)
  const root = useRef<HTMLDivElement>(null)
  const grip = useRef<HTMLDivElement>(null)
  const surface = useRef<HTMLDivElement>(null)
  const state = useRef(props)
  const invalidate = useRef<() => void>(() => {})
  const interactive =
    props.active && props.progress >= 2.85 && props.progress <= 3.005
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
  }, [props.progress, props.paused, props.reduced, props.active])

  useEffect(() => {
    const host = root.current!,
      mount = surface.current!,
      hit = grip.current!
    let alive = true,
      frame = 0,
      lastTime = 0,
      wakeAt = 0,
      isVisible = true
    let longitude = 8,
      latitude = 26,
      dirty = true,
      ready = false
    let renderer: ReturnType<typeof createCpuPlate> | null = null
    let kind: 'webgl' | 'cpu' | 'static' = 'static'
    let ink: GeographicInk | null = null
    let textureCanvas: HTMLCanvasElement | null = null
    const marks = document.createElement('canvas')
    const images: HTMLImageElement[] = []
    let attempted = false
    let yawSpeed = 0,
      pitchSpeed = 0,
      sampleTime = 0,
      hasMomentum = false
    let drag: {
      id: number
      x: number
      y: number
      lon: number
      lat: number
      claimed: boolean
    } | null = null

    function wake() {
      dirty = true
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
      const name = i === 0 ? 'world' : 'europe'
      const img = new Image()
      images[i] = img
      img.onload = () => {
        if (!alive || !renderer) return
        try {
          renderer.load(i, img)
        } catch {
          if (kind === 'webgl') install(true)
        }
        if (i === 0) {
          ready = true
          setPoster(kind === 'static')
        }
        wake()
      }
      img.onerror = () => {
        if (!i && alive) host.dataset.renderer = kind = 'static'
      }
      img.src = base + name + '.webp'
    }

    function paint(time: number) {
      frame = 0
      const { progress: p, paused, reduced, active } = state.current
      if (!alive || !active || !isVisible || document.hidden) {
        lastTime = 0
        return
      }
      if (!attempted) init()
      if (renderer && !images[1] && p >= 2.92) loadTexture(1)
      const width = host.clientWidth,
        height = host.clientHeight
      if (!width || !height) return
      if (p > 3 || reduced || paused) {
        hasMomentum = false
        yawSpeed = pitchSpeed = 0
      }
      const spin =
        !hasMomentum &&
        ready &&
        kind !== 'static' &&
        !paused &&
        !reduced &&
        !drag &&
        p > 2.55 &&
        p <= 3 &&
        time > wakeAt
      const dt = lastTime ? time - lastTime : 0
      if (!dirty && (spin || hasMomentum) && dt < (kind === 'cpu' ? 100 : 32)) {
        frame = requestAnimationFrame(paint)
        return
      }
      if (hasMomentum) {
        const elapsed = Math.min(dt, 100)
        longitude = wrap(longitude + yawSpeed * elapsed)
        latitude = Math.max(-82, Math.min(82, latitude + pitchSpeed * elapsed))
        const damp = Math.exp(-elapsed / 155)
        yawSpeed *= damp
        pitchSpeed *= damp
        hasMomentum = Math.hypot(yawSpeed, pitchSpeed) > 0.001
      }
      if (spin) longitude = wrap(longitude - Math.min(dt, 120) * 0.0026)
      lastTime = time
      dirty = false
      const c = camera(width, height, p, longitude, latitude)
      const vars = host.style
      vars.setProperty('--geo-x', c.x + 'px')
      vars.setProperty('--geo-y', c.y + 'px')
      vars.setProperty('--geo-r', c.globeRadius + 'px')
      vars.setProperty('--geo-mx', c.maskX + 'px')
      vars.setProperty('--geo-my', c.maskY + 'px')
      host.dataset.longitude = (c.lon / radians).toFixed(4)
      host.dataset.latitude = (c.lat / radians).toFixed(4)
      host.dataset.route = routeReveal(p).toFixed(4)
      host.dataset.flatten = c.flatten.toFixed(4)
      host.dataset.ready = String(ready)
      if (ready && renderer && textureCanvas && ink && kind !== 'static') {
        const ratio = Math.min(
          window.devicePixelRatio || 1,
          kind === 'cpu' ? 1 : 1.35,
        )
        // Bound inverse-projection samples independently of fine cartographic lettering.
        const terrainRatio =
          kind === 'webgl'
            ? Math.min(ratio, Math.sqrt(600_000 / (width * height)))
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
          images[1]?.naturalWidth ? ease(3.21, 3.8, p) : 0,
        )
        ink.draw(c, ratio, kind === 'cpu')
      }
      if (
        (hasMomentum ||
          spin ||
          (ready &&
            !drag &&
            !paused &&
            !reduced &&
            p > 2.55 &&
            p <= 3 &&
            time <= wakeAt)) &&
        !frame
      )
        frame = requestAnimationFrame(paint)
    }

    function down(e: PointerEvent) {
      if (e.button !== 0 || state.current.progress > 3.005 || kind === 'static')
        return
      hasMomentum = false
      yawSpeed = pitchSpeed = 0
      sampleTime = performance.now()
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
      wake()
    }
    function move(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId || state.current.progress > 3.005)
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
      const newLon = wrap(drag.lon - dx * degreesPerPixel)
      const newLat = Math.max(
        -82,
        Math.min(82, drag.lat + dy * degreesPerPixel),
      )
      const now = performance.now(),
        dt = Math.max(12, now - sampleTime)
      yawSpeed = Math.max(
        -0.075,
        Math.min(0.075, wrap(newLon - longitude) / dt),
      )
      pitchSpeed = Math.max(-0.045, Math.min(0.045, (newLat - latitude) / dt))
      longitude = newLon
      latitude = newLat
      sampleTime = now
      wake()
    }
    function end(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return
      hasMomentum =
        drag.claimed &&
        e.type === 'pointerup' &&
        performance.now() - sampleTime < 130 &&
        !state.current.paused &&
        !state.current.reduced &&
        state.current.progress <= 3 &&
        Math.hypot(yawSpeed, pitchSpeed) > 0.002
      drag = null
      delete hit.dataset.dragging
      if (hit.hasPointerCapture(e.pointerId))
        hit.releasePointerCapture(e.pointerId)
      wakeAt = performance.now() + 800
      wake()
    }
    function key(e: KeyboardEvent) {
      if (kind === 'static') return
      hasMomentum = false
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
      wakeAt = performance.now() + 1200
      wake()
    }
    function visibility() {
      if (document.hidden || !isVisible) {
        cancelAnimationFrame(frame)
        frame = 0
        lastTime = 0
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
      textureCanvas?.removeEventListener('webglcontextlost', lost)
      images.forEach((img) => {
        img.onload = img.onerror = null
      })
      renderer?.destroy()
      mount.replaceChildren()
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
            media="(orientation: portrait)"
            srcSet={base + 'static/' + scene + '-mobile.webp'}
          />
          <img src={base + 'static/' + scene + '.webp'} alt="" />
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
