from PIL import Image
import json
import os

root = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(root, 'out')
crop_dir = os.path.join(out, 'crops')
os.makedirs(crop_dir, exist_ok=True)

scale = 1536 / 960
pad = 48

for size in ('small', 'mid', 'large'):
    for phase in ('air', 'land', 'rest'):
        name = f'{size}-{phase}'
        meta = json.load(open(os.path.join(out, name + '.json'), encoding='utf-8'))
        drop = meta['drop']
        im = Image.open(os.path.join(out, name + '.png'))
        cx = drop['sx'] * scale
        cy = drop['sy'] * scale
        box = (
            max(0, int(cx - pad)),
            max(0, int(cy - pad)),
            min(im.width, int(cx + pad)),
            min(im.height, int(cy + pad)),
        )
        crop = im.crop(box)
        crop = crop.resize((crop.width * 3, crop.height * 3), Image.NEAREST)
        crop.save(os.path.join(crop_dir, name + '.png'))
        print(name, 'drop_px', round(cx, 1), round(cy, 1), 'box', box)
