// Registered coverage stored as red (land) and green (coastline).
export const coverageTiles = [
  { west: -21, north: 47, width: 29, height: 14 },
  { west: 5, north: 76, width: 42, height: 23 },
]

export const regionalStyle = {
  land: [0.71, 0.69, 0.60],
  water: [0.53, 0.59, 0.55],
  ink: [0.26, 0.34, 0.29],
  relief: 0.25,
  landOpacity: 0.46,
  waterOpacity: 0.11,
  shoreOpacity: 0.52,
  gridOpacity: 0.24,
  washPerimeter: 0.64,
  inkPerimeter: 0.77,
}
