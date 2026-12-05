import { cp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { resolve, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { recipeArt, tableArt } from "./menu-art.mjs";
const root = fileURLToPath(new URL("../", import.meta.url));
const today = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());
const [cutoff = today, outDir = "_site"] = process.argv.slice(2),
  out = resolve(root, outDir);
if (
  !/^\d{4}-\d{2}-\d{2}$/.test(cutoff) ||
  !Number.isFinite(Date.parse(cutoff)) ||
  new Date(cutoff).toISOString().slice(0, 10) !== cutoff
)
  throw Error("Use YYYY-MM-DD");
if (basename(out) !== "_site")
  throw Error("Output directory must be named _site");
const recipes = JSON.parse(
  await readFile(resolve(root, "data/recipes.json"), "utf8"),
);
const weeks = JSON.parse(
  await readFile(resolve(root, "data/weeks.json"), "utf8"),
).filter((w) => w.date <= cutoff);
const history = JSON.parse(
  await readFile(resolve(root, "data/history.json"), "utf8"),
);
const historyIds = new Set();
for (const entry of history) {
  if (
    !/^[a-z]+(?:-[a-z]+)*$/.test(entry.id) ||
    historyIds.has(entry.id) ||
    typeof entry.title !== "string" ||
    !entry.title.trim() ||
    entry.cookedOn !== null ||
    !/^[a-z-]+\.webp$/.test(entry.photo) ||
    !entry.photoSource?.author ||
    !entry.photoSource?.title ||
    !["素菜", "荤菜", "汤羹"].includes(entry.category) ||
    !Number.isInteger(entry.photoWidth) ||
    !Number.isInteger(entry.photoHeight)
  )
    throw Error("Invalid undated history entry " + entry.id);
  for (const url of [entry.photoSource.url, entry.photoSource.image])
    if (new URL(url).protocol !== "https:")
      throw Error("Require HTTPS photo source");
  historyIds.add(entry.id);
}
const ids = new Set();
for (const r of recipes) {
  if (
    !/^[a-z]+(?:-[a-z]+)*$/.test(r.id) ||
    ids.has(r.id) ||
    !r.title ||
    !r.steps?.length ||
    !r.ingredients?.length
  )
    throw Error("Invalid recipe " + r.id);
  ids.add(r.id);
  for (const i of r.ingredients)
    if (!i.name || !Number.isFinite(i.amount) || i.amount < 0)
      throw Error("Invalid ingredient");
  for (const u of [r.source.url, r.source.image, r.video?.url].filter(Boolean))
    if (new URL(u).protocol !== "https:") throw Error("Require HTTPS source");
}
for (let i = 0; i < weeks.length; i++) {
  const w = weeks[i];
  if (
    !["cooked", "planned"].includes(w.status) ||
    !w.recipeIds.every((id) => ids.has(id)) ||
    w.date !== new Date(w.date).toISOString().slice(0, 10) ||
    (i && w.date <= weeks[i - 1].date)
  )
    throw Error("Invalid issue");
  w.recipes = w.recipeIds.map((id) => recipes.find((r) => r.id === id));
}
if (!weeks.length) throw Error("No published menus");
const latest = weeks.at(-1),
  esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
const url = "https://cyk1337.github.io/recipe/";
const guideline =
  "https://wjw.fj.gov.cn/ztzl/jkjy/jkzgxd/202206/t20220615_5930367.htm";
const ext = (url, text, cls = "") =>
  `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${text}<span aria-hidden="true"> ↗</span></a>`;
const num = (n) => String(n).padStart(2, "0");
const pretty = (d) => d.replaceAll("-", ".");
const mark =
  '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="20" cy="20" r="17" stroke="currentColor" stroke-width="1.5"/><circle cx="20" cy="20" r="11" stroke="currentColor"/><path d="M15 24c-2-9 5-12 13-12-1 9-5 14-13 12Zm0 0 9-8" stroke="currentColor" stroke-width="1.5"/></svg>';
const shell = ({ title, description, prefix = "./", path = "", content }) =>
  `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f7f6ef"><meta name="description" content="${esc(description)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url + path}"><title>${esc(title)}</title><link rel="canonical" href="${url + path}"><link rel="icon" type="image/svg+xml" href="${prefix}icon.svg"><link rel="stylesheet" href="${prefix}style.css"><script src="${prefix}app.js" defer></script></head><body><a class="skip" href="#content">跳到内容</a><header class="mast wrap"><a class="brand" href="${prefix}">${mark}<span>周末上桌<small>THE WEEKEND TABLE</small></span></a><nav aria-label="站点导航"><a href="${prefix}#menu">本周菜单</a><a href="${prefix}#balance">搭配思路</a><a href="${prefix}#archive">往期餐桌</a><a class="nav-shop" href="${prefix}#shopping">采购清单 <span aria-hidden="true">↗</span></a></nav></header><main id="content" class="wrap">${content}</main><footer class="footer wrap"><a class="brand" href="${prefix}">${mark}<span>周末上桌<small>一餐一餐，好好吃饭。</small></span></a><p>健康优先 · 家常好做 · 有据可查</p><div>${ext("https://github.com/cyk1337/recipe", "GitHub")}<span>更新于 ${pretty(latest.date)}</span></div></footer></body></html>`;
const sectionHead = (en, title, aside = "") =>
  `<div class="section-head"><div><p class="eyebrow">${en}</p><h2>${title}</h2></div>${aside}</div>`;
const photoSource = (r) => r.photoSource || r.source;
const popularity = (source) => {
  const parts = [];
  if (source.likes) parts.push(`${esc(source.likes)} 赞`);
  if (source.saves) parts.push(`${esc(source.saves)} 收藏`);
  if (source.cooks) parts.push(`${esc(source.cooks)} 做过`);
  return parts.join(" · ") || "做法参考";
};
const image = (r, prefix = "./", eager = false) =>
  `<div class="dish-image${photoSource(r).fit === "contain" ? " photo-contain" : ""}" data-image-view="photo"><img class="dish-art" src="${prefix}art/${r.art}.svg" alt="${esc(r.title)}原创手绘示意图" width="640" height="440"><img class="dish-photo" src="${prefix}photos/${r.photo || r.id + ".webp"}" alt="${esc(r.title)}实物参考，图片来源：${esc(photoSource(r).author)}／${esc(photoSource(r).platform)}" width="640" height="520" loading="${eager ? "eager" : "lazy"}" decoding="async" referrerpolicy="no-referrer"><span class="image-label"><span class="photo-label">${esc(photoSource(r).label || "实物参考")}</span><span class="art-label">原创手绘</span><span class="fallback-label">实物图暂不可用 · 手绘示意</span></span></div>`;
const switcher = `<div class="segmented image-switch" role="group" aria-label="菜图展示方式"><button type="button" data-view="photo" aria-pressed="true">实物图</button><button type="button" data-view="art" aria-pressed="false">手绘图</button></div>`;
const card = (r, i, prefix = "./") =>
  `<article class="recipe-card"><a class="image-link" href="${prefix}recipes/${r.id}/" aria-label="查看${r.title}做法">${image(r, prefix)}<span class="dish-number">${num(i + 1)}</span><span class="dish-tag ${r.color}">${r.tag}</span></a><div class="card-body"><div class="card-meta"><span>${r.category}</span><span>${r.minutes} 分钟 · ${r.serves}</span></div><h3><a href="${prefix}recipes/${r.id}/">${r.title}</a></h3><p>${r.blurb}</p><div class="card-note"><span aria-hidden="true">✳</span>${r.health}</div><div class="card-foot"><a href="${prefix}recipes/${r.id}/">跟着做 <span aria-hidden="true">→</span></a>${ext(photoSource(r).url, "图 / " + esc(photoSource(r).author), "credit")}</div></div></article>`;
const menu = (w, prefix = "./") =>
  `<section id="menu" class="section">${sectionHead("THIS WEEK’S MENU", w.status === "planned" ? "这周，就做这三道" : "做过的味道，记下来", switcher)}<div class="recipe-grid">${w.recipes.map((r, i) => card(r, i, prefix)).join("")}</div><p class="section-caption">实物图来自署名菜谱、门店实拍或指定笔记；照片与本站建议份量可能不同。辣椒炒肉展示费大厨门店实拍，生菜使用多咪厨房原笔记封面。手绘图为本站原创。</p></section>`;
const blocks = (value, max, color = "green", label = "") =>
  `<span class="block-meter ${color}" role="img" aria-label="${esc(label || value + " / " + max)}">${Array.from({ length: max }, (_, i) => `<i class="${i < value ? "on" : ""}" aria-hidden="true"></i>`).join("")}</span>`;
const minirow = (name, v, max, value, color = "green") =>
  `<div class="mini-row"><span>${name}</span>${blocks(v, max, color, name + " " + value)}<b>${value}</b></div>`;
function balance(w) {
  const veg = w.recipes.reduce((n, r) => n + r.vegetables, 0),
    animal = w.recipes.reduce((n, r) => n + r.animal, 0),
    oil = w.recipes.reduce((n, r) => n + r.oil, 0);
  return `<section id="balance" class="section balance">${sectionHead("A LITTLE MORE BALANCE", "好吃之外，这桌怎么搭？", "<p>以本站两人整桌配方为准</p>")}<div class="balance-intro"><p>荤素看份量，也看一整天。<strong>两盘肉做小，一盘菜做大。</strong></p><span>2 人 · 三菜 + 杂粮饭</span></div><div class="insight-grid"><article class="insight"><div class="insight-title"><h3><span>01</span>蔬菜给足，再添种类</h3><em class="badge green">${veg / 2} g / 人</em></div><p>生菜 500 克 + 青椒 200 克。叶菜占主要份量，其他餐再换菠菜、西兰花或胡萝卜。</p><div class="metric-label">整桌蔬菜量 <span>每格 50 克 · 10 格为 500 克</span></div>${minirow("炒生菜", 10, 10, "500 g")}${minirow("辣椒炒肉", 4, 10, "200 g")}${minirow("滑蛋牛肉", 0, 10, "0 g")}<p class="fine">生重、可食部分；不计葱姜蒜。蔬菜多样性不能只靠重量判断。</p></article><article class="insight"><div class="insight-title"><h3><span>02</span>双荤小份，蛋白有来源</h3><em class="badge clay">${animal / 2} g 肉蛋 / 人</em></div><p>牛肉 100 克、猪肉 100 克、鸡蛋 2 个。两种红肉同桌，下一餐可换鱼或豆腐。</p><div class="metric-label">整桌肉蛋原料 <span>每格 50 克 · 4 格为 200 克</span></div>${minirow("牛肉 + 鸡蛋", 4, 4, "200 g", "clay")}${minirow("猪肉", 2, 4, "100 g", "clay")}<p class="fine">鸡蛋按去壳约 50 克 / 个估算。这是食材重量，不是蛋白质克数；一天其他餐也要合并考虑。</p></article><article class="insight"><div class="insight-title"><h3><span>03</span>油先称好，咸味做减法</h3><em class="badge gold">${oil / 2} g 添加油 / 人</em></div><p>本站两人建议：添加油 22 克、盐 0.3 克、生抽 8 克、黄豆酱 8 克。生菜用酱调味，不另加盐。</p><div class="metric-label">每道菜添加油 <span>每格 2 克 · 5 格为 10 克</span></div>${minirow("滑蛋牛肉", 4, 5, "8 g", "gold")}${minirow("辣椒炒肉", 3, 5, "6 g", "gold")}${minirow("炒生菜", 4, 5, "8 g", "gold")}<p class="fine">原视频未给油酱克数，以上为本站建议。添加油不等于总脂肪；生抽、黄豆酱含钠，0.3 克盐不等于总盐。</p></article><article class="insight"><div class="insight-title"><h3><span>04</span>主食补上，全天看完整</h3><em class="badge blue">建议搭配</em></div><p>两人另煮大米 100 克 + 糙米 50 克。按食量调整，在其他餐安排水果、奶和豆制品。</p><div class="metric-label">建议生米用量 <span>每格 25 克 · 6 格为 150 克</span></div>${minirow("大米", 4, 6, "100 g", "blue")}${minirow("糙米", 2, 6, "50 g", "blue")}<p class="fine">此餐不覆盖全天所需。糙米提前浸泡，按自家电饭煲的杂粮模式煮。</p></article></div><details class="method"><summary>怎么看方格？查看口径与膳食依据 <span aria-hidden="true">＋</span></summary><div><p>每组方格旁都标明单位和满格数量；只在同一指标内比较。格数表示配方用量或分级，不是健康总分，也不表示越多越好。所有重量为烹饪前可食部分，未做实验室营养测定。</p><p>《中国居民膳食指南（2022）》建议：每天新鲜蔬菜不少于 300 克、深色蔬菜占一半；鱼禽蛋瘦肉平均每天 120–200 克；成年人每天盐不超过 5 克、烹调油 25–30 克。这些是<strong>全天</strong>参考，不能把本餐某个数字当作全天达标证明。</p><p>${ext(guideline, "依据：福建省卫健委转载《中国居民膳食指南（2022）》核心推荐")}</p></div></details></section>`;
}
const matrix = (w) =>
  `<section class="section compare" id="compare">${sectionHead("FIND YOUR COOKING RHYTHM", "换个角度，选适合你的做法", '<div class="segmented" role="group" aria-label="比较角度"><button type="button" data-matrix="amount" aria-pressed="true">食材与份量</button><button type="button" data-matrix="cooking" aria-pressed="false">下厨与口味</button></div>')}<div class="table-scroll" tabindex="0" role="region" aria-label="多角度菜谱对比，可横向滚动"><table class="comparison" data-table="amount"><caption class="sr-only">两人份配方：比较每道菜的蔬菜、肉蛋和添加油，方格旁标有单位</caption><thead><tr><th scope="col">本周菜谱</th><th scope="col">蔬菜量<small>1 格 = 100 g · 共 5 格</small></th><th scope="col">肉蛋原料<small>1 格 = 50 g</small></th><th scope="col">添加油<small>1 格 = 2 g</small></th><th scope="col">在这桌的作用</th></tr></thead><tbody>${w.recipes.map((r) => `<tr><th scope="row"><a href="recipes/${r.id}/">${r.title} ↗</a><small>${r.category} · ${r.serves}</small></th><td>${blocks(r.vegetables / 100, 5, "green", r.vegetables + " 克蔬菜")}<b>${r.vegetables} g</b></td><td>${blocks(r.animal / 50, 4, "clay", r.animal + " 克肉蛋原料")}<b>${r.animal} g</b></td><td>${blocks(r.oil / 2, 5, "gold", r.oil + " 克添加油")}<b>${r.oil} g</b></td><td class="role-copy">${r.role}</td></tr>`).join("")}</tbody></table><table class="comparison" data-table="cooking" hidden><caption class="sr-only">烹饪比较：估计用时、主观操作复杂度、预设辣度</caption><thead><tr><th scope="col">本周菜谱</th><th scope="col">预计用时<small>1 格 = 5 分钟</small></th><th scope="col">操作复杂度<small>1–5 格 · 越多越需留意</small></th><th scope="col">预设辣度<small>0–3 格 · 随辣椒品种变化</small></th><th scope="col">下锅关键</th></tr></thead><tbody>${w.recipes.map((r) => `<tr><th scope="row">${r.title}<small>${r.category}</small></th><td>${blocks(r.minutes / 5, 5, "blue", r.minutes + " 分钟")}<b>${r.minutes} 分钟</b></td><td>${blocks(r.difficulty, 5, "gold", r.difficulty + " / 5 复杂度")}<b>${r.difficulty} / 5</b></td><td>${blocks(r.spice, 3, "clay", r.spice + " / 3 辣度")}<b>${r.spice === 0 ? "不辣" : r.spice + " / 3"}</b></td><td class="role-copy">${r.notes}</td></tr>`).join("")}</tbody></table></div><p class="section-caption">复杂度为本站编辑判断：1 格直接快炒；2 格需腌制或分次处理；3 格需控制熟度与合锅时机；4–5 格留给更多工序。辣度是口味参考，不是健康评价。</p><div class="recommendations"><article><span>如果想少一道荤</span><h3>留下滑蛋牛肉，猪肉换豆腐</h3><p>青椒保留，另配 200 克豆腐。增加大豆类食物，也少一种红肉；这是替换建议，用量不计入上方配方。</p></article><article><span>如果不太能吃辣</span><h3>螺丝椒换甜椒，蒜香照样在</h3><p>青椒份量不变，用甜椒替换。先煸椒再合炒，靠食材香气提味，不用靠重盐弥补辣度。</p></article><article><span>如果这周还要做一餐</span><h3>下一桌，轮到鱼和深色蔬菜</h3><p>选清蒸鱼、清炒西兰花或菠菜，和本周形成变化。每周最好吃鱼两次，兼顾食物多样性。</p></article></div></section>`;
function shopping(w) {
  const combined = new Map();
  for (const r of w.recipes)
    for (const i of r.ingredients) {
      if (i.name === "清水") continue;
      const old = combined.get(i.name);
      combined.set(i.name, { ...i, amount: i.amount + (old?.amount || 0) });
    }
  combined.set("大米", {
    name: "大米",
    amount: 100,
    unit: "克",
    group: "建议主食",
  });
  combined.set("糙米", {
    name: "糙米",
    amount: 50,
    unit: "克",
    group: "建议主食",
  });
  const groups = [
    ["肉蛋", ["牛里脊", "瘦猪肉", "鸡蛋"]],
    ["蔬菜与香料", ["生菜", "青椒／螺丝椒", "蒜", "姜", "小葱"]],
    [
      "主食与调味",
      [...combined.keys()].filter(
        (k) =>
          ![
            "牛里脊",
            "瘦猪肉",
            "鸡蛋",
            "生菜",
            "青椒／螺丝椒",
            "蒜",
            "姜",
            "小葱",
          ].includes(k),
      ),
    ],
  ];
  return `<section id="shopping" class="section shop-section">${sectionHead("BRING HOME SOMETHING GOOD", "买好这些，就能开饭", '<div class="people-control"><label for="people">用餐人数</label><select id="people" data-scale><option value="1">1 人</option><option value="2" selected>2 人</option><option value="3">3 人</option><option value="4">4 人</option></select></div>')}<div class="shop-layout"><div class="shopping-panel"><div class="shop-top"><p><strong data-progress>0</strong> / ${combined.size} 样已备齐</p><button type="button" class="text-button" data-reset-checks>重新勾选</button></div><div class="shopping-groups">${groups
    .map(
      ([name, items]) =>
        `<div><h3>${name}</h3>${items
          .map((k) => {
            const i = combined.get(k);
            return `<label class="check-row"><input type="checkbox" data-check="${w.date}-${esc(k)}"><span>${esc(i.name)}${i.group ? "<small>建议搭配</small>" : ""}</span><b data-amount="${i.amount}" data-unit="${i.unit}">${i.amount} ${i.unit}</b></label>`;
          })
          .join("")}</div>`,
    )
    .join(
      "",
    )}</div><div class="shop-bottom"><span data-scale-note aria-live="polite">按 2 人计算；上方分析固定为两人配方。</span><button class="button compact" type="button" data-copy-list>复制清单 <span aria-hidden="true">↗</span></button></div><p class="copy-status" data-copy-status role="status"></p></div><aside class="timeline"><p class="eyebrow">LET’S COOK</p><h3>约 35–40 分钟，依次上桌</h3><ol><li><b>先把饭煮上</b><span>糙米提前泡。洗菜、切肉，生熟刀板分开。</span></li><li><b>趁腌肉，备齐调味</b><span>牛猪肉分碗冷藏腌制；三道菜的油分别称好。</span></li><li><b>辣椒炒肉先出锅</b><span>煸椒、炒肉、合炒，先完成耐放的一盘。</span></li><li><b>滑蛋牛肉 → 生菜</b><span>蛋做熟，再炒香蒜末与黄豆酱，生菜最后下锅。</span></li></ol><p class="fine">按一口炒锅估计，含并行备菜；米饭时间依电饭煲程序而定。</p></aside></div></section>`;
}
const inspirations = (list, prefix = "./") =>
  `<section id="sources" class="section inspiration">${sectionHead("GOOD RECIPES, CLEAR SOURCES", "菜谱灵感，有出处", "<p>适合这桌 ＞ 步骤清楚 ＞ 真实反馈</p>")}<div class="source-grid">${list.map((r) => `<article class="source-card"><div class="source-top"><span class="platform">${esc(r.source.platform)}</span><span>${popularity(r.source)}</span></div><h3>${ext(r.source.url, r.title)}</h3><p class="author">${r.source.author}</p><p>${r.source.reason}</p>${r.video ? ext(r.video.url, "▷ " + r.video.title + " · " + r.video.author, "video-link") : ""}</article>`).join("")}</div><div class="source-note"><div><strong>本周指定 · 多咪厨房的黄豆酱炒生菜</strong><p>小红书原笔记：约 7.46 万赞、10 万+收藏（2026.12.05 核对）。先炒蒜末与黄豆酱，再下生菜；本站建议用量另列，热度只作做法参考。</p></div>${ext("https://xhslink.cn/o/2bjlnMO40a", "看指定小红书视频", "outline-button")}</div><p class="section-caption">热度为 2026.12.05 公开页面检索快照，可能随时间变化；不同平台、不同发布时间的数字不直接排名。下厨房热度不等于小红书点赞，收藏多也不代表更健康。</p></section>`;
const archive = () =>
  `<section id="archive" class="section archive">${sectionHead("FROM OUR RECIPE BOX", "以前的餐桌，也值得记住", "<p>只记录确认做过的菜</p>")}${
    weeks
      .filter((w) => w !== latest)
      .reverse()
      .map(
        (w) =>
          `<a class="archive-card" href="weeks/${w.date}/"><div class="archive-sketch archive-photo-pair">${w.recipes.map((r) => `<img src="photos/${r.photo || r.id + ".webp"}" alt="${esc(r.title)}参考配图" width="640" height="520" loading="lazy" decoding="async">`).join("")}</div><div><p class="eyebrow">上上周 · 已做过 <time>${pretty(w.date)}</time></p><h3>${w.recordedDishes.join(" + ")}</h3><p>一荤一素，都是下饭口味。下次补一盘叶菜，让颜色与食物种类更丰富。</p></div><span class="archive-arrow" aria-hidden="true">↗</span></a>`,
      )
      .join("") || "<p>确认做过的菜单会留在这里。</p>"
  }<p class="section-caption">2026.11.28 暂无记录。配图为外部实物参考，点击上方菜单可查看图片来源与复做食谱。</p>${history.length ? `<section class="undated-history" id="undated-history" aria-labelledby="undated-title"><div class="history-heading"><h3 id="undated-title">还做过这些</h3><span>${history.length} 道独立记录</span></div><p class="history-description">做过的味道，一道道留下。日期未记录，各菜独立留档。</p><ul class="history-dishes">${history.map((entry) => `<li data-history-id="${esc(entry.id)}"><article class="history-dish"><a class="history-photo" href="${esc(entry.photoSource.url)}" target="_blank" rel="noopener noreferrer" aria-label="查看${esc(entry.title)}参考图片来源：${esc(entry.photoSource.author)}"><img src="photos/${esc(entry.photo)}" alt="${esc(entry.photoSource.title)}实物参考，来自${esc(entry.photoSource.platform)} ${esc(entry.photoSource.author)}" width="${entry.photoWidth}" height="${entry.photoHeight}" loading="lazy" decoding="async"><span class="history-image-label">${esc(entry.photoSource.label)}</span></a><div class="history-dish-body"><div class="history-dish-meta"><span class="history-category">${esc(entry.category)}</span><span>已做过 · 日期未记录</span></div><h4>${esc(entry.title)}</h4><div class="history-dish-source"><span>${esc(entry.photoSource.platform)} · ${esc(entry.photoSource.author)}</span>${ext(entry.photoSource.url, "图片出处")}</div></div></article></li>`).join("")}</ul><p class="section-caption">照片为对应菜品的参考图，非自家当次成品照；松发肉骨茶使用松发官网单品图，辣椒炒鸡使用青花椒版示意。配图不代表当时的具体配方或用量。</p></section>` : ""}</section>`;

const hero = `<section class="hero"><div class="hero-copy"><p class="kicker"><span class="live-dot"></span>本周计划 <span class="kicker-line"></span><time datetime="${latest.date}">${pretty(latest.date)}</time></p><h1>有肉香，<br>也有一大盘<span>绿。</span></h1><p>${latest.intro}</p><div class="hero-actions"><a class="button" href="#menu">看看本周菜单 <span aria-hidden="true">↘</span></a><a class="quiet-link" href="#balance">为什么这样搭 <span aria-hidden="true">→</span></a></div><div class="hero-facts"><span><b>03</b> 道家常菜</span><span><b>02</b> 人共享</span><span><b>35–40</b> 分钟左右</span></div></div><figure class="hero-art"><img src="art/table.svg" width="640" height="490" alt="原创手绘：小盘滑蛋牛肉、小盘辣椒炒肉、大盘生菜和一碗杂粮饭"><figcaption><span>本周餐桌手记 / 01</span><span>少一点油，多一点绿。</span></figcaption></figure></section><div class="editor-note"><span class="note-mark" aria-hidden="true">✳</span><p><strong>这周的搭配主张</strong> 双荤做小份，蔬菜占大头；吃得满足，也给下一餐留些变化。</p><a href="#shopping">把食材带回家 <span aria-hidden="true">→</span></a></div>`;
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(resolve(root, "site"), out, { recursive: true });
const save = async (file, content) => {
  const target = resolve(out, file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, content);
};
await Promise.all(
  recipes.map((r) => save(`art/${r.art}.svg`, recipeArt(r.art))),
);
await save("art/table.svg", tableArt());
await save(
  "index.html",
  shell({
    title: "周末上桌 · 有肉香，也有一大盘绿",
    description: latest.intro,
    content:
      hero +
      menu(latest) +
      balance(latest) +
      matrix(latest) +
      shopping(latest) +
      inspirations(latest.recipes) +
      archive(),
  }),
);
for (const w of weeks) {
  const prefix = "../../",
    path = `weeks/${w.date}/`;
  const history = w.status === "cooked";
  const content = `<a class="back" href="${prefix}#archive">← 回到餐桌记录</a><header class="page-heading"><p class="eyebrow">${history ? "已做过 · 上上周" : "本周计划"} / ${pretty(w.date)}</p><h1>${w.title}</h1><p>${w.intro}</p></header>${history ? '<aside class="record-note"><strong>做过的菜已确认，用量未记录。</strong><p>费大厨辣椒炒肉、干煸杏鲍菇。下方提供下次复做的家常调整版，不推断那一餐的营养、份量或油盐。</p></aside>' : ""}${menu(w, prefix)}<div class="history-tip"><h3>${history ? "下次复做，可以这样补齐" : "这一桌，份量比菜数更重要"}</h3><p>${history ? "加一大盘绿叶菜，配杂粮饭。杏鲍菇带来菌菇种类与口感，但不能把它当成肉蛋的蛋白质替代。辣椒炒肉优先用瘦肉，油盐单独称。" : "两道荤菜做小份，生菜给足 500 克。完整的两人份量分析和采购清单都在首页。"}</p><a class="quiet-link" href="${prefix}#balance">看看本周的搭配分析 →</a></div>${inspirations(w.recipes, prefix)}`;
  await save(
    path + "index.html",
    shell({
      title: w.title + " · 周末上桌",
      description: w.intro,
      prefix,
      path,
      content,
    }),
  );
}
for (const r of recipes) {
  const prefix = "../../",
    path = `recipes/${r.id}/`;
  const content = `<a class="back" href="${prefix}#menu">← 回到本周菜单</a><article class="recipe-detail"><header class="detail-hero"><div><p class="eyebrow">THE RECIPE / ${r.category} / ${r.minutes} MIN</p><h1>${r.title}</h1><p class="detail-blurb">${r.blurb}</p><p class="detail-meta">${r.serves} · 家常调整版</p><div class="detail-health">${r.health}</div>${switcher}</div><figure>${image(r, prefix, true)}<figcaption>${ext(photoSource(r).url, "实物图：" + esc(photoSource(r).author) + " / " + esc(photoSource(r).platform))} · 手绘：本站原创</figcaption></figure></header><div class="recipe-content"><section class="ingredients"><div class="ingredients-head"><h2>准备食材</h2><label>人数 <select data-scale aria-label="食材份量人数"><option value="1">1 人</option><option value="2" selected>2 人</option><option value="3">3 人</option><option value="4">4 人</option></select></label></div><p class="fine">基础配方为两人共享；与其他菜一起吃。</p>${r.ingredients.map((i) => `<label class="check-row"><input type="checkbox" data-check="recipe-${r.id}-${esc(i.name)}"><span>${i.name}</span><b data-amount="${i.amount}" data-unit="${i.unit}">${i.amount} ${i.unit}</b></label>`).join("")}<p class="fine">${r.ingredients.some((i) => i.name === "鸡蛋") ? "鸡蛋出现半个时先打散取用。" : ""}按人数线性换算，锅小请分批炒；步骤不随份量自动改变。</p></section><section class="instructions"><p class="eyebrow">STEP BY STEP</p><h2>下锅，慢慢来</h2><ol>${r.steps.map((s) => `<li>${s}</li>`).join("")}</ol><aside class="tip"><h3>上桌小记</h3><p>${r.tip}</p></aside><button class="outline-button print-button" type="button" data-print>打印这份食谱</button></section></div></article>${inspirations([r], prefix)}`;
  await save(
    path + "index.html",
    shell({
      title: r.title + " · 周末上桌",
      description: r.blurb,
      prefix,
      path,
      content,
    }),
  );
}
await save(".nojekyll", "");
await save(
  "issue.json",
  JSON.stringify({
    date: latest.date,
    status: latest.status,
    version: 2,
    recipes: latest.recipeIds,
  }) + "\n",
);
const paths = weeks
  .map((w) => `weeks/${w.date}/`)
  .concat(recipes.map((r) => `recipes/${r.id}/`));
await save(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["", ...paths].map((p) => `<url><loc>${url + p}</loc></url>`).join("")}</urlset>`,
);
await save(
  "robots.txt",
  `User-agent: *\nAllow: /\nSitemap: ${url}sitemap.xml\n`,
);
await save(
  "404.html",
  shell({
    title: "这页还没上桌 · 周末上桌",
    description: "返回本周菜单",
    prefix: "/recipe/",
    content:
      '<section class="page-heading"><p class="eyebrow">404</p><h1>这页还没上桌。</h1><p>菜谱可能已更新，回到本周餐桌看看。</p><a class="button" href="/recipe/">返回本周菜单 →</a></section>',
  }),
);
console.log(
  `Built ${weeks.length} recorded menus and ${recipes.length} recipes at ${out}`,
);
