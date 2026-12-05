const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const ink = "#365e68",
  muted = "#718c91",
  accent = "#bb754c";
const path = (d, fill = "none", stroke = ink, w = 2) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const el = (x, y, rx, ry, fill = "none", stroke = ink) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const txt = (x, y, t, size = 14, color = ink, anchor = "middle") =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}" font-family="PingFang SC,Microsoft YaHei,sans-serif">${esc(t)}</text>`;
const at = (x, y, scale, shape, r = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${scale})">${shape}</g>`;
const hatch = `<pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="8" stroke="#91aaad" stroke-width="1"/></pattern>`;
const dims = (x1, y1, x2, y2, label) =>
  `<g stroke="${muted}" stroke-width="1" fill="none"><line x1="${x1}" y1="${y1 - 6}" x2="${x1}" y2="${y1 + 6}"/><line x1="${x2}" y1="${y2 - 6}" x2="${x2}" y2="${y2 + 6}"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/></g>${txt((x1 + x2) / 2, y1 - 7, label, 11, muted)}`;
const meat =
  path("M-45 -20Q-20 -43 30 -28L51 0L28 27L-39 23Z", "#f0ddd6") +
  path("M-30 -16L22 17M-18 -24L35 11M-39 -5L9 21", "none", "#bd8c7a", 1.4);
const slice =
  path("M-35 -10L24 -20L37 -4L-20 14Z", "#efdad1") +
  path("M-22 -7L-8 8M-10 -10L4 5M2 -13L16 1", "none", "#b37c68", 1.3);
const ribs =
  path("M-30 -20L30 -20L35 21L-24 28Z", "#e9d9c9") +
  path("M-15 -29L-7 -29L3 26L-5 29Z", "#fffaf0") +
  path("M9 -31L17 -31L27 20L19 25Z", "#fffaf0");
const pepper =
  path("M-39 -14Q-4 -42 34 -11Q51 7 17 14Q-2 23 -33 22Z", "#e3ebd8") +
  path("M-10 -26L-3 -43M-28 -9Q-2 -23 27 -10", "none", "#749568", 2);
const leaf =
  path(
    "M-3 47Q-42 31 -35 9Q-53 -14 -28 -24Q-19 -49 3 -31Q32 -46 30 -17Q51 -2 29 16Q36 39 -3 47Z",
    "#e2eddf",
  ) + path("M-3 44L1 -26M-2 8L-25 -10M-2 26L22 6", "none", "#779778", 1.6);
const carrot =
  path("M-19 -40Q0 -53 21 -39L7 44Q-2 60 -9 42Z", "#f0d6b6") +
  path(
    "M-11 -20L8 -24M-9 -4L12 -10M-3 16L10 11M0 -46L-10 -66M4 -46L17 -63",
    "none",
    "#b88754",
    1.6,
  );
const eggplant =
  path("M-8 -35Q-42 -17 -29 23Q-9 52 23 28Q46 2 10 -36Z", "#e3dfe9") +
  path("M-12 -33L-22 -46L-4 -44L2 -54L12 -40L24 -42L13 -27Z", "#dfe8d7");
const potato =
  path(
    "M-30 -25Q0 -47 31 -20Q47 6 25 28Q-8 44 -31 15Q-44 -7 -30 -25Z",
    "#ede4cc",
  ) +
  el(-13, -9, 2, 2, ink) +
  el(16, 9, 2, 2, ink);
const mushroom =
  path(
    "M-19 -31Q-30 -47 3 -48Q34 -45 22 -29L9 -23L17 40Q0 56 -16 39L-9 -23Z",
    "#eee5d8",
  ) + path("M-3 -26L-3 35M5 -25L8 35", "none", "#a89d8a", 1.4);
const garlic =
  path(
    "M-24 22Q-30 -4 -6 -24L1 -41L7 -23Q34 -7 23 23Q0 40 -24 22Z",
    "#f3eddb",
  ) + path("M0 -25Q-20 3 -8 30M6 -22Q23 9 10 31", "none", "#9d9d83", 1.4);
const egg = el(0, 0, 28, 37, "#f5ebd5") + el(0, 3, 10, 13, "#ead291");
const sauce =
  path("M-36 -9L-28 28Q0 46 29 28L36 -9Z", "#e4e4d3") +
  el(0, -9, 36, 12, "#d3bea0");
