import { esc } from "./presentation.mjs";
export const glossary = {
  泡发: "让干制食材吸水恢复柔软。干香菇先洗净再放清洁容器泡，时间视大小厚薄而变；室温一般不超过2小时，需更久应冷藏。菇心无硬芯后尽快做熟。",
  焖: "先煎炒出香，再加入适量液体、盖锅温和加热。兼顾蒸汽与汤汁传热；别只看分钟，需确认肉的中心熟度和蔬菜软硬。",
  水淀粉:
    "淀粉与冷水先混匀的悬浮液，用于薄芡或蛋液保水。会沉底，倒入前要再次搅匀；不是直接把干粉倒进热锅。",
  焯水: "把食材短时间放入热水或沸水，再捞出，常用于预熟、去浮沫或调整质地。冷水下锅与沸水下锅适用于不同食材，按当前步骤执行。",
  逆纹: "刀口横过肉的纤维方向，切断长纤维。先观察平行条纹，再让切线与条纹大致垂直。",
  滚刀块:
    "每切一刀就转动食材角度，形成大小相近的斜面块。重点是尺寸均匀，不是形状完全相同。",
  挂浆: "让少量淀粉、调味与水分薄薄附着在原料表面。应能看见肉片本身，不是裹厚面糊。",
  勾芡: "淀粉液遇热糊化，让汁变稠并附着食材。先把水淀粉搅匀，逐量加入，不一次倒成厚糊。",
  收汁: "通过加热蒸发水分，使调味集中。会同时浓缩盐分，不能一边收汁一边不断加盐。",
  收水: "让锅中多余水分蒸发。听到水泡声减少、食材表面开始干爽时，注意降火防焦。",
  干煸: "用持续翻炒和较少液体蒸发水分，形成干香口感。干香不等于焦黑，也不自动等于低油。",
  煸香: "把食材在适当火力下翻动，让水分散去、香味释放。颜色过深或冒刺鼻烟说明可能过热。",
  断生: "食材从生硬变为刚熟的状态，多用于蔬菜口感判断。不能用它替代肉、禽、蛋的安全熟度检查。",
  微沸: "液体表面持续出现少量小泡，温和翻动。与大火剧烈滚沸不同，适合慢炖和减少蒸发。",
  回锅: "把先前已处理或炒熟并盛出的食材重新加入锅中，通常只做短时合炒。",
  预热: "先让锅具或烤箱达到需要的工作状态。烤箱有设定温度，炒锅以说明和状态判断，不要求把油烧到冒烟。",
  沥干: "让表面多余液体流走，必要时轻压或擦干。水多会降低锅面温度并增加油溅风险。",
  冷藏: "置于4°C或以下冰箱中保存或腌制；盖好并把生肉放低层，避免污染即食食物。",
  糊化: "淀粉吸水受热后结构改变、变黏稠的过程；水淀粉和薄芡会由浑浊变得较透明、有光泽。",
  可食部分:
    "去掉骨、壳、不可食皮等后实际可吃的重量。带骨排骨的总重不能直接套用纯肉营养值。",
};
const terms = Object.keys(glossary).sort((a, b) => b.length - a.length);
const re = new RegExp(terms.join("|"), "g");
export function explain(text) {
  let out = "",
    cursor = 0;
  for (const m of String(text).matchAll(re)) {
    out += esc(String(text).slice(cursor, m.index));
    const term = m[0];
    out += `<button type="button" class="cooking-term" data-term="${esc(term)}" aria-label="解释${esc(term)}">${esc(term)}</button>`;
    cursor = m.index + term.length;
  }
  return out + esc(String(text).slice(cursor));
}
export const glossaryPayload = () =>
  `<div class="term-popover" id="cooking-term-help" role="tooltip" hidden><strong data-term-title></strong><p data-term-definition></p></div><script type="application/json" data-glossary>${JSON.stringify(glossary).replace(/</g, "\\u003c")}</script>`;
