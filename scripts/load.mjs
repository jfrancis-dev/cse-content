// Sends new and changed content to Neon. Unchanged content is compared by fingerprint and never sent.
//   node scripts/load.mjs --check           rehearses the load, prints the result, then undoes it
//   node scripts/load.mjs                   loads new questions; stops if an existing question would change
//   node scripts/load.mjs --allow-updates   also loads changes to existing questions
// Uses DATABASE_URL_UNPOOLED from .env.local. The pg driver is kept in a temp folder, not in this project.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import crypto from 'node:crypto';import {execSync} from 'node:child_process';import {createRequire} from 'node:module';
const args=process.argv.slice(2),check=args.includes('--check'),allow=args.includes('--allow-updates');
if(args.some(a=>!['--check','--allow-updates'].includes(a))){console.error('Usage: node scripts/load.mjs [--check] [--allow-updates]');process.exit(1)}
try{execSync('node scripts/build.mjs',{stdio:['ignore','ignore','inherit']})}catch{console.error('STOPPED, nothing was sent. Fix the build errors first.');process.exit(1)}

const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),dir=d=>fs.readdirSync(d).filter(f=>f.endsWith('.json')).sort().map(f=>read(`${d}/${f}`));
const tax=read('taxonomy.json'),stimuli=read('stimuli.json'),questions=dir('questions').flat(),lessons=dir('lessons');

// Fingerprint: md5 of the value written the way Postgres prints jsonb (keys by length, then bytes).
// A false mismatch is harmless: import_question compares again and reports "unchanged".
const text=v=>Array.isArray(v)?`[${v.map(text).join(', ')}]`:v&&typeof v==='object'
  ?`{${Object.keys(v).map(k=>[Buffer.from(k),k]).sort(([a],[b])=>a.length-b.length||Buffer.compare(a,b)).map(([,k])=>`${JSON.stringify(k)}: ${text(v[k])}`).join(', ')}}`
  :JSON.stringify(v);
const md5=v=>crypto.createHash('md5').update(text(v)).digest('hex');
const stimData=new Map(stimuli.map(s=>[s.id,s.data]));
const questionPrint=({status,...q})=>md5({...q,stimulus_data:stimData.get(q.stimulus)??null});
const lessonPrint=l=>md5({slug:l.slug,topic:l.topic,skill:l.skill??null,title:l.title,sort:l.sort,steps:l.steps.map(s=>({component:s.component,settings:s.settings}))});

