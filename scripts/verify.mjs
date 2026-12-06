import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { calculateNutrition } from "./nutrition.mjs";
import { prepareCatalog } from "./catalog.mjs";
const root = resolve(import.meta.dirname, ".."),
  out = resolve(root, "_site");
const recipes = JSON.parse(await readFile(resolve(root, "data/recipes.json")));
assert(
  recipes.length >= 27,
  "Expanded library and confirmed history are retained",
);
assert.equal(
  recipes.find((r) => r.id === "stir-fried-carrot").title,
  "蒜香胡萝卜丝",
);
for (const recipe of recipes) {
  const sop = JSON.parse(
    await readFile(resolve(root, `data/sop/${recipe.id}.json`)),
  );
  assert(sop.preps.length >= 3 && sop.steps.length >= 5);
  for (const step of sop.steps)
    if (step.visual)
      assert(
        step.visual.length === 2 &&
          step.visual.every((v) => /^[a-z-]+:[a-z-]+$/.test(v)),
        `Valid HTML shapes for ${recipe.id}`,
      );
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
  assert(sop.synthesis?.points.length >= 2);
  const page = await readFile(
    resolve(out, `recipes/${recipe.id}/index.html`),
    "utf8",
  );
  assert.equal(
    [...page.matchAll(/class="tutorial-lesson"/g)].length,
    sop.steps.length,
  );
  assert.equal(
    [...page.matchAll(/class="html-prep-card"/g)].length,
    sop.preps.length,
  );
  assert(page.includes('id="sop-references"'));
  assert(page.includes("data-tutorial-data"));
  assert(page.includes("data-nutrition-data"));
  assert(page.includes("data-glossary"));
  assert(
    !/src="[^"]*sop\//.test(page),
    "Tutorial must be live HTML, not static step art",
  );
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
assert.equal(catalog.length, recipes.length);
assert.equal(catalog.filter((entry) => entry.cooked).length, 12);
assert.equal(catalog.filter((entry) => entry.planned).length, 3);
for (const kind of ["荤菜", "素菜", "汤羹", "主食"])
  assert(catalog.some((e) => e.kind === kind));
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
assert.equal([...collection.matchAll(/data-catalog-card=/g)].length, 12);
assert(collection.includes("<h1>做过的家常菜</h1>"));
assert(collection.includes("data-filter-dialog"));
assert(!collection.includes("<select"), "Catalog filters use choice buttons");
assert(collection.includes('role="tablist"'));
const recommended = JSON.parse(
  await readFile(resolve(root, "data/recommendations.json")),
);
assert.deepEqual(
  new Set(recommended.map((r) => r.id)),
  new Set(catalog.filter((r) => !r.cooked).map((r) => r.id)),
);
const recommendationPage = await readFile(
  resolve(out, "recommendations/index.html"),
  "utf8",
);
assert.equal(
  [...recommendationPage.matchAll(/data-catalog-card=/g)].length,
  recommended.length,
);
assert(recommendationPage.includes('data-catalog-card="huang-men-ji"'));
assert(!collection.includes('data-catalog-card="huang-men-ji"'));
assert(!collection.includes('data-catalog-card="beef-eggs"'));
assert(!recommendationPage.includes('data-catalog-card="pepper-pork"'));
for (const id of [
  "steamed-sea-bass",
  "broccoli-shrimp",
  "homestyle-tofu",
  "shiitake-bok-choy",
]) {
  const recipe = recipes.find((r) => r.id === id);
  assert(recipe.source.saves && recipe.source.cooks && recipe.source.checked);
  assert(recommendationPage.includes(`data-catalog-card="${id}"`));
  assert(!collection.includes(`data-catalog-card="${id}"`));
}
assert.equal(
  [...recommendationPage.matchAll(/class="source-feedback"/g)].length,
  recommended.filter((meta) => {
    const s = recipes.find((r) => r.id === meta.id).source;
    return s.rating || s.likes || s.saves || s.cooks;
  }).length,
);
const rated = recipes.find((r) => r.id === "shiitake-bok-choy").source;
assert.equal(rated.rating, "8.1");
assert(
  rated.ratingSource && rated.ratingEvidence.includes("/recipe/100481783/"),
);
const cilantro = recipes.find((r) => r.id === "cilantro-beef-rolls");
assert.equal(cilantro.source.url, "https://xhslink.cn/o/AIc9PoRoxKK");
assert.equal(history.find((r) => r.id === cilantro.id).cookedOn, null);
assert(catalog.find((r) => r.id === cilantro.id).cooked);
assert(!catalog.find((r) => r.id === cilantro.id).planned);
assert(!recommended.some((r) => r.id === cilantro.id));
assert(!weeks.some((w) => w.recipeIds.includes(cilantro.id)));
assert(collection.includes('data-catalog-card="cilantro-beef-rolls"'));
const minced = recipes.find((r) => r.id === "minced-pork-tofu");
assert(
  minced && history.some((r) => r.id === minced.id && r.cookedOn === null),
);
assert(!recommended.some((r) => r.id === minced.id));
assert(!weeks.some((w) => w.recipeIds.includes(minced.id)));
assert(recommended.some((r) => r.id === "green-peppercorn-bass"));
assert(recommended.length >= 15);
assert.equal(new Set(recommended.map((r) => r.id)).size, recommended.length);
assert(
  recommended.every((r) => r.collection && r.addedOn && r.reason && r.pairing),
);
const gp = JSON.parse(
  await readFile(resolve(root, "data/sop/green-peppercorn-bass.json")),
);
assert(gp.steps.some((s) => s.detail.includes("63°C")));
assert.equal(recipes.find((r) => r.id === "green-peppercorn-bass").oil, 10);
assert(
  catalog.find((r) => r.id === "shrimp-egg-custard").foods.includes("蛋类"),
);
assert(
  !catalog
    .find((r) => r.id === "shrimp-egg-custard")
    .foods.includes("大豆制品"),
);
const carrot = recipes.find((r) => r.id === "stir-fried-carrot");
assert(carrot.ingredients.every((i) => i.name !== "无盐黄油"));
assert(carrot.steps.some((s) => s.includes("2 mm")));
assert(!carrot.steps.some((s) => s.includes("8 mm")));
const chickenSop = JSON.parse(
  await readFile(resolve(root, "data/sop/huang-men-ji.json")),
);
assert.equal(chickenSop.steps.length, 7);
assert(chickenSop.steps[0].detail.includes("冷藏"));
assert(chickenSop.steps[0].fix.includes("2小时"));
assert.equal(chickenSop.soakTime, "4–8 小时");
let stepMedia = 0;
for (const r of recipes) {
  const sop = JSON.parse(
    await readFile(resolve(root, `data/sop/${r.id}.json`)),
  );
  for (const st of sop.steps)
    if (st.media) {
      await stat(resolve(out, "photos", st.media.file));
      assert(st.media.sourceUrl.startsWith("https://"));
      assert(st.media.imageUrl.startsWith("https://"));
      assert(st.media.width > 0 && st.media.height > 0);
      assert(st.media.caption);
      stepMedia++;
    }
}
assert(stepMedia >= 6);
const home = await readFile(resolve(out, "index.html"), "utf8");
assert(
  !home.includes("data-catalog-root"),
  "Home does not duplicate the entire catalog",
);
assert(
  home.includes('class="insight-grid"'),
  "Analysis belongs on weekly page",
);
assert(
  home.includes('class="shopping-panel"'),
  "Shopping belongs on weekly page",
);
assert(home.includes("data-weekly-nav"));
assert(home.includes('id="nutrition"'));
for (const [page, active] of [
  ["index.html", "./"],
  ["collection/index.html", "../collection/"],
  ["recommendations/index.html", "../recommendations/"],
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
  ["玉米淀粉", 7],
])
  assert.equal(
    current
      .flatMap((r) => r.ingredients)
      .filter((i) => i.name === name)
      .reduce((n, i) => n + i.amount, 0),
    total,
  );
