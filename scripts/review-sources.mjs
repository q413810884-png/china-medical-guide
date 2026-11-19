// Read-only, offline review queue. Does not fetch pages or advance review dates.
import {reviewTargets,createWorksheet,validateWorksheet} from './source-review-workflow.mjs';
import fs from 'node:fs';import vm from 'node:vm';import {auditContent,compareManifests} from './content-audit.mjs';
const args=process.argv.slice(2);if(args.length>2||args.length===2&&!['--worksheet','--validate-review'].includes(args[0]))throw Error('Usage: node scripts/review-sources.mjs [previous-manifest.json] | --worksheet new-file.json | --validate-review receipt.json');
const source=fs.readFileSync('public/app.js','utf8');const records=vm.runInNewContext(source.slice(0,source.indexOf('function chinaDay'))+';data');
const guides = JSON.parse(fs.readFileSync(new URL("../content/guides.json", import.meta.url), "utf8"));
const audit=auditContent(records,new Date(),guides);
if(audit.errors.length)throw Error(audit.errors.join('\n'));
if(args[0]==='--worksheet'){if(!args[1])throw Error('Provide a new output filename');fs.writeFileSync(args[1],JSON.stringify(createWorksheet(reviewTargets(records,guides)),null,2)+'\n',{flag:'wx'});console.log('Created pending offline worksheet; no source reviewed or dates changed.');process.exit(0);}
if(args[0]==='--validate-review'){if(!args[1])throw Error('Provide a receipt filename');const result=validateWorksheet(JSON.parse(fs.readFileSync(args[1],'utf8')),reviewTargets(records,guides));console.log(JSON.stringify(result,null,2));process.exit(result.valid?0:1);}
if(args[0])audit.changesSincePrevious=compareManifests(JSON.parse(fs.readFileSync(args[0],'utf8')),audit);
console.log(JSON.stringify(audit,null,2));if(audit.errors.length)process.exitCode=1;
