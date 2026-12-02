# Haminalahti

Ferdinand von Wright painted *View from Haminalahti* (*Näköala Haminalahdelta*) in 1853. The oil on canvas measures 88 × 131 cm. It belongs to the Ateneum Art Museum, Finnish National Gallery, inventory A I 57. The painting depicts Haminalahti near Kuopio. In the Helsinki chapter it represents an inland Finnish landscape. [Finnish National Gallery collection record](https://www.kansallisgalleria.fi/en/object/392139)

## Reproduction and reuse

Hannu Pakarinen photographed the work for the Finnish National Gallery. The museum’s Finna record assigns CC0 to this individual reproduction. The corresponding Wikimedia Commons record identifies the painting and reproduction and lists the original Finnish National Gallery source. The credit displayed in the portfolio acknowledges both the artist and the photographer. [Finna image record](https://www.finna.fi/Record/kansallisgalleria.C353E8B0459F193B276C66FBFDA881BD) · [machine-readable image rights](https://api.finna.fi/v1/record?id=kansallisgalleria.C353E8B0459F193B276C66FBFDA881BD&field%5B%5D=imagesExtended) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) · [Commons file record](https://commons.wikimedia.org/wiki/File:Ferdinand_von_Wright_-_N%C3%A4k%C3%B6ala_Haminalahdelta_(1853).jpg)

The museum download for photograph 229826 and the original-resolution Commons JPEG have identical SHA-256 digests. The source measures 2,362 × 1,586 pixels, 907,514 bytes. Its embedded colour profile is Adobe RGB (1998). [Museum download record](https://kokoelma.kansallisgalleria.fi/api/image-download?filename=229826.jpg) · [original-resolution reproduction](https://upload.wikimedia.org/wikipedia/commons/1/1b/Ferdinand_von_Wright_-_N%C3%A4k%C3%B6ala_Haminalahdelta_%281853%29.jpg)

```text
fa49cb49656ef9ea570e91e36aa9df5df470ac2f68c7d0d2109493645bbbd910  229826.jpg
```

## Registered planes

The runtime planes share the painting’s registration. The distance layer holds sky, open water and distant hills. The independently masked tree at the right edge shares the distance layer’s motion. The foreground pine travels in front of it with a narrow overlap. The woodland and terrace plates retain the wooded headland, sheep, granite and foreground clearing.

The two canopy masks follow painted leaves and twigs on either side of the overlap. Detached fragments are removed from the sky, and the exposed shore uses nearby source pixels at the same height relative to the ridge. The partially transparent edges have their original background colour removed. The plates composite in the order below. The flattened fallback remains the original cropped museum photograph.

| Desktop file in `public/geography/haminalahti/` | Portrait file |
| --- | --- |
| distance.webp | distance-mobile.webp |
| right-tree.webp | right-tree-mobile.webp |
| woodland.webp | woodland-mobile.webp |
| terrace.webp | terrace-mobile.webp |
| pine.webp | pine-mobile.webp |
| still.webp | still-mobile.webp |

The desktop export is 1,800 pixels wide. The portrait export is 608 pixels wide and brings the clearing, lake opening and main trunk into one frame. In coordinates from a 900-pixel-wide study, the desktop crop is (8, 6) to (888, 598) and the portrait crop is (446, 7) to (720, 598). The moving portrait pine retains additional source pixels to the right of that window so its image edge stays outside the scene during travel. The preparation script converts the photograph to sRGB before resampling. Production uses the prepared WebP files directly. The optional reconstruction requires Python, NumPy, SciPy and Pillow with LittleCMS. No generative imagery or generative fill was used.

```sh
python3 scripts/prepare-haminalahti.py /path/to/229826.jpg
```

The contact sheet compares the source, prepared distance plate and registered composite. It also shows each transparent extraction against warm ivory and deep spruce. [Full contact sheet](../captures/haminalahti-layers.jpg) · [reproducible preparation script](../scripts/prepare-haminalahti.py)
