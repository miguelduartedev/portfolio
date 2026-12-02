# Cartographic sources and projection

## Physical plates

The two locally served raster plates are the original Living Atlas assets. Its source preparation uses Natural Earth II with Shaded Relief at 1:50m, release 3.2.0, by Tom Patterson and Natural Earth. Land, lakes and rivers from the same public-domain collection supply shorelines, coastal engraving and hydrography. The preparation preserves geographic registration while grading shaded relief into the sage, ochre and blue palette. [Natural Earth II](https://www.naturalearthdata.com/downloads/50m-raster-data/50m-natural-earth-2/) · [Physical vectors](https://www.naturalearthdata.com/downloads/50m-physical-vectors/) · [Public-domain terms](https://www.naturalearthdata.com/about/terms-of-use/)

The global equirectangular image is 3072 × 1536. The 2492 × 1728 Europe texture covers 28° W to 61° E and 30° N to 78° N. The GPU progressively samples the regional high-detail tile at the same coordinates on the same surface. It feathers the tile perimeter into the world atlas. The CPU fallback uses the same geographic extents with lower raster resolution.

## Modern boundaries and cities

The Portugal and Finland paths are exterior rings from Natural Earth’s 1:50m administrative country polygons, selected by ADM0_A3 (PRT, FIN). Coordinates are rounded to 0.001°. Islands with more than six ring vertices are retained. The Portugal camera fits mainland Portugal above the terrace. The narrower map aperture fades the Iberian and Atlantic margins independently of the projection scale, then opens again as the atlas moves towards Europe. These country shapes are modern boundaries. The watercolours and Finnish landscape surrounding the atlas are historical paintings. [Vector GeoJSON source](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_admin_0_countries.geojson) · [Public-domain terms](https://www.naturalearthdata.com/about/terms-of-use/)

The Lisbon (Lisboa) marker is at 38.72509° N, 9.14980° W (GeoNames 2267057). The Helsinki marker is at 60.16952° N, 24.93545° E (GeoNames 658225). Coordinates were transcribed from GeoNames, licensed under CC BY 4.0, and projected by the app. A 121-point spherical interpolation joins the two city coordinates along their shorter great-circle arc. It is a symbolic geographic connection. [Lisbon](https://www.geonames.org/2267057/lisbon.html) · [Helsinki](https://www.geonames.org/658225/helsinki.html) · [GeoNames terms](https://www.geonames.org/export/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

## Rendering and navigation

The globe's orthographic radius is sin(c), where c is angular distance from the camera centre. The map uses the Lambert azimuthal equal-area radius, 2 sin(c/2). During the unfolding, a smoothstep blend of both radii preserves azimuth and geographic correspondence. The shader inverse-projects each sampled pixel, and the transparent ink canvas uses the forward equation for labels, country outlines, city markers and route. The near hemisphere alone is visible, including at the limb. Regional scale interpolates logarithmically between geographic views, with a different composition for portrait viewports.

The globe holds its orientation at rest and immediately after release. Dragging, arrow keys and Home update the camera directly. Vertical touch motion remains native. Scroll beyond the globe follows the shortest longitude arc from the current orientation to mainland Portugal. Reversing reaches that same orientation. A fresh deep link uses the initial world orientation.

Scroll reveals dashes from Lisbon to Helsinki between progress 4.28 and 4.96. Reversing truncates the same path. The route withdraws during the final approach while the Helsinki marker remains registered. The four transparent static plates are captures of these geographic projections at progress 3, 4, 5 and 6, with separate portrait compositions. WebGL context loss activates the Canvas 2D renderer; a browser without either canvas context receives these plates. No generative imagery is used.

Lisbon uses a separate 812 × 504 coverage tile (21° W to 8° E, 33° N to 47° N) on the European texture grid. Its red channel stores Natural Earth land coverage and its green channel stores a narrow coastal trace. The renderers use it to lower Atlantic opacity and soften Iberian relief while keeping the original textures for the rest of the atlas. To reproduce it, pass the [Natural Earth 1:50m land GeoJSON](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_land.geojson) to `python3 scripts/prepare-regional-coverage.py /path/to/ne_50m_land.geojson iberian` with Pillow installed. [Natural Earth public-domain terms](https://www.naturalearthdata.com/about/terms-of-use/)

Finland uses the same cartographic treatment and coverage source. Its 1176 × 828 tile covers 5° E to 47° E and 53° N to 76° N. Pass `nordic` as the script’s last argument to reproduce this tile.
