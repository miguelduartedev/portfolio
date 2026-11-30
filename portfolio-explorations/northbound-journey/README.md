# Northbound — The Journey

A three-chapter portfolio for Miguel Duarte. The visitor travels through a painted pine forest, across a Finnish lake with a working MapSculpt exhibit, and into the highlands for a short account of Miguel’s work in Lisbon and Helsinki.

## Local review

This is a standalone Vite application in a separate worktree of the portfolio repository. Its branch is `codex/northbound-journey`, based on production `master` at `3cf46ada5be0d1dc67ffacdb7dc2352a495445a5`. Production files, earlier pull requests and remote deployments were outside this local review.

```sh
cd /Users/luisconceicao/Desktop/Code/portfolio/portfolio-explorations/journey-worktree/portfolio-explorations/northbound-journey
npm ci
npm run dev
```

Open the [local journey](http://127.0.0.1:4292/), [MapSculpt](http://127.0.0.1:4292/#lake) or [experience](http://127.0.0.1:4292/#fells). To serve the compiled app, run `npm run build` followed by `npm run preview` and open [port 4293](http://127.0.0.1:4293/).

## Recordings and visual evidence

Both recordings are uninterrupted 1440 × 900 browser captures of scrolling the native document. Each pauses at the lake. The reverse recording opens directly on the highlands.

- [Opening animation on a simulated slow connection](captures/opening.webm)
- [Forward recording](captures/journey-forward.webm) · [Backward recording](captures/journey-backward.webm) · [Frames decoded from both videos](captures/recording-review.jpg)
- [Desktop sequence](captures/journey-sequence.jpg) · [Mobile sequence](captures/mobile-sequence.jpg) · [Environmental layers with their compositions](captures/layers.jpg)
- Full desktop frames for [the forest](captures/forest.jpg), [the lake](captures/lake.jpg) and [the fells](captures/fells.jpg)
- Forest-to-lake transition at [25%](captures/forest-lake-25.jpg), [50%](captures/forest-lake-50.jpg) and [75%](captures/forest-lake-75.jpg)
- Lake-to-fells transition at [25%](captures/lake-fells-25.jpg), [50%](captures/lake-fells-50.jpg) and [75%](captures/lake-fells-75.jpg)
- Full portrait frames for [the forest](captures/mobile-forest.jpg), [the lake](captures/mobile-lake.jpg) and [the fells](captures/mobile-fells.jpg)
- Mask checks against light and dark grounds for [Koli pines and granite](docs/forest-alpha.jpg), [the near pine](docs/near-pine-alpha.jpg), [lake and island plates](docs/lake-mask-proof.jpg) and [highland terrain](docs/fells-masks.jpg)

## Scene architecture

One sticky 100svh stage occupies a native 420svh document. Chapter destinations correspond to progress 0, 1 and 2. One passive scroll listener schedules a frame to update CSS variables. Depth and visibility are functions of absolute scroll position, so a trackpad reversal, a keyboard jump and a direct chapter URL resolve to the same composition. Local CSS supplies the transforms and feathered masks. There is no continuous JavaScript render loop.

On a fresh visit to the forest, the opening counter advances as the nine responsive image planes decode. A short fade and upward slide reveal the scene. Direct links to later chapters and reduced-motion preferences bypass the intro. Scrolling or keyboard focus can skip it, and a stalled image can hold it for at most five seconds.

The opening uses nine image planes and a separately drifting mist. Three foreground pines, a wooded bank and granite overlap the four registered lake planes. The title sits between the farther and nearer pines. As the foreground trunks separate, the water already visible between them becomes the lake chapter. The atlas uses real selectable map paths, a native region menu, official population densities and the original MapSculpt export.

In the second transition the ridge and sky advance through travelling masks. The nearer highland slope and rocks enter from opposite directions. Each mountain plane starts from the same 1944 × 1322 source frame. Portrait viewports get smaller images, different tree positions and longer horizontal travel relative to the viewport.

The four-chapter concept reserves the future fjord for northern twilight and contact information. That extension would need a separately licensed fjord composition, with a shared foreground ridge connecting it to the highlands. This prototype ends in Chapter III.

## Verification

The compiled build passed TypeScript and Vite. Browser checks ran on local Chromium 156 and WebKit 27.2. Both exercised direct chapter links, the skip link, keyboard activation, map selection, experience navigation, and return to the forest. There were no recorded page exceptions or failed HTTP responses. Chromium additionally exercised native wheel input, touch-emulated navigation, pause, reduced motion, JavaScript-disabled navigation and the credit page. Layout checks covered 320 × 640, 390 × 844, 768 × 1024, 844 × 390 and 1440 × 900. The phone loaded the smaller image set.

The axe WCAG A/AA scan found zero automated violations at the three settled desktop chapters. Reduced motion fixes the landscape at each chapter’s settled composition and stops decorative mist. With JavaScript disabled, a document of three still compositions provides work, experience, CV, export and credit links. Keyboard users can skip to work. This verification did not include a physical phone or a screen-reader session. [Browser results](captures/verification.json)

At 1440 × 900, the west pine’s left edge moved 1,095 px during the first transition. The lake ridge moved 86 px. During the second transition the near rock moved 1,627 px and the highland summits moved 189 px. Returning to the start restored every measured image rectangle exactly. The raw arrays are viewport-relative x, y, width and height, in CSS pixels. [Plane measurements](captures/movement.json)

The thirteen scene images total 2.47 MB on desktop and 0.60 MB on mobile, before decoded image memory. The compiled JS is about 101 kB gzipped, including the regional geometry. A local Chromium sample of 120 animation-frame intervals during a full traversal measured 16.7 ms median and 33.4 ms at the 95th percentile. These timings describe the local machine. Mobile GPU performance remains unmeasured. The mist pauses when the document is hidden, at the settled fells, on request or under reduced motion.

## Artistic limits and provenance

The route connects Finnish and Norwegian paintings from different decades. Changes in brushwork and illumination are visible near the midpoint of the lake-to-fells transition. Wider displacements can reveal stretched water strokes under the islands and softened valley texture under the highland ridge. The motion is planar parallax with a fixed camera path. On wide displays the smallest painted pine has visibly softer detail than the larger source elements.

No generative AI imagery was used. All painted pixels derive from documented museum reproductions. Masks, local colour selection, cloned underlaps, resampling and CSS gradients supply the composition. [Full asset and licence register](ASSET_CREDITS.md) · [Visitor-facing credits](public/credits.html)

## Interaction references

The [Firewatch site](https://www.firewatchgame.com/) informed the large difference in travel between near and far elements. [The Boat](https://www.distil.im/projects/the-boat) informed the pacing between reading and traversal. [Selva](https://isolume.studio/work/selva) informed the use of a continuous environmental field. The earlier [Northbound](https://github.com/miguelduartedev/portfolio/pull/21) and [Field Edition](https://github.com/miguelduartedev/portfolio/pull/22) informed the atlas specimen, regional data and source research. All chapter composition and camera movement were built for this exploration.
