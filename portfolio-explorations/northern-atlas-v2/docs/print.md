# The printed sheets

## Scandinavian map

Samuel Augustus Mitchell Sr. (1792–1868), *Sweden and Norway*, sheet 56 of *A New Universal Atlas*, 1850. Geographicus Rare Antique Maps supplied this reproduction to Wikimedia Commons in 2011. The individual record identifies the original as public domain and the file as a faithful photographic reproduction. Credit the cartographer and Geographicus with the exhibition. The names, coastlines and political boundaries on this historical layer belong to the 1850 sheet. [Catalogue and reproduction rights](https://commons.wikimedia.org/wiki/File:1850_Mitchell_Map_of_Scandinavia,_Norway,_Sweden,_Denmark,_Finland_-_Geographicus_-_NorwaySweden2-mitchell-1850.jpg) · [Public Domain Mark 1.0](https://creativecommons.org/publicdomain/mark/1.0/)

The 2,045 × 2,500 source file is `1850 Mitchell Map of Scandinavia, Norway, Sweden, Denmark, Finland - Geographicus - NorwaySweden2-mitchell-1850.jpg`. The desktop field crops the Norwegian coast, Sweden and the Gulf of Bothnia. A separate portrait crop follows the gulf towards the northern Baltic. The processor recovers the original printing with a local luminance estimate and reinterprets the colouring in sage, warm ivory and muted sea ink. Feathered water washes are editorial colourwork. The preserved lines underneath them carry the geographic detail. The files are `public/print/atlas.webp` (1,460 × 912) and `public/print/atlas-mobile.webp` (581 × 1,257). [Original JPEG](https://upload.wikimedia.org/wikipedia/commons/4/43/1850_Mitchell_Map_of_Scandinavia%2C_Norway%2C_Sweden%2C_Denmark%2C_Finland_-_Geographicus_-_NorwaySweden2-mitchell-1850.jpg)

## Scots pine

*Köhler’s Medizinal-Pflanzen*, volume 1, plate VII, *Pinus sylvestris L.*, 1887. Missouri Botanical Garden, Peter H. Raven Library, Rare Books Collection. The Biodiversity Heritage Library supplied the page scan. Its individual Commons record marks both the underlying work and its mechanical scan as public domain. The source catalogue credits the publication collectively. This exhibition retains the publication, collection and plate number. [Page 303574 at BHL](https://www.biodiversitylibrary.org/page/303574) · [Individual scan and reuse statement](https://commons.wikimedia.org/wiki/File:K%C3%B6hler%27s_Medizinal-Pflanzen_in_naturgetreuen_Abbildungen_mit_kurz_erl%C3%A4uterndem_Texte_(Plate_7)_BHL303574.jpg) · [Public Domain Mark 1.0](https://creativecommons.org/publicdomain/mark/1.0/)

The 2,881 × 3,739 original filename is `Köhler's Medizinal-Pflanzen in naturgetreuen Abbildungen mit kurz erläuterndem Texte (Plate 7) BHL303574.jpg`. The processor traces the shoot, removes the paper with a local red-channel matte, excludes separate printed figures, preserves solid cone highlights, and tones the needles and cones to olive and umber. The resulting `public/print/pine-study.webp` is a genuine 964 × 1,330 RGBA cutout. The specimen illustrates the species and acts as a visual bridge to painted foliage. [Original JPEG](https://upload.wikimedia.org/wikipedia/commons/1/1a/K%C3%B6hler%27s_Medizinal-Pflanzen_in_naturgetreuen_Abbildungen_mit_kurz_erl%C3%A4uterndem_Texte_%28Plate_7%29_BHL303574.jpg)

## Reproduction and inspection

Download the two original files linked above. With Python, NumPy, Pillow and SciPy installed, run the following from the project directory.

```sh
python scripts/prepare_print.py /path/to/mitchell.jpg /path/to/koehler.jpg
```

The script verifies the original bytes with SHA-256. The review sheet shows both originals, the two regional crops, and the pine over ivory, spruce and water-coloured backgrounds. Source records checked 30 November 2026. [Print inspection sheet](../evidence/print-sources.jpg)

| Input | SHA-256 |
| --- | --- |
| Mitchell, 1850 | `3838670c8d1a416931449a9eb27a8d2266debcaa190487f09c18031a03a1e78d` |
| Köhler, 1887, BHL 303574 | `e746eef4a0863b352f2de55c2499f604354b72ffb93306ab2dfba28642e1425f` |
