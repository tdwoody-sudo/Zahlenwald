"""Generate the Waldschrift heading font from DejaVu Serif Bold."""
import math
import string
import sys

from fontTools import subset
from fontTools.colorLib.builder import buildCOLR, buildCPAL
from fontTools.pens.pointInsidePen import PointInsidePen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont


def ellipse(pen, x, y, width, height, angle):
    def point(a, b):
        return (
            round(x + a * math.cos(angle) - b * math.sin(angle)),
            round(y + a * math.sin(angle) + b * math.cos(angle)),
        )

    pen.moveTo(point(-width, 0))
    pen.qCurveTo(point(0, height), point(width, 0))
    pen.qCurveTo(point(0, -height), point(-width, 0))
    pen.closePath()


font = TTFont(sys.argv[1])
alphabet = string.ascii_letters + "ÄÖÜäöüßẞ"
headings = alphabet + string.digits + "?!=+−:.,·–—&’'"
options = subset.Options()
options.hinting = False
options.name_IDs = ["*"]
subsetter = subset.Subsetter(options=options)
subsetter.populate(text=headings + " -")
subsetter.subset(font)
glyph_set = font.getGlyphSet()
glyph_order = list(font.getGlyphOrder())
layers = {}


def add_layer(base, suffix, pen):
    name = f"{base}.{suffix}"
    font["glyf"][name] = pen.glyph()
    font["hmtx"][name] = (font["hmtx"][base][0], 0)
    glyph_order.append(name)
    return name


for char in headings:
    base = font.getBestCmap().get(ord(char))
    if not base:
        continue
    glyph = glyph_set[base]
    grain = TTGlyphPen(None)
    width = font["hmtx"][base][0]
    for x in range(85, width - 75, 96):
        start = None
        for y in range(55, 1500, 70):
            inside = PointInsidePen(glyph_set, (x, y))
            glyph.draw(inside)
            if inside.getResult():
                start = y if start is None else start
            elif start is not None:
                if y - start >= 280:
                    ellipse(grain, x, (start + y - 70) / 2, (y - start - 118) / 2, 15 + x % 17, math.pi / 2 + (x % 5 - 2) * .024)
                start = None
    grain_name = add_layer(base, "grain", grain)
    entries = [(base, 1)]
    if char.isalpha():
        entries.append((grain_name, 2))
    if char.isupper():
        leaves = TTGlyphPen(None)
        veins = TTGlyphPen(None)
        flowers = TTGlyphPen(None)
        x = max(125, round(width * .29))
        for dx, y, length, breadth, angle in [
            (-96, 1230, 190, 133, -0.75),
            (100, 1455, 226, 142, 0.94),
            (218, 1380, 169, 97, 0.34),
        ]:
            ellipse(leaves, x + dx, y, length, breadth, angle)
            ellipse(veins, x + dx, y, length * .82, 16, angle)
            for direction in (-1, 1):
                ellipse(veins, x + dx + 34, y + direction * 38, 57, 12, angle + direction * .48)
        if char in "ZAMLWK":
            for angle in range(0, 360, 72):
                rad = math.radians(angle)
                ellipse(flowers, x + 215 + 43 * math.cos(rad), 1430 + 43 * math.sin(rad), 49, 39, rad)
        entries.extend([(add_layer(base, "leaf", leaves), 3), (add_layer(base, "vein", veins), 4)])
        entries.append((add_layer(base, "flower", flowers), 5))
    layers[base] = entries

font.setGlyphOrder(glyph_order)
for name in glyph_order:
    if name.endswith((".grain", ".leaf", ".vein", ".flower")):
        shape = font["glyf"][name]
        shape.recalcBounds(font["glyf"])
        advance, _ = font["hmtx"][name]
        font["hmtx"][name] = (advance, getattr(shape, "xMin", 0))

font["COLR"] = buildCOLR(layers, version=0)
font["CPAL"] = buildCPAL([[
    (0.39, 0.21, 0.10, 0.32), (0.53, 0.30, 0.125, 1), (0.75, 0.51, 0.255, 1),
    (0.23, 0.37, 0.12, 1), (0.62, 0.72, 0.33, 1), (0.99, 0.9, 0.65, 1),
]])
names = {1: "Mooswald", 2: "Bold", 3: "Mooswald Bold 1.0", 4: "Mooswald Bold", 6: "Mooswald-Bold", 16: "Mooswald", 17: "Bold"}
for record in font["name"].names:
    if record.nameID in names:
        record.string = names[record.nameID]
font.flavor = "woff"
font.save(sys.argv[2])
