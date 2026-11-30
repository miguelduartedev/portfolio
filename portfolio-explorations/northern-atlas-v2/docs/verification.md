# Browser evidence

[Desktop progression](../evidence/desktop-sequence.jpg) · [Portrait compositions](../evidence/mobile-sequence.jpg) · [Reduced motion](../evidence/reduced-motion.jpg) · [Forward recording](../evidence/forward.webm) · [Reverse recording](../evidence/reverse.webm) · [Decoded video frames](../evidence/recording-frames.jpg)

## Composition and travel

Desktop capture uses 1440 × 900 CSS pixels. Portrait capture uses 390 × 844 CSS pixels, Chromium touch emulation and a device pixel ratio of one. Each WebM is an uninterrupted Playwright browser recording at 1152 × 720. The forward run lasts 21.56 seconds and includes a pointer selection on Lapland. The reverse run lasts 20.24 seconds. Separate stills record the opening passage at [25%](../evidence/transition-25.jpg), [50%](../evidence/transition-50.jpg) and [75%](../evidence/transition-75.jpg).

The motion probe measured the centre of each composited element’s viewport bounds at nine native scroll positions and sampled matching points during the return. The summary records horizontal and vertical displacement in CSS pixels. Offscreen layers remain available to measure. Position and scale can both change the enclosing rectangle. The largest matched return difference in x, y, width or height was 0.00 CSS px. [Layer measurements](../evidence/motion-summary.json) · [Raw coordinates and transforms](../evidence/motion.json)

Across the first act, the compass moved 257 px to the right, the engraved pine 344 px to the left and the painted pine 2,439 px to the left. In the last act, the painted tree line moved 80 px horizontally and the foreground architecture 536 px. The layer trace includes the partly occluded intervals.

## Frame pacing

Headless Chromium scrolled the compiled application from beginning to end over 120 animation-frame intervals. Each layout used three fresh, serial browser contexts after the local images and fonts had decoded. The median and p95 columns report the median of those three trial statistics. Resource body sizes exclude HTTP overhead, decoded image memory and compositor memory. [Timing runs and assets](../evidence/performance.json)

| Viewport | Median interval | P95 interval | Longest observation | Resource bodies |
|---|---:|---:|---:|---:|
| 1440 × 900 | 16.7 ms | 33.3 ms | 33.4 ms | 3.18 MB |
| 390 × 844 | 16.7 ms | 16.7 ms | 16.8 ms | 1.29 MB |

These measurements describe this Mac and the browser under automation. Physical-device performance, battery life and GPU memory were unmeasured.

## Accessibility and interaction

- Chromium 156.0.8078.4 recorded 0 unexpected page errors and 0 failed HTTP responses. The tests exercised native wheel input, rapid reverse navigation, hash entry, resized layouts and keyboard region selection. [Browser evidence](../evidence/chromium.json)
- WebKit 27.2 recorded 0 unexpected page errors and 0 failed HTTP responses. The tests exercised native wheel input, rapid reverse navigation, hash entry, resized layouts and keyboard region selection. [Browser evidence](../evidence/webkit.json)
- Automated WCAG 2/2.1 A/AA checks found zero violations across the four settled desktop acts. Dedicated screen-reader testing remains outstanding.
- A synthetic vertical touch gesture moved the native document by 215 CSS pixels. [Touch check](../evidence/input.json)
- The browser’s reduced-motion preference was active during the four reduced-motion captures. Layer bounds remained stable while moving within each act. [Reduced-motion checks](../evidence/reduced-motion.json)
- With JavaScript disabled, both engines exposed a static illustrated portfolio with navigable links. The motion button, the keyboard skip link and native select typeahead were exercised in both engines.

## Visual observations

The atlas marks and engraved pine frame the opening name. At the midpoint the painted pine crosses the map and partly conceals the coast-shaped edge of the painting. In portrait the branches occupy more of the view and the regional plate uses a compact legend. The scale of the pine makes its original soft brushwork conspicuous on large screens. The mobile legend and source links are small at 390 px.

## Comparison previews

GitHub reported the following original PR heads open and their Vercel checks successful. Each branch URL returned a distinct title and HTTP 200 on its original route.

- [PR #21](https://github.com/miguelduartedev/portfolio/pull/21) · `7b1e6c7` · [Northbound](https://miguelduartedev-git-codex-nor-5fe1cd-luisconceicaodevs-projects.vercel.app/portfolio-explorations/northbound/)
- [PR #22](https://github.com/miguelduartedev/portfolio/pull/22) · `b5d6f46` · [Field Edition](https://miguelduartedev-git-codex-nor-ae93f1-luisconceicaodevs-projects.vercel.app/)
- [PR #23](https://github.com/miguelduartedev/portfolio/pull/23) · `b25649e` · [Journey V1](https://miguelduartedev-git-codex-nor-3aad86-luisconceicaodevs-projects.vercel.app/)
- [PR #24](https://github.com/miguelduartedev/portfolio/pull/24) · `f2be67d` · [Journey V2](https://miguelduartedev-git-codex-nor-168b0d-luisconceicaodevs-projects.vercel.app/journey-v2/)
- [PR #25](https://github.com/miguelduartedev/portfolio/pull/25) · `343845d` · [Living Atlas](https://miguelduartedev-git-codex-liv-458d66-luisconceicaodevs-projects.vercel.app/living-atlas/)
- [PR #26](https://github.com/miguelduartedev/portfolio/pull/26) · `6d8c76e` · [Northern Atlas](https://miguelduartedev-git-codex-nor-bb67c7-luisconceicaodevs-projects.vercel.app/northern-atlas/)
