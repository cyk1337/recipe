export const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const captions = {
  "minced-pork-tofu": "肉末炒香 · 嫩豆腐轻煨",
  "green-peppercorn-bass": "清椒香 · 嫩鱼片",
  "tomato-eggs": "番茄出汁 · 蛋层柔软",
  "shrimp-egg-custard": "浅碗慢蒸 · 虾鲜蛋嫩",
  "winter-melon-soup": "清汤薄片 · 葱姜香",
  "sour-spicy-potato": "细丝熟脆 · 醋香轻辣",
  "garlic-zucchini": "蒜香细条 · 清爽一盘",
  "pumpkin-millet-porridge": "小米慢煮 · 奶香南瓜",
  "shiitake-chicken-rice": "鸡菇做熟 · 米饭焖香",
  "cilantro-beef-rolls": "肥牛薄片 · 香菜清香",
  "steamed-sea-bass": "葱姜清蒸 · 鱼鲜上桌",
  "broccoli-shrimp": "花球脆绿 · 虾仁鲜甜",
  "homestyle-tofu": "豆腐煎香 · 薄汁入味",
  "shiitake-bok-choy": "菇香叶绿 · 清淡一盘",
  "egg-ham-pepper": "椒香蛋软 · 火腿提味",
  "egg-fried-rice": "葱香饭粒 · 五彩入锅",
  "huang-men-ji": "干菇慢泡 · 鸡块焖香",
  "beef-eggs": "嫩牛肉 · 软滑蛋",
  "pepper-pork": "煸椒香 · 薄肉片",
  "garlic-lettuce": "蒜与豆酱 · 脆叶菜",
  "king-oyster": "菌菇焦香 · 孜然肉末",
  "di-san-xian": "茄子 · 土豆 · 青椒",
  "song-fa-bak-kut-teh": "胡椒清汤 · 蒜香排骨",
  "garlic-ribs": "烤出金边 · 蒜香入骨",
  "pepper-chicken": "鲜椒香 · 嫩鸡腿",
  "stir-fried-carrot": "细丝轻炒 · 蒜香清甜",
  "dry-fried-spicy-pork": "干香肉丝 · 辣而有味",
};
export const coverCaption = (id) => captions[id] || "好好做一餐";
export function titleOverlay(r) {
  return `<span class="photo-editorial-title${["pepper-pork", "dry-fried-spicy-pork", "huang-men-ji", "homestyle-tofu", "green-peppercorn-bass", "pumpkin-millet-porridge"].includes(r.id) ? " title-top" : ""}" aria-hidden="true"><small>THE WEEKEND TABLE</small><strong>${esc(r.title)}</strong><em>${esc(coverCaption(r.id))}</em></span>`;
}
export function servingsControl({ fixed = false, note = "" } = {}) {
  if (fixed)
    return `<div class="servings-static"><span>参考份量</span><b>1–2 人</b></div>`;
  return `<div class="servings-control"><span>用餐人数</span><div class="servings-segments" role="group" aria-label="用餐人数">${[1, 2, 3, 4].map((n) => `<button type="button" data-servings="${n}" aria-pressed="${n === 2}">${n}<small> 人</small></button>`).join("")}</div></div>`;
}
