"""Build the December 9 test assets from the extracted Drive handoff packages."""
from pathlib import Path
import hashlib
import json
import shutil
import sys
from PIL import Image, ImageDraw

source = Path(sys.argv[1])
root = Path("assets/pixellab/k1")
root.mkdir(parents=True, exist_ok=True)

def read(path):
    return json.loads((source / path).read_text())

def copy(path, name):
    target = root / name
    shutil.copyfile(source / path, target)
    return target.as_posix()

def clip(paths, name, duration, loop=False):
    images = [Image.open(path).convert("RGBA") for path in paths]
    width, height = images[0].size
    atlas = Image.new("RGBA", (width * len(images), height))
    for index, image in enumerate(images):
        assert image.size == (width, height)
        atlas.paste(image, (index * width, 0))
    target = root / (name + ".png")
    atlas.save(target, optimize=True)
    return dict(file=target.as_posix(), loop=loop,
                atlas=dict(columns=len(images), rows=1, frames=len(images), duration=duration))

assets = {}
layouts = read("vegetation/layouts.json")["assets"]
for index, layout in enumerate(layouts, 1):
    folder = source / ("basis/world" if index == 1 else f"basis/island0{index}")
    still = folder / layout["sourcePath"]
    assert hashlib.sha256(still.read_bytes()).hexdigest() == layout["sourceSHA256"]
    entry = dict(file=copy(still.relative_to(source), f"island-{index}.png"), capacity=20, layout=layout)
    mask = Image.open(source / "anker" / layout["anchorSafeMask"]).convert("L")
    for x0, y0, x1, y1 in (item["visualBoundsWorld"] for item in layout["vegetationAnchors"]):
        ImageDraw.Draw(mask).rectangle((int(x0 - 8), int(y0 - 1), int(x1 + 8), int(y1 + 13)), fill=0)
    # Store contiguous safe coordinates as runs for synchronous routing after a drop.
    bbox = mask.getbbox()
    rows = []
    for y in range(bbox[1], bbox[3]):
        edges = [x for x in range(bbox[0], bbox[2] + 1)
                 if bool(mask.getpixel((x, y))) != bool(mask.getpixel((x - 1, y)))]
        rows.append(edges)
    entry["navigation"] = dict(y=bbox[1], rows=rows)
    frames = sorted(folder.rglob("frame_*.png")) if index != 1 else []
    if frames:
        entry["animations"] = {"idle": clip(frames, f"island-{index}-idle", 140, True)}
    assets[f"world.k1.{index}"] = entry

for prop in read("vegetation/vegetation-register.json")["assets"]:
    if prop["id"] != "bush-02" and not any(
        item["assetId"] == prop["id"] for layout in layouts for item in layout["vegetationAnchors"]
    ):
        continue
    paths = [source / "vegetation" / frame["path"] for frame in prop["frames"]]
    for path, frame in zip(paths, prop["frames"]):
        assert hashlib.sha256(path.read_bytes()).hexdigest() == frame["sha256"]
    entry = dict(file=copy(paths[0].relative_to(source), prop["id"] + ".png"),
                 size=Image.open(paths[0]).size, foot=prop["anchor"], scale=prop["scale"])
    if len(paths) > 1:
        entry["animations"] = {"idle": clip(paths[1:], prop["id"] + "-idle", prop["frameMsCandidate"], True)}
    assets["world.k1.plant." + prop["id"]] = entry

portal = read("portalUI/portal.json")
for frame in portal["frames"]["swirl"]:
    assert hashlib.sha256((source / "portalUI" / frame["path"]).read_bytes()).hexdigest() == frame["sha256"]
swirl = [source / "portalUI" / frame["path"] for frame in portal["frames"]["swirl"]]
portal_clips = {state: clip([swirl[i] for i in sequence], "portal-" + state, 100, state == "active")
                for state, sequence in {"opening": range(8, -1, -1), "active": [0,1,2,3,2,1],
                                         "closing": range(9)}.items()}
assets["world.k1.portal"] = dict(file=copy("portalUI/portal/frame/00.png", "portal-halo.png"),
                                 animations=portal_clips, opening=[.5,.5])
fallback = read("portalFallback/portal.json")
fallback_clips = {}
for state, source_state in (("opening", "opening"), ("active", "active"), ("closing", "opening")):
    step = fallback[source_state]
    path = copy("portalFallback/" + step["path"], "v4-" + step["path"])
    fallback_clips[state] = dict(file=path, atlas=dict(columns=step["columns"], rows=step["rows"],
        frames=len(step["frames"]), duration=step["durationMs"], reverse=state == "closing"))
assets["world.k1.portal-v4"] = dict(file=copy("portalFallback/frame.png", "portal-v4-frame.png"),
                                    animations=fallback_clips, opening=[.5, .47])
sky = read("sky/manifest.json")["frames"][0]
assert hashlib.sha256((source / "sky" / sky["file"]).read_bytes()).hexdigest() == sky["sha256"]
assets["world.sky"] = {"file": copy("sky/" + sky["file"], "sky.png")}
for comic in read("story/manifest.json")["assets"]:
    name = f"assets/comics/{comic['id']}.webp"
    assert hashlib.sha256((source / "story" / name).read_bytes()).hexdigest() == comic["files"][name]
    assets["story." + comic["id"]] = {"file": copy("story/" + name, Path(name).name)}

frames = read("texture/ui_texture.json")
for number, (name, spec) in enumerate(frames.items()):
    if "source_sha256" not in spec:
        continue
    path = source / "ui" / name
    assert hashlib.sha256(path.read_bytes()).hexdigest() == spec["source_sha256"]
    image = Image.open(path).convert("RGBA")
    left, top, right, bottom = spec["slice_ltrb"]
    # Fold the center slices into a complete repeating mirror tile.
    w, h = image.size
    x_edges = [0, left, w-right, w]
    y_edges = [0, top, h-bottom, h]
    result = Image.new("RGBA", (w + w-left-right, h + h-top-bottom))
    ty = 0
    for row in range(3):
        tx = 0
        for col in range(3):
            part = image.crop((x_edges[col],y_edges[row],x_edges[col+1],y_edges[row+1]))
            result.paste(part, (tx,ty))
            if col == 1:
                result.paste(part.transpose(Image.Transpose.FLIP_LEFT_RIGHT), (tx+part.width,ty))
            tx += part.width * (2 if col == 1 else 1)
        if row == 1:
            part = result.crop((0,ty,result.width,ty+part.height))
            result.paste(part.transpose(Image.Transpose.FLIP_TOP_BOTTOM), (0,ty+part.height))
        ty += part.height * (2 if row == 1 else 1)
    target = root / name
    result.save(target, optimize=True)
    assets["ui.k1." + ("square","wide","small","dialog")[number]] = dict(file=target.as_posix(), slice=[top,right,bottom,left])

manifest = {"assets": {id: {"status": "candidate", **entry} for id, entry in assets.items()},
            "concealment": read("hide/layout.json")["layouts"][0]}
Path("assets/manifests/k1-visual.json").write_text(json.dumps(manifest, separators=(",", ":"), ensure_ascii=False) + "\n")
