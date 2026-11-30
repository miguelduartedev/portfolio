import {
  camera,
  ease,
  earthRadiusKm,
  project,
  radians as degrees,
  type Camera,
} from './projection'
import { createGlPlate } from './plate-renderer'
import { createCpuPlate } from './cpu-plate'
import regions from './regions.json'
import boundaries from './boundaries.json'
import { coordinate, drawFinlandInstruments } from './atlas-instruments'

const palette = ['#c5ccaf', '#a0b495', '#829d7e', '#54775e', '#325846']
const locations = [
  { lon: -9.1498, lat: 38.72509, name: 'Lisbon' },
  { lon: 24.93545, lat: 60.16952, name: 'Helsinki' },
]
const globeNames: [number, number, string, number, boolean][] = [
  [20, 6, 'A F R I C A', 16, false],
  [20, 55, 'E U R O P E', 15, false],
  [85, 48, 'A S I A', 20, false],
  [-103, 51, 'N O R T H   A M E R I C A', 14, false],
  [-58, -11, 'S O U T H   A M E R I C A', 13, false],
  [134, -25, 'A U S T R A L I A', 14, false],
  [-36, 25, 'Atlantic Ocean', 15, true],
  [68, -18, 'Indian Ocean', 15, true],
  [-128, -7, 'Pacific Ocean', 16, true],
  [-36, 74, 'Greenland', 11, true],
  [15, 24, 'S a h a r a', 10, true],
  [95, 30, 'Himalaya', 10, true],
]
const density = new Map(regions.map((r) => [r.id, r.density]))
const names: [number, number, string, boolean][] = [
  [-17, 48, 'NORTH ATLANTIC', true],
  [3, 56, 'NORTH SEA', true],
  [19.8, 57.5, 'BALTIC SEA', true],
  [13, 37, 'MEDITERRANEAN SEA', true],
  [18.8, 64.5, 'Sweden', false],
  [9.8, 62.2, 'Norway', false],
  [2.2, 46.1, 'France', false],
  [-3.5, 40.4, 'Spain', false],
  [10.3, 51.4, 'Germany', false],
  [19, 51.6, 'Poland', false],
  [14, 42, 'Italy', false],
  [25.7, 58.6, 'Estonia', false],
  [31, 62.7, 'Karelia', false],
  [22, 62.6, 'Gulf of Bothnia', true],
]

const [routeStart, routeEnd] = locations.map(({ lon, lat }) => [
  Math.cos(lat * degrees) * Math.cos(lon * degrees),
  Math.cos(lat * degrees) * Math.sin(lon * degrees),
  Math.sin(lat * degrees),
])
const centralAngle = Math.acos(
  routeStart.reduce((s, v, i) => s + v * routeEnd[i], 0),
)
export const routeKilometres = earthRadiusKm * centralAngle
function geodesic(t: number): [number, number] {
  const p = routeStart.map(
    (v, i) =>
      (Math.sin((1 - t) * centralAngle) * v +
        Math.sin(t * centralAngle) * routeEnd[i]) /
      Math.sin(centralAngle),
  )
  return [Math.atan2(p[1], p[0]) / degrees, Math.asin(p[2]) / degrees]
}
const route = Array.from({ length: 121 }, (_, i) => geodesic(i / 120))

