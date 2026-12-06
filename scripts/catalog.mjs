import { titleOverlay } from "./presentation.mjs";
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
    labels: ["荤菜", "素菜", "汤羹", "主食"],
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
      "加工肉",
      "谷物",
      "奶类",
      "肉类（未细分）",
      "鱼虾",
      "大豆制品",
    ],
    note: "按主要食材标签统计，复合菜可重复计入。黄豆酱属于调味，不算一份大豆制品；菜谱数不代表摄入量。",
  },
  taste: {
    title: "口味",
    unit: "当前筛选 · 每格 1 道 · 主要口味",
    labels: [
      "鲜辣",
      "孜然香辣",
      "酱香",
      "胡椒蒜香",
      "蒜香",
      "香辣",
      "清甜",
      "干香微辣",
      "咸鲜",
      "咸鲜微辣",
      "葱香咸鲜",
      "蒜香微酸",
      "酸甜",
      "酸辣",
      "清淡",
      "椒麻鲜香",
    ],
    note: "按当前家庭做法标注口味；辣度随辣椒品种、用量和个人感受变化。",
  },
  method: {
    title: "烹饪技法",
    unit: "当前筛选 · 每格 1 道 · 主要技法",
    labels: ["炒 / 煸", "炖 / 煮", "煮 / 拌", "焖", "蒸", "烤", "待补充"],
    note: "按本站当前 SOP 的主要技法归档；蒜香排骨提供烤箱复做版，不回填历史做法。",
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
      "粤式清蒸",
      "川味灵感",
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
    for (const key of ["kind", "method", "style", "taste"])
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
const sourceFeedback = (entry, prefix) => {
  const source = entry.source,
    stats = [];
  if (source.rating)
    stats.push(
      `<span class="feedback-rating"><b>${esc(source.rating)}</b><small> / 10 分</small></span>`,
    );
  if (source.likes)
    stats.push(`<span><b>${esc(source.likes)}</b><small>点赞</small></span>`);
  if (source.saves)
    stats.push(`<span><b>${esc(source.saves)}</b><small>收藏</small></span>`);
  if (source.cooks)
    stats.push(`<span><b>${esc(source.cooks)}</b><small>做过</small></span>`);
  return stats.length
    ? `<a class="source-feedback" href="${prefix + entry.href}#sop-references" aria-label="查看${esc(entry.title)}的原菜谱口碑来源"><div>${stats.join("")}</div><p>${esc(source.platform)} · 原菜谱反馈 <span>${esc((source.checked || "").replaceAll("-", "."))}</span></p></a>`
    : "";
};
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
  { prefix = "../", standalone = true, recommended = false } = {},
) {
  const cooked = entries.filter((e) => e.cooked).length;
  const title = recommended ? "推荐菜谱" : "做过的家常菜";
  const choices = {
    foods: {
      label: "主要食材",
      values: axes.foods.labels.filter((v) =>
        entries.some((e) => e.foods.includes(v)),
      ),
    },
    style: {
      label: "菜系 / 风味",
      values: [...new Set(entries.map((e) => e.style))],
    },
    method: {
      label: "烹饪技法",
      values: [...new Set(entries.map((e) => e.method))],
    },
    taste: { label: "口味", values: [...new Set(entries.map((e) => e.taste))] },
    ...(recommended
      ? {
          collection: {
            label: "做饭场景",
            values: [
              ...new Set(entries.map((e) => e.recommendation.collection)),
            ],
          },
        }
      : {}),
    status: {
      label: "收录状态",
      values: recommended ? ["本周计划"] : ["做过", "本周计划"],
    },
  };
  const ordered = entries;
  const card = (e, i) =>
    `<li data-catalog-card="${e.id}"><article class="collection-card"><a class="collection-photo editorial-cover${e.photoSource.fit === "contain" ? " contain" : ""}" href="${e.href ? prefix + e.href : esc(e.source.url)}" ${e.href ? "" : 'target="_blank" rel="noopener noreferrer"'} aria-label="${esc(e.title)}，${e.href ? "查看做法" : "查看参考来源"}"><img src="${prefix}photos/${e.photo}" alt="${esc(e.title)}" width="640" height="520" loading="${i < 4 ? "eager" : "lazy"}" decoding="async">${titleOverlay(e)}</a><div class="collection-body"><div class="collection-title-row"><h3>${e.href ? `<a href="${prefix + e.href}">${esc(e.title)}</a>` : esc(e.title)}</h3><span class="collection-status">${e.planned ? "本周计划" : recommended ? "待尝试" : e.kind}</span></div><p class="collection-essentials">${esc(e.style)} · ${esc(e.taste)}<br>${esc(e.ingredients.join(" / "))}</p>${recommended ? sourceFeedback(e, prefix) : ""}${recommended && e.recommendation ? `<details class="recommendation-notes"><summary>为什么推荐 · 怎么搭 <span aria-hidden="true">＋</span></summary><div><p>${esc(e.recommendation.reason)}</p><dl><div><dt>搭配</dt><dd>${esc(e.recommendation.pairing)}</dd></div><div><dt>安排</dt><dd>${esc(e.recommendation.prep)}</dd></div></dl></div></details>` : ""}<div class="collection-links">${e.href ? `<a href="${prefix + e.href}">查看做法 →</a>` : "<span></span>"}<a class="collection-credit" href="${prefix + e.href}#sop-references">图片出处</a></div></div></article></li>`;
  const fields = Object.entries(choices)
    .map(
      ([key, group]) =>
        `<fieldset class="filter-field"><legend>${group.label}</legend><div class="filter-options">${["", ...group.values].map((value) => `<button type="button" data-filter-option="${key}" data-filter-value="${esc(value)}" aria-pressed="${value === ""}">${esc(value || "全部")}</button>`).join("")}</div></fieldset>`,
    )
    .join("");
  const weekLinks = weeks
    .slice()
    .reverse()
    .map(
      (w) =>
        `<a href="${prefix}weeks/${w.date}/"><span>${w.status === "cooked" ? "做过的菜单" : "计划菜单"}</span><time datetime="${w.date}">${w.date.replaceAll("-", ".")}</time><b>${esc(w.title)}</b><span aria-hidden="true">↗</span></a>`,
    )
    .join("");
  return `<section class="recipe-library standalone-library${recommended ? " recommended-library" : ""}" id="archive" data-catalog-root><span id="undated-history" class="anchor-alias" aria-hidden="true"></span><header class="workspace-heading"><div><p class="eyebrow">RECIPE COLLECTION</p><h1>${title}</h1></div><p>${recommended ? `${entries.length} 道待尝试` : `${cooked} 道做过`}</p></header>${recommended ? '<p class="collection-intro">从高收藏、复做反馈较多的菜谱里，挑适合下一餐的做法。鱼虾、豆类、蔬菜换着来。</p><details class="recommendation-method"><summary>怎么选这批菜 <span aria-hidden="true">＋</span></summary><p>先看食材与做法是否适合家庭搭配，再参考原平台评分、收藏和复做反馈。分数仅在来源可核实时显示；小红书点赞、收藏与下厨房评分不是同一指标，不合成排行榜。热度属于原作者菜谱，站内版本另有油盐与份量调整，未经厨房实测。宁缺毋滥：重复、来源不清、明显高油盐且难调整、或依赖不可靠健康承诺的候选不收录。</p></details>' : '<p class="collection-intro">熟悉的味道，随时复做。<a href="../recommendations/">看看下一道想做什么 →</a></p>'}
<div class="workspace-tabs" role="tablist" aria-label="菜谱档案视图"><button id="catalog-tab-browse" type="button" role="tab" aria-selected="true" aria-controls="catalog-panel-browse" tabindex="0" data-catalog-view="browse">找菜谱</button><button id="catalog-tab-stats" type="button" role="tab" aria-selected="false" aria-controls="catalog-panel-stats" tabindex="-1" data-catalog-view="stats">看统计</button></div>
${recommended ? `<div class="recommendation-collections" role="group" aria-label="按做饭场景浏览"><button type="button" data-recommendation-collection="" aria-pressed="true">全部灵感</button>${choices.collection.values.map((value) => `<button type="button" data-recommendation-collection="${esc(value)}" aria-pressed="false">${esc(value)}</button>`).join("")}</div>` : ""}
<div class="catalog-toolbar"><div class="catalog-category-controls" role="group" aria-label="菜品类别">${["", ...axes.kind.labels.filter((kind) => entries.some((e) => e.kind === kind))].map((kind) => `<button type="button" data-catalog-kind="${kind}" aria-pressed="${kind === ""}">${kind || "全部"}<span>${kind ? entries.filter((e) => e.kind === kind).length : entries.length}</span></button>`).join("")}</div><div class="catalog-toolbar-actions"><label class="catalog-search"><span class="sr-only">搜索菜名、食材或风味</span><input type="search" data-catalog-search placeholder="搜索菜名、食材" autocomplete="off"></label><button type="button" class="filter-trigger" data-filter-open aria-haspopup="dialog" aria-controls="catalog-filters-dialog">筛选 <span data-filter-count hidden></span></button></div></div>
<div class="catalog-browse-dimensions" role="group" aria-label="快速浏览维度">${[
    ["style", "菜系 / 风味"],
    ["taste", "口味"],
    ["foods", "食材"],
    ["method", "技法"],
  ]
    .map(
      ([key, label]) =>
        `<button type="button" data-browse-dimension="${key}" aria-pressed="${key === "style"}">${label}</button>`,
    )
    .join(
      "",
    )}</div><div class="catalog-browse-choices" data-browse-choices role="group" aria-label="分类选项"></div>
<div class="active-filter-row" data-active-filters hidden aria-label="已选筛选条件"></div>
<div class="catalog-panel-view" id="catalog-panel-browse" role="tabpanel" aria-labelledby="catalog-tab-browse" tabindex="0" data-catalog-panel="browse"><div class="catalog-results-head" id="catalog-results" tabindex="-1"><div class="catalog-result-count"><p data-catalog-result role="status" aria-live="polite">共 ${entries.length} 道菜</p><span class="pagination-context" data-catalog-page-context></span></div><div class="catalog-display-controls"><div class="catalog-page-size" role="group" aria-label="每页显示数量"><span>每页</span>${[
    ["12", "12 道"],
    ["24", "24 道"],
    ["all", "全部"],
  ]
    .map(
      ([value, label]) =>
        `<button type="button" data-catalog-page-size="${value}" aria-pressed="${value === "12"}">${label}</button>`,
    )
    .join(
      "",
    )}</div><nav class="catalog-top-pagination" data-catalog-top-pagination aria-label="菜谱快捷翻页" hidden><button type="button" data-catalog-page-jump="prev" aria-label="上一页">←</button><button type="button" data-catalog-page-jump="next" aria-label="下一页">→</button></nav></div></div><ul class="collection-grid" data-catalog-grid>${ordered.map(card).join("")}</ul><div class="catalog-empty" data-catalog-empty hidden><h3>没有找到这道菜</h3><p>换一个关键词，或清除筛选条件。</p><button type="button" class="outline-button" data-catalog-reset>显示全部菜谱</button></div><nav class="catalog-pagination" data-catalog-pagination aria-label="菜谱分页" hidden><button type="button" data-catalog-prev aria-label="上一页">← 上一页</button><div data-catalog-pages></div><button type="button" data-catalog-next aria-label="下一页">下一页 →</button></nav>${recommended ? "" : `<details class="collection-weeks"><summary>往期菜单 <span>${weeks.length} 期 <span aria-hidden="true">＋</span></span></summary><div>${weekLinks}</div></details>`}</div>
<div class="catalog-panel-view" id="catalog-panel-stats" role="tabpanel" aria-labelledby="catalog-tab-stats" tabindex="0" data-catalog-panel="stats"><div class="stats-scope"><p data-stats-scope>当前统计 ${entries.length} 道菜谱</p><span>菜谱分布，不代表摄入量</span></div><div class="stat-dimension-tabs" role="group" aria-label="统计维度">${Object.entries(
    axes,
  )
    .map(
      ([key, v]) =>
        `<button type="button" data-catalog-axis="${key}" aria-pressed="${key === "kind"}">${v.title}</button>`,
    )
    .join(
      "",
    )}</div><div class="catalog-overview"><section class="catalog-distribution" aria-labelledby="distribution-title"><h2 id="distribution-title" data-distribution-title>菜品类别</h2><p class="distribution-unit" data-distribution-unit>${axes.kind.unit}</p><div data-catalog-distribution>${renderDistribution(entries)}</div><p class="distribution-caption" data-distribution-caption>${axes.kind.note}</p></section><aside class="catalog-takeaway"><p class="eyebrow">FOOD & BALANCE</p><h3>换个角度看搭配</h3>${recommended ? `<ul><li><strong>鱼虾替换部分红肉</strong><span>清蒸鱼与西兰花虾仁轮换，食物来源更丰富。</span></li><li><strong>豆腐加入蛋白来源</strong><span>家常豆腐配叶菜和主食；钙含量随凝固剂与产品变化。</span></li><li><strong>绿叶菜单独给足</strong><span>香菇油菜与生菜轮换，菌菇不替代整份叶菜。</span></li></ul>` : `<ul><li><strong>肉末杏鲍菇，属于含肉菜</strong><span>菌菇和肉末分别统计，找素菜时不会选错。</span></li><li><strong>地三鲜也有薯类</strong><span>土豆不与绿叶蔬菜合并看，一道菜可有多个食材标签。</span></li><li><strong>肉骨茶是汤，也有肉</strong><span>菜品类别方便找菜，食材分布帮助理解搭配。</span></li></ul>`}<p>${link("https://wjw.fj.gov.cn/ztzl/jkjy/jkzgxd/202206/t20220615_5930367.htm", "膳食搭配参考")}</p></aside></div></div>
<dialog class="filter-drawer" id="catalog-filters-dialog" data-filter-dialog aria-labelledby="filter-dialog-title"><div class="filter-drawer-header"><div><p class="eyebrow">FIND YOUR DISH</p><h2 id="filter-dialog-title">筛选菜谱</h2></div><button type="button" class="drawer-close" data-filter-close aria-label="关闭筛选">×</button></div><div class="filter-drawer-content">${fields}</div><div class="filter-drawer-footer"><button type="button" class="text-button" data-filter-clear>重置条件</button><button type="button" class="button" data-filter-apply>查看 ${entries.length} 道菜</button></div></dialog>
<script type="application/json" data-catalog-data>${JSON.stringify({ entries: ordered.map(({ id, title, kind, foods, style, method, ingredients, taste, cooked, planned, recommendation }) => ({ id, title, kind, foods, style, method, ingredients, taste, cooked, planned, collection: recommendation?.collection || "" })), axes, choices, pageSize: 12 }).replace(/</g, "\\u003c")}</script></section>`;
}
