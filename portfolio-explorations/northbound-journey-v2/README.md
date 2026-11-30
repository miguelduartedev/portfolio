# Northbound — The Journey V2

Miguel Duarte’s three-chapter portfolio, refined from PR #23 at commit `b25649e`. The comparison preview serves that implementation at the root and this separate Vite application at `/journey-v2/`. On Vercel only the V2 preview branch selects the dual build.

## Run locally

From the repository root:

```sh
cd portfolio-explorations/northbound-journey-v2
npm ci
npm run dev
```

Open [the V2 development server](http://127.0.0.1:4302/journey-v2/). To reproduce the combined preview, run these commands from the repository root:

```sh
VERCEL_ENV=preview VERCEL_GIT_COMMIT_REF=codex/northbound-journey-v2 sh scripts/build-journey-preview.sh
python3 -m http.server 4303 --bind 127.0.0.1 --directory dist
```

Open [Journey V1](http://127.0.0.1:4303/) and [Journey V2](http://127.0.0.1:4303/journey-v2/) in separate tabs. The nested [lake](http://127.0.0.1:4303/journey-v2/#lake), [fells](http://127.0.0.1:4303/journey-v2/#fells), [art credits](http://127.0.0.1:4303/journey-v2/credits.html) and no-JavaScript fallback use the V2 route.

## Art direction and motion

The forest opens on a brighter sky with dark ink lettering. Its reduced foreground grading brings out the red bark, lichen and warm lake reflection. As the visitor moves forward, the close pines enlarge before their lateral travel accelerates. Distant layers share a slower push around the lake horizon. The most noticeable reconstructed water now uses brushwork from elsewhere on the same canvas.

The atlas settles before the chapter anchor and holds as the visitor starts the next leg. Survey lines extend beyond the ivory paper over the lake. Its regional menu and the selectable geometry control the same terracotta highlight. The five green classes and numeric readout use genuine 2025 population-density observations.

Leaving the lake, a pine passes close to the camera. A clip boundary registered inside the bark exposes the highlands on the other side. The shore continues moving independently behind the trunk, while mountain shoulders and near rocks approach at different rates. The fells use a directional Lisbon–Helsinki heading in the bright sky and a compact career timeline below the valley.

A passive scroll listener schedules updates of the sticky stage’s CSS parameters. Eased approach, shoreline travel and the crossing are derived from the same absolute scroll coordinate in either direction. CSS animations give water light and mist some movement at rest. Still mode freezes ambient motion and selects a settled landscape at each chapter. System reduced motion enables this automatically and bypasses the opening counter. Scroll, focus and chapter links can bypass the shorter intro.

## Review

- [Desktop comparison](captures/comparison-desktop.jpg) · [Portrait comparison](captures/comparison-mobile.jpg) · [Transition frames](captures/sequence.jpg)
- [V2 forward recording](captures/forward.webm) · [V2 backward recording](captures/backward.webm)
- [Depth layers and compositions](captures/layers.jpg) · [Water repair detail](docs/water-comparison.jpg)
- [Browser, accessibility and performance measurements](captures/README.md) · [Source and licence register](ASSET_CREDITS.md)

The passing pine deliberately occupies much of a narrow screen during the crossing. The two landscapes still differ in brushwork and light, and the enlarged bark has finite painted detail. The lake’s repaired region is an interpretation of water concealed by the original islands. Frame timings describe local headless browsers. Mobile input and layout were tested with emulation.
