# Sources and permissions

The consolidated portfolio presents artwork captions and contextual licence notices in the relevant chapters, with equivalent credits in the static fallback. The standalone public attribution page has been retired. This register and the linked source records document the reproductions, licences and adaptations. The mask sheets show extracted source pixels on contrasting backgrounds. No generative imagery was used.

| Source | Reproduction and licence | Runtime use and changes |
| --- | --- | --- |
| Eero Järnefelt, *Landscape from Koli*, 1928 | Finnish National Gallery / Yehia Eweis, CC0. [Individual rights record](https://www.finna.fi/Record/kansallisgalleria.1D3C355938AB2BB2E5C2AD23CEC0DE6F?lng=en-gb) | Two separate pines and a granite foreground. Colour conversion, contour and colour masking, responsive resizing. [Forest source notes](https://github.com/miguelduartedev/portfolio/blob/ddd24fc157aa883320fe732a14a57423600a15d6/portfolio-explorations/northbound-journey/docs/forest.md) |
| Ferdinand von Wright, *Forest Landscape from Haminalahti*, 1880 | Finnish National Gallery, CC0. [Individual rights record](https://commons.wikimedia.org/wiki/File:Ferdinand_von_Wright_-_Forest_Landscape_from_Haminalahti_-_A_IV_3987_-_Finnish_National_Gallery.jpg) | Near whole pine with roots, masked, mirrored and graded. [Matte inspection](https://github.com/miguelduartedev/portfolio/blob/ddd24fc157aa883320fe732a14a57423600a15d6/portfolio-explorations/northbound-journey/docs/near-pine-alpha.jpg) |
| Eero Järnefelt, *Autumn Landscape of Lake Pielisjärvi*, 1899 | Finnish National Gallery / Hannu Aaltonen, CC0. [Individual rights record](https://www.finna.fi/Record/kansallisgalleria.8CC6648B4672B45688F67F347CC68582?lng=en-gb) | Wooded bank. Hand-traced silhouette and reduced saturation from the archived sRGB derivative. Recreate with `python scripts/bank.py source-assets/forest/pielisjarvi-1600.webp`. [Source metadata](https://github.com/miguelduartedev/portfolio/blob/ddd24fc157aa883320fe732a14a57423600a15d6/portfolio-explorations/northbound-journey/docs/source-records/koli.json) |
| Akseli Gallen-Kallela, *Lake View*, 1901 | Finnish National Gallery / Hannu Pakarinen, CC0. [Individual rights record](https://www.finna.fi/Record/muusa.urn%3Auuid%3AA982296F-ACEE-461F-8C60-DF7B246185E4?lng=en-gb) | Opaque atmosphere and water, three transparent land and reflection planes. Hand-traced masks, local pixel sampling and overscan. [Lake source notes](https://github.com/miguelduartedev/portfolio/blob/ddd24fc157aa883320fe732a14a57423600a15d6/portfolio-explorations/northbound-journey/docs/lake.md) |
| Hans Gude, *Norwegian Highlands*, 1858 | Photograph by Jacques Lathion / Nasjonalmuseet, CC BY 4.0. [Individual rights record](https://commons.wikimedia.org/wiki/File:Hans_Gude_-_Norwegian_Highlands_-_NG.M.03063_-_National_Museum_of_Art,_Architecture_and_Design.jpg) | Sky, summits, slope and foreground rocks. Cropped, masked, extended using source pixels and recomposed. [Highlands source notes](https://github.com/miguelduartedev/portfolio/blob/ddd24fc157aa883320fe732a14a57423600a15d6/portfolio-explorations/northbound-journey/docs/fells.md) |

The [CC0 dedication](https://creativecommons.org/publicdomain/zero/1.0/) and [CC BY 4.0 licence](https://creativecommons.org/licenses/by/4.0/) permit modification and public web use. Retain credit for Lathion and Nasjonalmuseet and identify adaptations when sharing the composite, screenshots and recordings.

## MapSculpt and official statistics

The first-party product image is Miguel Duarte’s original [MapSculpt Finland export](https://mapsculpt.net/maps/finland-regions), served as the product’s 1320-pixel WebP with its original legend and attribution. This owner portfolio reuses the exhibit under the commission. The product artwork has no identified general-purpose open licence.

This historical exhibit is retained as a provenance record. The current eleven-chapter journey does not render it.

The geometry uses all 19 paths in [MapSculpt’s projected regional vector](https://mapsculpt.net/used_assets/finland-regions-preview.svg). Boundaries are adapted from the [Statistics Finland regional division](https://stat.fi/en/luokitukset/maakunta/maakunta_1_20260101). The atlas preserves the projected coastline and region IDs and adds interactive selection and new colours.

Density is the 2025 population per square kilometre of land, joined by region from [Statistics Finland, StatFin table 11ra](https://pxdata.stat.fi/PxWeb/pxweb/en/StatFin/StatFin__vaerak/11ra.px/). The source vector and query subset are archived in [source-assets/maps](https://github.com/miguelduartedev/portfolio/blob/ddd24fc157aa883320fe732a14a57423600a15d6/portfolio-explorations/northbound-journey/source-assets/maps). The geography and observations permit reuse with attribution under [Statistics Finland’s terms](https://stat.fi/en/about-us/get-to-know-statistics-finland/legislation/terms-of-use) and [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Typography and professional copy

DM Sans and Instrument Serif are self-hosted, with unmodified Latin WOFF2 subsets. The [DM Sans licence](public/fonts/DM-Sans-OFL.txt) and [Instrument Serif licence](public/fonts/Instrument-Serif-OFL.txt) accompany the files.

The descriptions of Miguel’s work draw on his [portfolio](https://miguelduartedev.vercel.app/) and [CV](https://flowcv.com/resume/ufj2gfikvl).

Consolidation uses the exact V1 runtime plates for the forest and lake. The passing pine and V2 highland plates are byte-identical across the reviewed commits. The static fells images come from V2.

## Opening chapter sharing image

The [portfolio cover](public/social/portfolio-cover.jpg) crops and darkens the existing [forest composite](public/stills/forest.webp) for the 1200 × 630 share card. The Finnish National Gallery reproductions are the four CC0 sources above, by Eero Järnefelt, Ferdinand von Wright and Akseli Gallen-Kallela. The independently shared JPEG may circulate without an embedded credit under CC0. The type uses the same Instrument Serif and DM Sans files as the portfolio.

## Across the Water · Childhood vignette

Albert Edelfelt, *Boys Playing on the Shore* (*Leikkiviä poikia rannalla*), 1884. Finnish National Gallery / Ateneum Art Museum, A III 1755. Photograph by Finnish National Gallery / Hannu Aaltonen, 3,543 × 2,960, CC0. The figures, boats, supporting rocks, and adjoining shallow water were extracted with conventional alpha masks. The 1,536 × 1,094 foreground derivative uses the same source photograph and the original figure master. The Finnish painting evokes the author’s memories of playing in the Douro. [Source and extraction record](https://github.com/miguelduartedev/portfolio/blob/ddd24fc157aa883320fe732a14a57423600a15d6/portfolio-explorations/northbound-journey-consolidated/docs/edelfelt.md) · [Finna reproduction and rights](https://www.finna.fi/Record/muusa.urn%3Auuid%3A9B508885-8B64-488B-BB0E-4DAB0E834ADA)

## A Personal Geography

The globe foreground includes a small transparent repair traced from the same Nasjonalmuseet photograph of Gude’s *Norwegian Highlands*. The original brushwork restores the pointing hand. [Preparation script](https://github.com/miguelduartedev/portfolio/blob/ddd24fc157aa883320fe732a14a57423600a15d6/portfolio-explorations/northbound-journey-consolidated/scripts/prepare-pointing-hand.py)

Johan Fredrik Eckersberg’s *View of Funchal, Madeira* (1854) and Ferdinand von Wright’s *View from Haminalahti* supply the architecture and environmental layers. The terrestrial globe uses geographic data. The highlands behind it reuse the credited Gude composition. The divided compass circle is original vector linework.

- [Funchal source, rights and layer preparation](https://github.com/miguelduartedev/portfolio/blob/ddd24fc157aa883320fe732a14a57423600a15d6/portfolio-explorations/northbound-journey-consolidated/docs/funchal.md)
- [Finnish National Gallery reproduction and layer preparation](https://github.com/miguelduartedev/portfolio/blob/ddd24fc157aa883320fe732a14a57423600a15d6/portfolio-explorations/northbound-journey-consolidated/docs/haminalahti.md)
- [Geographic datasets, texture preparation and projections](https://github.com/miguelduartedev/portfolio/blob/ddd24fc157aa883320fe732a14a57423600a15d6/portfolio-explorations/northbound-journey-consolidated/docs/geography.md)
- [Career source](https://flowcv.com/resume/ufj2gfikvl). The move date comes from Miguel’s brief.

All runtime imagery is local. No generative imagery was used.

## Across the Fjord

Hans Gude painted *Balestrand* in 1848. The National Museum of Norway holds the work under inventory NMK.2021.0108. Børre Høstland photographed it for Nasjonalmuseet. The original photograph measures 9,205 × 7,319 pixels and carries CC BY 4.0. [Museum object](https://www.nasjonalmuseet.no/en/collection/object/NMK.2021.0108) · [Individual Commons file record](https://commons.wikimedia.org/wiki/File:Hans_Gude_-_Balestrand_-_NMK.2021.0108_-_National_Museum_of_Art,_Architecture_and_Design.jpg) · [Original JPEG](https://upload.wikimedia.org/wikipedia/commons/9/99/Hans_Gude_-_Balestrand_-_NMK.2021.0108_-_National_Museum_of_Art%2C_Architecture_and_Design.jpg) · [Photograph licence](https://creativecommons.org/licenses/by/4.0/).

The 2,048 × 1,628 PNG masters in `artwork/balestrand/` separate the distant landscape, inhabited shoreline and near rocks. Traced silhouettes constrain conventional GrabCut edge refinement. The two rear layers extend the original painting into concealed margins. Where parallax exposes a margin, tones are blended from the surrounding paint and brush texture is sampled from nearby rock, grass or water in the same photograph. The runtime uses 2,048- and 900-pixel-wide WebP derivatives. The static fallback uses a separate resize of the original photograph. [Masks on light and dark grounds](https://github.com/miguelduartedev/portfolio/blob/ddd24fc157aa883320fe732a14a57423600a15d6/portfolio-explorations/northbound-journey-consolidated/captures/mapsculpt/asset-contact.jpg) · [Transition repair comparison](https://github.com/miguelduartedev/portfolio/blob/ddd24fc157aa883320fe732a14a57423600a15d6/portfolio-explorations/northbound-journey-consolidated/captures/mapsculpt-seam/transition-comparison.webm).

The Nordic Regions editor is a complete, original-resolution 3,024 × 1,654 screenshot of MapSculpt in dark mode, captured on 2 December 2026. [Full capture](public/fjord/nordic-regions.webp) · [Nordic Regions editor](https://mapsculpt.net/nordic-regions). The embedded caption credits Nordregio and Nordic national statistical institutes. That source line matches the [original population diversity report](https://pub.nordregio.org/r-2026-2-state-of-the-nordic-region-2026/nordic-population-diversity-by-country-of-birth-.html); the exact provenance of the screenshot’s plotted values remains unverified.

The Swiss shaded relief is the first-party MapSculpt output from `docs/elevation/renderer/evidence/switzerland.webp`. Its continuous Alpine Atlas legend uses the renderer’s six colour stops at 200, 650, 1,400, 2,300, 3,300 and 4,400 metres. The rendering uses NOAA ETOPO 2022 and public-domain Natural Earth masks. [MapSculpt source register at the inspected revision](https://github.com/miguelduartedev/Interactive-Maps/blob/60dac8a4/docs/elevation/sources.md) · [NOAA dataset](https://doi.org/10.25921/fd45-gt74) · [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/).

The statistical map joins the MapSculpt Data Explorer crosswalk to World Bank WDI indicator NY.GDP.PCAP.CD, 2024, in current US dollars per person. The data sources are national statistics offices and central banks, OECD national accounts and World Bank staff estimates. The snapshot was retrieved on 27 November 2026. Northbound simplifies projected Natural Earth paths, selects one year, groups values for colouring and rounds the displayed amounts to whole dollars. All 222 original map IDs are represented, with 197 observations and 25 explicit missing values. [Pinned snapshot and crosswalk](https://github.com/miguelduartedev/Interactive-Maps/tree/7bb3670d/source-assets/data-explorer) · [Indicator and metadata](https://data.worldbank.org/indicator/NY.GDP.PCAP.CD) · [Data licence](https://creativecommons.org/licenses/by/4.0/) · [World Bank dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets).

## A Common Language

Ferdinand von Wright, *The Fighting Capercaillies* (*Taistelevat metsot*), 1886, Ateneum / Finnish National Gallery, A I 67, object 389906. Yehia Eweis photographed the work for the Finnish National Gallery. The museum download service supplied the original JPEG for resource 287105 at **1,575 × 1,023**. The individual Finna record dedicates this photograph under CC0. [Museum object](https://www.kansallisgalleria.fi/en/object/389906) · [Photograph and rights](https://www.finna.fi/Record/kansallisgalleria.EBA2BA3F4CD0E0BD2A21F47C540F6EC4) · [Museum download service](https://kokoelma.kansallisgalleria.fi/api/image-download?filename=287105.jpg) · [CC0](https://creativecommons.org/publicdomain/zero/1.0/).

The registered clearing follows the two birds’ silhouettes and includes their supporting terrain. The nearer layer contains the fallen birch and rocks. The masks use traced boundaries, conventional GrabCut refinement and subpixel edge softening. Concealed margins use adjacent source pixels. The two transparent PNG masters retain the source dimensions. The portrait WebPs use the same 1,023 × 1,023 crop from each registered plate, starting 188 pixels from the left edge. The [5,000 × 3,351 archival PNG](https://commons.wikimedia.org/wiki/File:Ferdinand_von_Wright_-_Taistelevat_metsot_-_1886_-_oljymaalaus_-_Ateneumin_taidemuseo.png) is separately licensed under the Free Art License. Inspection of both files showed a brighter, more saturated archival reproduction. The selected museum photograph preserves the muted woodland palette and individual feather detail at the intended viewing size. [Mask contact sheet](https://github.com/miguelduartedev/portfolio/blob/ddd24fc157aa883320fe732a14a57423600a15d6/portfolio-explorations/northbound-journey-consolidated/captures/vokri/layers.jpg).

### Vokri designs and vocabulary

All seven gallery designs are direct **3×, 1,170 × 2,532** renders of individual 390 × 844 frames from the Vokri Unified Experience page. Full-resolution and 390 × 844 lossless WebP images are served locally. Select the front screen to inspect the full export. [Figma page](https://www.figma.com/design/vJPxcNnHyCOAp57MBh46O7/Finnish-Learning-App?node-id=511-1293) · [Export contact sheet](https://github.com/miguelduartedev/portfolio/blob/ddd24fc157aa883320fe732a14a57423600a15d6/portfolio-explorations/northbound-journey-consolidated/captures/vokri/designs.jpg).

| Design | Figma node |
| --- | --- |
| Home with daily goals | 593:3471 |
| Finnish course | 513:1024 |
| Learning-time history | 607:4335 |
| Swedish vocabulary introduction | 551:1823 |
| Swedish sentence builder | 551:1915 |
| Cards — Discover | 514:1281 |
| Home in dark appearance | 593:3856 |

The exercise uses [Inter](public/vokri/fonts/inter-license.txt) and [Newsreader](public/vokri/fonts/newsreader-license.txt) under the SIL Open Font License. The standalone React sample follows the matching tile, progress and type treatments of 551:1961. Its pairs use the curated Finnish catalogue entries for näkökulma (perspective), perustella (to justify), tavoitella (to pursue), harkita (to consider) and neuvotella (to negotiate). The gallery presents product designs. The exercise uses no personal study records. [Vokri catalogue](https://github.com/miguelduartedev/vokri/blob/e266657ef13d4df63b68e0d5bcc033a43efbeb0c/docs/curriculum/vocabulary/finnish_2000_curated.csv).

## Chapter 10 · Along the Coast

Johan Thomas Lundbye, *A Danish Coast. View from Kitnæs on Roskilde Fjord* (1843), Statens Museum for Kunst, KMS412. The [museum object](https://open.smk.dk/en/artwork/image/KMS412) and [object API](https://api.smk.dk/api/v1/art?object_number=KMS412) identify the work. The API marks it public domain and specifies [Public Domain Mark 1.0](https://creativecommons.org/publicdomain/mark/1.0/). The [supplied Commons reproduction](https://commons.wikimedia.org/wiki/File:Johan_Thomas_Lundbye,_En_dansk_kyst_Motiv_fra_Kitn%C3%A6s_ved_Roskilde_Fjord,_1843,_KMS412,_Statens_Museum_for_Kunst.jpg) measures 7292 × 5329. The source colours are preserved. The register-aligned distant sky, cliff and shore use colour-refined silhouette masks and reflected source pixels along concealed margins. Figures and cart remain attached to the beach. The two transparent PNG masters are under `artwork/coast`; responsive WebPs are under `public/coast`. Run `scripts/prepare-coast.py` with the original JPEG to recreate the plates.

SwimCity by Miguel Duarte. Mustikkamaa and Beach list are dark-mode iOS simulator captures of the native app using the repository’s built-in demo observations. The app rendered the values, timestamps and status badges. Photos were supplied in a disposable capture checkout. Explore uses the broader [original iOS capture](https://github.com/miguelduartedev/SwimCity/blob/main/screenshots/ios-explore-temperature-overview.png). Only its numbered markers were retouched, using the native demo capture’s 18–20°C marker labels and colours to show illustrative summer conditions. Marker positions, the no-reading marker and the embedded Apple Maps attribution are preserved. Permission to reproduce the Apple Maps imagery remains a separate release review.

- *Lifebuoy at Mustikkamaa beach*, [JIP / Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Lifebuoy_at_Mustikkamaa_beach.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The exact [cropped and resized photo supplied to the detail and list captures](public/coast/mustikkamaa-adapted.jpg) is also distributed under CC BY-SA 4.0. SHA-1: `9cc114781d01e213d06a34ab86f8241bffa77671`.
- [Hietaranta](https://palvelukartta.hel.fi/en/unit/40142), © City of Helsinki / KopterCam.
- [Aurinkolahti](https://palvelukartta.hel.fi/en/unit/40258), © Jani Karlsson / City of Helsinki.
- [Pikkukoski](https://palvelukartta.hel.fi/en/unit/41960), © Aki Rask / City of Helsinki.

The municipal photographs were resized and cropped for the list thumbnails. The [City of Helsinki Service Map terms](https://www.hel.fi/palvelukarttaws/restpages/index_en.html) cover API material under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Example observations are app fixtures.

## Beyond the Horizon · Version A

Harald Sohlberg, *Winter Night in the Mountains* (*Vinternatt i Rondane*), 1914. Oil on canvas, Nasjonalmuseet, NG.M.01185. [Museum collection](https://www.nasjonalmuseet.no/en/collection/object/NG.M.01185).

The archived 6,402 × 5,638 JPEG is the Google Art Project / Google Cultural Institute reproduction. Commons marks the work and its faithful reproduction as public domain (PD-Art, Public Domain Mark 1.0). The museum's own catalogue image has a separate photo credit. [Exact reproduction and rights statement](https://commons.wikimedia.org/wiki/File:Harald_Sohlberg_-_Winter_Night_in_the_Mountains_-_Google_Art_Project.jpg).

The original JPEG and two cropped transparent PNG masters are in `artwork/horizon/`. Run `python scripts/prepare-horizon.py` from the journey directory to reproduce the runtime WebPs. The script checks the original file's SHA-1, isolates the near trees by colour within traced envelopes, and interpolates the narrow concealed strips from surrounding paint. Stars, snowy peaks and valley retain their original registration. A crop of upper sky backs the portrait composition.