const mince = Array.from({ length: 20 }, (_, i) =>
  at(Math.sin(i * 8) * 38, Math.cos(i * 5) * 25, 0.14, meat, i * 17),
).join("");
const spicebag =
  path("M-25 -33L27 -33L23 31L-23 34Z", "#ebe8d6") +
  path("M-23 -24L24 -24M-11 -12L7 11M3 -10L-9 15", "none", "#9b9e82", 1.3);
const butter =
  path("M-34 -15L11 -29L37 -9L33 19L-8 33L-34 11Z", "#f4e7b6") +
  path("M-34 -15L-7 5L37 -9M-7 5L-8 33");
const glyphs = {
  beef: meat,
  pork: meat,
  chicken: meat,
  ribs,
  pepper,
  lettuce: leaf,
  carrot,
  eggplant,
  potato,
  mushroom,
  garlic,
  egg,
  sauce,
  mince,
  spicebag,
  butter,
  aromatics: garlic + at(36, 15, 0.5, leaf),
};
const pieces = (type, done = false) => {
  if (type === "leaves")
    return [-25, 12, 36]
      .map((x, i) => at(x, 3, 0.65, leaf, i * 30 - 25))
      .join("");
  if (type === "ribs")
    return [-29, 17].map((x, i) => at(x, 0, 0.65, ribs, i * 20)).join("");
  if (type === "chunks")
    return [
      [-29, -12],
      [3, -18],
      [29, 0],
      [-12, 19],
    ]
      .map(([x, y], i) => at(x, y, 0.38, potato, i * 35))
      .join("");
  if (type === "pepper")
    return [-25, 4, 31]
      .map((x, i) => at(x, i % 2 ? 18 : -7, 0.55, pepper, i * 45))
      .join("");
  if (type === "mince") return mince;
  if (type === "mushroom")
    return [-31, -9, 13, 34]
      .map((x, i) => at(x, i % 2 ? 4 : -4, 0.6, mushroom, i * 16 - 15))
      .join("");
  if (type === "batons")
    return Array.from({ length: 5 }, (_, i) =>
      path(
        `M${-38 + i * 16} -29L${-28 + i * 16} -32L${-20 + i * 16} 31L${-29 + i * 16} 34Z`,
        done ? "#dbac72" : "#f0d6b6",
        done ? "#98704b" : ink,
        1.6,
      ),
    ).join("");
  if (type === "strips")
    return Array.from({ length: 7 }, (_, i) =>
      path(
        `M${-45 + i * 13} -28L${-39 + i * 13} -30L${-20 + i * 13} 26L${-26 + i * 13} 29Z`,
        done ? "#c59173" : "#efd5cb",
        done ? "#93664f" : ink,
        1.4,
      ),
    ).join("");
  if (type === "diced")
    return Array.from({ length: 6 }, (_, i) =>
      at(
        -27 + (i % 3) * 28,
        -14 + Math.floor(i / 3) * 29,
        1,
        path(
          "M-11 -10L7 -14L14 -6L11 10L-9 13L-15 4Z",
          done ? "#c59370" : "#efd6cb",
          ink,
          1.6,
        ) + path("M-11 -10L-2 0L14 -6M-2 0L-1 11", "none", "#c5a494", 1),
        i * 8,
      ),
    ).join("");
  return [
    [-18, -12],
    [12, 6],
    [-10, 23],
  ]
    .map(([x, y], i) => at(x, y, 0.85, slice, i * 13))
    .join("");
};
const pan = (food, covered = false) =>
  el(0, 10, 72, 39, "#eef1ea") +
  path("M-68 12Q-55 66 0 63Q58 62 69 12", "none", ink, 2) +
  path("M68 5L104 -10L110 -1L74 16", "#e6eae0") +
  at(0, 5, 0.9, food) +
  (covered
    ? path("M-74 1Q0 -54 74 1Z", "#e8efe8") + el(0, -26, 12, 5, "#e8efe8")
    : "");
const steam = path(
  "M-32 -45Q-44 -61 -31 -73M0 -47Q-12 -61 1 -77M31 -46Q20 -60 33 -75",
  "none",
  "#88a5ab",
  1.8,
);
const flame = path(
  "M-40 82Q-51 65 -39 54Q-43 68 -34 74M-6 85Q-18 64 -4 52Q-9 69 3 77M29 82Q19 66 33 54Q27 71 39 78",
  "none",
  accent,
  2,
);
const bowl = (food) =>
  el(0, 0, 64, 24, "#f6f7ef") +
  path("M-63 0Q-54 64 0 67Q52 63 64 0", "none", ink, 2) +
  at(0, -1, 0.8, food);
