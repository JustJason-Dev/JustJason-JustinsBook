/*
  Developer/educator catalog preparation utility, for authorized public ASN downloads.
  Run from the app folder with Node 20+:
    node tools/download-frameworks.mjs --state OH --accept-source-terms
    node tools/download-frameworks.mjs --all --accept-source-terms
  --match "Mathematics" limits framework titles, --include-archive includes deprecated/draft,
  --limit N limits framework attempts per selected state. Resumes completed downloads.
  Do not redistribute generated packs unless your use is permitted by the document rights.
*/
import fs from "node:fs/promises";
import fss from "node:fs";
import path from "node:path";
import vm from "node:vm";
import {fileURLToPath} from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const args=process.argv.slice(2);
const value=k=>args.includes(k)?args[args.indexOf(k)+1]:"";
if(!args.includes("--accept-source-terms")||(!args.includes("--all")&&!value("--state"))){
 console.log("Usage: node tools/download-frameworks.mjs --state OH [--match Mathematics] [--limit 1] --accept-source-terms\nOr --all for all 51 jurisdictions (long operation).\nReview https://asn.desire2learn.com/legal/terms and individual framework rights.");
 process.exit(1);
}
const directory=JSON.parse(await fs.readFile(path.join(root,"framework-index.json"),"utf8"));
const states=args.includes("--all")?Object.keys(directory).sort():[String(value("--state")).toUpperCase()];
if(states.some(s=>!directory[s]))throw Error("Unknown state code.");
const ctx=vm.createContext({console,URL,TextEncoder});
for(const f of ["data.js","framework-index.js","engine.js","catalog.js"])vm.runInContext(await fs.readFile(path.join(root,f),"utf8"),ctx,{filename:f});
const parse=vm.runInContext("parseASN",ctx);
const output=path.join(root,"standards-packs"),cache=path.join(root,".catalog-cache");
await fs.mkdir(output,{recursive:true});await fs.mkdir(cache,{recursive:true});
const mpath=path.join(output,"manifest.json"),readJSON=async p=>JSON.parse(await fs.readFile(p,"utf8"));
let manifest=fss.existsSync(mpath)?await readJSON(mpath):{schema:1,states:{}};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const limit=value("--limit")?Math.max(1,Number(value("--limit"))||1):Infinity;
const match=value("--match").toLowerCase(),archive=args.includes("--include-archive");
let total=0,failures=[];
for(const state of states){
 const dir=path.join(cache,state);await fs.mkdir(dir,{recursive:true});
 const chosen=directory[state].filter(f=>(archive||f.status==="Published")&&(!match||f.title.toLowerCase().includes(match))).slice(0,limit);
 console.log(state,chosen.length,"selected framework documents");
 for(const [i,framework] of chosen.entries()){
  const fp=path.join(dir,framework.id+".json");if(fss.existsSync(fp)){console.log("  cached",framework.id);continue}
  const url="https://asn.desire2learn.com/resources/"+framework.id+"_full.json";
  for(let attempt=1;attempt<=2;attempt++){
   try{
    const r=await fetch(url,{signal:AbortSignal.timeout(90000),redirect:"error"});if(!r.ok)throw Error("HTTP "+r.status);
    const data=await r.json(),pack=parse(data,state);
    await fs.writeFile(fp,JSON.stringify({frameworkId:pack.frameworkId,title:pack.title,status:pack.status,records:pack.records}));
    console.log("  "+(i+1)+"/"+chosen.length,framework.id,pack.records.length,"records",framework.title);break;
   }catch(e){if(attempt===2){failures.push({state,framework:framework.id,error:e.message});console.warn("  FAILED",framework.id,e.message)}else await pause(2000)}
  }
  await pause(500);
 }
 const files=(await fs.readdir(dir)).filter(n=>/^D[0-9A-F]+\.json$/.test(n)),rows=[],loaded=[];
 for(const file of files){const pack=await readJSON(path.join(dir,file));loaded.push(pack.frameworkId);for(const record of pack.records)rows.push(record)}
 const unique=[...new Map(rows.map(r=>[r.id,r])).values()];
 const published=directory[state].filter(x=>x.status==="Published");
 if(unique.length){
  const dest=state+".json";await fs.writeFile(path.join(output,dest),JSON.stringify(unique));
  manifest.states[state]={file:dest,records:unique.length,frameworks:loaded.length,publishedFrameworks:published.length,publishedLoaded:published.filter(x=>loaded.includes(x.id)).length,revision:new Date().toISOString(),source:"https://asn.desire2learn.com/resources/ASNJurisdiction/"+state};
  await fs.writeFile(mpath+".tmp",JSON.stringify(manifest,null,2));await fs.rename(mpath+".tmp",mpath);
 }
 total+=unique.length;console.log("  STATE TOTAL:",unique.length,"records from",loaded.length,"frameworks");
}
console.log("Prepared",total,"records across",states.length,"requested jurisdictions. Failures:",failures.length);
if(failures.length){await fs.writeFile(path.join(cache,"failed.json"),JSON.stringify(failures,null,2));console.log("See .catalog-cache/failed.json; rerunning resumes cached frameworks.");process.exitCode=2}
