from PIL import Image
import json
import os

OUT = os.path.join(os.path.dirname(__file__), "out")
im = Image.open(os.path.join(OUT, "stack-rest.png"))
print("shot", im.size)
scale_x = im.size[0] / 960
scale_y = im.size[1] / 540
print("scale", scale_x, scale_y)


def crop_one(name, sx, sy, pad=28):
    shot = Image.open(os.path.join(OUT, name + ".png"))
    x = int(sx * scale_x)
    y = int(sy * scale_y)
    box = (max(0, x - pad), max(0, y - pad), min(shot.size[0], x + pad), min(shot.size[1], y + pad))
    crop = shot.crop(box)
    crop.save(os.path.join(OUT, "_inspect-" + name + ".png"))
    crop.resize((crop.size[0] * 4, crop.size[1] * 4), Image.NEAREST).save(
        os.path.join(OUT, "_inspect4-" + name + ".png")
    )
    print(name, "crop", box, "drop@", x, y)


meta = {
    "stack-air": (524.22, 364.83),
    "stack-land": (540.72, 430.21),
    "stack-rest": (548.29, 430.17),
    "boat-air": (524.22, 364.83),
    "boat-land": (540.72, 430.21),
    "boat-rest": (548.29, 430.17),
    "coin-air": (524.22, 364.83),
    "coin-land": (540.72, 430.21),
    "coin-rest": (548.29, 430.17),
}
for key, pos in meta.items():
    crop_one(key, *pos)

row = json.load(open(os.path.join(OUT, "row-rest.json"), encoding="utf-8"))
shot = Image.open(os.path.join(OUT, "row-rest.png"))
px = int(row["player"]["sx"] * scale_x)
py = int(row["player"]["sy"] * scale_y)
box = (px - 20, py - 40, px + 220, py + 40)
band = shot.crop(box)
band.save(os.path.join(OUT, "_inspect-row-rest.png"))
band.resize((band.size[0] * 3, band.size[1] * 3), Image.NEAREST).save(os.path.join(OUT, "_inspect3-row-rest.png"))
print("row band", box)
