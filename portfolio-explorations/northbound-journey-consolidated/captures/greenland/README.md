# Beyond the Horizon · comparison

The Sohlberg and Rasmussen branches use the same coastal departure. Captures use local production builds at matching scroll positions and a device scale factor of one.

| View | Comparison |
| --- | --- |
| 1440 × 900, complete chapter | [Desktop pair](desktop.jpg) |
| 390 × 844, complete chapter | [Phone pair](mobile.jpg) |
| SwimCity → Contact → SwimCity | [Sohlberg recording](a-transition.webm) · [Rasmussen recording](b-transition.webm) |
| Rasmussen masks on ivory and dark backgrounds | [Environmental layers](layers.jpg) |

## Composition

Sohlberg frames the illuminated peaks between two sets of foreground trees. Its light contact text is divided between the sky and valley. Rasmussen groups the same copy in dark ink in the upper sky, leaving the low sun, rowers and reflected light visible beneath it. The portrait layout puts the boats above the footer. The ultrawide crop retains more water below the horizon.

The near shore continues along a straight, fixed-scale path as the cliff moves with its backing. A brief reveal from the seaward side brings in each final painting.

## Runtime artwork

Sizes are encoded WebP payloads, rounded to the nearest KiB. PNG masters are excluded from the runtime build.

| Rasmussen asset | Desktop | Phone |
| --- | ---: | ---: |
| Distance plate, including sun, rowers and water | 581 | 126 |
| Left iceberg and reflected water | 113 | 37 |
| Near shore | 75 | 23 |
| Upper sky and lower bank for portrait framing | — | 35 |
| **Complete final-chapter artwork request payload** | **770** | **221** |
| Sohlberg equivalent | **1,825** | **537** |

The separate 138 KiB Rasmussen still serves the static fallback. The two transparent PNG masters are 1.91 MiB and 1.88 MiB. The [artwork credits](../../ASSET_CREDITS.md) identify both reproductions and the preparation command.

## Verification

- Chromium and WebKit rendered the coast-to-contact interval at 0–100% in 10% increments on desktop, ultrawide and phone. Additional Chromium frame sheets cover all six layouts. See [1920 × 1080](frames-1920x1080.jpg), [1440 × 900](frames-1440x900.jpg), [1366 × 768](frames-1366x768.jpg), [2560 × 1080](frames-2560x1080.jpg), [768 × 1024](frames-768x1024.jpg) and [390 × 844](frames-390x844.jpg).
- Direction changes reproduced the same ground coordinates. The first scroll pixels after the coast rest produced no measurable jump. Screen-space width and height varied by less than 0.002 CSS pixels in WebKit. All ten earlier anchor offsets and their 1320 × 690 settled desktop image samples matched Version A.
- Direct Contact navigation, the return link, Back, refresh, link targets, focus, reduced motion and the no-JavaScript contact section passed. The six-layout runs reported no page errors, failed asset responses or horizontal overflow.
- Both recordings used the same 1440 × 900 viewport and native Chromium wheel gestures with 2.4-second travel in each direction. Physical trackpad and phone performance were not measured.
- The journey TypeScript check and Vite production build passed. Root lint and production build passed. The root build reports its existing CSS import-order warning. Neither package declares an automated test script.
