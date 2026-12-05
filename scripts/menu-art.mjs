const colors = {
  "beef-eggs": "#eee3c9",
  "pepper-pork": "#eadfd2",
  "garlic-lettuce": "#e3e9d9",
  "king-oyster": "#eae1d2",
};
const ellipse = (cx, cy, rx, ry, fill, extra = "") =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const path = (d, fill, stroke = "#5a513b", width = 1.6) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
const at = (x, y, r, s, shape) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${shape}</g>`;
const egg =
  path(
    "M-46 3Q-40 -28 -18 -15Q-1 -38 14 -15Q45 -30 42 -4Q64 18 31 25Q7 44 -11 22Q-45 39 -46 3Z",
    "#f0bd52",
    "#b78a37",
  ) + path("M-29 6Q-8 -3 8 7T33 5M-10 22Q3 10 27 22", "none", "#ffe19c", 3);
const beef =
  path(
    "M-28 -8Q-20 -24 1 -16L30 -6Q37 10 12 19L-17 14Z",
    "#9b5840",
    "#73442f",
  ) + path("M-15 -10L11 6M-5 -13L22 2M-22 -2L4 12", "none", "#c9906b", 2);
const pepper =
  path(
    "M-36 -8Q-13 -28 20 -7L36 3Q2 -4 -14 20Q-27 18 -36 -8Z",
    "#608247",
    "#3e603a",
  ) + path("M-25 -5Q-1 -16 24 1", "none", "#aec480", 3);
const leaf =
  path(
    "M-9 44Q-39 24 -39 -2Q-55 -28 -25 -34Q-17 -59 3 -38Q31 -53 32 -24Q56 -8 30 13Q36 32 9 42Z",
    "#87a35f",
    "#597840",
  ) +
  path(
    "M0 42L-3 -29M-1 14L-26 -8M-2 -1L20 -23M-1 26L22 8",
    "none",
    "#d2dfa5",
    2.5,
  );
const mushroom =
  path(
    "M-8 -46Q-28 -47 -23 -32L-14 -23Q-12 -2 -16 37Q0 53 12 35L8 -22Q28 -30 17 -42Z",
    "#c29869",
    "#9a714b",
  ) + path("M-5 -22L-3 32M3 -27L4 31", "none", "#eed5aa", 2);
export function dish(key) {
  let food = "";
  if (key === "beef-eggs") {
    food = [
      [-43, -15, -15, 0.9],
      [10, -36, 16, 0.9],
      [50, -4, 42, 0.8],
      [-15, 27, -14, 1],
      [38, 35, 15, 0.76],
    ]
      .map((p) => at(...p, egg))
      .join("");
    food += [
      [-39, -22, -20, 0.8],
      [30, -24, 30, 0.8],
      [4, 6, -5, 0.9],
      [-28, 35, 15, 0.65],
      [46, 24, -20, 0.7],
    ]
      .map((p) => at(...p, beef))
      .join("");
  }
  if (key === "pepper-pork") {
    food = [
      [-42, -30, 35, 0.86],
      [13, -37, -23, 1],
      [46, -9, 42, 1],
      [-28, 5, -24, 1],
      [12, 29, 12, 0.95],
      [-37, 40, -2, 0.78],
    ]
      .map((p) => at(...p, beef))
      .join("");
    food += [
      [-48, -13, 42, 1],
      [10, -37, -20, 0.9],
      [42, 5, -60, 1],
      [-11, 7, -21, 1],
      [-8, 46, 12, 0.85],
      [39, 43, -18, 0.8],
    ]
      .map((p) => at(...p, pepper))
      .join("");
  }
  if (key === "garlic-lettuce")
    food = [
      [-44, -14, -38, 0.8],
      [4, -31, 1, 0.85],
      [44, -12, 50, 0.9],
      [-33, 26, -28, 0.9],
      [16, 21, 22, 0.86],
      [54, 35, 44, 0.65],
    ]
      .map((p) => at(...p, leaf))
      .join("");
  if (key === "king-oyster")
    food = [
      [-50, -16, -48, 0.85],
      [-28, -32, -28, 0.82],
      [6, -28, 15, 0.95],
      [33, -16, 32, 0.9],
      [-26, 17, -38, 0.95],
      [14, 18, 44, 0.95],
      [48, 27, 32, 0.7],
      [0, 39, 73, 0.72],
    ]
      .map((p) => at(...p, mushroom))
      .join("");
  if (key === "king-oyster") {
    food += Array.from({ length: 22 }, (_, i) =>
      at(
        Math.sin(i * 7) * 70,
        Math.cos(i * 5) * 43,
        i * 17,
        0.11 + (i % 3) * 0.025,
        beef,
      ),
    ).join("");
  }
  const seeds = Array.from({ length: 13 }, (_, i) =>
    at(
      Math.sin(i * 7) * 64,
      Math.cos(i * 4) * 42,
      i * 31,
      1,
      ellipse(0, 0, 3.5, 1.5, key === "garlic-lettuce" ? "#f9e9b0" : "#4e7445"),
    ),
  ).join("");
  return (
    ellipse(4, 9, 105, 83, "#534830", 'opacity=".1"') +
    ellipse(0, 0, 106, 82, "#fffdf5", 'stroke="#cfc6ad" stroke-width="1.6"') +
    ellipse(0, 0, 95, 71, "none", 'stroke="#ded6bc" stroke-width="1.4"') +
    food +
    seeds
  );
}
export function recipeArt(key) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440"><rect width="640" height="440" fill="${colors[key]}"/><path d="M0 325L220 85L425 440" fill="#ffffff" opacity=".18"/><g transform="translate(323 217) scale(2.2)">${dish(key)}</g><path d="M563 44L550 355M577 44L565 355" stroke="#8e6e4c" stroke-width="6" stroke-linecap="round"/></svg>`;
}
export function tableArt() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 490" role="img" aria-labelledby="title desc"><title id="title">本周三菜一饭手绘餐桌</title><desc id="desc">小盘滑蛋牛肉、小盘辣椒炒肉、大盘生菜和杂粮饭，蔬菜给足，肉分小盘。</desc><rect width="640" height="490" rx="24" fill="#eee9d9"/><path d="M0 345L233 71L532 490H0" fill="#f6f3e8"/><path d="M0 361L246 75M0 391L263 87M21 409L280 96" stroke="#d8d9bd" stroke-width="2"/><g transform="translate(207 178) rotate(-17) scale(1.28)">${dish("beef-eggs")}</g><g transform="translate(440 189) rotate(13) scale(.95)">${dish("pepper-pork")}</g><g transform="translate(340 358) rotate(-8) scale(1.26)">${dish("garlic-lettuce")}</g><g transform="translate(105 365)">${ellipse(0, 5, 51, 43, "#e0d6b7")}${ellipse(0, -3, 49, 37, "#fffdf5", 'stroke="#cfc6ad"')}${ellipse(0, -6, 41, 29, "#e4d5b3")}${Array.from({ length: 46 }, (_, i) => ellipse(Math.sin(i * 9) * Math.sqrt(i / 46) * 38, Math.cos(i * 9) * Math.sqrt(i / 46) * 26 - 6, 3, 1.7, i % 3 ? "#faf0d8" : "#b99571")).join("")}</g><path d="M570 258L547 446M585 260L562 449" stroke="#887454" stroke-width="5" stroke-linecap="round"/><g fill="#5a6748" font-family="'Kaiti SC','STKaiti',serif" font-size="22"><text x="353" y="66" transform="rotate(5 353 66)">肉，分小盘</text><text x="438" y="466" transform="rotate(-6 438 466)">菜，多一点</text><text x="44" y="433" font-size="18">别忘了主食</text></g><path d="M430 77Q479 85 485 113M482 105L485 115L473 112M451 430Q483 414 489 390M483 395L490 388L493 399" fill="none" stroke="#697c53" stroke-width="1.7" stroke-linecap="round"/></svg>`;
}
