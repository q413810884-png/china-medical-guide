// Read-only, offline review queue. Does not fetch pages or advance review dates.
import fs from 'node:fs';import vm from 'node:vm';import {auditContent,compareManifests} from './content-audit.mjs';
const args=process.argv.slice(2);if(args.length>1)throw Error('Usage: node scripts/review-sources.mjs [previous-manifest.json]');
const source=fs.readFileSync('public/app.js','utf8');const records=vm.runInNewContext(source.slice(0,source.indexOf('function chinaDay'))+';data');
const guides = JSON.parse(fs.readFileSync(new URL("../content/guides.json", import.meta.url), "utf8"));
const audit=auditContent(records,new Date(),guides);if(args[0])audit.changesSincePrevious=compareManifests(JSON.parse(fs.readFileSync(args[0],'utf8')),audit);
console.log(JSON.stringify(audit,null,2));if(audit.errors.length)process.exitCode=1;
