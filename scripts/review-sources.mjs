// Read-only, offline review queue. Does not fetch pages or advance review dates.
import {reviewTargets,createWorksheet,validateWorksheet,rebaseWorksheet} from './source-review-workflow.mjs';
import {auditConditionTopics} from './condition-audit.mjs';
import fs from 'node:fs';import vm from 'node:vm';import {auditContent,compareManifests} from './content-audit.mjs';
const args=process.argv.slice(2);
const usage='Usage: node scripts/review-sources.mjs [previous-manifest.json] | --worksheet new-file.json | --validate-review receipt.json [--summary] | --source-groups | --rebase-review previous.json new-file.json';
if(args.length===1&&['--help','-h'].includes(args[0])){console.log(usage);process.exit(0);}
if(args[0]?.startsWith('-')&&!['--worksheet','--validate-review','--source-groups','--rebase-review'].includes(args[0]))throw Error(usage);
const summary=args[0]==='--validate-review'&&args[2]==='--summary';
const rebase=args[0]==='--rebase-review'&&args.length===3;
if(args.length>3||(args.length===3&&!summary&&!rebase)||(args.length===2&&!['--worksheet','--validate-review'].includes(args[0]))||(args[0]==='--source-groups'&&args.length!==1))throw Error('Usage: node scripts/review-sources.mjs [previous-manifest.json] | --worksheet new-file.json | --validate-review receipt.json [--summary] | --source-groups | --rebase-review previous.json new-file.json');
const source=fs.readFileSync('public/app.js','utf8');const {records,conditionTopics}=vm.runInNewContext(source.slice(0,source.indexOf('function chinaDay'))+';({records:data,conditionTopics})');
const guides = JSON.parse(fs.readFileSync(new URL("../content/guides.json", import.meta.url), "utf8"));
const audit=auditContent(records,new Date(),guides);
audit.conditionNavigation=auditConditionTopics(conditionTopics,records);
for(const topic of audit.conditionNavigation)if((Date.now()-Date.parse(topic.checked))/86400000>7)audit.reviewQueue.push({id:'condition/'+topic.id,flags:['condition_review_overdue']});
if(audit.errors.length)throw Error(audit.errors.join('\n'));
if(args[0]==='--worksheet'){if(!args[1])throw Error('Provide a new output filename');fs.writeFileSync(args[1],JSON.stringify(createWorksheet(reviewTargets(records,guides,conditionTopics)),null,2)+'\n',{flag:'wx'});console.log('Created pending offline worksheet; no source reviewed or dates changed.');process.exit(0);}
if(args[0]==='--rebase-review'){
 if(!rebase)throw Error('Provide previous receipt and a new output filename');
 const result=rebaseWorksheet(JSON.parse(fs.readFileSync(args[1],'utf8')),reviewTargets(records,guides,conditionTopics));
 fs.writeFileSync(args[2],JSON.stringify(result.worksheet,null,2)+'\n',{flag:'wx'});
 console.log(JSON.stringify({summary:result.summary,limitations:result.limitations},null,2));process.exit(0);
}
if(args[0]==='--source-groups'){
 const targets=reviewTargets(records,guides,conditionTopics),bySource=new Map();
 for(const target of targets){if(!bySource.has(target.source))bySource.set(target.source,[]);bySource.get(target.source).push(target.targetId);}
 console.log(JSON.stringify({totalTargets:targets.length,uniqueSources:bySource.size,groups:[...bySource].map(([source,targetIds])=>({source,targetIds})),limitations:'Read-only grouping by exact source URL. Open each source, then verify every linked claim separately. Does not fetch, complete reviews, update dates or measure maintenance time.'},null,2));process.exit(0);
}
if(args[0]==='--validate-review'){if(!args[1])throw Error('Provide a receipt filename');const result=validateWorksheet(JSON.parse(fs.readFileSync(args[1],'utf8')),reviewTargets(records,guides,conditionTopics));const output=summary?{valid:result.valid,errors:result.errors,counts:result.counts,totalSeconds:result.totalSeconds,actions:result.results.reduce((counts,row)=>(counts[row.action]=(counts[row.action]||0)+1,counts),{}),limitations:result.limitations}:result;console.log(JSON.stringify(output,null,2));process.exit(result.valid?0:1);}
if(args[0])audit.changesSincePrevious=compareManifests(JSON.parse(fs.readFileSync(args[0],'utf8')),audit);
console.log(JSON.stringify(audit,null,2));if(audit.errors.length)process.exitCode=1;
