export const radians = Math.PI / 180
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const ease = (a: number, b: number, value: number) => {
  const t = Math.max(0, Math.min(1, (value - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export const routeReveal = (progress: number) => ease(4.28, 4.96, progress)

export function camera(
  w: number,
  h: number,
  p: number,
  longitude: number,
  latitude: number,
) {
  const portrait = w < h
  // Leave the upper and lower edges of a phone map clear of the header and
  // opening lines of the career narrative. Labels stay at their native size.
  const phonePortrait = portrait && w <= 680
  const regionalScale = phonePortrait ? 0.86 : 1
  const unfold = ease(3, 3.97, p)
  const widen = ease(4.01, 4.87, p)
  const north = ease(5.04, 5.96, p)
  const regional = (world: number, pt: number, eu: number, fi: number) =>
    mix(mix(mix(world, pt, unfold), eu, widen), fi, north)
  const globeRadius = Math.min(
    w * (portrait ? 0.43 : 0.31),
    h * (portrait ? 0.25 : 0.36),
  ) * (phonePortrait ? 0.94 : 1)
  const portugal = Math.min(h * 4.68, w * 9.7) * 0.88 * regionalScale
  const europe = Math.min(h * 1.28, w * (portrait ? 1.48 : 1.82))
  const narrowLandscape = 1 - ease(1.33, 1.56, w / h)
  const finland = portrait
    ? Math.min(h * 2.18, w * 2.54) * regionalScale
    : h * mix(1.75, 1.44, narrowLandscape)
  const finlandX = portrait ? 0.30 : mix(0.532, 0.524, narrowLandscape)
  const finlandY = portrait ? (phonePortrait ? 0.315 : 0.285) : mix(0.245, 0.29, 1 - ease(390, 600, h))
  const target = -8.1
  // Choose the shortest arc for a globe released at any longitude.
  const start = target + ((longitude - target + 540) % 360) - 180
  const regionalX = portrait ? 0.56 : 0.725
  const regionalY = portrait
    ? Math.max(0.27, Math.min(0.292, (0.63 * w) / h)) + (phonePortrait ? 0.031 : 0.006)
    : 0.307
  return {
    x:
      w *
      regional(
        portrait ? 0.51 : 0.57,
        regionalX,
        portrait ? 0.5 : 0.59,
        finlandX,
      ),
    y:
      h *
      regional(
        portrait ? 0.4 : 0.46,
        regionalY,
        portrait ? 0.37 : 0.42,
        finlandY,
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
      Math.min(w * (portrait ? 0.435 : 0.42), h * 0.28) * 0.96 * regionalScale,
      w * 0.96,
      portrait ? w * 0.46 * regionalScale : Math.min(w * 0.117, h * 0.23),
    ),
    maskY: regional(
      globeRadius * 1.7 + 20,
      Math.min(h * 0.279 * 0.88 * regionalScale, portugal * 0.06),
      h * 0.9,
      h * (portrait ? 0.25 * regionalScale : 0.262),
    ),
    contextScale: mix(1, 0.85, north),
    lon: regional(start, target, 7.5, 26.1) * radians,
    lat: regional(latitude, 39.58, 50.2, 64.5) * radians,
    focus: unfold * (1 - widen),
    lisbon: ease(3.46, 3.98, p) * (1 - ease(4.01, 4.72, p)),
    finland: ease(5.43, 5.98, p),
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
