"""Prepare the documented PixelLab delivery from the seven extracted source files."""
from pathlib import Path
import hashlib
import json
import sys
from PIL import Image, ImageDraw, ImageOps

source = Path(sys.argv[1])
root = Path("assets/pixellab")
root.mkdir(parents=True, exist_ok=True)
entries = {}

def rgba(path):
    with Image.open(path) as image:
        return image.convert("RGBA")

def save(image, name):
    path = root / (name + ".png")
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, optimize=True)
    return path.as_posix()

def provenance(path):
    return {"source":path.relative_to(source).as_posix(), "sha256":hashlib.sha256(path.read_bytes()).hexdigest()}

def still(path, name, trim=False):
    image = rgba(path)
    if trim:
        image = image.crop(image.getbbox())
    return {"status":"candidate", "file":save(image,name), "size":list(image.size), **provenance(path)}

def clip(paths, name, duration, loop=False):
    images = [rgba(path) for path in paths]
    width, height = images[0].size
    if not all(im.size == (width,height) for im in images):
        raise ValueError(f"{name}: mismatched frame canvases")
    columns = min(3,len(images))
    rows = (len(images)+columns-1)//columns
    atlas = Image.new("RGBA",(columns*width,rows*height))
    for index, image in enumerate(images):
        atlas.paste(image,(index%columns*width,index//columns*height))
    return {"file":save(atlas,name),"atlas":{"frames":len(images),"columns":columns,"rows":rows,"duration":duration},
            "loop":loop,"sources":[provenance(path) for path in paths]}

def frames(path):
    return sorted(path.glob("frame_*.png"))

lumi_channels = {
    "gold": ("Idle", ["Idle","Fly_Drag","Drop_Land","Joy","Wave","Remains_still_with_a_calm_happy_facial_expression"]),
    "blue": ("Recolor_only_the_gol", ["Idle","Fly_Drag","Drop","Makes_a_cheerful_little_jump_raises_its_arms_with","Wave","Glow"])
}
timings = dict(idle=140,fly=75,drop=45,joy=85,wave=95,glow=65)
for color,(folder,names) in lumi_channels.items():
    channels = {key:clip(frames(source/"lumis"/folder/"animations"/name/"south"),f"lumi/{color}/{key}",duration,key in ("idle","fly"))
                for (key,duration),name in zip(timings.items(),names)}
    entries["character.lumi."+color] = {"status":"candidate","direction":"south","foot":[.5,60/76],"animations":channels,
                                        "color":"#f0bb58" if color=="gold" else "#80c9f0"}

pack = source/"pack1"
for data in json.loads((pack/"manifest.json").read_text())["assets"]:
    key = data["candidate_id"]
    name = key.replace(".","/")
    path = pack/data["path"]
    if hashlib.sha256(path.read_bytes()).hexdigest() != data["sha256"]:
        raise ValueError(path)
    descriptor = still(path,name,trim=key.startswith("world.vegetation"))
    variants = []
    for index, animation in enumerate(data["animations"]):
        paths = []
        for frame in animation["frames"]:
            path = pack/frame["path"]
            if hashlib.sha256(path.read_bytes()).hexdigest() != frame["sha256"]:
                raise ValueError(path)
            paths.append(path)
        variants.append(clip(paths,f"{name}-{index+1}",95,True))
    if variants:
        descriptor["variants"] = variants
    entries[key] = descriptor

entries["world.islands.candidates.island-plain"]["polygon"] = [[.2,.19],[.8,.19],[.92,.31],[.82,.42],[.18,.42],[.08,.31]]
entries["world.islands.candidates.island-plain"]["capacity"] = 5
organic = rgba(pack / "assets/world/islands/candidates/island-plain/static.png")
save(organic.crop(organic.getbbox()), "world/organic-ground")

pond = source/"pond/assets/world/islands/candidates/pond"
entries["world.island.pond"] = {**still(pond/"static.png","world/pond"),"animations":{"idle":clip(frames(pond/"animation"),"world/pond-loop",105,True)}}

portal_frame = entries["effects.unlock.halo-b"]
whirl = entries["effects.success.burst-b"]["variants"][0]
entries["world.portal"] = {**portal_frame,"foot":[.5,.9],"opening":[.5,.46], "animations":{
    "opening":{**whirl,"atlas":{**whirl["atlas"],"frames":3,"duration":90}},
    "active":{**whirl,"atlas":{**whirl["atlas"],"frames":4,"duration":95}},
    "closing":{**whirl,"atlas":{**whirl["atlas"],"start":3,"frames":6,"duration":60}}
}}

def atlas_tiles(key):
    path = source/(key+".png")
    image = rgba(path)
    assert image.size == (259,183)
    tiles = [image.crop((65*x,46*y,65*x+64,46*y+45)) for y in range(4) for x in range(4)]
    sheets = Image.new("RGBA",(256,180))
    for index,tile in enumerate(tiles):
        assert tile.getchannel("A").getextrema()==(255,255)
        sheets.paste(tile,(index%4*64,index//4*45))
    entries["terrain.tiles."+key] = {"status":"candidate","file":save(sheets,"terrain/"+key),"cell":[64,45],"columns":4,"rows":4,
                                    "join":"reflect paired horizontal and vertical edges",**provenance(path)}
    return tiles

grass,rock = atlas_tiles("grass"),atlas_tiles("rock")

def fill(image, height, width):
    block = Image.new("RGBA",(128,90))
    block.paste(image,(0,0))
    block.paste(ImageOps.mirror(image),(64,0))
    block.paste(ImageOps.flip(block.crop((0,0,128,45))),(0,45))
    layer = Image.new("RGBA",(width,height))
    for y in range(0,height,90):
        for x in range(0,width,128):
            layer.paste(block,(x,y))
    return layer

for size,rows in [("small",1),("medium",2),("large",4)]:
    width = 392
    top = rows*48+35
    height = top+88
    # Grass and stone retain their original pixels. Masks describe the
    # rectangular usable centre and the taper of the floating profile.
    rim = [(0,26),(21,8),(80,1),(318,1),(372,12),(391,29),(388,top-10),(367,top+2),(323,top+14),(73,top+14),(20,top+3),(2,top-9)]
    underside = [(0,29),(391,29),(382,top+20),(363,top+37),(302,top+62),(230,height-8),(196,height-1),(160,height-9),(83,top+57),(26,top+34),(7,top+13)]
    result = Image.new("RGBA",(width,height))
    for tile,polygon in [(rock[14],underside),(grass[1],rim)]:
        layer=fill(tile,height,width)
        shape=Image.new("L",layer.size)
        ImageDraw.Draw(shape).polygon(polygon,fill=255)
        result.paste(layer,(0,0),shape)
    entries["world.island."+size] = {
        "status":"candidate","file":save(result,"world/island-"+size),"size":[width,height],"foot":[.5,(top+7)/height],
        "capacity":rows*5,"columns":5,"rows":rows,
        "polygon":[[25/width,13/height],[367/width,13/height],[367/width,(top-2)/height],[25/width,(top-2)/height]]
    }

ui = source/"ui.png"
image = rgba(ui)
for key,box,slice_size in [
    ("frame",(14,174,242,243),28),("panel",(166,15,242,88),19),
    ("button",(136,136,242,169),12),("progress",(15,136,122,169),12),
    ("empty-progress",(14,94,242,130),15),
    ("confirm",(16,56,49,89),None),("next",(56,16,89,48),None),
    ("star",(96,16,129,48),None),("settings",(56,56,89,89),None),
    ("magic",(96,56,129,89),None),("leaf",(16,16,49,48),None)
]:
    crop=image.crop(box)
    entries["ui.pixel."+key]={"status":"candidate","file":save(crop,"ui/"+key),"crop":box,**provenance(ui)}
    if slice_size:
        entries["ui.pixel."+key]["slice"]=slice_size

Path("assets/manifests/island-pixellab.json").write_text(json.dumps({"version":1,"worldUnit":"lumi-footprint","assets":entries},indent=2)+"\n")
