## Full-resolution geographic zoom

At 1510 × 822 and DPR 2, the old terrain buffer dropped from 3020 × 1644 to 1050 × 572 after leaving the globe. The new buffer stays at 3020 × 1644 from globe to Lisboa and through the later geographic chapters. The portrait check at 390 × 844 and DPR 3 holds both buffers at the 2× limit of 780 × 1688. The direct-drag raster budget still applies only while a pointer actively controls the globe.

The table reports the range of p95 animation-frame intervals across three warm 2.4-second native-scroll sweeps from the globe to Lisboa. These are local browser measurements and include compositing and frame scheduling.

| Renderer | Viewport | Before | Full-resolution zoom |
| --- | --- | ---: | ---: |
| WebKit, Apple GPU | Desktop | 18–22 ms | 19–22 ms |
| WebKit, Apple GPU | Emulated mobile | 20–22 ms | 18–23 ms |
| Chromium, SwiftShader | Desktop | 33–50 ms | 100–117 ms |
| Chromium, SwiftShader | Emulated mobile | 17–33 ms | 33–50 ms |

The shader skips samples outside the visible mask and uses a small radial lookup during the unfold. That reduced software-rendered desktop frame intervals relative to running the original shader at the higher resolution, which reached 117–150 ms p95 across the same runs. Physical phone performance was not measured.

> These measurements describe the initial seven-chapter preview, before the globe’s automatic rotation and release momentum were removed.

# Final optimized preview

The final production build caps the WebGL terrain pass at 600,000 samples while keeping the geographic labels on a separate high-resolution canvas. The timing run served `PersonalGeography-BdgCoClO.js`. The shipped bundle also includes formatting and static-poster fit adjustments. It ran in fresh Chromium contexts on loopback. Other portfolio browser checks were paused during this run. Both viewports used the SwiftShader software GPU and completed the traversal with zero browser errors.

| Phase | Desktop median / p95 | Mobile median / p95 |
| --- | ---: | ---: |
| Idle globe rotation | 50.0 / 66.8 ms | 16.7 / 33.4 ms |
| Globe drag | 50.0 / 66.8 ms | 16.7 / 16.8 ms |
| World → Portugal | 99.9 / 1033.3 ms | 83.3 / 116.7 ms |
| Portugal → Northward | 316.6 / 600.0 ms | 100.0 / 133.4 ms |
| Northward → Finland | 300.0 / 399.9 ms | 133.3 / 133.4 ms |
| Warm World → Portugal | 266.6 / 483.3 ms | 83.3 / 116.7 ms |
| Warm Portugal → Northward | 300.1 / 499.9 ms | 116.7 / 166.7 ms |
| Warm Northward → Finland | 350.0 / 666.6 ms | 149.9 / 150.1 ms |

The first three geographic scroll phases include first-use artwork decode and compositing. The warm phases repeat them after returning directly to the globe in the same context. Measurements include native scrolling and animation-frame scheduling as well as WebGL. Each warm phase advances between anchors over three seconds.

| Cold entry and traversal | Desktop | Mobile |
| --- | ---: | ---: |
| Initial load | 38 ms | 50 ms |
| Observed opening reveal | 904 ms | 927 ms |
| Initial body bytes | 2,661,758 | 785,504 |
| Initial geographic asset requests | 0 | 0 |
| Lazy geographic JavaScript | 14,535 B encoded | 14,535 B encoded |
| Total traversed body bytes | 5,564,628 | 2,859,984 |
| JS heap entry → end | 4.63 → 5.65 MB | 4.49 → 5.22 MB |
| Texture canvas / ink canvas | 980 × 612 / 1440 × 900 | 527 × 1139 / 527 × 1139 |

Desktop p95 remained between 399.9 and 1,033.3 ms during first geographic transitions and between 483.3 and 666.6 ms on the warm repeat. This software renderer still shows substantial stutter during movement. Resource body totals sum entries reported by the browser, including reused resources encountered on the warm return.

The earlier Living Atlas run measured p95 intervals of 100.0 ms desktop and 50.0 ms mobile during spin, and 266.6 ms desktop and 33.3 ms mobile during drag. The original atlas follows a different scroll sequence. Its individual transition results and the approved consolidation baseline are retained below.

[Final raw measurements](performance-final.json)

---

## Earlier build and reference baselines


