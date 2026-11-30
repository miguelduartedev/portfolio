export const radians = Math.PI / 180
export const earthRadiusKm = 6371.0088
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const ease = (a: number, b: number, value: number) => {
  const t = Math.max(0, Math.min(1, (value - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export function camera(
  w: number,
  h: number,
  p: number,
  yaw: number,
  pitch: number,
) {
  const mobile = w < 720
  const first = ease(0, 0.96, p)
  const second = ease(1.08, 1.94, p)
  const globeRadius = Math.min(w * (mobile ? 0.463 : 0.37), h * 0.345)
  const finlandScale = h * (mobile ? 2.14 : 3.4)
  const routeScale = Math.min(
    w * (mobile ? 1.28 : 1.42),
    h * (mobile ? 0.86 : 1.42),
  )
  const finlandX = mobile ? 0.5 : 0.54
  const centerLon = mix(mix(13 + yaw, 26, first), 8, second)
  const centerLat = mix(
    mix(Math.min(82, Math.max(-82, 25 + pitch)), 65, first),
    50.5,
    second,
  )
  return {
    x: w * mix(mix(0.5, finlandX, first), mobile ? 0.5 : 0.5, second),
    y:
      h *
      mix(
        mix(mobile ? 0.51 : 0.52, mobile ? 0.48 : 0.51, first),
        mobile ? 0.49 : 0.455,
        second,
      ),
    scale: Math.exp(
      mix(
        mix(Math.log(globeRadius), Math.log(finlandScale), first),
        Math.log(routeScale),
        second,
      ),
    ),
    lon: centerLon * radians,
    lat: centerLat * radians,
    flatten: ease(0.14, 0.83, p),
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