const db = JSON.parse(
  await readFile(resolve(root, "data/nutrition/food-composition.json")),
);
assert.equal(db.metrics.length, 24);
assert.deepEqual(
  [...new Set(db.metrics.map((m) => m.group))],
  ["macro", "vitamin", "mineral"],
);
for (const [name, match] of Object.entries(db.mapping))
  assert(db.foods[match.ndb], name);
for (const food of Object.values(db.foods))
  for (const m of db.metrics)
    assert(
      food.nutrients[m.key] === null || Number.isFinite(food.nutrients[m.key]),
    );
const model = (items) =>
  calculateNutrition([{ title: "fixture", ingredients: items }], db);
const egg = model([{ name: "鸡蛋", amount: 2, unit: "个" }]);
assert.equal(egg.nutrients.energy.total, 143);
assert.equal(egg.nutrients.protein.total, 12.56);
assert.equal(egg.nutrients.b12.total, 0.89);
assert.equal(egg.nutrients.folate.total, 47);
const salt = model([{ name: "盐", amount: 0.3, unit: "克" }]);
assert(Math.abs(salt.nutrients.sodium.total - 116.274) < 0.001);
const rice = model([{ name: "熟米饭", amount: 300, unit: "克" }]);
assert.equal(rice.rows[0].ndb, "20445");
assert.equal(rice.nutrients.energy.total, 390);
assert.equal(rice.nutrients.folate.total, 9);
const driedMushroom = model([{ name: "干香菇", amount: 15, unit: "克" }]);
assert.equal(driedMushroom.rows[0].grams, 15);
assert.equal(driedMushroom.rows[0].ndb, "11268");
assert(Math.abs(driedMushroom.nutrients.energy.total - 44.4) < 0.001);
const unknown = model([{ name: "火腿肠", amount: 60, unit: "克" }]);
assert.equal(unknown.unknown.length, 1);
assert.equal(
  unknown.nutrients.energy.total,
  null,
  "No matching data must not become zero",
);
const mixed = model([
  { name: "鸡蛋", amount: 2, unit: "个" },
  { name: "火腿肠", amount: 60, unit: "克" },
]);
assert.equal(mixed.nutrients.energy.total, 143);
assert.equal(mixed.nutrients.energy.complete, false);
const weekly = calculateNutrition(current, db);
assert(weekly.unknown.some((i) => i.name === "黄豆酱"));
for (const r of recipes) {
  const m = calculateNutrition([r], db);
  assert(m.rows.length > 0);
  for (const n of Object.values(m.nutrients))
    assert(n.total === null || n.total >= 0);
}
const fish = calculateNutrition(
  [recipes.find((r) => r.id === "steamed-sea-bass")],
  db,
);
assert(fish.unknown.some((i) => i.name === "处理净鲈鱼（带骨）"));
assert.equal(fish.nutrients.protein.complete, false);
const shrimp = model([{ name: "虾仁", amount: 200, unit: "克" }]);
assert.equal(shrimp.rows[0].grams, 200);
assert(shrimp.nutrients.protein.total > 20);
const cilantroNutrition = calculateNutrition([cilantro], db);
assert(cilantroNutrition.unknown.some((i) => i.name === "肥牛卷"));
assert.equal(cilantroNutrition.nutrients.protein.complete, false);
assert(
  cilantroNutrition.rows.some(
    (i) => i.name === "香菜" && i.grams === 50 && i.ndb === "11165",
  ),
);
const softTofu = calculateNutrition([minced], db);
assert(softTofu.rows.some((r) => r.name === "嫩豆腐" && r.ndb === "16127"));
const pepperFish = calculateNutrition(
  [recipes.find((r) => r.id === "green-peppercorn-bass")],
  db,
);
assert(pepperFish.rows.some((r) => r.name === "鲈鱼净肉" && r.grams === 300));
assert(pepperFish.unknown.some((r) => r.name === "青花椒"));
assert(
  recipes
    .find((r) => r.id === "shrimp-egg-custard")
    .ingredients.some((i) => i.name === "玉子豆腐"),
);
const altered = structuredClone(db);
altered.foods["01123"].nutrients.vitamin_d = null;
const missing = calculateNutrition(
  [
    {
      title: "fixture",
      ingredients: [{ name: "鸡蛋", amount: 2, unit: "个" }],
    },
  ],
  altered,
);
assert.equal(missing.nutrients.vitamin_d.total, null);
assert.deepEqual(missing.nutrients.vitamin_d.missing, ["鸡蛋"]);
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
