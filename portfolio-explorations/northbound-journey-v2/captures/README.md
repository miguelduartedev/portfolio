# Browser evidence

## Matched captures

The [desktop](comparison-desktop.jpg) and [portrait](comparison-mobile.jpg) sheets compare actual 1440 × 900 and 390 × 844 Chromium renders. Each transition frame represents the same fraction of the native scroll distance between adjacent chapter anchors. Both atlas-detail frames select Lapland. The [sequence](sequence.jpg) includes quarter points of both legs. The [layer sheet](layers.jpg) pairs isolated WebP planes with clean V2 browser compositions.

The [forward](forward.webm) and [reverse](backward.webm) recordings are independent, uninterrupted browser recordings. Each 5.2-second leg uses the same cosine-eased document scroll and 1.25-second chapter dwell as the [V1 forward](../../northbound-journey/captures/journey-forward.webm) and [V1 reverse](../../northbound-journey/captures/journey-backward.webm) recordings. [Sample frames decoded from the recordings](recordings.jpg).

## Local performance comparison

Three fresh Chromium contexts for each version and viewport, with ambient motion enabled and DPR 1. Each frame sample advances the native document from the forest to the fells over 120 successive requestAnimationFrame callbacks after the page settles. The table reports the median result across three trials. DPR-1 headless touch emulation represents the phone layout. Physical hardware, GPU memory counters and screen-reader use were outside this test.

| Version | Viewport | Median frame | P95 frame | Scene images | RGBA estimate | Opening decode wait |
|---|---|---:|---:|---:|---:|---:|
| V1 | desktop | 16.7 ms | 33.4 ms | 2.47 MB | 80.3 MiB | 112 ms |
| V1 | mobile | 16.7 ms | 16.7 ms | 0.60 MB | 22.5 MiB | 38 ms |
| V2 | desktop | 16.7 ms | 33.3 ms | 2.46 MB | 80.3 MiB | 112 ms |
| V2 | mobile | 16.7 ms | 16.8 ms | 0.59 MB | 22.5 MiB | 41 ms |

Scene bytes are the encoded bodies of requests under the scene directory. The RGBA estimate multiplies each unique full-resolution source area by four bytes per pixel. It excludes composited layers, mipmaps and browser optimizations. Opening decode wait measures the longest elapsed image.decode() promise for the browser’s chosen opening assets, including any time spent waiting for the local response. It does not isolate CPU decode time. Localhost frame timings are sensitive to background load. [Raw V1](performance-v1.json) · [Raw V2](performance.json).

## Accessibility and interactions

Chromium and WebKit exercised keyboard skip navigation, both hash entry points, the atlas region selector, reverse travel, still mode and artwork credits. Chromium additionally checked actual synthesized touch scroll, native wheel input, reduced motion, the JavaScript-disabled document, and layout widths 320–1440. The three settled desktop chapters were scanned with axe-core’s WCAG 2 and 2.1 Level A/AA rules. Touching a region path selected FI-19, and the next keyboard arrow moved to FI-21. Thirty 3-pixel wheel deltas advanced the document 90 pixels, and large forward and reverse deltas reached the correct chapters. [Input results](input.json). [Chromium](chromium.json) · [WebKit](webkit.json) · [Scene positions](movement.json).
