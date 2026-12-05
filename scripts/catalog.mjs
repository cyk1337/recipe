const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const axes = {
  kind: {
    title: "菜品类别",
    unit: "当前筛选 · 每格 1 道 · 菜品类别",
    labels: ["荤菜", "素菜", "汤羹"],
    note: "每道菜只归入一个展示类别；汤羹可能含肉，食材组成另看“食材分布”。",
  },
  foods: {
    title: "食材分布",
    unit: "当前筛选 · 每格 1 道 · 食材可重叠",
    labels: [
      "蔬菜",
      "菌菇",
      "薯类",
      "猪肉",
      "牛肉",
      "禽肉",
      "蛋类",
      "肉类（未细分）",
      "鱼虾",
      "大豆制品",
    ],
    note: "按主要食材标签统计，复合菜可重复计入。黄豆酱属于调味，不算一份大豆制品；菜谱数不代表摄入量。",
  },
  method: {
    title: "烹饪技法",
    unit: "当前筛选 · 每格 1 道 · 主要技法",
    labels: ["炒 / 煸", "炖 / 煮", "蒸", "烤", "待补充"],
    note: "按已知主要技法归档。蒜香排骨尚未指定具体做法，不根据配图推断炸、蒸或烤。",
  },
  style: {
    title: "菜系 / 风味",
    unit: "当前筛选 · 每格 1 道 · 风味标签",
    labels: [
      "家常风味",
      "湘味灵感",
      "东北家常",
      "新加坡潮州风味",
      "茶餐厅风味",
    ],
    note: "用于浏览的风味标签，不作为正宗菜系认证；无明确地域特征的菜归为家常风味。",
  },
};
export function prepareCatalog(metadata, recipes, history, weeks) {
  const recipeMap = new Map(recipes.map((r) => [r.id, r]));
  const historyMap = new Map(history.map((r) => [r.id, r]));
  const ids = new Set();
  return metadata.map((meta) => {
    if (ids.has(meta.id)) throw Error("Duplicate catalog ID " + meta.id);
    ids.add(meta.id);
    const dish = recipeMap.get(meta.id) || historyMap.get(meta.id);
    if (!dish) throw Error("Catalog dish missing " + meta.id);
    for (const key of ["kind", "method", "style"])
      if (!axes[key].labels.includes(meta[key]))
        throw Error("Unknown catalog " + key);
    if (
      !meta.foods?.length ||
      !meta.foods.every((x) => axes.foods.labels.includes(x))
    )
      throw Error("Unknown food group");
    const cooked =
      historyMap.has(meta.id) ||
      weeks.some((w) => w.status === "cooked" && w.recipeIds.includes(meta.id));
    const planned = weeks.some(
      (w) => w.status === "planned" && w.recipeIds.includes(meta.id),
    );
    const photoSource = dish.photoSource || dish.source;
    return {
      ...meta,
      title: dish.title,
      photo: dish.photo || dish.id + ".webp",
      photoSource,
      cooked,
      planned,
      href: recipeMap.has(meta.id) ? `recipes/${meta.id}/` : null,
      source: dish.source || photoSource,
      dates: weeks
        .filter((w) => w.status === "cooked" && w.recipeIds.includes(meta.id))
        .map((w) => w.date),
    };
  });
}
const link = (u, t, cls = "") =>
  `<a class="${cls}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t} <span aria-hidden="true">↗</span></a>`;
const meter = (count, total, label) =>
  `<span class="catalog-meter" role="img" aria-label="${esc(label)}：${count} 道，共 ${total} 道">${Array.from({ length: total }, (_, i) => `<i class="${i < count ? "filled" : ""}" aria-hidden="true"></i>`).join("")}</span>`;
