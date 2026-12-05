import { esc, titleOverlay, servingsControl } from "./presentation.mjs";
const external = (u, text) =>
  `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(text)} ↗</a>`;
export function renderSop(r, sop, { prefix = "../../" } = {}) {
  const photo = r.photoSource || r.source;
  const refs = [
    ...sop.references,
    { title: "图片出处", url: photo.url, type: "成品图片" },
  ];
  const prepCards = sop.preps
    .map(
      (p, i) =>
        `<article class="prep-drawing-card"><div class="prep-drawing"><img src="${prefix}sop/${r.id}-prep-${i + 1}.svg" alt="${esc(p.name)}：${esc(p.cut)}" width="400" height="230" loading="lazy"></div><div><span class="blueprint-code">P${i + 1} / CUT SPEC</span><h3>${esc(p.name)}</h3><p class="cut-spec">${esc(p.cut)}</p><p>${esc(p.why)}</p></div></article>`,
    )
    .join("");
  const ingredients = r.ingredients
    .map(
      (i, index) =>
        `<label class="sop-ingredient"><input type="checkbox" data-check="sop-${r.id}-ingredient-${index}"><span>${esc(i.name)}</span><b data-amount="${i.amount}" data-unit="${esc(i.unit)}">${i.amount} ${esc(i.unit)}</b></label>`,
    )
    .join("");
  const steps = sop.steps
    .map(
      (st, i) =>
        `<article class="sop-step" id="sop-step-${i + 1}"><div class="sop-step-drawing"><img src="${prefix}sop/${r.id}-step-${i + 1}.svg" width="520" height="300" alt="${esc(st.before)}经过${esc(st.title)}变为${esc(st.after)}" loading="lazy"><div class="shape-transition"><span>${esc(st.before)}</span><b aria-hidden="true">→</b><span>${esc(st.after)}</span></div></div><div class="sop-step-copy"><div class="sop-step-heading"><span class="sop-step-number">${String(i + 1).padStart(2, "0")}</span><div><h3>${esc(st.title)}</h3><div class="sop-step-metrics"><span>${esc(st.time)}</span><span>${esc(st.heat)}</span></div></div></div><p class="step-operation">${esc(st.detail)}</p><div class="step-checkpoint"><strong>完成标准</strong><p>${esc(st.check)}</p></div><details class="step-rescue"><summary>不对劲时怎么调整 <span aria-hidden="true">＋</span></summary><p>${esc(st.fix)}</p></details><label class="sop-completed"><input type="checkbox" data-step-check="${r.id}-${i + 1}"><span>这一步完成</span></label></div></article>`,
    )
    .join("");
  return `<article class="sop-recipe" data-sop-id="${r.id}"><a class="back" href="${prefix}collection/">← 菜谱档案</a><header class="sop-hero"><div><p class="eyebrow">COOKING BLUEPRINT / ${esc(r.category)}</p><h1>${esc(r.title)}</h1><p class="sop-intro">${esc(r.cardSummary || r.blurb)}</p><dl class="sop-facts"><div><dt>备料</dt><dd>${sop.prepTime}<small> min</small></dd></div><div><dt>烹饪</dt><dd>${sop.cookTime}<small> min</small></dd></div><div><dt>复做基准</dt><dd>${r.id === "song-fa-bak-kut-teh" ? "1–2" : "2"}<small> 人</small></dd></div></dl><p class="sop-version">SOP ${sop.version} · 家庭复做版</p></div><figure><div class="sop-cover editorial-cover${photo.fit === "contain" ? " sop-cover-contain" : ""}"><img src="${prefix}photos/${r.photo || r.id + ".webp"}" alt="${esc(r.title)}成品参考" width="900" height="650" decoding="async">${titleOverlay(r)}</div><figcaption><a href="#sop-references">图片出处</a></figcaption></figure></header>
<nav class="sop-jump" aria-label="料理操作导航"><a href="#sop-prep">备料与切配</a><a href="#sop-process">工序详解</a><a href="#sop-blueprint">完整总图</a><a href="#sop-references">Reference</a><button type="button" data-print>打印 SOP</button></nav>
<aside class="sop-scope"><span class="blueprint-code">METHOD NOTE</span><p>${esc(sop.variant)}</p></aside>
<section id="sop-prep" class="sop-section"><div class="sop-section-head"><div><p class="eyebrow">MISE EN PLACE</p><h2>先把形状与份量准备好</h2></div>${servingsControl({ fixed: sop.scaleMode === "fixed" })}</div><div class="sop-prep-layout"><section class="sop-ingredients-panel" aria-label="食材用量"><h3>食材清单</h3><p class="sop-scale-note" data-sop-scale-note>${esc(sop.scaleNote)}</p><div>${ingredients}</div><div class="sop-equipment"><strong>工具就位</strong><p>${sop.equipment.map(esc).join(" · ")}</p></div></section><div class="prep-drawing-grid">${prepCards}</div></div></section>
<section id="sop-process" class="sop-section"><div class="sop-section-head"><div><p class="eyebrow">PROCESS / STATE / CHECK</p><h2>每一步，看见变化再继续</h2></div><div class="sop-progress"><span data-sop-progress>0 / ${sop.steps.length} 步</span><button type="button" class="text-button" data-sop-reset>重置进度</button></div></div><p class="sop-time-note" data-step-base-note>步骤与图纸按${sop.scaleMode === "fixed" ? "官方 1–2 人" : "两人"}基准展示；时间是观察窗口，完成标准才是下一步的依据。</p><div class="sop-steps">${steps}</div><div class="sop-final-check"><div><p class="eyebrow">PASS / SERVE</p><h3>出锅验收</h3><ul>${sop.finish.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div><div><p class="eyebrow">SAVE / REHEAT</p><h3>保存与复热</h3><p>${esc(sop.storage)}</p></div></div></section>
<section id="sop-blueprint" class="sop-section"><div class="sop-section-head"><div><p class="eyebrow">FULL PROCESS MAP</p><h2>一张图，看懂整道菜</h2></div><button type="button" class="outline-button" data-blueprint-open>放大总图 ↗</button></div><div class="sop-map-preview"><img src="${prefix}sop/${r.id}-master.svg" alt="${esc(r.title)}完整料理流程：两条食材支路经切配与加热后合流，并进行出锅验收" width="1600" height="1100" loading="lazy"></div><div class="blueprint-tools"><a href="${prefix}sop/${r.id}-master.svg" download="${r.id}-cooking-blueprint.svg">下载矢量总图 ↓</a><span>尺寸示意 · 不按比例 · 文字 SOP 为完整操作依据</span></div><details class="sop-troubleshooting"><summary>复做时最值得留意的细节 <span aria-hidden="true">＋</span></summary><ul>${sop.troubles.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></details></section>
<section id="sop-references" class="sop-section references-section"><p class="eyebrow">REFERENCE</p><h2>参考与来源</h2><p>本站已整理可独立阅读的步骤与图纸。原链接用于核对来源；用量调整与补充细节在方法说明中标明。</p><ol>${refs.map((ref) => `<li><span>${esc(ref.type)}</span>${external(ref.url, ref.title)}</li>`).join("")}</ol><p class="reference-footnote">配图是参考成品，原创切配图与流程图为示意。图中文字为本站排版，原图水印保留。</p></section>
<dialog class="blueprint-dialog" data-blueprint-dialog aria-labelledby="blueprint-dialog-title"><header><h2 id="blueprint-dialog-title">${esc(r.title)} · 完整操作图</h2><div><button type="button" data-blueprint-zoom="out" aria-label="缩小总图">−</button><output data-blueprint-percent>100%</output><button type="button" data-blueprint-zoom="in" aria-label="放大总图">＋</button><button type="button" data-blueprint-close aria-label="关闭总图">×</button></div></header><div class="blueprint-canvas" tabindex="0" aria-label="可滚动查看料理总图"><img data-blueprint-image src="${prefix}sop/${r.id}-master.svg" alt="${esc(r.title)}完整操作总图" width="1600" height="1100"></div></dialog></article>`;
}
