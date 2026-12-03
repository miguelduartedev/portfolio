# Chapters I–III regression comparison

The approved consolidation at commit `4cd17a45eb65e1607b8907dcaeb412190250c452` and the seven-chapter extension were run in Chromium 156.0.8078.4 with device pixel ratio 1. Both used their production bundles, local fonts and matching viewport and touch settings. The test drove the native scroll position against the original 320svh timeline.

## Results

| Viewport | Frame pairs | Pixel-identical outside navigation |
| --- | ---: | ---: |
| 1440 × 900 | 18 | 18 |
| 1280 × 800 | 16 | 16 |
| 390 × 844 | 18 | 12 |
| 320 × 740 | 16 | 16 |
| 844 × 390 | 16 | 16 |

All five viewports matched exactly on the forward quarter, half and three-quarter frames of both transitions, the passing pine, and the settled highlands at 99% of the lake-to-fells leg. Both desktop and mobile 100% loading readouts matched pixel-for-pixel before masking. At 300 ms into reveal, the translate/opacity transition definitions and the environmental pixels also matched. Selecting Lapland displayed 1.9 residents/km² in both builds. The test found no page exceptions or failed HTTP requests in these comparisons.

Across 84 frame pairs, 78 had zero changed environmental pixels and 81 had zero changed environmental pixels above two RGB levels per channel. All 26 sampled elements had equal computed transforms, clipping, filters, opacity, visibility and backgrounds. The native scroll offsets and scene progress matched in both directions. The geometric exception at the old 390 × 844 endpoint follows below.

### Old mobile document endpoint

On a 390 × 844 viewport the exact fells anchor lands at scrollY 2701. In the approved three-chapter document the sticky stage abuts the fractional bottom of its container and sits at y = −0.203125 CSS px. In the extended document the stage continues through the next chapter and sits at y = 0. This translates all 26 rectangles equally at that one frame. It produces 7,135 pixels differing by more than two RGB levels, mainly along type. At phase 1.99 the same settled highlands matched exactly.

A control run used the approved build twice. One native scroll sequence touched that final fractional boundary. The other stopped in the settled highlands at phase 1.99 before reversing. The latter was pixel-identical to the extension at the settled highlands, reverse pine and reverse forest. The former reproduced the small reverse raster differences. The main run recorded 28 pixels above two levels at the reverse forest midpoint and 921 at the reverse forest. The measured positions of all layers match there. This is a mobile document-boundary and rasterization difference.

### Navigation

The chapter count is seven, the route gains four destinations, the fells footer points onward and the progress line spans the whole journey. Full-frame change counts include these visible differences. The environmental test excluded the union of both builds’ route rectangles, chapter count labels, onward links and thin progress line. It compared every other pixel in RGB. The mask was empty for the loading screen.

## Capture method

Local fonts and source images were fully decoded before capture. The opening test held JavaScript time fixed, verified the completed loading counter and paused the reveal transitions at 300 ms. Ordinary scene captures waited until reveal animations finished, fixed the ambient mist phase, applied the same native scroll offset and waited for the stage custom properties and two animation frames. No masks or test styles were added to the shipped application.

Each comparison sheet contains the approved frame, the extended frame and a red difference map. Red denotes an environmental pixel with a change above two RGB levels before image resizing. The CSVs were computed from original-resolution PNGs before composing the JPEG sheets.

- [Desktop opening, forest and lake](1440x900-forest-lake.jpg)
- [Desktop lake-to-fells, timeline and reverse travel](1440x900-lake-fells.jpg)
- [Mobile opening, forest and lake](390x844-forest-lake.jpg)
- [Mobile lake-to-fells, timeline and reverse travel](390x844-lake-fells.jpg)
- [Passing pine at original pixel scale](passing-pine.png)
- [Per-frame pixel differences across all five viewports](pixel-comparisons.csv)
- [Native scroll, scene progress, tree geometry and sampled terrain transforms](scroll-samples.csv)
- [Motion, reverse comparisons and browser errors](motion-comparisons.json)

These frames contain the portfolio’s adapted historical paintings and MapSculpt exhibit. The highlands adapt Hans Gude’s *Norwegian Highlands*, photographed by Jacques Lathion / Nasjonalmuseet, CC BY 4.0. The region map adapts Statistics Finland data, CC BY 4.0. Full attribution and adaptation records accompany the artwork. [Asset credits](../../../ASSET_CREDITS.md)
