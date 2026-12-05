import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeArt, artKeys } from './art.mjs';
import { firstPantryDate, pantryIssue } from './pantry.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const isoToday = new Intl.DateTimeFormat('sv-SE',{ timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit' }).format(new Date());
const [cutoff = isoToday, outDir = '_site'] = process.argv.slice(2);
const out = resolve(root, outDir);
if (!/^\d{4}-\d\d-\d\d$/.test(cutoff) || !Number.isFinite(Date.parse(cutoff)) || new Date(cutoff).toISOString().slice(0,10)!==cutoff) throw Error('Use YYYY-MM-DD as the publication date');
if (basename(out) !== '_site') throw Error('Output directory must be named _site');
const weeks = JSON.parse(await readFile(resolve(root,'data/weeks.json'),'utf8'));
const labels = new Set(['主菜','配菜','甜点','汤羹','主食','早餐']);
const knownRecipes = new Map();
const oneWeek = 7*86400000;
const nextSaturday = d => new Date(Date.parse(d)+oneWeek).toISOString().slice(0,10);
const queueEnd = nextSaturday(weeks.at(-1).date);
if (queueEnd < firstPantryDate) throw Error('Missing seed issues before '+firstPantryDate);
for (let date=queueEnd; date<=cutoff; date=nextSaturday(date)) weeks.push(pantryIssue(date));
const textOk = (s,limit) => typeof s === 'string' && s.trim().length && s.length <= limit;
const listOk = (xs,min,max,limit) => Array.isArray(xs) && xs.length >= min && xs.length <= max && xs.every(x=>textOk(x,limit));
let previous;
for (const w of weeks) {
  const day = new Date(w.date+'T00:00:00Z');
  if (!Number.isFinite(day.getTime()) || w.date !== day.toISOString().slice(0,10) || day.getUTCDay() !== 6) throw Error('Invalid or unordered Saturday: '+w.date);
  if (previous && day - Date.parse(previous) !== oneWeek) throw Error('Missing issue between '+previous+' and '+w.date);
  previous = w.date;
  if (!textOk(w.title,40) || !textOk(w.intro,200) || !Array.isArray(w.recipes) || w.recipes.length < 2 || w.recipes.length > 3) throw Error('Invalid issue: '+w.date);
  const issueRecipes = new Set();
  for (const r of w.recipes) {
    if (typeof r.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.id) || r.id.length>70 || issueRecipes.has(r.id)) throw Error('Invalid or duplicated recipe id: '+r.id);
    issueRecipes.add(r.id);
    const existing = knownRecipes.get(r.id);
    if (existing && JSON.stringify(r)!==JSON.stringify(existing)) throw Error('Conflicting recipe id: '+r.id);
    knownRecipes.set(r.id,r);
    if (!textOk(r.title,40) || !textOk(r.blurb,120) || !textOk(r.serves,20) || !textOk(r.tip,150) || !labels.has(r.category) || ![...artKeys,'plate'].includes(r.art) || !Number.isInteger(r.minutes) || r.minutes<5 || r.minutes>360 || !listOk(r.ingredients,2,20,90) || !listOk(r.steps,2,9,350)) throw Error('Invalid recipe: '+r.id);
  }
}

const live = weeks.filter(w=>w.date<=cutoff);
if (!live.length) throw Error('No issues due by '+cutoff);
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const zhDate = d => d.replace(/^(\d+)-(\d+)-(\d+)$/,(_,y,m,dd)=>`${y} 年 ${Number(m)} 月 ${Number(dd)} 日`);
const num = n => String(n).padStart(2,'0');
const url = 'https://cyk1337.github.io/recipe/';
const stamp = `<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="11.5" stroke="currentColor" stroke-width="1.7"/><circle cx="16" cy="16" r="7.8" stroke="currentColor" stroke-width="1.3"/><path d="M11 18c2-6 6-7 11-7-1 5-3 8-9 9m0 0 6-6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`;
const arrow = '<span aria-hidden="true">↗</span>';
const shell = ({title,description,prefix,path='',content}) => `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f8f2e8">
  <meta name="description" content="${esc(description)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url+path}">
  <title>${esc(title)}</title>
  <link rel="canonical" href="${url+path}">
  <link rel="icon" type="image/svg+xml" href="${prefix}icon.svg">
  <link rel="stylesheet" href="${prefix}style.css">
</head>
<body>
  <a class="skip" href="#content">跳到内容</a>
  <header class="mast wrap"><a class="brand" href="${prefix}" aria-label="周末上桌首页">${stamp}<span>周末上桌<small>THE WEEKEND TABLE</small></span></a>
  <nav aria-label="站点导航"><a href="${prefix}">最新一期</a><a href="${prefix}#archive">往期菜单</a></nav></header>
  <main class="wrap" id="content">${content}</main>
  <footer class="footer wrap"><div><strong>周末上桌</strong><span>一周两三道，慢慢做。</span></div><a href="https://github.com/cyk1337/recipe">GitHub ${arrow}</a></footer>
</body></html>`;
const details = r => `<ul class="meta" aria-label="食谱概览"><li>${r.category}</li><li>${r.minutes} 分钟</li><li>${esc(r.serves)}</li></ul>`;
const imagePath = r => r.art==='plate' ? 'icon.svg' : `art/${r.art}.svg`;
const accents = {主菜:'brick',配菜:'green',主食:'ochre',汤羹:'blue',甜点:'plum',早餐:'ochre'};
const foodImage = (r,prefix) => r.art==='plate' ? `<div class="food-art food-mark ${accents[r.category]}" aria-hidden="true">${stamp}<small>THE WEEKEND TABLE</small></div>` : `<img class="food-art" src="${prefix+imagePath(r)}" alt="" width="640" height="360" decoding="async">`;
const card = (r,i,prefix) => `<article class="card">
    <a class="card-link" href="${prefix}recipes/${r.id}/">
      <div class="card-cover">${foodImage(r,prefix)}<span class="card-num" aria-hidden="true">${num(i+1)}</span></div>
      <div class="card-body"><h3>${esc(r.title)}</h3><p>${esc(r.blurb)}</p>${details(r)}<span class="card-cta">看做法 ${arrow}</span></div>
    </a>
  </article>`;
