import { esc, titleOverlay, servingsControl } from "./presentation.mjs";
import { explain, glossaryPayload } from "./glossary.mjs";
import { processVisual, prepVisual } from "./process-visual.mjs";
import { renderNutrition } from "./nutrition.mjs";
const ext = (url, text) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)} ↗</a>`;
export function renderTutorial(
  r,
  sop,
  nutrition,
  { prefix = "../../", cooked = true } = {},
) {
  const photo = r.photoSource || r.source;
  const refs = [
    ...sop.references.map((ref) => ({
      ...ref,
      popularity:
        ref.url === r.source.url
          ? [
              r.source.rating ? `${r.source.rating} / 10 分` : "",
              r.source.likes ? `${r.source.likes} 赞` : "",
              r.source.saves ? `${r.source.saves} 收藏` : "",
              r.source.cooks ? `${r.source.cooks} 做过` : "",
            ]
              .filter(Boolean)
              .join(" · ")
          : "",
    })),
    { title: "图片出处", url: photo.url, type: "配图来源" },
    ...sop.steps.flatMap((st, i) =>
      st.media
        ? [
            {
              id: `step-source-${i}`,
              title: st.media.sourceTitle,
              url: st.media.sourceUrl,
              type: "步骤图片出处",
            },
          ]
        : [],
    ),
  ];
  const stations = sop.steps
    .map(
      (st, i) =>
        `<button type="button" class="circuit-station" id="station-${i}" role="tab" aria-selected="${i === 0}" aria-controls="lesson-${i}" tabindex="${i === 0 ? 0 : -1}" data-tutorial-step="${i}"><span class="circuit-pin">${String(i + 1).padStart(2, "0")}</span><b>${esc(st.title)}</b><small>${esc(st.heat)} · ${esc(st.time)}</small><span class="circuit-state">${esc(st.after)}</span></button>`,
    )
    .join("");
  const lessons = sop.steps
    .map(
      (st, i) =>
        `<article class="tutorial-lesson" id="lesson-${i}" role="tabpanel" aria-labelledby="station-${i}" tabindex="0" data-tutorial-lesson="${i}"><div class="lesson-main"><p class="eyebrow">STEP ${String(i + 1).padStart(2, "0")} / OBSERVE & DO</p><h2>${esc(st.title)}</h2><div class="lesson-meta"><span>${esc(st.time)}</span><span>${esc(st.heat)}</span></div><div class="live-state-path"><div><small>开始时</small>${processVisual(r.id, i, 0, st.visual)}<strong>${esc(st.before)}</strong></div><span class="hand-arrow" aria-hidden="true">→</span><div><small>做到这里</small>${processVisual(r.id, i, 1, st.visual)}<strong>${esc(st.after)}</strong></div></div><p class="lesson-operation">${explain(st.detail)}</p>${st.media ? `<figure class="step-photo"><a href="${prefix}photos/${esc(st.media.file)}" target="_blank" rel="noopener" aria-label="放大步骤实拍"><img src="${prefix}photos/${esc(st.media.file)}" alt="${esc(st.media.alt)}" width="${st.media.width}" height="${st.media.height}" loading="lazy" decoding="async"></a><figcaption><span>${esc(st.media.caption)}</span><a href="#step-source-${i}">图片出处</a></figcaption></figure>` : ""}<div class="lesson-check"><span class="circuit-dot" aria-hidden="true"></span><div><h3>观察信号</h3><p>${explain(st.check)}</p></div></div><details class="lesson-rescue"><summary>如果没有达到，怎么调整 <span aria-hidden="true">＋</span></summary><p>${explain(st.fix)}</p></details><label class="lesson-done"><input type="checkbox" data-tutorial-check="${r.id}-${i}"><span>这一步完成</span></label></div><aside class="lesson-side"><p class="eyebrow">PROCESS NOTES</p><div class="process-socket"><span>输入</span><b>${esc(st.before)}</b></div><div class="socket-wire" aria-hidden="true"></div><div class="process-socket active"><span>操作</span><b>${esc(st.title)}</b><small>${esc(st.heat)}</small></div><div class="socket-wire" aria-hidden="true"></div><div class="process-socket is-cooked"><span>输出</span><b>${esc(st.after)}</b></div><p>带虚线下划线的术语可悬停或点按查看解释。</p></aside></article>`,
    )
    .join("");
  const prep = sop.preps
    .map(
      (p, i) =>
        `<article class="html-prep-card"><span class="prep-code">P${i + 1}</span><h3>${esc(p.name)}</h3>${prepVisual(p.glyph, p.cut)}<p class="prep-cut">${explain(p.cut)}</p><p>${explain(p.why)}</p></article>`,
    )
    .join("");
  const ingredients = r.ingredients
    .map(
      (i, index) =>
        `<label class="sop-ingredient"><input type="checkbox" data-check="tutorial-${r.id}-ingredient-${index}"><span>${esc(i.name)}</span><b data-amount="${i.amount}" data-unit="${esc(i.unit)}">${i.amount} ${esc(i.unit)}</b></label>`,
    )
    .join("");
  const lane = sop.lanes
    .map(
      (l) =>
        `<div class="html-lane"><h3>${esc(l.name)}</h3><div class="html-lane-nodes"><span>${esc(l.input)}</span><i aria-hidden="true">→</i><span>${explain(l.prep)}</span><i aria-hidden="true">→</i><span>${explain(l.cook)}</span></div><p>${esc(l.join)}</p></div>`,
    )
    .join("");
  return `<article class="interactive-recipe" data-tutorial-id="${r.id}"><a class="back" href="${prefix}${cooked ? "collection/" : "recommendations/"}">← ${cooked ? "做过的菜" : "推荐菜谱"}</a><header class="sop-hero"><div><p class="eyebrow">COOKING TUTORIAL / ${esc(r.category)}</p><h1>${esc(r.title)}</h1><p class="sop-intro">${esc(r.cardSummary || r.blurb)}</p><dl class="sop-facts">${sop.soakTime ? `<div><dt>提前泡菇</dt><dd class="soak-duration">${esc(sop.soakTime)}</dd></div>` : ""}<div><dt>备料</dt><dd>${sop.prepTime}<small> min</small></dd></div><div><dt>烹饪</dt><dd>${sop.cookTime}<small> min</small></dd></div><div><dt>参考份量</dt><dd>${sop.scaleMode === "fixed" ? "1–2" : "2"}<small> 人</small></dd></div></dl>${sop.soakNote ? `<p class="soak-note">${esc(sop.soakNote)}</p>` : ""}</div><figure><div class="sop-cover editorial-cover"><img src="${prefix}photos/${r.photo || r.id + ".webp"}" alt="${esc(r.title)}成品参考" width="900" height="650" decoding="async">${titleOverlay(r)}</div><figcaption><a href="#sop-references">图片出处</a></figcaption></figure></header><nav class="tutorial-jump" aria-label="教程章节"><a href="#tutorial-start">跟着做</a><a href="#tutorial-prep">备料切配</a><a href="#tutorial-nutrition">营养分类</a><a href="#sop-references">Reference</a></nav>