let url=process.env.DATABASE_URL_UNPOOLED;
if(!url&&fs.existsSync('.env.local'))url=fs.readFileSync('.env.local','utf8').match(/^\s*(?:export\s+)?DATABASE_URL_UNPOOLED\s*=\s*(.*?)\s*$/m)?.[1].replace(/^(['"])(.*)\1$/,'$2');
if(!url){console.error('DATABASE_URL_UNPOOLED is missing from .env.local');process.exit(1)}
const home=path.join(os.tmpdir(),'cse-content-pg'),need=createRequire(path.join(home,'x.js'));
let pg;try{pg=need('pg')}catch{fs.mkdirSync(home,{recursive:true});execSync(`npm install --prefix "${home}" --no-audit --no-fund pg@8`,{stdio:'ignore'});pg=need('pg')}

const db=new pg.Client({connectionString:url.replace(/sslmode=(require|prefer|verify-ca)/,'sslmode=verify-full')});
const rows=async(sql,...p)=>(await db.query(sql,p)).rows,json=JSON.stringify;
const prints=async sql=>new Map((await rows(sql)).map(r=>[r.key,r.print]));
const upsert=(table,cols,data)=>rows(`insert into public.${table} (${cols.join(', ')}) select ${cols.join(', ')}
  from jsonb_populate_recordset(null::public.${table}, $1::jsonb)
  on conflict (id) do update set ${cols.slice(1).map(c=>`${c}=excluded.${c}`).join(', ')}
  where (${cols.slice(1).map(c=>`${table}.${c}`).join(', ')}) is distinct from (${cols.slice(1).map(c=>`excluded.${c}`).join(', ')})`,json(data));
class Stop extends Error{}
const list=a=>a.length>20?`${a.slice(0,20).join(', ')} and ${a.length-20} more`:a.join(', ');
try{
  await db.connect();
  await db.query('begin');
  await rows("select pg_advisory_xact_lock(hashtext('cse-content-load'))"); // one load at a time
  const inDb=await prints(`select q.slug as key, md5(v.snapshot::text) as print from public.questions q
    left join public.question_versions v on v.question_id=q.id and v.version=q.version`);
  const stimDb=await prints('select id as key, md5(data::text) as print from public.stimuli');
  const lessonDb=await prints(`select l.slug as key, md5(jsonb_build_object('slug',l.slug,'topic',l.topic_id,'skill',l.skill_id,'title',l.title,'sort',l.sort,
    'steps',(select jsonb_agg(jsonb_build_object('component',s.component,'settings',s.settings) order by s.position) from public.lesson_steps s where s.lesson_id=l.id))::text) as print from public.lessons l`);

  const send=questions.filter(q=>inDb.get(q.slug)!==questionPrint(q));
  const sendStim=stimuli.filter(s=>stimDb.get(s.id)!==md5(s.data)),sendLessons=lessons.filter(l=>lessonDb.get(l.slug)!==lessonPrint(l));

  await upsert('subtests',['id','name','sort'],tax.subtests.map(([id,name],i)=>({id,name,sort:i+1})));
  // needs_human_review would hide checked questions until a person verifies them. The owner turned it off for all topics.
  await upsert('topics',['id','subtest_id','name','sort','needs_human_review'],tax.topics.map(([id,subtest_id,name],i)=>({id,subtest_id,name,sort:i+1,needs_human_review:false})));
  await upsert('skills',['id','topic_id','name'],tax.skills.map(([id,topic_id,name])=>({id,topic_id,name})));
  if(sendStim.length)await upsert('stimuli',['id','kind','data'],sendStim);
  const done={added:[],updated:[],unchanged:[]};
  if(send.length)for(const r of await rows("select e->>'slug' as slug, public.import_question(e) as result from jsonb_array_elements($1::jsonb) as e",json(send)))done[r.result].push(r.slug);
  if(sendLessons.length)await rows('select public.import_lesson(e) from jsonb_array_elements($1::jsonb) as e',json(sendLessons));
  await db.query('set constraints all immediate');

  console.log(`${questions.length} questions here. Sent ${send.length} (${Math.round(Buffer.byteLength(json(send))/1024)} KB), ${sendStim.length} stimuli, ${sendLessons.length} lesson(s).`);
  console.log(`Added ${done.added.length}${done.added.length?': '+list(done.added):''}`);
  console.log(`Updated ${done.updated.length}${done.updated.length?': '+list(done.updated):''}`);

  // Check the result before keeping it.
  const now=new Map((await rows('select slug, status from public.questions')).map(r=>[r.slug,r.status]));
  const missing=questions.filter(q=>!now.has(q.slug)).map(q=>q.slug);
  if(missing.length)throw new Stop(`Missing in Neon after the load: ${list(missing)}`);
  const here=new Set(questions.map(q=>q.slug)),extra=[...now.keys()].filter(s=>!here.has(s));
  if(extra.length)console.log(`In Neon but not in the JSON: ${list(extra)}`);
  // import_question keeps the status of unchanged questions, so move draft and checked to match the JSON here.
  // Verified and archived are set by a person in Neon and are never touched.
  const auto=s=>s==='draft'||s==='checked',moved=questions.filter(q=>auto(q.status)&&auto(now.get(q.slug))&&q.status!==now.get(q.slug));
  if(moved.length)await rows(`update public.questions q set status=e->>'status', updated_at=now() from jsonb_array_elements($1::jsonb) e
    where q.slug=e->>'slug' and q.status in ('draft','checked')`,json(moved.map(({slug,status})=>({slug,status}))));
  await db.query('set constraints all immediate');
  for(const s of ['checked','draft']){const m=moved.filter(q=>q.status===s).map(q=>q.slug);if(m.length)console.log(`Status now ${s} ${m.length}: ${list(m)}`)}
  const held=questions.filter(q=>q.status==='draft'&&now.get(q.slug)==='verified').map(q=>q.slug);
  if(held.length)console.log(`OWNER: draft in the JSON but verified in Neon, so still live: ${list(held)}`);
  if((done.updated.length||moved.length)&&!allow&&!check)throw new Stop('Existing questions would change. If that is intended, run again with --allow-updates.');

  if(check){await db.query('rollback');console.log('CHECK ONLY: nothing was saved.')}
  else{await db.query('commit');console.log(`SAVED. All ${questions.length} questions are in Neon.`)}
}catch(e){
  await db.query('rollback').catch(()=>{});
  console.error(`${e instanceof Stop?'STOPPED':'FAILED'}, nothing was saved. ${String(e.message).replaceAll(url,'[hidden]')}`);process.exitCode=1;
}finally{await db.end().catch(()=>{})}
