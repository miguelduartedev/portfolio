"""Find shoreline profiles and interior label anchors on the published Finland plate."""
import json,re
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
from scipy.ndimage import distance_transform_edt
root=Path(__file__).resolve().parents[1]
sheet=json.loads((root/'src/finland.json').read_text())
main=np.zeros((1000,760),dtype=bool)
anchors={}
for r in sheet['regions']:
    mask=Image.new('1',(760,1000));draw=ImageDraw.Draw(mask)
    for outline in r['d'].split('Z'):
        pts=[(int(x),int(y)) for x,y in re.findall(r'[ML]([0-9]+),([0-9]+)',outline)]
        if len(pts)>2:draw.polygon(pts,1)
    a=np.asarray(mask)
    y,x=np.unravel_index(distance_transform_edt(a).argmax(),a.shape)
    anchors[r['id']]=[int(x),int(y)]
    if r['id']!='FI-19':main|=a
# Western regional outline, including the archipelago from the Gulf of Bothnia to the southern archipelago.
rows=np.linspace(454,911,137).astype(int)
coast=np.array([np.nonzero(main[y])[0].min() for y in rows])
coast=(coast-coast.min())/np.ptp(coast)
(root/'src/margins.json').write_text(json.dumps({'anchors':anchors,'coast':[round(float(x),4) for x in coast]})+'\n')
