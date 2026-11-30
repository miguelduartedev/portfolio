# Living Atlas

A standalone geographic portfolio for Miguel Duarte. Three chapters share a single cartographic surface, from an interactive terrestrial globe to a Finnish regional atlas and a European route. The exhibition uses muted ocean ink, physical relief, engraved coastlines and a paper sample from an actual Cassini print.

## Local development

From the repository root on the `codex/living-atlas` branch:

```sh
cd portfolio-explorations/living-atlas
npm ci
npm run dev
```

[Open Living Atlas](http://127.0.0.1:4312/living-atlas/), [the Finland workshop](http://127.0.0.1:4312/living-atlas/#work), or [the two-city route](http://127.0.0.1:4312/living-atlas/#experience). Use `npm run build` followed by `npm run preview` for the compiled application on port 4313.

The preview build is scoped to this branch on the existing Vercel project. The preview root directs to `/living-atlas/`. Previous explorations are separate deployments. The Vercel build copies the review material to `/living-atlas/review/`.

## The surface

The opening globe is a contemporary geographic instrument. Its coastline, relief and water come from Natural Earth. The adjacent archival specimen and page texture come from a digitised 1790 globe-gore sheet by Giovanni Maria Cassini. The historical print retains its original paper coordinates. It is available to inspect in the [source comparison](evidence/archival-sources.jpg). [Art and data register](ASSET_CREDITS.md)

Each sample in the visible hemisphere retains a latitude and longitude. At angular distance θ from the centre, the renderer changes the unit radial distance from sin(θ) in orthographic projection to 2 sin(θ/2) in Lambert azimuthal equal-area projection. Azimuth stays consistent. The shader inverts this interpolated radius for each visible pixel and reads the geographic plate at the recovered longitude and latitude. A registered regional texture adds detail as the camera approaches Europe. The forward projection positions regional boundaries, graticule intersections and city markers.

Scroll simultaneously steers the centre toward Finland, increases geographic scale and flattens the hemisphere. Initial drag offsets taper out as that orientation settles. On the next leg the camera pulls back across Europe. The route interpolates along a great circle between Lisbon and Helsinki and shows a spherical distance rounded to the nearest kilometre. It represents Miguel’s move north geographically. [Projection and source notes](docs/geography.md)

## Interaction and fallback

Drag horizontally on touch, or drag in two axes with a pointer. Arrow keys rotate the focused globe; Home and the reset control restore its initial orientation. Spin is opt-in and can be paused. Ordinary vertical scrolling advances the three chapters. The Finland canvas supports region picking, and its native menu offers keyboard and touch selection with the same density readout.

Redraws run on demand. Reduced motion switches directly between settled chapters. A lower-resolution CPU renderer supports browsers without WebGL. Static geographic stills cover unavailable drawing contexts and context loss. The no-JavaScript edition retains personal information, the Finland export, CV, contact details and source credits.

## Review

[Desktop sequence](evidence/desktop-sequence.jpg) · [Mobile compositions](evidence/mobile-sequence.jpg) · [Uninterrupted walkthrough](evidence/walkthrough.webm) · [Browser and performance report](evidence/README.md)

The transformation covers the visible hemisphere and ends in a regional map. The far hemisphere is clipped throughout. The global and regional cartography have finite texture resolution, and the CPU fallback trades detail and frame rate for compatibility. Device measurements are browser emulations on the local machine. No generative AI imagery was used.
