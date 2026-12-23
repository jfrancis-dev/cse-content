// Test questions without seeing the key. Used by the question-reviewer agent.
//   node scripts/blind.mjs <topic> [from] [to]        prints questions with shuffled options and no key
//   node scripts/blind.mjs <topic> --grade 1=2,2=0    grades answers (question number=option shown, 0 = no single best answer)
import fs from 'node:fs';
import crypto from 'node:crypto';
const [topic,...rest]=process.argv.slice(2),file=`questions/${topic}.json`;
if(!topic||!fs.existsSync(file)){console.error('Usage: node scripts/blind.mjs <topic> [from] [to] | <topic> --grade 1=2,2=0');process.exit(1)}
const stim=new Map(JSON.parse(fs.readFileSync('stimuli.json','utf8')).map(s=>[s.id,s]));
const num=q=>Number(q.slug.match(/\d+$/)[0]),hash=s=>crypto.createHash('sha256').update('blind:'+s).digest('hex');
const show=o=>o.body+(o.visual?` ${JSON.stringify(o.visual)}`:'');
const qs=JSON.parse(fs.readFileSync(file,'utf8')).filter(q=>q.status!=='archived')
  .map(q=>({...q,shown:q.options.map((o,i)=>[hash(q.slug+i),o]).sort((a,b)=>a[0]<b[0]?-1:1).map(x=>x[1])}));
if(rest[0]==='--grade'){
  const byNum=new Map(qs.map(q=>[num(q),q]));let ok=0,total=0;
  for(const pair of (rest[1]??'').split(',').filter(Boolean)){
    const [n,a]=pair.split('=').map(Number),q=byNum.get(n);
    if(!q||!Number.isInteger(a)||a<0||a>4){console.error(`Bad answer: ${pair}`);process.exitCode=1;continue}
    total++;byNum.delete(n);
    if(a&&q.shown[a-1].correct)ok++;
    else console.log(`DIFFERS ${q.slug}\n  yours: ${a?show(q.shown[a-1]):'no single best answer'}\n  key:   ${show(q.shown.find(o=>o.correct))}`);
  }
  console.log(`${ok} of ${total} match the key. Not answered: ${[...byNum.keys()].join(', ')||'none'}`);
}else{
  const from=Number(rest[0]??1),to=Number(rest[1]??Infinity);let last;
  for(const q of qs.filter(q=>num(q)>=from&&num(q)<=to)){
    if(q.stimulus&&q.stimulus!==last){const s=stim.get(q.stimulus);console.log(`[${s.kind}] ${JSON.stringify(s.data)}\n`)}
    last=q.stimulus;
    console.log(`${num(q)}. ${q.stem}\n${q.shown.map((o,i)=>`   ${i+1}) ${show(o)}`).join('\n')}\n`);
  }
}
