import visual from "../assets/manifests/k1-visual.json" with { type: "json" };
import candidate from "../assets/manifests/island-pixellab.json" with { type: "json" };
import development from "../assets/manifests/island-dev.json" with { type: "json" };
import production from "../assets/manifests/island-production.json" with { type: "json" };

export function createLibrary(manifest, developmentMode) {
  if (manifest.version !== 1) throw Error("Unbekannte Assetmanifest-Version");
  return {
    get(id) {
      const entry = manifest.assets[id];
      return entry && (entry.status === "approved" || developmentMode) ? entry : null;
    },
    missing(ids) {
      return ids.filter(id => !this.get(id));
    }
  };
}

const options = new URLSearchParams(globalThis.location?.search);
export const releaseMode = options.get("release") === "1";
export const k1Visual = !releaseMode && options.get("grafik") === "09";
export const concealment = visual.concealment;
export const portalId = k1Visual
  ? options.get("portal") === "v4" ? "world.k1.portal-v4" : "world.k1.portal"
  : "world.portal";
export const pixelLab = !releaseMode;
if (production.version !== development.version || production.worldUnit !== development.worldUnit) {
  throw Error("Inkompatibles Produktionsmanifest");
}

const original = candidate.assets["world.islands.candidates.island-plain"];
const organicId = "world.island.organic";
const organic = {
  ...original, file: "assets/pixellab/world/islands/organic-ground.png",
  size: [233, 173], capacity: 10, foot: [.5, .47],
  polygon: [[.15,.20],[.85,.20],[.90,.38],[.78,.53],[.22,.53],[.10,.38]]
};
const portal = {
  ...candidate.assets["world.portal"],
  file: "assets/sources/lichttor_steinkreis/lichttor_atlas.png",
  frame: { columns: 3, rows: 2, frames: 6, duration: 85 },
  foot: [.5, 365 / 384],
  opening: [.5, .47]
};

export const assets = createLibrary({
  ...development,
  assets: { ...development.assets, ...candidate.assets, [organicId]: organic, "world.portal": portal, ...production.assets, ...(k1Visual ? visual.assets : {}) }
}, !releaseMode);
export const islandIds = ["world.island.small", "world.island.medium", "world.island.large"];
export const chapterAssets = ["world.sky", organicId, "character.lumi.gold", "character.lumi.blue", portalId];

export function islandForCapacity(count) {
  return assets.get(organicId)?.capacity >= count ? organicId : null;
}

const decodedImages = new Map();

export function loadSceneAssets(ids) {
  const files = new Map();
  for (const id of ids) {
    const entry = assets.get(id);
    if (!entry) return Promise.reject(Error("Asset-ID fehlt: " + id));
    for (const path of [entry.file, ...[...Object.values(entry.animations ?? {}), ...(entry.variants ?? [])].map(clip => clip.file)].filter(Boolean)) {
      files.set(path, id);
    }
  }
  return Promise.all([...files].map(([path, id]) => {
    if (!decodedImages.has(path)) {
      const image = new Image();
      image.src = path;
      const decoded = image.decode().then(() => image).catch(() => {
        decodedImages.delete(path);
        throw Error(id + " · " + path);
      });
      decodedImages.set(path, decoded);
    }
    return decodedImages.get(path);
  }));
}

export const comicSource = id => assets.get("story." + id)?.file ?? `assets/comics/${id}.webp`;

export function applyAsset(element, id) {
  const descriptor = assets.get(id);
  if (!descriptor) throw Error("Fehlendes Asset: " + id);
  element.dataset.asset = id;
  if (descriptor.shape) element.dataset.shape = descriptor.shape;
  if (descriptor.file) element.style.setProperty("--asset-image", `url("${descriptor.file}")`);
  if (descriptor.color) element.style.setProperty("--asset-color", descriptor.color);
  if (descriptor.foot) element.style.transformOrigin = descriptor.foot.map(value => value * 100 + "%").join(" ");
  if (descriptor.polygon) element.style.setProperty("--asset-polygon",
    `polygon(${descriptor.polygon.map(([x,y])=>`${x*100}% ${y*100}%`).join(", ")})`);
  return descriptor;
}
