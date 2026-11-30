# Living Atlas — source register

## Archival cartography

Giovanni Maria Cassini, *Globo terrestre*, Rome, 1790. Library of Congress, Geography and Map Division, G3201.B71 1790 .C3. The individually identified sheet and its digital reproduction are free to use and reuse. The exhibition uses a crop of neighbouring European gores and a sampled blank paper margin. The interactive globe depicts contemporary geography. [Original record and rights statement](https://www.loc.gov/item/2004626115/) · [File inventory, individual reproduction, rights, processing and original source hash](docs/archive.md) · [Processed and unprocessed comparison](evidence/archival-sources.jpg)

## Geography

The geographic rendering pipeline has its own [source and projection notes](docs/geography.md). Natural Earth’s geographic datasets are public domain and may be modified and used commercially. [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/)

The Finland workshop uses the 19-region division supplied by MapSculpt and derived from Statistics Finland. The name and density join is stored in `src/regions.json`. Density is the published 2025 population per square kilometre of land, from Statistics Finland, *Population structure*, StatFin table 11ra, updated May 2026. The sample recolours the classes and permits selection by region. Attribution to Statistics Finland, a licence link and an indication of adaptations accompany the public work. [Region classification](https://stat.fi/en/luokitukset/maakunta/maakunta_1_20260101) · [StatFin table](https://pxdata.stat.fi/PxWeb/pxweb/en/StatFin/StatFin__vaerak/11ra.px/) · [Provider terms](https://stat.fi/en/about-us/get-to-know-statistics-finland/legislation/terms-of-use) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

Miguel Duarte / MapSculpt, *Population density in Finland*, 2025 data, published 2026. The genuine first-party export is served as `public/mapsculpt-density.webp` (original product file `population-density-1320.webp`). Its original geometry, styling, legend and credits are preserved. The owner commissioned its use in this portfolio; the product artwork does not carry a general redistribution licence. [MapSculpt Finland example](https://mapsculpt.net/maps/finland-regions) · [Original export](https://mapsculpt.net/used_assets/finland-regions-seo/en/population-density.png)

## Typography

- Inter, The Inter Project Authors, copyright 2020. The local Latin variable subset is served as `public/fonts/inter-latin.woff2`. Redistribute it with [the included SIL Open Font License](public/fonts/inter-OFL.txt). [Project](https://github.com/rsms/inter)
- DM Serif Display, Adobe and Google, copyright 2014–2019. The regular TTF was previously encoded losslessly to WOFF2 for MapSculpt; Living Atlas uses this unchanged as `public/fonts/dm-serif-display.woff2`. Retain [the licence, copyright and reserved-name notices](public/fonts/dm-serif-OFL.txt). [Upstream font and licence](https://github.com/google/fonts/tree/main/ofl/dmserifdisplay)

Professional text is based on Miguel’s [CV](https://flowcv.com/resume/ufj2gfikvl), [portfolio](https://miguelduartedev.github.io/portfolio/) and [MapSculpt](https://mapsculpt.net/). The two-city line describes a geographic connection. No generative AI imagery, generative fill, or third-party synthetic artwork was used.
