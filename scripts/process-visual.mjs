import { esc } from "./presentation.mjs";
// Each pair describes a real change of form or cooking state, independent of artwork files.
const routes = {
  "cilantro-beef-rolls": [
    ["cilantro:whole", "cilantro:pieces"],
    ["garlic:pieces", "sauce:bowl"],
    ["beef-roll:pieces", "beef-roll:pot"],
    ["beef-roll:drain", "cilantro:bowl"],
    ["beef-roll:bowl", "beef-roll:plate"],
  ],
  "steamed-sea-bass": [
    ["fish:whole", "fish:whole"],
    ["fish:whole", "fish:plate"],
    ["fish:plate", "fish:steam"],
    ["sauce:liquid", "sauce:pot"],
    ["fish:steam", "fish:plate"],
  ],
  "broccoli-shrimp": [
    ["broccoli:whole", "broccoli:pieces"],
    ["broccoli:pieces", "broccoli:pot"],
    ["shrimp:pieces", "shrimp:pan"],
    ["broccoli:pieces", "shrimp:pan"],
    ["shrimp:pan", "shrimp:plate"],
  ],
  "homestyle-tofu": [
    ["tofu:whole", "tofu:slices"],
    ["tofu:slices", "tofu:pan"],
    ["pepper:pieces", "pepper:pan"],
    ["tofu:pan", "tofu:simmer"],
    ["tofu:simmer", "tofu:plate"],
  ],
  "shiitake-bok-choy": [
    ["lettuce:whole", "lettuce:pieces"],
    ["lettuce:pieces", "lettuce:pot"],
    ["shiitake:slices", "shiitake:pan"],
    ["lettuce:pieces", "shiitake:pan"],
    ["shiitake:pan", "lettuce:plate"],
  ],
  "beef-eggs": [
    ["beef:whole", "beef:slices"],
    ["beef:slices", "beef:coat"],
    ["beef:coat", "beef:pan"],
    ["egg:liquid", "egg:fold"],
    ["egg:fold", "egg:plate"],
  ],
  "pepper-pork": [
    ["pork:whole", "pork:slices"],
    ["pork:slices", "pork:coat"],
    ["pepper:pieces", "pepper:pan"],
    ["pork:coat", "pork:pan"],
    ["pork:pan", "pork:plate"],
  ],
  "king-oyster": [
    ["mushroom:whole", "mushroom:slices"],
    ["mushroom:pot", "mushroom:drain"],
    ["mince:pieces", "mince:pan"],
    ["mushroom:drain", "mushroom:pan"],
    ["mushroom:pan", "mushroom:plate"],
  ],
  "di-san-xian": [
    ["eggplant:whole", "potato:chunks"],
    ["potato:chunks", "potato:steam"],
    ["potato:steam", "potato:pan"],
    ["pepper:pieces", "pepper:pan"],
    ["potato:pan", "potato:plate"],
  ],
  "song-fa-bak-kut-teh": [
    ["ribs:pieces", "ribs:pot"],
    ["garlic:pieces", "garlic:pot"],
    ["ribs:pieces", "ribs:pot"],
    ["ribs:pot", "ribs:simmer"],
    ["ribs:simmer", "ribs:bowl"],
  ],
  "garlic-ribs": [
    ["ribs:whole", "ribs:pieces"],
    ["ribs:pieces", "ribs:coat"],
    ["ribs:coat", "ribs:covered-oven"],
    ["ribs:covered-oven", "ribs:oven"],
    ["ribs:oven", "ribs:plate"],
  ],
  "pepper-chicken": [
    ["chicken:whole", "chicken:chunks"],
    ["chicken:chunks", "chicken:coat"],
    ["chicken:coat", "chicken:pan"],
    ["pepper:pieces", "pepper:pan"],
    ["chicken:pan", "chicken:plate"],
  ],
  "stir-fried-carrot": [
    ["carrot:whole", "carrot:strips"],
    ["garlic:pieces", "garlic:pan"],
    ["carrot:strips", "carrot:julienne-pan"],
    ["carrot:julienne-pan", "carrot:julienne-pan"],
    ["carrot:julienne-pan", "carrot:julienne-plate"],
  ],
  "huang-men-ji": [
    ["shiitake:dried", "shiitake:soaked"],
    ["chicken:whole", "chicken:chunks"],
    ["chicken:chunks", "chicken:coat"],
    ["chicken:coat", "chicken:pan"],
    ["chicken:pieces", "chicken:simmer"],
    ["pepper:pieces", "pepper:pot"],
    ["chicken:simmer", "chicken:plate"],
  ],
  "dry-fried-spicy-pork": [
    ["pork:whole", "pork:strips"],
    ["pork:strips", "pork:coat"],
    ["pork:coat", "pork:brown"],
    ["aromatics:pieces", "aromatics:pan"],
    ["pork:brown", "pork:plate"],
  ],
  "garlic-lettuce": [
    ["lettuce:whole", "lettuce:drain"],
    ["sauce:liquid", "sauce:bowl"],
    ["garlic:pieces", "garlic:pan"],
    ["lettuce:pieces", "lettuce:pan"],
    ["lettuce:pan", "lettuce:plate"],
  ],
  "egg-ham-pepper": [
    ["pepper:whole", "pepper:chunks"],
    ["egg:liquid", "egg:fold"],
    ["ham:slices", "ham:pan"],
    ["pepper:pieces", "pepper:pan"],
    ["egg:fold", "egg:plate"],
  ],
  "egg-fried-rice": [
    ["rice:clumps", "rice:pieces"],
    ["egg:liquid", "egg:fold"],
    ["carrot:chunks", "carrot:pan"],
    ["rice:clumps", "rice:pan"],
    ["rice:pan", "rice:plate"],
  ],
};
export function processVisual(id, index, phase, stepVisual) {
  const [food, form] = (stepVisual || routes[id][index])[phase].split(":");
  const vessel = [
    "pan",
    "fold",
    "brown",
    "covered-pan",
    "julienne-pan",
  ].includes(form)
    ? "pan"
    : ["pot", "simmer", "bowl", "liquid", "coat", "soaked"].includes(form)
      ? "bowl"
      : ["oven", "covered-oven"].includes(form)
        ? "oven"
        : ["plate", "julienne-plate"].includes(form)
          ? "plate"
          : form === "steam"
            ? "steamer"
            : form === "drain"
              ? "strainer"
              : "board";
  return `<div class="process-visual vessel-${vessel} form-${form}" aria-hidden="true"><div class="scene-vessel"><div class="cut-demo cut-${food}">${Array.from({ length: 5 }, (_, i) => `<i style="--piece:${i}"></i>`).join("")}</div></div>${["pot", "simmer", "pan", "fold", "brown", "steam", "covered-pan"].includes(form) ? '<span class="scene-steam"><i></i><i></i><i></i></span>' : ""}${form === "whole" ? '<span class="cut-guide"></span>' : ""}${form === "coat" ? '<span class="scene-drops">＋ · ·</span>' : ""}</div>`;
}
export function prepVisual(glyph, cut) {
  const form = /丁/.test(cut)
    ? "chunks"
    : /短条/.test(cut)
      ? "batons"
      : /肉丝|细丝/.test(cut)
        ? "strips"
        : /薄片|厚片/.test(cut)
          ? "slices"
          : "pieces";
  return `<div class="process-visual vessel-board form-${form}" aria-hidden="true"><div class="scene-vessel"><div class="cut-demo cut-${esc(glyph)}">${Array.from({ length: 5 }, (_, i) => `<i style="--piece:${i}"></i>`).join("")}</div></div></div>`;
}
