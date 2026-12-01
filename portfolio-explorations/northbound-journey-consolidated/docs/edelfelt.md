# The childhood vignette

Albert Edelfelt painted *Boys Playing on the Shore* (*Leikkiviä poikia rannalla*) in 1884. The finished oil painting belongs to the Ahlström collection at the Ateneum Art Museum, Finnish National Gallery, inventory A III 1755. The vignette evokes memories of playing with cousins in the Douro. Its figures and shore come from Edelfelt’s Finnish scene. [Finnish National Gallery collection record](https://www.kansallisgalleria.fi/en/object/431018) · [Finna artwork record](https://www.finna.fi/Record/kansallisgalleria.BF3F6CB111DE5CD55791F9D34F99967A)

## Reproduction and rights

The published original is a 3543 × 2960 JPEG, file 1231336.jpg, credited to Finnish National Gallery / Hannu Aaltonen. The individual record releases that photograph under CC0. The gallery download endpoint returns a short-lived URL for its original file. [Finna photograph and rights record](https://www.finna.fi/Record/muusa.urn%3Auuid%3A9B508885-8B64-488B-BB0E-4DAB0E834ADA) · [Original download endpoint](https://kokoelma.kansallisgalleria.fi/api/image-download?filename=1231336.jpg) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)

Original JPEG SHA-256:

```text
b023a273595a4607f8f58be0f2de3163fcce5ca9f4ff983d1dd703f910b2bbcf
```

## Extraction

Hand-traced contours keep the three boys, their two toy boats, the guiding stick, and the supporting rocks together in their painted positions. Small traces of shoreline and water directly under the left boy’s feet retain contact. Transparent openings between arms, faces and clothing were traced separately. The mask is supersampled and feathered at the source scale. Pixels with zero alpha are cleared for smaller storage. The photograph’s embedded Adobe RGB profile is converted to sRGB before cropping and resampling. Every visible colour comes from the source reproduction. No generative imagery, reconstruction or upscaling was used.

- `artwork/edelfelt/boys.png` contains the 2633 × 2410 RGBA master.
- `public/scene/edelfelt-boys.webp` is the 440 × 403 derivative used for the earlier island-scale placement.
- `public/scene/edelfelt-shore.webp` is the 1536 × 1094 foreground derivative with alpha.
- `captures/edelfelt-layers.jpg` shows the original photograph, the original extraction and the foreground against ivory and deep spruce.

## Foreground placement

The larger study registers the original figure master at source pixel (366, 387). The crop (5, 377)–(3494, 2861) excludes the signed corner and keeps the boys, their boats, toys, clothing and supporting rocks in their original positions. New hand-traced masks retain the pebble bank at the standing boy’s feet and two nearby boulders. Soft masks keep a small amount of surrounding water at the contacts and the boat’s original reflection. The bank reaches the lower edge of the desktop scene. On portrait viewports a short fade softens the lowest strip of rock above the chapter controls. Its outer edge tapers into the receiving lake. The same source photograph supplies every visible pixel.

With Pillow installed, the second command prepares the foreground and current contact sheet using the existing figure master. Run the first command to recreate that master from the museum JPEG.

```sh
python3 scripts/prepare-edelfelt.py /path/to/1231336.jpg
python3 scripts/prepare-edelfelt-shore.py /path/to/1231336.jpg
```

[Light and dark contact sheet](../captures/edelfelt-layers.jpg)