const numbered = live.map((w,i)=>({...w,issue:i+1}));
const latest = numbered.at(-1);
const hero = w => `<section class="hero" aria-labelledby="hero-title">
  <div class="hero-copy"><p class="kicker"><span>第 ${num(w.issue)} 期</span><time datetime="${w.date}">${zhDate(w.date)}</time></p>
    <h1 id="hero-title">${esc(w.title)}</h1><p class="subtitle">${esc(w.intro)}</p><a class="button" href="#menu">看看菜单 <span aria-hidden="true">↓</span></a></div>
  <div class="hero-art" aria-hidden="true">${stamp}<span>WEEKEND<br>MENU</span><i>· ${num(w.issue)} ·</i></div>
</section>`;
const displayMenu = (w,prefix,isHome) => `<section class="menu" id="menu" aria-labelledby="menu-title">
  <div class="section-head"><div><p class="eyebrow">ON THE TABLE</p><h2 id="menu-title">${isHome?'这周做什么':'本期菜单'}</h2></div><p>${w.recipes.length} 道食谱</p></div>
  <div class="cards">${w.recipes.map((r,i)=>card(r,i,prefix)).join('')}</div>
</section>`;
const archive = `<section class="archive" id="archive" aria-labelledby="archive-title"><div class="section-head">
  <div><p class="eyebrow">THE RECIPE BOX</p><h2 id="archive-title">往期菜单</h2></div><p>每周六更新</p></div>
  ${numbered.length===1 ? '<p class="empty">今天是第一期。以后每周的菜单都会留在这里。</p>' :
  '<ul class="issue-list">'+numbered.slice(0,-1).reverse().map(w=>`<li><a href="weeks/${w.date}/"><span>第 ${num(w.issue)} 期</span><strong>${esc(w.title)}</strong><time datetime="${w.date}">${zhDate(w.date)}</time>${arrow}</a></li>`).join('')+'</ul>'}
</section>`;

await mkdir(out,{recursive:true});
await cp(resolve(root,'site'),out,{recursive:true});
const save = async (file,contents) => {
  const dest = resolve(out,file);
  await mkdir(dirname(dest),{recursive:true});
  await writeFile(dest,contents,'utf8');
};

await save('index.html',shell({title:'周末上桌 · 每周食谱',description:'一周两三道，慢慢做。每周六发布一份中文周末菜单。',prefix:'./',content:hero(latest)+displayMenu(latest,'./',true)+archive}));
const artUsed = new Set(numbered.flatMap(w=>w.recipes.map(r=>r.art)).filter(k=>k!=='plate'));
await Promise.all([...artUsed].map(k=>save(`art/${k}.svg`,makeArt(k))));
const writtenRecipes = new Set();
for (const w of numbered) {
  const prefix = '../../';
  const issuePath = `weeks/${w.date}/`;
  await save(issuePath+'index.html',shell({title:w.title+' · 周末上桌',description:w.intro,prefix,path:issuePath,content:hero(w)+displayMenu(w,prefix,false)}));
  for (const r of w.recipes) {
    if (writtenRecipes.has(r.id)) continue;
    writtenRecipes.add(r.id);
    const path = `recipes/${r.id}/`;
    const content = `<article class="recipe">
      <a class="back" href="${prefix+issuePath}"><span aria-hidden="true">←</span> 首次收录 · 第 ${num(w.issue)} 期</a>
      <header class="recipe-hero"><div><p class="eyebrow">RECIPE / ${String(w.issue).padStart(2,'0')}</p><h1>${esc(r.title)}</h1><p class="subtitle">${esc(r.blurb)}</p>${details(r)}</div>${foodImage(r,prefix)}</header>
      <div class="recipe-content">
      <section class="ingredients" aria-labelledby="ingredients"><h2 id="ingredients">食材</h2><p>勾掉已经准备好的食材</p><ul>${r.ingredients.map(x=>`<li><label><input type="checkbox"><span>${esc(x)}</span></label></li>`).join('')}</ul></section>
      <section class="instructions" aria-labelledby="steps"><h2 id="steps">做法</h2><ol>${r.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><aside class="tip"><h3>上桌小记</h3><p>${esc(r.tip)}</p></aside></section>
      </div>
    </article>`;
    await save(path+'index.html',shell({title:r.title+' · 周末上桌',description:r.blurb,prefix,path,content}));
  }
}
await save('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url}</loc></url>${numbered.map(w=>`weeks/${w.date}/`).concat([...writtenRecipes].map(id=>`recipes/${id}/`)).map(p=>`<url><loc>${url+p}</loc></url>`).join('')}</urlset>\n`);
await save('issue.json',JSON.stringify({date:latest.date,issue:latest.issue})+'\n');
await save('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${url}sitemap.xml\n`);
console.log(`Built ${live.length} issues and ${writtenRecipes.size} recipes through ${latest.date} at ${out}`);