export class Geography {
  private readonly renderer: ReturnType<typeof createCpuPlate>
  private readonly cpu: boolean
  private readonly overlay: HTMLCanvasElement
  private readonly ink: CanvasRenderingContext2D
  private state: Camera
  private last: [number, number, number, string] = [0, 0, 0, 'FI-01']
  private hits = new Map<string, Path2D>()
  private finished = false
  private tileReady = false
  constructor(private readonly canvas: HTMLCanvasElement) {
    const gpu = createGlPlate(canvas)
    this.cpu = !gpu
    this.renderer = gpu ?? createCpuPlate(canvas)
    this.overlay = document.createElement('canvas')
    this.overlay.className = 'geography geo-ink'
    this.overlay.style.pointerEvents = 'none'
    this.overlay.setAttribute('aria-hidden', 'true')
    canvas.after(this.overlay)
    this.ink = this.overlay.getContext('2d')!
    this.state = camera(1, 1, 0, 0, 0)
    for (const [i, name] of ['world', 'europe'].entries()) {
      const image = new Image()
      image.onload = () => {
        if (this.finished) return
        this.renderer.load(i, image)
        if (i === 1) this.tileReady = true
        this.render(...this.last)
      }
      image.src = new URL('geography/' + name + '.webp', document.baseURI).href
    }
  }
  point(lon: number, lat: number) {
    return project(this.state, lon, lat)
  }
  render(p: number, yaw: number, pitch: number, selected: string) {
    this.last = [p, yaw, pitch, selected]
    const w = this.canvas.clientWidth,
      h = this.canvas.clientHeight
    if (!w || !h || this.finished) return
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const bw = Math.round(w * dpr),
      bh = Math.round(h * dpr)
    if (this.canvas.width !== bw || this.canvas.height !== bh) {
      this.canvas.width = this.overlay.width = bw
      this.canvas.height = this.overlay.height = bh
    }
    const c = (this.state = camera(w, h, p, yaw, pitch))
    const detail = ease(0.4, 0.86, p) * (this.tileReady ? 1 : 0)
    this.renderer.draw(c, dpr, detail)
    const g = this.ink
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, h)
    if (this.cpu) this.fallbackGrid()
    if (p < 0.57) this.globeLabels(1 - ease(0.21, 0.57, p))
    if (p < 0.35) this.limb(1 - ease(0.02, 0.34, p))
    this.hits.clear()
    const regionAlpha = ease(0.6, 0.92, p) * (1 - ease(1.05, 1.53, p))
    if (regionAlpha > 0.001) this.regions(selected, regionAlpha)
    if (detail > 0.15) this.labels(detail)
    const scaleAlpha = ease(0.82, 0.99, p) * (1 - ease(1.06, 1.31, p))
    if (scaleAlpha > 0) drawFinlandInstruments(g, c, scaleAlpha)
    this.points()
    g.globalAlpha = 1
    return c
  }
  private globeLabels(alpha: number) {
    const c = this.state,
      g = this.ink
    g.save()
    g.beginPath()
    g.arc(c.x, c.y, c.scale, 0, Math.PI * 2)
    g.clip()
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    for (const [lon, lat, label, size, italic] of globeNames) {
      const pt = this.point(lon, lat),
        next = this.point(lon + 1, lat)
      if (!pt.visible || !next.visible) continue
      const distance = Math.hypot(pt.x - c.x, pt.y - c.y) / c.scale
      if (distance > 0.965) continue
      g.save()
      g.translate(pt.x, pt.y)
      g.rotate(Math.atan2(next.y - pt.y, next.x - pt.x))
      g.scale(
        Math.min(
          1,
          Math.hypot(next.x - pt.x, next.y - pt.y) /
            (degrees * c.scale * Math.cos(lat * degrees)),
        ),
        1,
      )
      g.font =
        (italic ? 'italic ' : '') +
        Math.max(8, (size * c.scale) / 310) +
        'px Georgia,serif'
      g.globalAlpha = alpha * 0.82
      g.fillStyle = '#34472f'
      g.fillText(label, 0, 0)
      g.restore()
    }
    g.restore()
  }
  private limb(alpha: number) {
    const { x, y, scale } = this.state,
      g = this.ink
    g.save()
    g.globalAlpha = alpha
    g.translate(x, y)
    g.strokeStyle = '#6c704e'
    g.lineWidth = 0.8
    g.beginPath()
    g.arc(0, 0, scale + 3, 0, 2 * Math.PI)
    g.stroke()
    g.strokeStyle = '#aaa380'
    g.lineWidth = 0.6
    g.beginPath()
    g.arc(0, 0, scale + 9, 0, 2 * Math.PI)
    g.stroke()
    for (let n = 0; n < 360; n += 2) {
      const a = n * degrees,
        inner = scale + (n % 10 === 0 ? 3 : 6)
      g.beginPath()
      g.moveTo(Math.sin(a) * inner, -Math.cos(a) * inner)
      g.lineTo(Math.sin(a) * (scale + 9), -Math.cos(a) * (scale + 9))
      g.stroke()
    }
    g.restore()
  }
  private regions(selected: string, alpha: number) {
    const g = this.ink
    g.save()
    g.globalAlpha = alpha
    for (const region of boundaries) {
      const path = new Path2D()
      for (const ring of region.rings) {
        ring.forEach(([lon, lat], i) => {
          const pt = this.point(lon, lat)
          if (i === 0) path.moveTo(pt.x, pt.y)
          else path.lineTo(pt.x, pt.y)
        })
        path.closePath()
      }
      const value = density.get(region.id) ?? 0
      g.fillStyle =
        region.id === selected
          ? '#ab6342'
          : palette[[10, 25, 40, 75].filter((n) => value >= n).length]
      g.fill(path, 'evenodd')
      g.lineWidth = 1.25
      g.strokeStyle = '#eef0d8'
      g.stroke(path)
      this.hits.set(region.id, path)
    }
    const region = boundaries.find((r) => r.id === selected)
    if (region) {
      const [lon, lat] = region.label,
        pt = this.point(lon, lat)
      g.fillStyle = '#fff6de'
      g.strokeStyle = '#79472e'
      g.lineWidth = 1
      g.beginPath()
      g.arc(pt.x, pt.y, 3, 0, Math.PI * 2)
      g.fill()
      g.stroke()
      g.beginPath()
      g.moveTo(pt.x + 3, pt.y)
      g.lineTo(pt.x + 15, pt.y - 11)
      g.lineTo(pt.x + 24, pt.y - 11)
      g.stroke()
      g.font = 'bold 10px monospace'
      g.textAlign = 'left'
      g.textBaseline = 'middle'
      g.strokeStyle = '#f4efdd'
      g.lineWidth = 3
      g.strokeText(region.id, pt.x + 26, pt.y - 11)
      g.fillStyle = '#593b27'
      g.fillText(region.id, pt.x + 26, pt.y - 11)
    }
    g.restore()
  }
  private labels(alpha: number) {
    const g = this.ink,
      c = this.state
    g.save()
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const occupied = locations.map(({ lon, lat }) => {
      const pt = this.point(lon, lat)
      return [pt.x - 82, pt.y - 25, pt.x + 90, pt.y + 15]
    })
    for (const [lon, lat, label, ocean] of names) {
      if (c.w < 720 && c.p > 1.4 && !ocean) continue
      const pt = this.point(lon, lat)
      if (
        !pt.visible ||
        pt.x < -30 ||
        pt.x > c.w + 30 ||
        pt.y < 0 ||
        pt.y > c.h
      )
        continue
      if (c.p < 1.48 && lat < 59 && label !== 'BALTIC SEA') continue
      g.globalAlpha = alpha * (ocean ? 0.65 : 0.78)
      g.font = ocean ? 'italic 11px Georgia,serif' : 'italic 14px Georgia,serif'
      const width = g.measureText(label).width / 2 + 10
      if (
        occupied.some(
          ([l, t, r, b]) =>
            pt.x + width > l &&
            pt.x - width < r &&
            pt.y + 9 > t &&
            pt.y - 9 < b,
        )
      )
        continue
      occupied.push([pt.x - width, pt.y - 10, pt.x + width, pt.y + 10])
      g.fillStyle = ocean ? '#3e645b' : '#384c39'
      g.fillText(label, pt.x, pt.y)
    }
    g.restore()
  }
  private points() {
    const c = this.state,
      g = this.ink
    const reveal = ease(1.2, 1.86, c.p)
    if (reveal > 0) {
      g.save()
      g.lineWidth = 5.3
      g.strokeStyle = '#fff4d8'
      g.beginPath()
      for (let i = 0; i <= Math.floor(reveal * 120); i++) {
        const [lon, lat] = route[i],
          pt = this.point(lon, lat)
        if (i === 0) g.moveTo(pt.x, pt.y)
        else g.lineTo(pt.x, pt.y)
      }
      g.stroke()
      g.lineWidth = 2.7
      g.strokeStyle = '#88452f'
      g.setLineDash([8, 2.5])
      g.stroke()
      g.restore()

      const annotation = ease(1.62, 1.96, c.p)
      if (annotation > 0) this.routeMidpoint(annotation)
    }
    const alpha = Math.max(1 - ease(0.2, 0.56, c.p), ease(1.34, 1.82, c.p))
    if (alpha <= 0) return
    g.save()
    g.globalAlpha = alpha
    g.textBaseline = 'middle'
    for (const { lon, lat, name } of locations) {
      const pt = this.point(lon, lat)
      if (!pt.visible) continue
      g.beginPath()
      g.fillStyle = '#975234'
      g.strokeStyle = '#fff5d7'
      g.lineWidth = 1.5
      g.arc(pt.x, pt.y, c.p > 1 ? 4.5 : 3.2, 0, 2 * Math.PI)
      g.fill()
      g.stroke()
      g.font =
        c.p > 1 ? 'italic 23px Georgia,serif' : 'italic 12px Georgia,serif'
      g.fillStyle = '#283e35'
      g.lineWidth = 3
      g.strokeStyle = 'rgba(237,232,207,.88)'
      const alignLeft = name === 'Helsinki' || pt.x < 90
      g.textAlign = alignLeft ? 'left' : 'right'
      const tx = pt.x + (alignLeft ? 9 : -9),
        ty = pt.y - 6
      g.strokeText(name, tx, ty)
      g.fillText(name, tx, ty)
      if (c.p > 1.65) {
        g.globalAlpha = ease(1.65, 1.98, c.p) * 0.64
        g.font = '9px Inter, sans-serif'
        const coords =
          coordinate(lat, 'S', 'N', 2) + ' / ' + coordinate(lon, 'W', 'E', 2)
        g.strokeText(coords, tx, ty + 15)
        g.fillText(coords, tx, ty + 15)
        g.globalAlpha = alpha
      }
    }
    g.restore()
  }
  private routeMidpoint(alpha: number) {
    const ink = this.ink
    const mid = this.point(...route[60])
    const next = this.point(...route[61])
    const normal = Math.atan2(next.y - mid.y, next.x - mid.x) + Math.PI / 2
    const dx = Math.cos(normal) * 6
    const dy = Math.sin(normal) * 6
    ink.save()
    ink.globalAlpha = alpha * 0.62
    ink.strokeStyle = ink.fillStyle = '#713e2c'
    ink.lineWidth = 0.9
    ink.beginPath()
    ink.moveTo(mid.x - dx, mid.y - dy)
    ink.lineTo(mid.x + dx, mid.y + dy)
    ink.stroke()
    if (this.state.w >= 720 && this.state.h > 500) {
      ink.font = '9px Inter, sans-serif'
      ink.textAlign = 'left'
      ink.textBaseline = 'top'
      const distance = Math.round(routeKilometres / 2).toLocaleString('en-US')
      ink.fillText('HALFWAY · ' + distance + ' KM', mid.x + dx + 5, mid.y + dy + 14)
    }
    ink.restore()
  }
  private fallbackGrid() {
    const c = this.state,
      g = this.ink
    g.save()
    g.lineWidth = 0.55
    g.strokeStyle = 'rgba(51,70,59,.42)'
    const grid = (points: number[][]) => {
      g.beginPath()
      let prior = false
      for (const [lon, lat] of points) {
        const pos = this.point(lon, lat)
        if (pos.visible) {
          if (prior) g.lineTo(pos.x, pos.y)
          else g.moveTo(pos.x, pos.y)
        }
        prior = pos.visible
      }
      g.stroke()
    }
    const interval = c.p > 0.7 ? 5 : 15
    for (let lon = -180; lon < 180; lon += interval)
      grid(Array.from({ length: 91 }, (_, i) => [lon, -90 + 2 * i]))
    for (let lat = -75; lat <= 75; lat += interval)
      grid(Array.from({ length: 181 }, (_, i) => [-180 + 2 * i, lat]))
    g.restore()
  }
  hit(x: number, y: number) {
    const rect = this.canvas.getBoundingClientRect(),
      g = this.ink
    g.save()
    g.setTransform(1, 0, 0, 1, 0, 0)
    let id: string | null = null
    for (const [key, path] of this.hits) {
      if (g.isPointInPath(path, x - rect.left, y - rect.top, 'evenodd')) {
        id = key
        break
      }
    }
    g.restore()
    return id
  }
  destroy() {
    this.finished = true
    this.renderer.destroy()
    this.overlay.remove()
    this.hits.clear()
  }
}
