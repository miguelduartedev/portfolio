import { earthRadiusKm, project, radians, type Camera } from './projection'

export function coordinate(
  degrees: number,
  negative: string,
  positive: string,
  precision: number,
) {
  return Math.abs(degrees).toFixed(precision) + '° ' + (degrees < 0 ? negative : positive)
}

// At 26° E, 65° N, take one 100 km step along a great circle in each direction.
const scaleStep = 100 / earthRadiusKm
const scaleLatitude = 65 * radians
const scaleEndLatitude =
  Math.asin(Math.sin(scaleLatitude) * Math.cos(scaleStep)) / radians
const scaleEndOffset =
  Math.atan2(Math.sin(scaleStep), Math.cos(scaleLatitude) * Math.cos(scaleStep)) /
  radians

export function drawFinlandInstruments(
  ink: CanvasRenderingContext2D,
  camera: Camera,
  alpha: number,
) {
  const mobile = camera.w <= 700
  const west = project(camera, 26 - scaleEndOffset, scaleEndLatitude)
  const east = project(camera, 26 + scaleEndOffset, scaleEndLatitude)
  const width = Math.hypot(east.x - west.x, east.y - west.y)
  const x = mobile ? camera.w - width - 30 : Math.max(40, camera.w * 0.042)
  const y = mobile
    ? Math.min(camera.h * 0.745, camera.h * 0.91 - 134)
    : camera.h * 0.78

  ink.save()
  ink.globalAlpha = alpha * 0.54
  ink.strokeStyle = ink.fillStyle = '#344c41'
  ink.font = '9px Inter, sans-serif'
  ink.textBaseline = 'bottom'
  ink.lineWidth = 0.8

  if (west.visible && east.visible && width >= 38 && width < camera.w - 78) {
    ink.textAlign = 'left'
    ink.fillText('0', x, y - 5)
    ink.textAlign = 'right'
    ink.fillText('200 km', x + width, y - 5)
    ink.textAlign = 'left'
    ink.textBaseline = 'top'
    ink.fillText('SCALE AT 65° N', x, y + 7)

    ink.beginPath()
    ink.moveTo(x, y)
    ink.lineTo(x + width, y)
    for (const offset of [0, width / 2, width]) {
      ink.moveTo(x + offset, y - 3)
      ink.lineTo(x + offset, y + 3)
    }
    ink.stroke()
    ink.fillRect(x, y - 1.5, width / 2, 3)
  }

  // The tip follows increasing latitude, so the guide shows local true north
  // even when the meridian curves or the map is no longer centred on Finland.
  const meridian = 17
  const base = project(camera, meridian, 64.5)
  const centre = project(camera, meridian, 65)
  const tip = project(camera, meridian, 65.7)
  if (
    tip.visible &&
    tip.x > 37 &&
    tip.x < camera.w - 37 &&
    tip.y > camera.h * 0.23 &&
    base.y < camera.h * 0.69
  ) {
    const fromTip = Math.atan2(centre.y - tip.y, centre.x - tip.x)
    const parallel = project(camera, meridian + 0.2, 65)
    const across = Math.atan2(parallel.y - centre.y, parallel.x - centre.x)
    ink.beginPath()
    ink.moveTo(base.x, base.y)
    ink.lineTo(centre.x, centre.y)
    ink.lineTo(tip.x, tip.y)
    for (const spread of [-0.48, 0.48]) {
      ink.moveTo(tip.x, tip.y)
      ink.lineTo(
        tip.x + Math.cos(fromTip + spread) * 7,
        tip.y + Math.sin(fromTip + spread) * 7,
      )
    }
    ink.moveTo(centre.x - Math.cos(across) * 5, centre.y - Math.sin(across) * 5)
    ink.lineTo(centre.x + Math.cos(across) * 5, centre.y + Math.sin(across) * 5)
    ink.stroke()
    ink.textAlign = 'center'
    ink.textBaseline = 'bottom'
    ink.fillText('N', tip.x, tip.y - 5)
    if (!mobile) {
      ink.textAlign = 'right'
      ink.textBaseline = 'middle'
      ink.fillText('65° N', centre.x - 9, centre.y)
    }
  }
  ink.restore()
}
