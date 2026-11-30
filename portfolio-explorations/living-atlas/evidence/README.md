# Browser evidence

The desktop compositions were captured at 1440 × 900 CSS pixels and the portrait compositions at 390 × 844, both at device pixel ratio 1. The projection frames use the same native document scroll distance between the world and workshop anchors. The two other globe views were captured after horizontal pointer drags.

- [Desktop and projection sequence](desktop-sequence.jpg) · [Portrait sequence](mobile-sequence.jpg) · [Settled Finland with Lapland selected](work-selected.jpg) · [System reduced motion](reduced-motion.jpg)
- [Uninterrupted walkthrough](walkthrough.webm) · [Frames decoded from the recording](recording-frames.jpg)

The recording includes a real pointer drag, an eased scroll of the native document, a pointer selection on the Lapland region geometry, a continuation to the European career map, and reverse travel to the globe. The screenshots and video come from the compiled Vite application served under its nested route.

## Performance

Chromium sampled 120 consecutive animation-frame intervals during native full-length scrolling, after the entry assets and fonts loaded. Each viewport used three fresh browser contexts. The table reports the median of each trial statistic. Resource body totals exclude HTTP overhead and decoded or compositor memory. The canvas backing-store dimensions are reported in the raw logs.

| Viewport | Median frame | P95 frame | Median entry resource bodies |
|---|---:|---:|---:|
| 1440 × 900 | 50.0 ms | 116.6 ms | 1.42 MB |
| 390 × 844 | 16.7 ms | 83.4 ms | 1.42 MB |

All measurements used local headless browsers on the same computer. Mobile layout and gestures used Chromium touch emulation. Device heat, battery draw, physical trackpad dynamics and GPU memory were not measured. [Raw performance runs](performance.json)

## Interaction and accessibility

Checks ran in Chromium 156.0.8078.4 and WebKit 27.2. The smoke tests cover deep links, keyboard region selection, native wheel input, fast reverse travel, five viewport sizes and the no-JavaScript document. The Chromium WCAG A/AA scan covered the three settled chapters. [Chromium results](chromium.json) · [WebKit results](webkit.json) · [Touch and reduced motion](input.json) · [Geographic region hit tests](map-input.json)

The globe control checks compare SHA-256 hashes of a fixed crop across the geographic surface before and after ArrowRight, Home, spin, pause and reset. Canvas-disabled checks exercise each static chapter with the 2D and WebGL contexts both unavailable. [Control and fallback results](globe-controls.json)

## Projection correspondence

The projection probe instantiates the same geographic engine used by the live page at the same viewport size. It supplies fixed longitude/latitude coordinates for Lisbon, Helsinki and a graticule crossing at 20°E, 60°N, then reads the drawing coordinates as the engine moves through the native scroll values. The return path is sampled at matching values. These coordinates describe points in the renderer; a point can lie outside the visible viewport at close map scales. [Projection samples](projection.json)

The WebGL graphics backend reported ANGLE with the SwiftShader software Vulkan driver. High-percentile frame intervals show stutter in this configuration. The separate 1280 × 720 fallback run forcibly denied WebGL and sampled 60 intervals through the full route with Canvas2D. It measured 50.0 ms median and 83.4 ms p95. [Detected backend](backend.json) · [Fallback trial](input.json).

All three settled desktop chapters returned zero automated WCAG 2/2.1 A/AA violations. Both browser engines loaded all tested assets with no unexpected page errors. Keyboard typeahead from the region menu and direct pointer and touch hits on Lapland selected `FI-19`. The mobile vertical swipe moved the document by 226 CSS pixels. The horizontal globe gesture left the scroll position at zero. These tests used synthetic browser input. A screen-reader session and physical-device review remain unmeasured.

Fifteen checked return samples (three geographic coordinates at five matched scroll positions) exactly reproduced their outward projection coordinates. The walkthrough shows the projected coastlines simultaneously under rotation and regional zoom. The [archival source sheet](archival-sources.jpg) accompanies the [cartographic provenance](https://github.com/miguelduartedev/portfolio/blob/codex/living-atlas/portfolio-explorations/living-atlas/ASSET_CREDITS.md).
