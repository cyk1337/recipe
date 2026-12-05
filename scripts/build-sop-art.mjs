import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { prepDiagram, stepDiagram, masterStrip } from "./sop-art.mjs";
const root = resolve(import.meta.dirname, "..");
const renderer =
  process.env.RECIPE_FIGURE_RENDERER ||
  "/Users/bytedance/Documents/code/dev/vendor/aris/skills/figure-spec/scripts/figure_renderer.py";
const wrapLabel = (text) => {
  let lines = [],
    line = "",
    width = 0;
  for (const c of text.replaceAll(" → ", "\n")) {
    if (c === "\n") {
      if (line) lines.push(line);
      line = "";
      width = 0;
      continue;
    }
    const add = c.charCodeAt(0) > 0x2e80 ? 1 : 0.55;
    if (width + add > 12) {
      lines.push(line);
      line = "";
      width = 0;
    }
    line += c;
    width += add;
  }
  if (line) lines.push(line);
  return lines.join("\n");
};
const recipes = JSON.parse(
  await readFile(resolve(root, "data/recipes.json"), "utf8"),
);
await mkdir(resolve(root, "figures/specs"), { recursive: true });
await mkdir(resolve(root, "site/sop"), { recursive: true });
for (const r of recipes) {
  const sop = JSON.parse(
    await readFile(resolve(root, `data/sop/${r.id}.json`), "utf8"),
  );
  const spec = {
    title: r.title + " 料理操作总图",
    canvas: { width: 1600, height: 1100 },
    style: {
      font_family: "PingFang SC, Microsoft YaHei, sans-serif",
      font_size: 19,
      bg_color: "#f4f7ef",
      palette: ["#41666c", "#8b9670", "#ad7954"],
    },
    nodes: [],
    edges: [],
    labels: [],
  };
  spec.labels.push(
    {
      text: r.title + " / COOKING BLUEPRINT",
      x: 55,
      y: 58,
      font_size: 32,
      color: "#254e59",
      anchor: "start",
    },
    {
      text: `SOP ${sop.version}  ·  两人复做基准  ·  示意图不按比例`,
      x: 55,
      y: 91,
      font_size: 15,
      color: "#6f898a",
      anchor: "start",
    },
  );
  const xs = [185, 530, 875];
  sop.lanes.forEach((lane, row) => {
    const y = 205 + row * 235;
    spec.labels.push({
      text: lane.name,
      x: 55,
      y: y - 75,
      font_size: 17,
      color: "#45676b",
      anchor: "start",
    });
    const vals = [lane.input, lane.prep, lane.cook];
    vals.forEach((text, col) =>
      spec.nodes.push({
        id: `lane${row}-${col}`,
        label: wrapLabel(text),
        x: xs[col],
        y,
        width: col === 2 ? 290 : 265,
        height: 100,
        shape: "rect",
        fill: "#fbfcf7",
        stroke: "#819d9d",
        text_color: "#31545b",
        font_size: 20,
      }),
    );
    spec.edges.push(
      {
        from: `lane${row}-0`,
        to: `lane${row}-1`,
        color: "#799293",
        thickness: 2,
      },
      {
        from: `lane${row}-1`,
        to: `lane${row}-2`,
        color: "#799293",
        thickness: 2,
      },
    );
  });
  const joins = {
    "beef-eggs": 4,
    "pepper-pork": 5,
    "garlic-lettuce": 4,
    "king-oyster": 5,
    "di-san-xian": 5,
    "song-fa-bak-kut-teh": 3,
    "garlic-ribs": 5,
    "pepper-chicken": 5,
    "stir-fried-carrot": 4,
    "dry-fried-spicy-pork": 5,
  };
  const joinStep = joins[r.id];
  spec.nodes.push({
    id: "merge",
    label:
      "合流 / STEP 0" +
      joinStep +
      "\n" +
      sop.steps[joinStep - 1].title.replace("，", "\n"),
    x: 1350,
    y: 320,
    width: 350,
    height: 145,
    shape: "rounded",
    fill: "#e7ecdc",
    stroke: "#5c7b6c",
    font_size: 24,
    text_color: "#35564b",
  });
  for (const [id, x, y] of [
    ["p0", 1100, 205],
    ["p1", 1100, 440],
    ["join", 1100, 320],
  ])
    spec.nodes.push({
      id,
      label: "",
      x,
      y,
      width: 7,
      height: 7,
      shape: "circle",
      fill: "#6b8b83",
      stroke: "#6b8b83",
    });
  spec.edges.push(
    { from: "lane0-2", to: "p0", color: "#6b8b83", thickness: 2 },
    { from: "p0", to: "join", color: "#6b8b83", thickness: 2 },
    { from: "lane1-2", to: "p1", color: "#6b8b83", thickness: 2 },
    { from: "p1", to: "join", color: "#6b8b83", thickness: 2 },
    { from: "join", to: "merge", color: "#6b8b83", thickness: 2 },
  );
  spec.nodes.push({
    id: "check",
    label:
      "验收\n" +
      {
        "beef-eggs": "无流动蛋液\n中心 74°C",
        "pepper-pork": "肉片熟透\n椒软而成形",
        "garlic-lettuce": "叶软梗脆\n蒜酱不焦苦",
        "king-oyster": "肉末 ≥71°C\n菇片熟透有弹性",
        "di-san-xian": "土豆无硬芯\n茄软成形、薄芡",
        "song-fa-bak-kut-teh": "微沸约 50 分钟\n软烂后取香料袋",
        "garlic-ribs": "厚肉处 ≥74°C\n蒜香不焦苦",
        "pepper-chicken": "厚鸡块 ≥74°C\n鲜椒略脆",
        "stir-fried-carrot": "叉子可插入\n蒜浅色、边浅金",
        "dry-fried-spicy-pork": "肉丝熟透干香\n不焦黑、不硬脆",
      }[r.id],
    x: 1350,
    y: 620,
    width: 350,
    height: 155,
    shape: "rounded",
    fill: "#ede7d5",
    stroke: "#a18c5c",
    font_size: 24,
    text_color: "#665d39",
  });
  spec.edges.push({
    from: "merge",
    to: "check",
    label: "完成再出锅",
    color: "#8e845f",
    thickness: 2,
  });
  spec.labels.push(
    {
      text: "PROCESS DETAIL / 工序与形态",
      x: 55,
      y: 785,
      font_size: 20,
      color: "#31545b",
      anchor: "start",
    },
    {
      text: "时间为参考，优先看完成标准；增加份量时分批做。",
      x: 55,
      y: 740,
      font_size: 16,
      color: "#6f898a",
      anchor: "start",
    },
  );
  const file = resolve(root, `figures/specs/${r.id}.json`);
  await writeFile(file, JSON.stringify(spec, null, 2));
  execFileSync("python3", [renderer, "validate", file], { stdio: "pipe" });
  const out = resolve(root, `site/sop/${r.id}-master.svg`);
  execFileSync("python3", [renderer, "render", file, "--output", out], {
    stdio: "pipe",
  });
  const svg = await readFile(out, "utf8");
  await writeFile(
    out,
    svg.replace("</svg>", masterStrip(sop, r.id) + "</svg>"),
  );
  for (let i = 0; i < sop.preps.length; i++)
    await writeFile(
      resolve(root, `site/sop/${r.id}-prep-${i + 1}.svg`),
      prepDiagram(sop.preps[i]),
    );
  for (let i = 0; i < sop.steps.length; i++)
    await writeFile(
      resolve(root, `site/sop/${r.id}-step-${i + 1}.svg`),
      stepDiagram(sop.steps[i], r.id, i),
    );
}
console.log(
  `Rendered ${recipes.length} FigureSpec master diagrams, preparation drawings and step-state diagrams.`,
);
