import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { prepareCatalog } from "./catalog.mjs";
const root = resolve(import.meta.dirname, ".."),
  out = resolve(root, "_site");
const recipes = JSON.parse(await readFile(resolve(root, "data/recipes.json")));
assert.equal(recipes.length, 10, "Every archived dish has a local recipe");
assert.equal(
  recipes.find((r) => r.id === "stir-fried-carrot").title,
  "蒜香胡萝卜",
);
for (const recipe of recipes) {
  const sop = JSON.parse(
    await readFile(resolve(root, `data/sop/${recipe.id}.json`)),
  );
  assert(sop.preps.length >= 3 && sop.steps.length >= 5);
  for (const step of sop.steps)
    for (const key of [
      "title",
      "time",
      "heat",
      "before",
      "after",
      "detail",
      "check",
      "fix",
      "shape",
    ])
      assert(
        typeof step[key] === "string" && step[key].trim(),
        `${recipe.id}: missing ${key}`,
      );
  assert(sop.references.length >= 2);
  await stat(resolve(out, `sop/${recipe.id}-master.svg`));
  const page = await readFile(
    resolve(out, `recipes/${recipe.id}/index.html`),
    "utf8",
  );
  assert.equal(
    [...page.matchAll(/class="sop-step"/g)].length,
    sop.steps.length,
  );
  assert.equal(
    [...page.matchAll(/class="prep-drawing-card"/g)].length,
    sop.preps.length,
  );
  assert(page.includes('id="sop-references"'));
  assert(page.includes("data-blueprint-dialog"));
  if (sop.scaleMode === "fixed") assert(!page.includes("data-servings="));
  else assert.equal([...page.matchAll(/data-servings=/g)].length, 4);
}
const weeks = JSON.parse(await readFile(resolve(root, "data/weeks.json")));
const history = JSON.parse(await readFile(resolve(root, "data/history.json")));
const catalog = prepareCatalog(
  JSON.parse(await readFile(resolve(root, "data/catalog.json"))),
  recipes,
  history,
  weeks,
);
assert.equal(catalog.length, 10);
assert.equal(catalog.filter((entry) => entry.cooked).length, 8);
assert.equal(catalog.filter((entry) => entry.planned).length, 3);
assert.deepEqual(
  ["荤菜", "素菜", "汤羹"].map(
    (kind) => catalog.filter((entry) => entry.kind === kind).length,
  ),
  [6, 3, 1],
);
assert.equal(catalog.find((entry) => entry.id === "king-oyster").kind, "荤菜");
assert(
  catalog
    .find((entry) => entry.id === "song-fa-bak-kut-teh")
    .foods.includes("猪肉"),
);
assert.equal(catalog.find((entry) => entry.id === "garlic-ribs").method, "烤");
assert(history.every((entry) => entry.cookedOn === null));
assert.equal(
  recipes.find((r) => r.id === "pepper-pork").source.url,
  "https://xhslink.cn/o/8R1rqFNdbJN",
);
assert.equal(
  recipes.find((r) => r.id === "king-oyster").source.url,
  "https://xhslink.cn/o/AcKfNdpUgKQ",
);
const collection = await readFile(
  resolve(out, "collection/index.html"),
  "utf8",
);
assert.equal([...collection.matchAll(/data-catalog-card=/g)].length, 10);
assert(collection.includes("<h1>我的家常菜谱</h1>"));
assert(collection.includes("data-filter-dialog"));
assert(!collection.includes("<select"), "Catalog filters use choice buttons");
assert(collection.includes('role="tablist"'));
const home = await readFile(resolve(out, "index.html"), "utf8");
assert(
  !home.includes("data-catalog-root"),
  "Home does not duplicate the entire catalog",
);
assert(!home.includes('class="insight-grid"'), "Analysis has its own page");
assert(!home.includes('class="shopping-panel"'), "Shopping has its own page");
for (const [page, active] of [
  ["index.html", "./"],
  ["collection/index.html", "../collection/"],
  ["insights/index.html", "../insights/"],
  ["shopping/index.html", "../shopping/"],
]) {
  const html = await readFile(resolve(out, page), "utf8");
  assert(
    html.includes(`href="${active}" aria-current="page"`),
    `Active navigation for ${page}`,
  );
  assert.equal([...html.matchAll(/aria-current="page"/g)].length, 1);
}
for (const removed of ["有些日子记不清", "以下每道菜单独记录", "日期未记录"])
  assert(!collection.includes(removed));
const current = weeks
  .find((w) => w.date === "2026-12-05")
  .recipeIds.map((id) => recipes.find((r) => r.id === id));
assert.deepEqual(
  current.map((r) => r.title),
  ["滑蛋牛肉", "辣椒炒肉", "黄豆酱炒生菜"],
);
assert.deepEqual(weeks.find((w) => w.date === "2026-11-21").recordedDishes, [
  "费大厨辣椒炒肉",
  "干煸肉末杏鲍菇",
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
  assert(!html.includes("<select"), `No native dropdowns: ${page}`);
  assert(
    !html.includes('href="https://github.com/'),
    `No GitHub site link: ${page}`,
  );
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, new Set(ids).size, "Duplicate IDs in " + page);
  for (const match of html.matchAll(/aria-controls="([^"]+)"/g))
    assert(
      ids.includes(match[1]),
      `Missing control target ${match[1]} in ${page}`,
    );
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const raw = match[1].replaceAll("&amp;", "&");
    if (/^(https?:|data:|mailto:)/.test(raw)) continue;
    const [pathWithQuery, hash] = raw.split("#");
    const path = pathWithQuery.split("?")[0];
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
