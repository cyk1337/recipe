import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { resolve, dirname } from "node:path";
const root = resolve(import.meta.dirname, ".."),
  out = resolve(root, "_site");
const recipes = JSON.parse(await readFile(resolve(root, "data/recipes.json")));
const weeks = JSON.parse(await readFile(resolve(root, "data/weeks.json")));
const current = weeks
  .find((w) => w.date === "2026-12-05")
  .recipeIds.map((id) => recipes.find((r) => r.id === id));
assert.deepEqual(
  current.map((r) => r.title),
  ["滑蛋牛肉", "辣椒炒肉", "黄豆酱炒生菜"],
);
assert.deepEqual(weeks.find((w) => w.date === "2026-11-21").recordedDishes, [
  "费大厨辣椒炒肉",
  "干煸杏鲍菇",
]);
assert(
  !weeks.some((w) => w.date === "2026-11-28"),
  "Do not invent an unrecorded week",
);
for (const [key, total] of [
  ["vegetables", 700],
  ["animal", 300],
  ["oil", 22],
])
  assert.equal(
    current.reduce((n, r) => n + r[key], 0),
    total,
  );
for (const [name, total] of [
  ["食用油", 22],
  ["盐", 0.3],
  ["生抽", 8],
  ["黄豆酱", 8],
])
  assert.equal(
    current
      .flatMap((r) => r.ingredients)
      .filter((i) => i.name === name)
      .reduce((n, i) => n + i.amount, 0),
    total,
  );
async function walk(dir) {
  let files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = resolve(dir, entry.name);
    files.push(...(entry.isDirectory() ? await walk(p) : [p]));
  }
  return files;
}
const pages = (await walk(out)).filter((p) => p.endsWith(".html"));
for (const page of pages) {
  const html = await readFile(page, "utf8");
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, new Set(ids).size, "Duplicate IDs in " + page);
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const raw = match[1].replaceAll("&amp;", "&");
    if (/^(https?:|data:|mailto:)/.test(raw)) continue;
    const [path, hash] = raw.split("#");
    const target = path.startsWith("/recipe/")
      ? resolve(out, path.slice(8))
      : resolve(dirname(page), path || ".");
    const info = await stat(target).catch(() => null);
    assert(info, `Missing local asset ${raw} on ${page}`);
    const file = info.isDirectory() ? resolve(target, "index.html") : target;
    await stat(file);
    if (hash) {
      const targetHTML = path ? await readFile(file, "utf8") : html;
      assert(targetHTML.includes(`id="${hash}"`), `Missing anchor ${raw}`);
    }
  }
}
console.log(
  `Verified ${pages.length} pages, local links, anchors, source dates, menu history and meal quantities.`,
);
