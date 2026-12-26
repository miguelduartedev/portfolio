# Northbound

Miguel Duarte’s portfolio is an eleven-chapter journey from a painted Finnish forest to Harald Sohlberg’s *Winter Night in the Mountains*. Native scrolling connects the landscapes, geographic atlas, career history, MapSculpt, Vokri, SwimCity and contact chapter. Each chapter also has a directly addressable fragment and a static HTML counterpart.

## Run locally

Use Node.js 22 and npm from the repository root.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:4352/. To serve a production build locally, run `npm run build` then `npm run preview` and open http://127.0.0.1:4353/.

## Review the soundscape locally

Start the existing development server with `npm run dev` and open [the local portfolio](http://127.0.0.1:4352/). Sound starts when the browser permits playback. If activation is required, interact with the page or use the speaker icon beside the CV button. Scroll from the opening woodland through Lisbon, Finland and the three project landscapes to hear the mix follow the paintings and the atlas. The coast recedes into winter air, with occasional chimes and an owl call in Chapter 11. The speaker in the navigation mutes or enables sound anywhere. See [the internal audio register](AUDIO_ASSET_CREDITS.md) for recording sources and edits.

## Check the release

```sh
npm run lint
npm run build
npx playwright-core install chromium webkit
npm run test:smoke
```

Lint runs the project's strict TypeScript check. Smoke tests start a local server for the existing build and exercise both browser engines. The suite includes chapter navigation and focus, project interactions, mobile emulation, reduced motion and static HTML.

## Production

Vercel builds the repository root with `npm run build` and serves only `dist/`. The Git production branch is `master`. Production emits an indexable homepage, absolute sharing URLs, robots file and sitemap. Branch previews use the same root paths and emit a noindex page. The old consolidated entry redirects to the root and previous portfolio bookmarks resolve to their corresponding chapters. The interactive portfolio keeps chapter destinations in browser history. Sharing the address opens Chapter 01 in a fresh tab. With JavaScript disabled, chapter links use native HTML fragments.

After reviewing the release preview, squash-merge the release PR into `master`. Vercel's Git integration builds and assigns the production domain. Check the homepage, an inner chapter such as `/#mapsculpt`, `/#contact`, the CV, the favicon, `/social/portfolio-cover.jpg`, `/robots.txt` and `/sitemap.xml`. Confirm the production robots meta permits indexing.

For immediate recovery, select the previous successful production deployment in the Vercel project's Deployments view and use Instant Rollback. Revert the release squash commit through a PR against `master` to restore the previous source. If automatic domain assignment was paused by rollback, resume it after verifying the recovery deployment.

## Assets

[ASSET_CREDITS.md](ASSET_CREDITS.md) records artwork, datasets, image adaptations and font licences. Compressed runtime imagery and notices are under `public/`. The [approved source archive](https://github.com/miguelduartedev/portfolio/tree/ddd24fc157aa883320fe732a14a57423600a15d6/portfolio-explorations/northbound-journey-consolidated) retains preparation scripts, artwork masters and review material.