function finishedType(id) {
  if (id.includes("carrot")) return "batons";
  if (id.includes("ribs") || id.includes("bak-kut")) return "ribs";
  if (id.includes("chicken")) return "diced";
  if (id.includes("oyster")) return "mushroom";
  if (id.includes("lettuce")) return "leaves";
  if (id.includes("spicy")) return "strips";
  if (id === "di-san-xian") return "chunks";
  return "slices";
}
export function schematic(shape, id) {
  const ft = finishedType(id),
    food =
      id === "beef-eggs"
        ? path(
            "M-51 2Q-41 -26 -17 -14Q4 -38 18 -12Q48 -21 53 3Q62 24 33 27Q2 45 -22 22Q-53 35 -51 2Z",
            "#eadb9c",
          ) + at(0, 0, 0.8, pieces("slices", true))
        : pieces(ft, true);
  if (shape === "slices")
    return pieces("slices") + dims(-49, 56, 49, 56, "2–3 mm");
  if (shape === "strips")
    return pieces("strips") + dims(-45, 58, 45, 58, "5 cm × 3 mm");
  if (shape === "carrot-batons")
    return pieces("batons") + dims(-45, 61, 44, 61, "4–5 cm × 8 mm");
  if (shape === "chicken-cubes")
    return pieces("diced") + dims(-44, 55, 46, 55, "2 cm");
  if (shape === "ribs-cut")
    return pieces("ribs") + dims(-47, 55, 47, 55, "3–4 cm");
  if (shape === "veg-chunks")
    return (
      at(-33, 0, 0.57, potato) +
      at(26, -8, 0.56, eggplant) +
      at(13, 31, 0.5, pepper) +
      dims(-50, 62, 52, 62, "2–3 cm")
    );
  if (shape === "mushroom-slices")
    return pieces("mushroom") + dims(-49, 58, 49, 58, "3–4 mm");
  if (shape === "leaves")
    return pieces("leaves") + dims(-49, 64, 49, 64, "6–8 cm");
  if (shape === "marinate")
    return (
      bowl(pieces(ft)) +
      path(
        "M-37 -52Q4 -80 35 -44M35 -44L21 -49M35 -44L32 -59",
        "none",
        accent,
        2,
      ) +
      txt(0, 99, "冷藏 / 分碗", 12, muted)
    );
  if (shape === "sauce")
    return (
      at(-42, 0, 0.6, sauce) + at(27, 0, 0.6, sauce) + at(0, -46, 0.5, garlic)
    );
  if (shape === "steam" || shape === "blanch")
    return (
      bowl(food) +
      steam +
      path("M-49 15Q0 0 49 15", "none", "#9cb9c1", 2) +
      txt(0, 99, shape === "steam" ? "蒸汽预熟" : "沸水 → 沥干", 12, muted)
    );
  if (shape === "oven" || shape === "oven-covered")
    return `<rect x="-75" y="-51" width="150" height="116" rx="5" fill="#eef2ec" stroke="${ink}" stroke-width="2"/><rect x="-61" y="-23" width="122" height="75" rx="3" fill="none" stroke="${ink}"/>${el(-50, -37, 5, 5)}${el(-32, -37, 5, 5)}${at(0, 15, 0.58, pieces("ribs", true))}${shape === "oven-covered" ? path("M-51 6Q0 -12 52 6L48 18L-49 18Z", "#d9e6e4") : ""}${txt(0, 92, shape === "oven-covered" ? "190°C / 加盖" : "210°C / 揭盖", 12, muted)}`;
  if (shape === "pot" || shape === "ribs-pot" || shape === "simmer")
    return (
      path("M-61 -10L-53 57Q0 76 54 57L62 -10", "#ecf1e9") +
      el(0, -10, 62, 22, "#e4eddf") +
      at(
        0,
        -9,
        0.67,
        shape === "pot"
          ? spicebag + at(39, 0, 0.5, garlic)
          : pieces("ribs", true),
      ) +
      steam +
      path("M-62 2L-79 3L-79 22L-58 25M62 2L78 3L78 23L60 24") +
      txt(0, 104, shape === "simmer" ? "微沸 / 小泡" : "汤底支路", 12, muted)
    );
  if (shape === "bowl")
    return bowl(food) + steam + txt(0, 99, "验收后盛汤", 12, muted);
  if (shape === "plate")
    return (
      el(0, 10, 77, 49, "#f8f8ef") +
      el(0, 10, 66, 39) +
      at(0, 0, 0.95, food) +
      (id === "king-oyster" ? at(0, 7, 0.85, mince) : "") +
      (id === "pepper-pork" || id === "pepper-chicken"
        ? at(-24, 0, 0.45, pepper) + at(27, 20, 0.4, pepper)
        : "") +
      (id === "di-san-xian"
        ? at(-28, 0, 0.48, eggplant) + at(28, 16, 0.4, pepper)
        : "") +
      txt(0, 93, "验收后出锅", 12, muted)
    );
  if (shape === "fold")
    return (
      pan(
        path("M-46 0Q-14 -25 12 -2Q42 -11 49 13Q9 37 -33 26Z", "#efe0a1") +
          path("M-30 9Q0 -5 29 15", "none", "#a89658", 2),
      ) +
      flame +
      path("M-56 -38L36 -38M36 -38L24 -47M36 -38L24 -29", "none", accent, 2)
    );
  let kind = ft;
  if (shape === "pepper-pan") kind = "pepper";
  if (shape === "mince-pan") kind = "mince";
  if (shape === "leaf-pan") kind = "leaves";
  if (shape === "mushroom-pan") kind = "mushroom";
  if (shape === "strips-pan") kind = "strips";
  if (shape === "chicken-pan") kind = "diced";
  let filling = pieces(kind, true);
  if (
    shape === "aromatics-pan" ||
    shape === "chili-pan" ||
    shape === "garlic-pan"
  )
    filling = at(-10, -2, 0.45, garlic) + at(24, 15, 0.38, pepper);
  return (
    pan(filling, shape === "covered-pan") +
    flame +
    (shape === "covered-pan" ? steam : "")
  );
}
function frame(w, h, title, content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"><defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#d8e4df" stroke-width=".6"/></pattern>${hatch}</defs><rect width="${w}" height="${h}" fill="#f4f7ef"/><rect width="${w}" height="${h}" fill="url(#grid)"/>${content}</svg>`;
}
export function prepDiagram(p) {
  const raw = glyphs[p.glyph] || garlic;
  const prepared = {
    beef: "slices",
    pork: p.cut.includes("薄片") ? "slices" : "strips",
    chicken: "diced",
    ribs: "ribs",
    pepper: "pepper",
    lettuce: "leaves",
    carrot: "batons",
    eggplant: "chunks",
    potato: "chunks",
    mushroom: "mushroom",
    mince: "mince",
  }[p.glyph];
  const cooked = prepared
    ? pieces(prepared)
    : p.glyph === "egg"
      ? sauce
      : p.glyph === "spicebag"
        ? spicebag
        : p.glyph === "sauce"
          ? sauce
          : p.glyph === "butter"
            ? at(-12, 0, 0.7, butter) + at(32, 0, 0.5, sauce)
            : at(0, 0, 0.55, garlic) + at(25, 15, 0.35, garlic);
  return frame(
    400,
    230,
    p.name + "切配示意",
    `${txt(22, 27, "PREP / " + p.name, 12, muted, "start")}${at(91, 106, 0.85, raw)}${path("M154 108H225M225 108L216 102M225 108L216 114", "none", accent, 1.8)}${at(298, 105, 0.8, cooked)}${txt(91, 199, "原料", 12, muted)}${txt(295, 199, "切配 / 分份", 12, muted)}`,
  );
}
export function stepDiagram(step, id, index) {
  return frame(
    520,
    300,
    step.title + "状态变化",
    `${txt(25, 29, String(index + 1).padStart(2, "0") + " / " + step.heat, 12, muted, "start")}${at(254, 129, 1, schematic(step.shape, id))}${txt(24, 274, step.before + "  →  " + step.after, 14, ink, "start")}`,
  );
}
export function masterStrip(sop, id) {
  return sop.steps
    .map(
      (step, i) =>
        at(150 + i * 320, 900, 0.75, schematic(step.shape, id)) +
        txt(
          150 + i * 320,
          1020,
          String(i + 1).padStart(2, "0") + " " + step.title,
          15,
        ) +
        txt(150 + i * 320, 1049, step.time, 12, muted),
    )
    .join("");
}
