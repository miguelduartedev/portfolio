export const radians = Math.PI / 180
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const ease = (a: number, b: number, value: number) => {
  const t = Math.max(0, Math.min(1, (value - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export function camera(
  w: number,
  h: number,
  p: number,
  longitude: number,
  latitude: number,
) {
  const portrait = w < h
  const unfold = ease(3, 3.97, p)
  const widen = ease(4.01, 4.87, p)
  const north = ease(5.04, 5.96, p)
  const regional = (world: number, pt: number, eu: number, fi: number) =>
    mix(mix(mix(world, pt, unfold), eu, widen), fi, north)
  const globeRadius = Math.min(
    w * (portrait ? 0.43 : 0.31),
    h * (portrait ? 0.25 : 0.36),
  )
  const portugal = Math.min(h * 4.7, w * (portrait ? 4.3 : 3.7))
  const europe = Math.min(h * 1.28, w * (portrait ? 1.48 : 1.82))
  const finland = Math.min(h * 2.45, w * (portrait ? 2.75 : 2.5))
  const target = -8.1
  // Choose the shortest arc for a globe released at any longitude.
  const start = target + ((longitude - target + 540) % 360) - 180
  const regionalX = portrait ? 0.64 : 0.7
  const regionalY = portrait ? 0.34 : 0.43
  return {
    x:
      w *
      regional(
        portrait ? 0.51 : 0.57,
        regionalX,
        portrait ? 0.5 : 0.59,
        portrait ? 0.28 : 0.45,
      ),
    y:
      h *
      regional(
        portrait ? 0.4 : 0.46,
        regionalY,
        portrait ? 0.37 : 0.42,
        portrait ? 0.31 : 0.32,
      ),
    scale: Math.exp(
      regional(
        Math.log(globeRadius),
        Math.log(portugal),
        Math.log(europe),
        Math.log(finland),
      ),
    ),
    maskX: regional(
      globeRadius * 1.7 + 20,
      w * (portrait ? 0.58 : 0.32),
      w * 0.96,
      w * (portrait ? 0.46 : 0.23),
    ),
    maskY: regional(
      globeRadius * 1.7 + 20,
      h * (portrait ? 0.32 : 0.45),
      h * 0.9,
      h * (portrait ? 0.25 : 0.34),
    ),
    lon: regional(start, target, 7.5, 26.1) * radians,
    lat: regional(latitude, 39.78, 50.2, 64.5) * radians,
    flatten: ease(3.12, 3.87, p),
    globeRadius,
    w,
    h,
    p,
  }
}
export type Camera = ReturnType<typeof camera>
export function project(c: Camera, lon: number, lat: number) {
  const l = lon * radians - c.lon,
    b = lat * radians
  const east = Math.cos(b) * Math.sin(l)
  const north =
    Math.cos(c.lat) * Math.sin(b) - Math.sin(c.lat) * Math.cos(b) * Math.cos(l)
  const z =
    Math.sin(c.lat) * Math.sin(b) + Math.cos(c.lat) * Math.cos(b) * Math.cos(l)
  // Radius changes from sin(c) to 2sin(c/2), preserving each point's azimuth.
  const k = mix(1, Math.sqrt(2 / Math.max(0.00001, 1 + z)), c.flatten)
  return {
    x: c.x + east * k * c.scale,
    y: c.y - north * k * c.scale,
    visible: z >= 0,
  }
}
