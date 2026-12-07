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
const skin = options.get("skin") === "contrast";
export const pixelLab = !releaseMode && !skin;
const manifest = skin ? {
  ...development,
  assets: Object.fromEntries(Object.entries(development.assets).map(([id, entry]) =>
    [id, entry.shape === "lumi" ? { ...entry, color: id.endsWith("gold") ? "#fff0a0" : "#6ae4df" } : entry]))
} : development;
if (production.version !== manifest.version || production.worldUnit !== manifest.worldUnit) {
  throw Error("Inkompatibles Produktionsmanifest");
}
export const assets = createLibrary({ ...manifest, assets: { ...manifest.assets, ...(pixelLab ? candidate.assets : {}), ...production.assets } }, !releaseMode);
export const islandIds = ["world.island.small", "world.island.medium", "world.island.large"];
export const chapterAssets = ["world.sky", ...islandIds, "character.lumi.gold", "character.lumi.blue", "world.portal"];

export function islandForCapacity(count) {
  return islandIds.find(id => assets.get(id)?.capacity >= count);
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