The first chapter made zero geographic texture, geographic JavaScript or geographic painting requests. The integrated entry added **901 encoded JavaScript bytes** compared with Consolidation 01. The four subsequent chapters requested a **14,484-byte** JavaScript chunk when approached. The underlying uncompressed entry bundles were 341,679 and 339,489 bytes respectively, with 36,304 additional bytes in the separate geographic chunk.

## Cold entry

Each navigation started in a fresh browser context with an empty HTTP cache. The table gives navigation load time, first contentful paint, observed loading-screen reveal, initial encoded resource body sizes and JavaScript heap growth through the first traversal. Initial bytes exclude the HTML navigation and HTTP overhead.

| Build and viewport | Load | First contentful paint | Reveal observed | Initial bodies | JS heap at entry → after travel |
| --- | ---: | ---: | ---: | ---: | ---: |
| Consolidation 01 desktop | 43 ms | 512 ms | 930 ms | 2,660,734 B | 4.60 → 5.28 MB |
| Geographic journey desktop | 56 ms | 772 ms | 942 ms | 2,661,758 B | 4.68 → 6.45 MB |
| Living Atlas desktop | 36 ms | unavailable | — | 1,420,258 B | 2.86 → 5.65 MB |
| Consolidation 01 mobile | 46 ms | 164 ms | 953 ms | 784,480 B | 4.51 → 5.19 MB |
| Geographic journey mobile | 66 ms | 160 ms | 1,003 ms | 785,504 B | 4.64 → 5.77 MB |
| Living Atlas mobile | 34 ms | 228 ms | — | 1,420,258 B | 2.84 → 6.48 MB |

The completed geographic traversal transferred 4,895,347 bytes on desktop and 2,384,205 bytes in portrait. The world texture is 538,508 bytes and European relief is 535,940 bytes, matching Living Atlas. Four Lisbon painting layers total 392,948 bytes on desktop and 194,116 bytes in portrait. Four Haminalahti planes total 669,218 bytes on desktop and 281,600 bytes in portrait. A world poster loads while the globe initialises. The per-request breakdown includes that resource. [Raw measurements](performance.json)

## Motion

Cells give median / p95 animation-frame intervals in milliseconds. These are first traversals, including paint, image decode and compositing. The log also records WebGL draw intervals, draw counts and per-phase sample counts. Living Atlas has different destinations after its globe, so its individual map transitions are listed by name.

| Phase | Geographic journey desktop | Living Atlas desktop | Geographic journey mobile | Living Atlas mobile |
| --- | ---: | ---: | ---: | ---: |
| Idle rotating globe | 50.0 / 50.1 | 49.9 / 100.0 | 33.4 / 50.1 | 33.3 / 50.0 |
| Horizontal globe drag | 50.0 / 50.1 | 66.6 / 266.6 | 16.7 / 33.4 | 16.7 / 33.3 |
| World → Portugal | 99.9 / 1,033.3 | — | 66.7 / 166.7 | — |
| Portugal → northward route | 300.0 / 649.9 | — | 133.3 / 150.0 | — |
| Northward route → Finland | 366.6 / 533.4 | — | 133.3 / 150.0 | — |
| World → regional specimen | — | 50.0 / 899.9 | — | 16.7 / 166.7 |
| Regional specimen → career route | — | 166.7 / 483.4 | — | 33.3 / 166.6 |

The longest stalls occurred during cold transitions. Desktop route and Finland phases each yielded only nine intervals. The approved Consolidation 01 lake-to-fells passage also stalled for 2,716.5 ms during its short probe. This shared machine was running other visual checks, and user-perceived smoothness remains unverified on hardware-backed browsers.

## Conditions

Headless Chromium 156.0.8078.4 ran production Vite builds on loopback. WebGL reported ANGLE, Vulkan and SwiftShader software rendering for both geographic implementations. The desktop viewport was 1440 × 900 at DPR 1 and the touch-emulated portrait viewport was 390 × 844 at DPR 2. The integrated renderer capped its portrait backing-store ratio at 1.35. The desktop drag used real browser mouse events. The mobile drag used Chromium's touch-input protocol. Scroll probes advanced the native document on animation frames between chapter anchors.

One sample was taken per build and viewport. The integrated build was copied from the local preview to a separate static directory during concurrent development to hold its asset hashes constant. The later visual adjustment to the fells silhouette is outside this timing sample. Living Atlas was measured in a separately served copy of its previously built main route, with globe spin manually enabled. JS heap samples include the test observer and measure JavaScript allocations only. Physical phones, GPU memory, network latency and battery usage require separate measurements.
