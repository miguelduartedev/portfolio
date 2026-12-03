# Northbound — A Personal Geography

Miguel Duarte’s eleven-chapter portfolio extends Consolidation 01 at `4cd17a45eb65e1607b8907dcaeb412190250c452`. The branch preview is served at `/journey-consolidated/` on the existing Vercel project.

## Run locally

From the repository root:

```sh
cd portfolio-explorations/northbound-journey-consolidated
npm ci
npm run dev
```

Open [the development server](http://127.0.0.1:4352/journey-consolidated/). For the compiled preview, run `npm run build` and `npm run preview`, then open [the compiled preview locally](http://127.0.0.1:4353/journey-consolidated/).

## Production release build

Run `npm run build -- --mode release` from this directory to compile the indexable root build. It emits the homepage, share image, icons, `robots.txt` and sitemap for [the canonical production domain](https://miguelduartedev.vercel.app/). The Vercel branch build remains a `noindex` preview, with review captures served separately under `/journey-consolidated/review/`.

At cutover, serve the release output at the production domain root and verify the homepage, robots file, sitemap, icon and social JPEG from an anonymous request. Check that the root response permits indexing, that preview responses retain their noindex directives, and that public sharing platforms fetch the new card. Review the outstanding Apple Maps reproduction and Nordic data provenance items in [the source register](ASSET_CREDITS.md).

## Scroll and geography

The sticky stage maps native scroll onto a measured timeline. Each chapter holds its settled composition over a viewport-relative interval, followed by any responsive reading distance and then its outgoing transition. The original transition distances are 160, 160, 160, 200, 220 and 180svh. Native chapter anchors land inside the resting intervals, and the final chapter holds again after its reading interval. Reduced motion selects the nearest settled composition.

The geographic bundle loads as the visitor approaches the fells. A single projected surface carries the orthographic globe into a flat regional map. The globe captures its actual orientation when scroll takes over, including after a drag. Labels, boundaries, Helsinki, Lisboa and the great-circle route use the same camera. The two relief textures come from Living Atlas. Terrain shading has its own raster budget, while lettering is rendered independently. [Projection, interaction and sources](docs/geography.md)

The fells’ registered foreground rock passes in front of the sphere. Eckersberg’s Funchal sky, hillside, villas and foreground garden move on separate planes. The map and career entry are anchored to Lisboa. The European view opens between the Madeira garden and the Finnish woodland. The final environment uses four registered layers of the Haminalahti painting. The Finland camera keeps the Helsinki marker clear of its foreground pine. Static illustrated chapters provide the same professional narrative with JavaScript disabled.

## Across the Water · Personal background

Chapter II introduces Miguel’s life in Lisbon and Helsinki, education and childhood memories. The left-aligned text faces a separate foreground plane from Albert Edelfelt’s *Boys Playing on the Shore*. The figures, boats, and original rock and water contact move together in front of the existing islands. [Visual review](captures/geography/background/index.html) · [Artwork provenance](docs/edelfelt.md)

The MapSculpt exhibit remains available in the source as `src/MapChapter.tsx`, with its existing artwork and geography, for a later project chapter.

## Review

- [Review gallery including recordings](captures/geography/index.html)
- [Portugal artwork review](captures/geography/portugal/index.html)
- [Forest, lake, passing pine and highlands regression](captures/geography/regression/README.md)
- [Rendering performance](captures/geography/performance.md)
- [Sources and licences](ASSET_CREDITS.md)
- [Desktop chapter sheet](captures/geography/desktop-chapters.jpg) · [Mobile chapter sheet](captures/geography/mobile-chapters.jpg)
- [Desktop transitions](captures/geography/desktop-transitions.jpg) · [Mobile transitions](captures/geography/mobile-transitions.jpg)
- [Browser results in Chromium](captures/geography/chromium.json) · [WebKit](captures/geography/webkit.json) · [Accessibility and touch](captures/geography/accessibility.json) · [Globe handoff](captures/geography/globe-interaction.json)

## Original consolidation

V1 reads native scroll into one progress value from 0 to 2. Its `--out` and `--intro` phases, lake arrival envelope, opening decode list and reveal delays stay in place. After the resting lake, the V2 `--shore` curve adds departure movement to V1's settled island positions. V2's original `--ascent`, `--climb` and `--end` govern the passing pine, incoming artwork and career entrance. MapSculpt keeps its V1 markup, data and selection state and leaves on V2's departure curve.

The same gate coordinate drives the passing tree and the highlands clip. A complementary split keeps V1's dark wash and edge gradients over the outgoing lake. V2's warm wash and edge treatment sit over the highlands. The persistent navigation transitions to the V2 treatment during the crossing. Portrait stills retain the small V2 foreground pine visible near the footer. The highland scene uses the original V2 copy, typography, timeline and image transforms.

The scene always resolves from scroll position. Reduced motion selects resting compositions. The visible highland motion label matches V2. The button keeps the V1 ambient-pause behaviour through the site, and the static fallback preserves V1's forest and lake imagery and uses V2's highland stills.

[Verification and visual comparisons](captures/README.md) · [Artwork and data credits](ASSET_CREDITS.md)
