// World coordinates are kilometres east, up and south from the grid centre.
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export interface View {
  eye: number[]
  forward: number[]
  right: number[]
  up: number[]
  focal: number
  aspect: number
  rise: number
  nature: number
  evening: number
}
export function viewAt(p: number, width: number, height: number): View {
  const portrait = width / height < 0.85
  const lift = smooth(0, 1, p),
    approach = smooth(1, 2, p),
    arrival = smooth(2, 3, p)
  const series = (a: number, b: number, c: number, d: number) =>
    lerp(lerp(lerp(a, b, lift), c, approach), d, arrival)
  const pitch = (series(90, portrait ? 37 : 45, 10, -0.35) * Math.PI) / 180
  const yaw = (series(-11, 38, 97, 122) * Math.PI) / 180
  const range = series(
    portrait ? 27 : Math.min(24, (38 * height) / width),
    portrait ? 21 : 17.8,
    10,
    10,
  )
  const x = series(portrait ? 0 : 2, portrait ? -5.8 : 0.8, 9, 11),
    z = series(-2, portrait ? 4.8 : -0.4, 3.4, 4.6)
  const y = series(0, 0.45, 0.52, 0.29)
  const forward = [
    Math.sin(yaw) * Math.cos(pitch),
    -Math.sin(pitch),
    -Math.cos(yaw) * Math.cos(pitch),
  ]
  const right = [Math.cos(yaw), 0, Math.sin(yaw)]
  const up = [
    Math.sin(yaw) * Math.sin(pitch),
    Math.cos(pitch),
    -Math.cos(yaw) * Math.sin(pitch),
  ]
  // up is the cross product of right and forward.
  return {
    eye: [
      x - range * forward[0],
      y - range * forward[1],
      z - range * forward[2],
    ],
    forward,
    right,
    up,
    aspect: width / height,
    focal: 2.08,
    rise: lift * lerp(2.9, 1.3, approach),
    nature: smooth(1.13, 2.02, p),
    evening: arrival,
  }
}
export function project(view: View, xyz: number[], w: number, h: number) {
  const v = xyz.map((n, i) => n - view.eye[i])
  const dot = (a: number[]) => a[0] * v[0] + a[1] * v[1] + a[2] * v[2]
  const depth = dot(view.forward)
  return {
    x: w * 0.5 + (h * 0.5 * view.focal * dot(view.right)) / depth,
    y: h * 0.5 - (h * 0.5 * view.focal * dot(view.up)) / depth,
    depth,
  }
}