<section class="recipe-synthesis"><p class="eyebrow">WHY THIS METHOD</p><h2>${esc(sop.synthesis?.title || "把原方整理成可重复的家庭操作")}</h2><p>${explain(sop.variant)}</p>${sop.synthesis ? `<ul>${sop.synthesis.points.map((p) => `<li>${explain(p)}</li>`).join("")}</ul>` : ""}</section>
<section id="tutorial-start" class="tutorial-workbench"><div class="sop-section-head"><div><p class="eyebrow">FOLLOW THE CIRCUIT</p><h2>一步一步，看见变化</h2></div><p class="tutorial-progress" data-tutorial-progress>0 / ${sop.steps.length} 步完成</p></div><p class="tutorial-scope" data-step-base-note>${sop.scaleMode === "fixed" ? "步骤采用本页香料包固定配方；" : "步骤与配方按两人基准；"}时间是参考，完成标准优先。</p><div class="circuit-strip" role="tablist" aria-label="烹饪步骤">${stations}</div><div class="tutorial-stage">${lessons}</div><div class="tutorial-controls"><button type="button" class="outline-button" data-tutorial-prev>← 上一步</button><span data-tutorial-position>1 / ${sop.steps.length}</span><button type="button" class="button" data-tutorial-next>下一步 →</button></div><details class="full-html-flow"><summary>展开整道菜的食材支路 <span aria-hidden="true">＋</span></summary><div class="html-lanes">${lane}<div class="html-merge"><span class="circuit-dot" aria-hidden="true"></span><h3>合锅 → 验收</h3><ul>${sop.finish.map((t) => `<li>${explain(t)}</li>`).join("")}</ul></div></div></details></section>
<section class="sop-section" id="tutorial-prep"><div class="sop-section-head"><div><p class="eyebrow">PREP & MEASURE</p><h2>食材和切配规格</h2></div>${servingsControl({ fixed: sop.scaleMode === "fixed" })}</div><div class="tutorial-prep-layout"><section class="sop-ingredients-panel"><h3>食材清单</h3><p class="sop-scale-note">${esc(sop.scaleNote)}</p>${ingredients}<div class="sop-equipment"><strong>工具</strong><p>${sop.equipment.map(esc).join(" · ")}</p></div></section><div class="html-prep-grid">${prep}</div></div><div class="tutorial-storage"><h3>保存与复热</h3><p>${explain(sop.storage)}</p></div></section>
${renderNutrition(nutrition, { title: "这道菜的营养来源", id: "tutorial-nutrition" })}
<section class="sop-section references-section" id="sop-references"><p class="eyebrow">REFERENCE / SOURCE NOTES</p><h2>参考与取舍</h2><p>步骤已在站内汇总；外链用于核对原方与来源。评分与收藏等数字属于原菜谱核对时的快照；主参考核对日期为 ${esc(r.source.checked || "未标注")}。热度不等于营养或安全认证。</p><ol>${refs.map((ref) => `<li${ref.id ? ` id="${ref.id}"` : ""}><span>${esc(ref.type)}</span>${ext(ref.url, ref.title)}${ref.popularity ? `<small class="reference-popularity">${esc(ref.popularity)}</small>` : ""}</li>`).join("")}</ol><p>本站家庭复做版本尚未经厨房实测。切配图为网页示意，不按比例。</p></section>${glossaryPayload()}<script type="application/json" data-tutorial-data>${JSON.stringify({ id: r.id, steps: sop.steps.map((st) => ({ title: st.title, heat: st.heat, time: st.time })), count: sop.steps.length }).replace(/</g, "\u003c")}</script></article>`;
}
