import { esc } from "./presentation.mjs";
export function calculateNutrition(recipes, db) {
  const ingredients = new Map();
  for (const recipe of recipes)
    for (const item of recipe.ingredients) {
      const key = item.name + "|" + item.unit;
      const previous = ingredients.get(key);
      ingredients.set(key, {
        ...item,
        amount: item.amount + (previous?.amount || 0),
      });
    }
  const rows = [],
    unknown = [],
    approximations = [];
  for (const i of ingredients.values()) {
    if (db.exclude.includes(i.name)) continue;
    const m = db.mapping[i.name];
    if (!m) {
      unknown.push({
        ...i,
        reason: db.unknown[i.name] || "尚未匹配可靠条目。",
      });
      continue;
    }
    let grams =
      i.unit === "克"
        ? i.amount
        : m.gramsPerUnit?.[i.unit]
          ? i.amount * m.gramsPerUnit[i.unit]
          : null;
    if (grams === null) {
      unknown.push({ ...i, reason: "单位尚未换算成可食克重。" });
      continue;
    }
    const food = db.foods[m.ndb];
    const values = {};
    for (const metric of db.metrics) {
      const value = food.nutrients[metric.key];
      values[metric.key] = value === null ? null : (value * grams) / 100;
    }
    rows.push({
      name: i.name,
      grams,
      ndb: m.ndb,
      description: food.description,
      note: m.note,
      values,
    });
    if (m.note) approximations.push({ name: i.name, note: m.note });
  }
  const nutrients = {};
  for (const metric of db.metrics) {
    const contributors = rows
      .filter((r) => r.values[metric.key] !== null)
      .map((r) => ({ name: r.name, value: r.values[metric.key] }))
      .filter((r) => r.value > 0)
      .sort((a, b) => b.value - a.value);
    const missing = rows
      .filter((r) => r.values[metric.key] === null)
      .map((r) => r.name);
    nutrients[metric.key] = {
      total: rows.some((r) => r.values[metric.key] !== null)
        ? contributors.reduce((sum, r) => sum + r.value, 0)
        : null,
      contributors,
      missing,
      complete: unknown.length === 0 && missing.length === 0,
    };
  }
  return {
    recipes: recipes.map((r) => r.title),
    rows,
    unknown,
    approximations,
    nutrients,
    metrics: db.metrics,
    source: db.source,
  };
}
const fmt = (v, unit) =>
  v === null
    ? "—"
    : (unit === "kcal" || v >= 100
        ? Math.round(v)
        : Number(v.toFixed(v < 1 ? 2 : 1))
      ).toLocaleString("zh-CN");
export function renderNutrition(
  model,
  { title = "原料营养估算", id = "nutrition", weekly = false } = {},
) {
  const metricButtons = model.metrics
    .map(
      (m, i) =>
        `<button type="button" data-nutrient="${m.key}" data-nutrient-group="${m.group}" aria-pressed="${i === 0}"${m.group !== "macro" ? " hidden" : ""}>${esc(m.label)}</button>`,
    )
    .join("");
  const first = model.metrics[0],
    n = model.nutrients[first.key],
    max = n.contributors[0]?.value || 1;
  const rows = n.contributors
    .map(
      (c) =>
        `<div class="nutrient-contributor"><span>${esc(c.name)}</span><div><i style="width:${(c.value / max) * 100}%"></i></div><b>${fmt(c.value, first.unit)}<small> ${first.unit}</small></b></div>`,
    )
    .join("");
  return `<section class="nutrient-module" id="${id}" data-nutrition-root><div class="sop-section-head"><div><p class="eyebrow">NUTRITION / INGREDIENT BASIS</p><h2>${esc(title)}</h2></div><div class="nutrition-basis" role="group" aria-label="营养估算份量"><button type="button" data-nutrition-basis="1" aria-pressed="true">整份</button><button type="button" data-nutrition-basis="0.5" aria-pressed="false">均分 ½ 份</button></div></div><p class="nutrition-intro">${weekly ? "仅统计本周三道菜的建议投料，不含尚未选入的杂粮饭。" : "按本页基础配方投料计算；此处份量单独选择，不随备料人数改变。未校正烹调损失或剩余量。"} ${model.rows.length} 项已匹配${model.unknown.length ? `，${model.unknown.length} 项待补数据` : ""}。</p>${model.unknown.length ? `<p class="nutrition-missing">本次小计未包含：${model.unknown.map((i) => esc(i.name)).join("、")}</p>` : ""}<div class="nutrition-groups" role="group" aria-label="营养学分类"><button type="button" data-nutrition-group="macro" aria-pressed="true">能量 / 宏量营养素</button><button type="button" data-nutrition-group="vitamin" aria-pressed="false">维生素</button><button type="button" data-nutrition-group="mineral" aria-pressed="false">矿物质 / 元素</button></div><div class="nutrient-pills" role="group" aria-label="选择营养素">${metricButtons}</div><div class="nutrition-display"><div class="nutrition-value"><span data-nutrient-label>${first.label}</span><strong data-nutrient-total aria-live="polite">${fmt(n.total, first.unit)}</strong><span data-nutrient-unit>${first.unit}</span><p data-nutrient-status>${n.complete ? "已匹配原料估算" : "已匹配部分小计"}</p></div><div class="nutrition-contributors" data-nutrient-contributors>${rows}</div></div><p class="nutrition-caution" data-nutrient-note>柱长只比较当前营养素的来源贡献，不是摄入达标率。原料合计不等于熟菜实测；加热、沥水、骨头、剩余和分餐会改变结果。</p><details class="nutrition-method"><summary>数据口径、缺项与来源 <span aria-hidden="true">＋</span></summary><div><p>维生素是有机化合物；钙、铁、钾、钠等属于矿物质元素。不同单位不放进同一饼图，不使用虚构健康总分。</p><p>基础数据：<a href="${model.source.url}" target="_blank" rel="noopener noreferrer">${esc(model.source.name)}</a>，${esc(model.source.release)}；这是可追溯历史成分表，不是最新实测。食材按每100 g可食部分匹配。</p>${model.unknown.length ? `<h3>未计入的小计缺项</h3><ul>${model.unknown.map((i) => `<li><b>${esc(i.name)} ${i.amount} ${esc(i.unit)}</b>：${esc(i.reason)}</li>`).join("")}</ul>` : ""}<h3>近似匹配</h3><ul>${model.approximations.map((a) => `<li>${esc(a.name)}：${esc(a.note)}</li>`).join("")}</ul><div class="nutrition-source-table"><table><caption>食材条目与计算重量</caption><thead><tr><th>食材</th><th>可食量</th><th>USDA NDB</th><th>源条目</th></tr></thead><tbody>${model.rows.map((r) => `<tr><th>${esc(r.name)}</th><td>${r.grams} g</td><td>${r.ndb}</td><td>${esc(r.description)}</td></tr>`).join("")}</tbody></table></div></div></details><script type="application/json" data-nutrition-data>${JSON.stringify(model).replace(/</g, "\u003c")}</script></section>`;
}
