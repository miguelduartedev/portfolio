import { ease, mix, type Camera } from './projection'
import { coverageTiles, regionalStyle } from './regional-style'

/** A low-resolution inverse projection for systems without a WebGL context.
 * It uses the same two local maps and geographic camera as the GPU renderer.
 */
export function createCpuPlate(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  const raster = document.createElement('canvas'),
    pixels = raster.getContext('2d')!
  const plates: ImageData[] = []
  const paper = [239, 235, 214]
  const { land, water, ink, relief, landOpacity, waterOpacity, shoreOpacity,
    washPerimeter, inkPerimeter } = regionalStyle
  return {
    load(i: number, img: HTMLImageElement) {
      const source = document.createElement('canvas')
      source.width = Math.min(img.width, 1536)
      source.height = Math.round((img.height * source.width) / img.width)
      const c = source.getContext('2d')!
      c.drawImage(img, 0, 0, source.width, source.height)
      plates[i] = c.getImageData(0, 0, source.width, source.height)
    },
    draw(c: Camera, _ratio: number, detail: number) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      if (!plates[0]) return
      const factor = Math.min(1, 600 / Math.max(c.w, c.h))
      const width = Math.round(c.w * factor),
        height = Math.round(c.h * factor)
      if (raster.width !== width || raster.height !== height) {
        raster.width = width
        raster.height = height
      }
      const frame = pixels.createImageData(width, height),
        rad = c.scale * factor
      const sx = c.x * factor,
        sy = c.y * factor,
        s = Math.sin(c.lat),
        co = Math.cos(c.lat)
      const limit = 1 + (Math.SQRT2 - 1) * c.flatten
      const tile = c.finland > 0 ? 1 : 0
      const coveragePlate = plates[tile + 2]
      const extent = coverageTiles[tile]
      const regional = c.lisbon + c.finland
      const maskX = c.maskX * c.contextScale * factor
      const maskY = c.maskY * c.contextScale * factor
      const lowX = Math.max(0, Math.floor(sx - rad * limit)),
        highX = Math.min(width, Math.ceil(sx + rad * limit))
      for (
        let y = Math.max(0, Math.floor(sy - rad * limit));
        y < Math.min(height, sy + rad * limit);
        y++
      ) {
        for (let x = lowX; x < highX; x++) {
          const nx = (x - sx) / rad,
            ny = (sy - y) / rad,
            r = Math.hypot(nx, ny)
          if (r >= limit) continue
          let a =
            c.flatten === 1 ? 2 * Math.asin(r / 2) : Math.asin(Math.min(1, r))
          if (c.flatten > 0 && c.flatten < 1) {
            a = (r / limit) * Math.PI * 0.5
            for (let j = 0; j < 4; j++)
              a -=
                (Math.sin(a) * (1 - c.flatten) +
                  2 * Math.sin(a / 2) * c.flatten -
                  r) /
                Math.max(
                  0.001,
                  Math.cos(a) * (1 - c.flatten) + Math.cos(a / 2) * c.flatten,
                )
          }
          const z = Math.cos(a),
            k = Math.sin(a) / Math.max(0.000001, r),
            east = nx * k,
            north = ny * k
          const lat =
            (Math.asin(Math.min(1, Math.max(-1, z * s + north * co))) * 180) /
            Math.PI
          const lon =
            ((((c.lon + Math.atan2(east, z * co - north * s)) * 180) / Math.PI +
              540) %
              360) -
            180
          let plate = plates[0],
            u = lon / 360 + 0.5,
            v = 0.5 - lat / 180
          if (
            plates[1] &&
            detail > 0.5 &&
            lon >= -28 &&
            lon <= 61 &&
            lat >= 30 &&
            lat <= 78
          ) {
            plate = plates[1]
            u = (lon + 28) / 89
            v = (78 - lat) / 48
          }
          const p =
            (Math.min(plate.height - 1, Math.floor(v * plate.height)) *
              plate.width +
              Math.min(plate.width - 1, Math.floor(u * plate.width))) *
            4
          const dest = (y * width + x) * 4,
            light =
              0.67 +
              (0.34 * (-0.58 * east + 0.83 * north + 1.21 * z)) / 1.576 +
              0.12 * z
          let treatment = 0
          let coverage = 0
          let coast = 0
          let wash = 0
          let opacity = 1
          let grain = 0
          if (regional > 0 && coveragePlate) {
            const u = (lon - extent.west) / extent.width
            const v = (extent.north - lat) / extent.height
            treatment = regional * ease(0, 0.08, Math.min(u, 1 - u, v, 1 - v))
            if (treatment > 0) {
              const mask = (Math.floor(v * coveragePlate.height) * coveragePlate.width +
                Math.floor(u * coveragePlate.width)) * 4
              coverage = coveragePlate.data[mask] / 255
              const distance = Math.hypot((x - sx) / maskX, (sy - y) / maskY)
              wash = mix(waterOpacity, landOpacity, coverage) *
                (1 - ease(washPerimeter, 1, distance))
              coast = coveragePlate.data[mask + 1] / 255 * shoreOpacity *
                (1 - ease(inkPerimeter, 1, distance))
              opacity = mix(1, wash * (1 - coast) + coast, treatment)
              const luminance = (plate.data[p] * 0.25 + plate.data[p + 1] * 0.55 +
                plate.data[p + 2] * 0.2) / 255
              grain = (luminance - 0.72) * relief
            }
          }
          if (opacity <= 0) continue
          const lighting = mix(light, 1, c.flatten) * (1 - detail * 0.27)
          for (let j = 0; j < 3; j++) {
            const base = plate.data[p + j] * lighting + paper[j] * detail * 0.27
            if (treatment === 0) {
              frame.data[dest + j] = base
            } else {
              // Compose using premultiplied colours, then store straight RGBA.
              const print = mix(water[j], land[j] + grain, coverage) *
                wash * (1 - coast) + ink[j] * coast
              frame.data[dest + j] = mix(base, print * 255, treatment) / opacity
            }
          }
          frame.data[dest + 3] = opacity * 255
        }
      }
      pixels.putImageData(frame, 0, 0)
      ctx.drawImage(raster, 0, 0, canvas.width, canvas.height)
    },
    destroy() {
      plates.length = 0
      raster.width = 0
      raster.height = 0
    },
  }
}
