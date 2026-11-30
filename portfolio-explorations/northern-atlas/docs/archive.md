# Botanical plate and printed paper

## Dwarf birch

Carl Axel Magnus Lindman (1856–1928), *Dvärgbjörk, Betula nana L.*, plate 372 in *Bilder ur Nordens flora*, Stockholm. Wikimedia Commons dates this plate to the supplemented 1917–1926 edition. Project Runeberg identifies figure 2 as a long shoot bearing reproductive structures. The original JPEG is `372_Betula_nana.jpg`, 441 × 752 pixels. The selected reproduction was uploaded on 17 February 2009. [Individual reproduction and rights](https://commons.wikimedia.org/wiki/File:372_Betula_nana.jpg) · [Direct JPEG](https://upload.wikimedia.org/wikipedia/commons/e/ef/372_Betula_nana.jpg) · [Swedish plate and figure descriptions](https://runeberg.org/nordflor/372.html)

The individual Commons record labels the artwork and reproduction public domain, including in the United States. Keep Lindman’s name, plate number and the link to the reproduction with the exhibition credits. [Public Domain Mark 1.0](https://creativecommons.org/publicdomain/mark/1.0/)

The plate is a botanical illustration of the species. A Norwegian Institute for Nature Research survey reports dwarf birch in Lyngen and describes its northern and coastal habitats. The drawn sprig is a regional field-note illustration. Its screen position is an editorial choice. [NINA report 292, section 2.2](https://www.nina.no/archive/nina/PppBasePdf/oppdragsmelding%5C292.pdf) · [Norwegian Biodiversity Information Centre species record](https://artsdatabanken.no/arter/takson/62096)

The processor isolates the printed long shoot with a measured polygon, converts the paper colour to alpha, removes paper colour contamination at the edges and rejects disconnected numbers and flecks. A restrained olive duotone preserves the tonal detail of the print. The runtime material is [birch.webp](../public/archive/birch.webp), 350 × 558 RGBA pixels. [Source plate and contrasting-background tests](../evidence/archive-materials.jpg)

## Printed fibre

Giovanni Maria Cassini, *Globo terrestre*, Rome, Calcografia camerale, 1790. Library of Congress, Geography and Map Division, G3201.B71 1790 .C3. Digital delivery is the first sheet, identifier `g3201b.ct001065a`, at 2,600 pixels wide. The engraving is public domain. The individual Library record permits reuse of the Geography and Map Division reproduction. Credit “Library of Congress, Geography and Map Division.” [Item and rights](https://www.loc.gov/item/2004626115/#rights-and-access) · [Individual sheet](https://www.loc.gov/resource/g3201b.ct001065a/) · [Exact JPEG from IIIF](https://tile.loc.gov/image-services/iiif/service:gmd:gmd3:g3201:g3201b:ct001065a/full/2600,/0/default.jpg)

The runtime material uses a blank margin from this engraving. The script converts the crop to grayscale, compresses its tonal range and mirrors the edges to make a seamless, 224 × 224 pixel paper tile. This is the same individually documented paper source used in Living Atlas. The geographic drawing in Northern Atlas uses its own documented measurements. [paper.webp](../public/archive/paper.webp)

## Reproduction

Both input files were checked on 30 November 2026. Download the two exact JPEGs linked above to a working directory. The preprocessing script checks SHA-256 before accepting either scan. From this application's directory, with NumPy and Pillow installed, run the following.

```sh
python scripts/prepare_archive.py /path/to/372_Betula_nana.jpg /path/to/ct001065a.jpg
```

| Source | SHA-256 |
| --- | --- |
| Lindman, Wikimedia Commons JPEG | `23b887b33a87177bce6daf715ef223c32ede2d5ebc62ba8bf21f8ede91c55003` |
| Cassini, Library of Congress IIIF JPEG | `ec4222ab47ce001dba558139705c2e52b125731c10eedb64bdddd4c7f075d40d` |

The [preprocessing script](../scripts/prepare_archive.py) writes the two local runtime assets and an inspection sheet showing the original plate alongside the decoded WebP on light and dark backgrounds. The materials use conventional image processing throughout.

## Regional cartographic studies

The art-direction review compared two Kartverket scans. M. Lyng and T. Bang’s 1874 lithograph places fine directional mountain hachures next to broad paper reserves. The 1961 Lyngen sheet distinguishes pale blue open water, brown relief and a fine registration grid. These inform the separation of water, terrain ink and the atlas margin. The live atlas generates its own contours and coast from its geographic inputs. [Tromsø amt 10, 1874, catalogue and scan](https://www.kartverket.no/om-kartverket/historie/historiske-kart/soketreff/mitt-kart?mapId=11338) · [Lyngen 1634-3, 1961, catalogue and scan](https://www.kartverket.no/om-kartverket/historie/historiske-kart/soketreff/mitt-kart?mapId=13733)
