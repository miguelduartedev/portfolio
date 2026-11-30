# Beyond the Fells

Hans Gude’s *Høyfjell* (*Norwegian Highlands*, 1858) is an oil on canvas in the collection of Nasjonalmuseet, Oslo. Its snow-streaked peaks, hillside and foreground rocks occupy three naturally different distances. The small figures on the ledge give the terrain a human scale. The museum’s inventory number is NG.M.03063. [Museum collection record](https://www.nasjonalmuseet.no/en/collection/object/NG.M.03063)

## Source and reuse

The museum credits the photograph to Jacques Lathion. The individual Wikimedia Commons file record identifies the original painting as public domain and licenses the digital photograph under CC BY 4.0. That licence permits adaptation and commercial web use, requires attribution, a licence link and an indication of modifications, and does not imply endorsement. The full original file is archived in `source-assets/fells/NG.M.03063.jpg`, originally *Hans Gude - Norwegian Highlands - NG.M.03063 - National Museum of Art, Architecture and Design.jpg*, 3000 × 2038 pixels. [Individual digital reproduction and licence](https://commons.wikimedia.org/wiki/File:Hans_Gude_-_Norwegian_Highlands_-_NG.M.03063_-_National_Museum_of_Art,_Architecture_and_Design.jpg) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

Suggested screen credit: Hans Gude, *Norwegian Highlands* (1858). Photograph by Jacques Lathion / Nasjonalmuseet. Cropped, masked and recomposed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Depth preparation

All four plates use a 1944 × 1322 coordinate system. The responsive files with the `-small` suffix are 1050 × 714. Draw the layers in the following order, aligned to the same registered canvas before assigning camera offsets.

| Runtime stem in public/scene | Material and treatment |
| --- | --- |
| fells-sky | Opaque original sky and clouds. Reflected museum sky pixels provide the overscan below the horizon. |
| fells-summits | Transparent distant ridge. A crop of the snowy mountain range was enlarged and traced at its cloud boundary. Source samples from the same valley extend the concealed lower edge. |
| fells-slope | Transparent nearer left-hand mountain shoulder and moor. The depth matte follows the slope into the valley. Grass and scree sampled from Gude’s painted hillside fill the underlap. |
| fells-rock | Transparent near ledges, rocks, figures and vegetation. A manually traced, subpixel-softened edge separates them from the valley behind. |

Each stem has a full-size WebP and a small WebP. The mattes are continuous in their source coordinate system and have actual alpha channels. The source pixels below a traced boundary can travel independently of the sky and farther terrain. The conventional bilinear sampling and matte coordinates are in [the preparation script](../scripts/prepare-fells.py). The contact sheet shows both light and dark edge checks, registration, and a displaced crop. [View contact sheet](fells-masks.jpg)

The lower underlaps are optical repairs made from the painting. Large movements can reveal a softened texture inside the valley. The panorama is an interpretation of a Norwegian highland painting, rather than a geographically continuous view from Koli. No generative AI imagery or generative fill was used.
