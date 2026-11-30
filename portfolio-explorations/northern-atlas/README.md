# The Northern Atlas

A personal software engineering portfolio for Miguel Duarte, built around a single 48 × 48 km survey of Lyngenfjord in Troms, Norway. The printed sheet rises into an architectural relief and the visitor descends across the inlet towards Kåfjorden. Measured contour lines, a botanical plate and a sampled cross-section connect the four acts.

## Run locally

From the repository root on `codex/northern-atlas`:

```sh
cd portfolio-explorations/northern-atlas
npm ci
npm run dev
```

[Development preview on port 4326](http://127.0.0.1:4326/northern-atlas/). The compiled preview runs on port 4327 after `npm run build` and `npm run preview`. Append `#work`, `#experience` or `#contact` for direct access. The Vercel build selects this app only for the Northern Atlas branch in the preview environment.

## Rendering

Native scroll maps to three continuous intervals. A shared camera interpolates target position, bearing, range, pitch and height exaggeration. The opening looks straight down at zero elevation. In the model, sampled heights reach 2.9 times their measured values. The descent reduces this factor to 1.3 for a view across the fjord. Portrait screens follow a separate relief framing over the Lyngen Alps. The camera, light and chapter overlays resolve from the current scroll position in either direction.

One indexed triangle strip carries the whole terrain. A WebGL 2 vertex shader displaces points from the flat plane to the DSM. A material texture attaches elevation curves, illumination, observed water and mapped cover to common UV coordinates. A small auxiliary render target mirrors the same geometry for the saltwater reflection. Place labels project the same triangular surface into the HTML overlay. The viewer can inspect elevations along the actual survey section and toggle contour ink at the MapSculpt exhibit.

The GPU draws on demand. Software rendering and narrow screens use 129 × 129 mesh vertices and a reduced moving framebuffer. The full tier uses 257 × 257 vertices. The lower tier redraws at a higher resolution after scrolling settles. The motion control and system reduced-motion preference select settled views. Camera failure or WebGL loss selects responsive stills. The HTML-only edition preserves the professional narrative, CV and contact links.

## Sources and evidence

[Material and licence register](ASSET_CREDITS.md) · [Terrain preparation](docs/geography.md) · [Historical sources](docs/archive.md) · [Geographic preparation sheet](evidence/geographic-preparation.jpg) · [Transparent asset inspection](evidence/archive-materials.jpg)

To regenerate the packed material after geographic preparation, install NumPy, Pillow with WebP support, and SciPy, then run `python scripts/engrave.py`. Production serves the precomputed assets.

[Desktop sequence](evidence/desktop-sequence.jpg) · [Portrait sequence](evidence/mobile-sequence.jpg) · [Forward recording](evidence/forward.webm) · [Reverse recording](evidence/reverse.webm) · [Browser and performance report](evidence/README.md)

## Limits

Small coves and narrow lakes can be lost at the resampled grid and rendering resolutions. The botanical plate depicts a regional species, and the sky and lighting represent a composed twilight. The water reflects a simplified surface. Visitors with WebGL disabled see four settled views. The experience does not model tides or underwater depth.
