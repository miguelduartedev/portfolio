# Consolidation review

[Journey V1 preview](https://miguelduartedev-git-codex-nor-3aad86-luisconceicaodevs-projects.vercel.app/) · [Journey V2 preview](https://miguelduartedev-git-codex-nor-168b0d-luisconceicaodevs-projects.vercel.app/journey-v2/)

[Forward walkthrough](forward.webm) · [Reverse walkthrough](reverse.webm) · [Decoded video frames](recording-frames.jpg)

| Viewport | V1 opening, forest and lake | V2 crossing and highlands |
| --- | --- | --- |
| 1440 × 900 | [Comparison](v1-1440x900.jpg) | [Comparison](v2-1440x900.jpg) |
| 1280 × 800 | [Comparison](v1-1280x800.jpg) | [Comparison](v2-1280x800.jpg) |
| 390 × 844 | [Comparison](v1-390x844.jpg) | [Comparison](v2-390x844.jpg) |
| 320 × 740 | [Comparison](v1-320x740.jpg) | [Comparison](v2-320x740.jpg) |
| 844 × 390 | [Comparison](v1-844x390.jpg) | [Comparison](v2-844x390.jpg) |

## Method and results

The reference builds were exported from the pinned review commits `b25649e3eec628c63f3b462a31fa74770c36829d` and `f2be67d1a81be03480ea545864bf25906a12941f`. Vercel reported both original deployments ready at those commits. All comparisons use built pages in headless Chromium at device pixel ratio 1. Images and fonts decoded before settled captures. Mist and lake glint were held at their initial state for still comparisons. The opening readout was captured at 100% and the fade and slide at 300 ms of transition time. Scroll positions are fractions of the native scroll distance between chapter anchors.

- **V1.** 43 of 44 pairs were pixel-identical. The selected region at 390 × 844 had 3,920 pixels that differed by one RGB level at most. The opening, both resting images, forward forest-to-lake samples and the matched return from the lake were identical.
- **V2.** All five settled highland pairs were pixel-identical. At every measured point, including reverse, the passing pine had the same transform and the highlands had the same clip boundary and measured layer bounds.
- **Crossing differences.** Early frames contain the V1 lake and map. The original island positions are retained and receive V2's departure offsets. The outgoing gradients stay on the lake side of the passing tree, while the incoming side uses V2's light. The navigation and footer interpolate between their reviewed styles. At 75%, four viewports are pixel-identical. The 390 × 844 capture has a small difference near the pine tip that disappears in the settled frame.

The pixel comparison counts any unequal RGB value in the full-size lossless captures. Its results describe those particular frames under controlled conditions. The contact sheets are resized for inspection. [Raw pixel and layer measurements](pixel-comparison.json)

## Browser and build verification

Chromium and WebKit passed the chapter controls and reload at deep links, native wheel scrolling, reachable keyboard skip link, native region selection, polygon clicks, viewport resizing, pause control, reduced-motion chapter states, JavaScript-disabled content and nested assets. Credits and map export returned HTTP 200. The CV link retains its original destination. Both browsers reported zero unexpected page errors or failed responses. TypeScript, the Vite bundle and the production build branch passed.

[Chromium](chromium-checks.json) · [WebKit](webkit-checks.json)

The walkthroughs use the running build's native scroll position and preserve live atmosphere. The forward run selects Lapland between chapters. The existing mobile timeline and chapter indicator overlap on the narrowest capture. It also appears in the V2 reference.

## Frame pacing

Headless Chromium ran three trials per viewport and build. After images and fonts decoded, each trial advanced native scroll over 120 animation-frame intervals. The table shows medians across trials and encoded resource bytes. These measurements describe this Mac under automation.

| Build | Viewport | Median interval | P95 interval | Resources |
| --- | --- | ---: | ---: | ---: |
| v1 | 1440 × 900 | 33.3 ms | 50.0 ms | 2.66 MB |
| v1 | 390 × 844 | 16.7 ms | 16.7 ms | 0.78 MB |
| v2 | 1440 × 900 | 16.8 ms | 50.0 ms | 2.65 MB |
| v2 | 390 × 844 | 16.7 ms | 16.8 ms | 0.78 MB |
| joined | 1440 × 900 | 16.7 ms | 50.0 ms | 2.66 MB |
| joined | 390 × 844 | 16.7 ms | 16.8 ms | 0.78 MB |

[Individual timing runs](performance.json)
