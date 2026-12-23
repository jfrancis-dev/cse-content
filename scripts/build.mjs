// Checks all content and prints the counts. scripts/load.mjs sends it to Neon.  Usage: node scripts/build.mjs
import fs from 'node:fs';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const dir=d=>fs.readdirSync(d).filter(f=>f.endsWith('.json')).sort().map(f=>read(`${d}/${f}`));
const tax=read('taxonomy.json'),stimuli=read('stimuli.json'),qs=dir('questions').flat(),lessons=dir('lessons');
const errs=[],warn=[],bad=(s,m)=>errs.push(`${s}: ${m}`);
const topics=new Map(tax.topics.map(t=>[t[0],t[1]])),skills=new Map(tax.skills.map(s=>[s[0],s[1]])),stim=new Set(stimuli.map(s=>s.id)),slugs=new Set();
const words=q=>new Set((q.stem+' '+(q.stimulus??'')+' '+q.options?.map(o=>o.body).join(' ')).toLowerCase().match(/[\p{L}\d]+/gu));
for(const q of qs){const s=q.slug??'(no slug)';
  if(slugs.has(s))bad(s,'duplicate slug');slugs.add(s);
  if(!topics.has(q.topic))bad(s,'unknown topic');
  if(skills.get(q.skill)!==q.topic)bad(s,'skill does not belong to topic');
  if(q.stimulus&&!stim.has(q.stimulus))bad(s,'unknown stimulus');
  if(!['en','fil'].includes(q.language))bad(s,'language must be en or fil');
  if(!['draft','checked','verified','archived'].includes(q.status))bad(s,'bad status');
  if(!(Number.isInteger(q.difficulty)&&q.difficulty>=1&&q.difficulty<=5))bad(s,'difficulty must be 1 to 5');
  if(!q.stem?.trim()||!q.solution?.trim())bad(s,'stem and solution are required');
  const o=q.options??[];
  if(o.length!==4)bad(s,'needs 4 options');
  if(o.filter(x=>x.correct===true).length!==1)bad(s,'needs exactly 1 correct option');
  if(new Set(o.map(x=>x.body?.trim().toLowerCase())).size!==o.length)bad(s,'repeated options');
  if(o.some(x=>!x.body?.trim()||!x.rationale?.trim()))bad(s,'every option needs a body and a rationale');
  if(/<[a-z/]/i.test(JSON.stringify(q)))bad(s,'use **bold**, not HTML');
  if(topics.get(q.topic)==='general'&&q.status!=='draft'&&!(q.source?.title&&q.source?.url&&q.source?.locator))bad(s,'General Information needs a source title, url and locator');
}
for(let i=0;i<qs.length;i++)for(let j=i+1;j<qs.length;j++)if(qs[i].topic===qs[j].topic&&!qs[i].stimulus){const a=words(qs[i]),b=words(qs[j]),n=[...a].filter(x=>b.has(x)).length;if(n/(a.size+b.size-n)>.6)warn.push(`${qs[i].slug} and ${qs[j].slug} look alike`)}
for(const l of lessons){if(!topics.has(l.topic))bad(l.slug,'unknown topic');for(const s of l.steps)if(s.component==='QuestionRef'&&!slugs.has(s.settings.slug))bad(l.slug,`missing question ${s.settings.slug}`)}
warn.forEach(w=>console.log('WARN ',w));
if(errs.length){errs.forEach(e=>console.error('ERROR',e));process.exit(1)}
const c={};qs.forEach(q=>{(c[q.topic]??={})[q.status]=(c[q.topic][q.status]??0)+1});console.table(c);console.log(`${qs.length} questions, ${lessons.length} lesson(s): all checks passed`);
