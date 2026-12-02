# MapSculpt public release checklist

Reviewed 2 December 2026. Chapter 08 uses present-tense launch copy and local read-only product exhibits. Recheck the public product with a fresh visitor session before releasing this portfolio to production.

| Capability | Evidence at review | Public release check |
| --- | --- | --- |
| Create & publish | The public Finland regional editor responds. The Europe public-snapshot reader and embed are implemented in a local preview. [Publisher PR #457](https://github.com/miguelduartedev/Interactive-Maps/pull/457) is open. | ☐ Open an owner-approved published map anonymously, follow its share URL and use its embed on another origin. Confirm the supported map scope. |
| Export Studio | The five-format and portable-project release is in [open PR #515](https://github.com/miguelduartedev/Interactive-Maps/pull/515). | ☐ From the public editor, export PNG, JPEG, WebP, PDF and PowerPoint, open all five files, then save and reopen an editable project. |
| Elevation maps | The Northbound exhibit uses MapSculpt’s Swiss relief render and Finnish educational print. The Switzerland public editor URL returned 404. [Swiss release PR #501](https://github.com/miguelduartedev/Interactive-Maps/pull/501) is open. | ☐ Visit the released Swiss map, change its colour gradient and shaded relief, and verify the advertised coverage. The Finnish print demonstrates a development study. |
| Data Explorer | The portfolio uses the pinned World Bank snapshot and verified crosswalk from [open PR #508](https://github.com/miguelduartedev/Interactive-Maps/pull/508). The public /data URL returned 404. | ☐ From the live product, open Data Explorer, choose GDP per capita, compare two countries for the same year, and inspect an area with missing data. |

## Scale and ownership

The public English catalogue linked to 95 distinct map detail routes. The inspected repository’s structure baseline lists 99 editor keys. Detail pages, region counts and translated URLs measure different things. The locale configuration lists eight locale variants spanning seven languages, including two Portuguese variants. The chapter uses no numerical catalogue or language claim. Editable project files are separate from the five visual export formats. [Public catalogue](https://mapsculpt.net/) · [Public Finland editor](https://mapsculpt.net/finland-regions).

## Portfolio exhibit

The Finland editor supports region selection, individual colour changes and reset. The elevation selector displays prepared terrain studies. The statistical explorer lets visitors select countries and inspect 2024 values without a network data request. Its missing-data colour applies both to unmatched regions and regions without a 2024 observation. No account, publication or write request is involved. [Source credits and modifications](../ASSET_CREDITS.md#across-the-fjord).