export function renderDistribution(entries, axis = "kind") {
  const def = axes[axis],
    max = entries.length;
  return def.labels
    .map((label) => {
      const count = entries.filter((e) =>
        axis === "foods" ? e.foods.includes(label) : e[axis] === label,
      ).length;
      return `<div class="distribution-row"><span>${esc(label)}</span>${meter(count, max, label)}<b>${count}<small> / ${max}</small></b></div>`;
    })
    .join("");
}
export function renderCatalog(
  entries,
  weeks,
  { prefix = "./", standalone = false } = {},
) {
  const done = entries.filter((e) => e.cooked).length;
  const categories = axes.kind.labels;
  const select = (key, label, values) =>
    `<label>${label}<select data-catalog-filter="${key}"><option value="">全部</option>${values.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join("")}</select></label>`;
  const card = (e) =>
    `<li data-catalog-card="${e.id}"><article class="collection-card"><a class="collection-photo${e.photoSource.fit === "contain" ? " contain" : ""}" href="${e.href ? prefix + e.href : esc(e.source.url)}" ${e.href ? "" : 'target="_blank" rel="noopener noreferrer"'} aria-label="${esc(e.title)}，${e.href ? "查看做法" : "查看参考来源"}"><img src="${prefix}photos/${e.photo}" alt="${esc(e.title)}" width="640" height="520" loading="lazy" decoding="async"></a><div class="collection-body"><div class="collection-title-row"><h3>${e.href ? `<a href="${prefix + e.href}">${esc(e.title)}</a>` : esc(e.title)}</h3>${e.planned ? '<span class="collection-status">本周计划</span>' : e.cooked ? '<span class="collection-status">做过</span>' : ""}</div><p class="collection-essentials">${esc(e.style)}<span aria-hidden="true"> · </span>${esc(e.ingredients.join(" / "))}</p><div class="collection-links">${e.href ? `<a href="${prefix + e.href}">查看做法 <span aria-hidden="true">→</span></a>` : "<span></span>"}<a class="collection-credit" href="${esc(e.photoSource.url)}" target="_blank" rel="noopener noreferrer">图片出处</a></div></div></article></li>`;
  const grouped = categories
    .map((kind) => {
      const items = entries.filter((e) => e.kind === kind);
      return `<section class="collection-group" data-catalog-group="${kind}" aria-labelledby="group-${kind}"><div class="collection-group-head"><h3 id="group-${kind}">${kind}</h3><span data-group-count>${items.length} 道</span><span class="group-line"></span></div><ul class="collection-grid">${items.map(card).join("")}</ul></section>`;
    })
    .join("");
  const archiveWeeks = weeks
    .slice()
    .reverse()
    .map(
      (w) =>
        `<a href="${prefix}weeks/${w.date}/"><span>${w.status === "cooked" ? "做过的菜单" : "计划菜单"}</span><time datetime="${w.date}">${w.date.replaceAll("-", ".")}</time><b>${esc(w.title)}</b><span aria-hidden="true">↗</span></a>`,
    )
    .join("");
  return `<section class="section recipe-library${standalone ? " standalone-library" : ""}" id="archive" data-catalog-root><span id="undated-history" class="anchor-alias" aria-hidden="true"></span><div class="section-head"><div><p class="eyebrow">THE RECIPE COLLECTION</p><${standalone ? "h1" : "h2"}>${standalone ? "我的家常菜谱" : "把喜欢的菜，分门别类"}</${standalone ? "h1" : "h2"}></div>${standalone ? "" : `<a class="quiet-link" href="${prefix}collection/">打开菜谱档案 <span aria-hidden="true">↗</span></a>`}</div><div class="library-intro"><p>按食材找一道，按风味换一桌。</p><div><span><b>${entries.length}</b> 道已收录</span><span><b>${done}</b> 道做过</span><span><b>${entries.filter((e) => e.planned).length}</b> 道本周计划</span></div></div><div class="catalog-panel"><div class="catalog-panel-top"><div class="catalog-category-controls" role="group" aria-label="按菜品类别筛选">${["全部", ...categories].map((k, i) => `<button type="button" data-catalog-kind="${i === 0 ? "" : k}" aria-pressed="${i === 0}">${k}<span>${i === 0 ? entries.length : entries.filter((e) => e.kind === k).length}</span></button>`).join("")}</div><label class="catalog-search"><span class="sr-only">搜索菜名、食材或风味</span><input type="search" data-catalog-search placeholder="搜菜名、食材、风味" autocomplete="off"><span aria-hidden="true">⌕</span></label></div><details class="catalog-filter-details"><summary>更多筛选 <span data-filter-count></span><span class="disclosure-plus" aria-hidden="true">＋</span></summary><div class="catalog-filters">${select(
    "foods",
    "主要食材",
    axes.foods.labels.filter((x) => entries.some((e) => e.foods.includes(x))),
  )}${select("style", "菜系 / 风味", [...new Set(entries.map((e) => e.style))])}${select("method", "烹饪技法", [...new Set(entries.map((e) => e.method))])}${select("status", "收录状态", ["做过", "本周计划"])}<button type="button" class="text-button catalog-reset" data-catalog-reset>清除筛选</button></div></details></div><details class="catalog-analysis"><summary><span>菜谱统计与搭配</span><span class="analysis-hint">类别 · 食材 · 技法 · 风味</span><span class="disclosure-plus" aria-hidden="true">＋</span></summary><div class="catalog-overview"><section class="catalog-distribution" aria-labelledby="distribution-title"><div class="distribution-head"><div><p class="eyebrow">AT A GLANCE</p><h3 id="distribution-title">菜谱分布</h3></div><label><span class="sr-only">统计维度</span><select data-catalog-axis>${Object.entries(
    axes,
  )
    .map(([key, v]) => `<option value="${key}">${v.title}</option>`)
    .join(
      "",
    )}</select></label></div><p class="distribution-unit" data-distribution-unit>${axes.kind.unit}</p><div data-catalog-distribution>${renderDistribution(entries)}</div><p class="distribution-caption" data-distribution-caption>${axes.kind.note}</p></section><aside class="catalog-takeaway"><p class="eyebrow">COOK WITH BALANCE</p><h3>搭配看食材，也看做法</h3><ul><li><strong>肉末杏鲍菇，归入荤菜</strong><span>菌菇与肉末都保留食材标签，找素菜时就不会选错。</span></li><li><strong>地三鲜里的土豆，单列薯类</strong><span>一盘复合菜可以包含多个食物类别，荤素标签只负责浏览。</span></li><li><strong>汤羹也可能含肉</strong><span>肉骨茶含排骨；类别统计与食材分布分开看。</span></li></ul><p>此处统计菜谱收藏，不代表一周摄入。${link("https://wjw.fj.gov.cn/ztzl/jkjy/jkzgxd/202206/t20220615_5930367.htm", "膳食搭配参考")}</p></aside></div></details><div class="catalog-results-head"><p data-catalog-result role="status" aria-live="polite">共 ${entries.length} 道菜 · 按类别整理</p></div><div data-catalog-groups>${grouped}</div><div class="catalog-empty" data-catalog-empty hidden><h3>暂时没有符合条件的菜</h3><p>换一个食材或风味，看看其他搭配。</p><button type="button" class="outline-button" data-catalog-reset>显示全部菜谱</button></div><details class="collection-weeks"><summary>按期查看菜单 <span>${weeks.length} 期 <span aria-hidden="true">＋</span></span></summary><div>${archiveWeeks}</div></details><script type="application/json" data-catalog-data>${JSON.stringify({ entries: entries.map(({ id, title, kind, foods, style, method, ingredients, taste, cooked, planned }) => ({ id, title, kind, foods, style, method, ingredients, taste, cooked, planned })), axes }).replace(/</g, "\\u003c")}</script></section>`;
}
