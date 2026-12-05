import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const catalog = join(root,'data/weeks.json');
const weeks = JSON.parse(await readFile(catalog,'utf8'));
const arg = process.argv[2];
if (arg && arg !== '--check-model') throw Error('Only --check-model is supported');
const checkOnly = arg === '--check-model';
const today = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const nextWeek = d => new Date(Date.parse(d)+7*86400000).toISOString().slice(0,10);
if (!checkOnly && nextWeek(weeks.at(-1).date) > today) {
  console.log('An editor has already prepared the current issue.');
  process.exit(0);
}

const token = process.env.GITHUB_TOKEN;
if (!token) throw Error('GitHub Models requires a workflow token with models: read');
const scratch = await mkdtemp(join(tmpdir(),'recipe-issue-'));
const draft = join(scratch,'weeks.json');
const model = process.env.RECIPE_MODEL || 'openai/gpt-4.1-mini';
try {
  for (let count=0; count<8; count++) {
    const date = nextWeek(weeks.at(-1).date);
    if (!checkOnly && date > today) break;
    const history = weeks.slice(-12).map(w=>w.recipes.map(r=>r.title).join('、')).join('；');
    const input = [
      '你是中文食谱周刊《周末上桌》的编辑。为周末家庭餐写一期口味和颜色互补的原创菜单。',
      '食材应适合中国家庭购买并考虑月份。优先常见锅具、正常家常菜、易操作、好摆盘。写清食材用量、火候、时间、熟度与出锅标准；有禽类请明确离骨测温至少74°C，鱼最厚处至少63°C，避免生蛋、生肉、野采食材和有风险的生食。不要声称实测，也不要编造来源、链接或感官背书。',
      '只返回一个 JSON 对象，包含 title（标题）、intro（短导语）、recipes（2 或 3 道，结构见下）。不要返回 Markdown 或其它文字。',
      '每道食谱字段：id（英文小写 slug，最多 60 字符）、title（中文菜名）、blurb（一句口味和卖相描述）、category（主菜/配菜/甜点/汤羹/主食/早餐）、minutes（总用时，整数 5 至 180）、serves（例如“2 人份”）、ingredients（2 至 20 条带用量的食材字符串，每条最多 80 个字符）、steps（3 至 6 个步骤字符串，每条最多 240 个字符）、tip（操作或摆盘提示，最多 100 个字符）。',
      '整期标题小于 30 字、导语小于 130 字。每道菜名小于 30 字、blurb 小于 110 字。用具体、自然的文字。',
      '刊期：'+date+'。请避开最近用过的菜：'+history,
    ].join('\n');
    let result;
    for (let attempt=1; attempt<=2; attempt++) {
      try {
        let res;
        try {
          res = await fetch('https://models.github.ai/inference/chat/completions',{
            method:'POST',
            headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'Content-Type':'application/json','X-GitHub-Api-Version':'2022-11-28'},
            signal:AbortSignal.timeout(60000),
            body:JSON.stringify({model,messages:[{role:'user',content:input}],max_tokens:3200,response_format:{type:'json_object'}}),
          });
        } catch { throw Error('Could not reach GitHub Models'); }
        if (!res.ok) throw Error('GitHub Models returned HTTP '+res.status);
        const body = await res.json();
        const message = body.choices?.[0]?.message?.content;
        if (typeof message !== 'string') throw Error('GitHub Models did not return an issue');
        const {title,intro,recipes} = JSON.parse(message);
        const issue = {date,title,intro,generated:true,recipes:recipes.map(({id,title,blurb,category,minutes,serves,ingredients,steps,tip})=>({
          id,title,blurb,category,minutes,serves,art:'plate',ingredients,steps,tip,
        }))};
        const titles = new Set(weeks.slice(-12).flatMap(w=>w.recipes.map(r=>r.title)));
        for (const recipe of issue.recipes) {
          if (titles.has(recipe.title)) throw Error('Generated a duplicate recipe title');
          titles.add(recipe.title);
        }
        await writeFile(draft,JSON.stringify([...weeks,issue],null,2)+'\n');
        execFileSync(process.execPath,[join(root,'scripts/build.mjs'),date,join(scratch,'_site'),draft],{stdio:['ignore','ignore','ignore']});
        result = issue;
        break;
      } catch (error) {
        if (attempt===2) throw Error('Could not prepare '+date+': '+ (error.message.startsWith('Command failed') ? 'the issue did not pass validation' : error.message));
        console.log('Retrying the model once.');
      }
    }
    if (checkOnly) {
      console.log('GitHub Models generated an issue that passed site validation. No changes were saved.');
      break;
    }
    weeks.push(result);
    console.log('Prepared '+date);
  }
  if (!checkOnly) await writeFile(catalog,JSON.stringify(weeks,null,2)+'\n');
} finally {
  await rm(scratch,{recursive:true,force:true});
}
