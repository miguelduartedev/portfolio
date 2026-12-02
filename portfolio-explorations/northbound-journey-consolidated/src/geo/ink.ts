import {
  ease,
  mix,
  project,
  radians as degrees,
  type Camera,
} from './projection'
import outlines from './outlines.json'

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
const names: [number, number, string, boolean][] = [
  [-8.05, 40.55, 'P O R T U G A L', false],
  [26.65, 64.25, 'F I N L A N D', false],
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
  [-11.9, 39.9, 'Atlantic Ocean', true],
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

export const routeReveal = (progress: number) => ease(4.28, 4.96, progress)

export class GeographicInk {
  constructor(
    private ink: CanvasRenderingContext2D,
    private state: Camera,
  ) {}
  private point(lon: number, lat: number) {
    return project(this.state, lon, lat)
  }
  draw(c: Camera, ratio: number, cpu: boolean) {
    this.state = c
    const g = this.ink
    g.setTransform(ratio, 0, 0, ratio, 0, 0)
    g.clearRect(0, 0, c.w, c.h)
    if (cpu) this.fallbackGrid()
    if (c.p < 3.52) this.globeLabels(1 - ease(3.12, 3.52, c.p))
    if (c.p < 3.2) this.limb(1 - ease(3.02, 3.2, c.p))
    const regional = ease(3.5, 3.95, c.p)
    if (regional > 0) {
      this.countries(regional)
      this.labels(regional)
    }
    this.points()
  }
  private countries(alpha: number) {
    const g = this.ink
    g.save()
    g.globalAlpha = alpha
    for (const [key, rings] of Object.entries(outlines)) {
      const active =
        key === 'PRT'
          ? 1 - ease(4.1, 4.7, this.state.p)
          : ease(5.2, 5.9, this.state.p)
      const path = new Path2D()
      for (const ring of rings) {
        ring.forEach(([lon, lat], i) => {
          const pt = this.point(lon, lat)
          if (i === 0) path.moveTo(pt.x, pt.y)
          else path.lineTo(pt.x, pt.y)
        })
        path.closePath()
      }
      const treatment = key === 'PRT' ? this.state.lisbon : this.state.finland
      const sage = [mix(131, 129, treatment), mix(143, 153, treatment), mix(97, 122, treatment)]
      g.fillStyle = `rgba(${sage},${mix(0.09 + 0.12 * active, 1, treatment)})`
      g.fill(path, 'evenodd')
      g.lineWidth = 0.65 + 0.75 * active
      g.strokeStyle = '#6f7351'
      g.stroke(path)
    }
    g.restore()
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
    const finlandFocus = ease(5.42, 5.94, c.p)
    const finlandNames = c.w < c.h
      ? ['F I N L A N D', 'BALTIC SEA']
      : ['F I N L A N D', 'Estonia']
    for (const [lon, lat, label, ocean] of names) {
      if (
        c.w < 580 &&
        c.p > 4.4 &&
        c.p < 5.5 &&
        !ocean &&
        !['Spain', 'France', 'Germany', 'Sweden'].includes(label)
      )
        continue
      // Bring the existing regional labels into the Lisbon aperture as it settles.
      const regionalOffset =
        label === 'Spain' ? -1.8 : label === 'Atlantic Ocean' ? 0.9 : 0
      const compactLisbon = c.w < c.h || c.h < 600
      const lisbonOffset = label === 'Spain'
        ? (compactLisbon ? -0.75 : -0.35)
        : label === 'Atlantic Ocean' ? (compactLisbon ? 0.95 : 0.20) : 0
      const lisbonLatitude = compactLisbon && label === 'Spain' ? -0.34 * c.lisbon : 0
      const finlandOffset = c.w < c.h && label === 'F I N L A N D'
        ? -2.35 * finlandFocus
        : 0
      const pt = this.point(
        lon + regionalOffset * c.focus + lisbonOffset * c.lisbon + finlandOffset,
        lat + lisbonLatitude,
      )
      if (
        !pt.visible ||
        pt.x < -30 ||
        pt.x > c.w + 30 ||
        pt.y < 0 ||
        pt.y > c.h
      )
        continue
      if (label === 'NORTH ATLANTIC' && c.p < 4.55) continue
      g.font = ocean ? 'italic 11px Georgia,serif' : 'italic 14px Georgia,serif'
      const width = g.measureText(label).width / 2 + 10
      const edge = Math.hypot(
        (Math.abs(pt.x - c.x) + width) / c.maskX,
        (Math.abs(pt.y - c.y) + 9) / c.maskY,
      )
      const margin = Math.min(pt.x - width, c.w - pt.x - width)
      const finlandVisibility = finlandNames.includes(label)
        ? (1 - ease(0.73, 0.9, edge)) * ease(0, 14, margin)
        : 0
      const lisbonVisibility = ['P O R T U G A L', 'Spain', 'Atlantic Ocean'].includes(label)
        ? (1 - ease(0.82, 0.94, edge)) * ease(0, 14, margin)
        : 0
      const visibility = mix(
        mix(1, lisbonVisibility, c.lisbon),
        finlandVisibility,
        label === 'Karelia' ? ease(5.04, 5.49, c.p) : finlandFocus,
      )
      if (visibility <= 0) continue
      g.globalAlpha = alpha * (ocean ? 0.65 : 0.78) * visibility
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
      if (c.lisbon + c.finland > 0) {
        const nameOpacity = g.globalAlpha
        g.globalAlpha *= (c.lisbon + c.finland) * 0.55
        g.strokeStyle = '#e4dfc9'
        g.lineWidth = 1.4
        g.lineJoin = 'round'
        g.strokeText(label, pt.x, pt.y)
        g.globalAlpha = nameOpacity
      }
      g.fillText(label, pt.x, pt.y)
    }
    g.restore()
  }
  private points() {
    const c = this.state,
      g = this.ink
    const reveal = routeReveal(c.p)
    if (reveal > 0) {
      g.save()
      g.globalAlpha = 1 - ease(5.34, 5.88, c.p)
      g.lineWidth = 4.4
      g.strokeStyle = '#fff4d8'
      g.beginPath()
      for (let i = 0; i <= Math.floor(reveal * 120); i++) {
        const [lon, lat] = route[i],
          pt = this.point(lon, lat)
        if (i === 0) g.moveTo(pt.x, pt.y)
        else g.lineTo(pt.x, pt.y)
      }
      g.stroke()
      g.lineWidth = 2.4
      g.strokeStyle = '#88452f'
      g.setLineDash([8, 2.5])
      g.stroke()
      g.restore()
    }
    const alpha = ease(2.43, 2.90, c.p)
    if (alpha <= 0) return
    const regional = ease(3.32, 3.82, c.p)
    const globeSize = c.w < 600 ? 12 : 14
    const labelSize = mix(globeSize, c.w < 600 ? 17 : 22, regional)
    const dotSize = mix(c.w < 600 ? 2.7 : 3.2, 4.2, regional)
    g.save()
    g.textBaseline = 'middle'
    for (const { lon, lat, name } of locations) {
      const pt = this.point(lon, lat)
      if (
        !pt.visible ||
        pt.x < -90 ||
        pt.x > c.w + 90 ||
        pt.y < -15 ||
        pt.y > c.h + 15
      )
        continue
      g.globalAlpha = alpha
      g.beginPath()
      g.fillStyle = '#975234'
      g.strokeStyle = '#fff5d7'
      g.lineWidth = 1.5
      g.arc(pt.x, pt.y, dotSize, 0, 2 * Math.PI)
      g.fill()
      g.stroke()
      const north = name === 'Helsinki' ? ease(5.45, 5.94, c.p) : 0
      const compact = c.w >= c.h && c.w <= 1079
      g.font = `italic ${mix(labelSize, compact ? 18 : labelSize, north)}px Georgia,serif`
      g.fillStyle = '#283e35'
      g.lineWidth = 3
      g.strokeStyle = 'rgba(237,232,207,.88)'
      const helsinkiOnLeft = c.p > 5.55 && (c.w < c.h || (c.w >= 1080 && c.h >= 600))
      const rightRoom = north > 0 ? g.measureText(name).width + 12 : 88
      const alignLeft =
        (name === 'Helsinki' && !helsinkiOnLeft && pt.x < c.w - rightRoom) ||
        pt.x < 80
      g.textAlign = alignLeft ? 'left' : 'right'
      const gap = mix(7, 9, regional)
      const tx = pt.x + (alignLeft ? gap : -gap),
        ty = pt.y - mix(4, 6, regional)
      g.strokeText(name, tx, ty)
      g.fillText(name, tx, ty)
    }
    g.restore()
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
    const interval = c.p > 3.7 ? 5 : 15
    for (let lon = -180; lon < 180; lon += interval)
      grid(Array.from({ length: 91 }, (_, i) => [lon, -90 + 2 * i]))
    for (let lat = -75; lat <= 75; lat += interval)
      grid(Array.from({ length: 181 }, (_, i) => [-180 + 2 * i, lat]))
    g.restore()
  }
}
