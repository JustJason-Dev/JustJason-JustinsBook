import fs from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import {gzipSync,gunzipSync} from "node:zlib";
import {fileURLToPath} from "node:url";
if(!process.argv.includes("--accept-source-terms")){console.error("Review ASN terms and document rights, then rerun with --accept-source-terms.");process.exit(1);}
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),".."), cache=path.join(root,".catalog-cache");
const index=JSON.parse(await fs.readFile(path.join(root,"framework-index.json"),"utf8"));
const ctx=vm.createContext({console,URL,TextEncoder});
for(const f of ["data.js","framework-index.js","engine.js","catalog.js"])vm.runInContext(await fs.readFile(path.join(root,f),"utf8"),ctx,{filename:f});
const parse=vm.runInContext("parseASN",ctx);
const states=Object.keys(index).sort();
const rank=f=>{const t=f.title.toLowerCase();let n=0;if(/mathematics|\bmath\b|english language arts|language arts|reading|science|social studies/.test(t))n+=100;if(/extended|alternate|essential elements|access points/.test(t))n+=120;if(/career|technical education|course|\bcte\b/.test(t))n-=30;return n;};
let queues=states.map(s=>index[s].filter(f=>f.status==="Published").sort((a,b)=>rank(b)-rank(a)).map(f=>({state:s,...f})));
const jobs=[];for(let i=0;queues.some(q=>q.length>i);i++)for(const q of queues)if(q[i])jobs.push(q[i]);
for(const s of states)await fs.mkdir(path.join(cache,s),{recursive:true});
let count=0,ok=0,records=0,failed=[];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function work(){
 while(true){
  const job=jobs[count++];if(!job)return;
  const fp=path.join(cache,job.state,job.id+".json.gz");
  try{
   let pack;try{pack=JSON.parse(gunzipSync(await fs.readFile(fp)));}catch{
    const r=await fetch("https://asn.desire2learn.com/resources/"+job.id+"_full.json",{signal:AbortSignal.timeout(45000),redirect:"error"});if(!r.ok)throw Error("HTTP "+r.status);
    pack=parse(await r.json(),job.state);
    if(pack.records.some(x=>/all rights reserved|permission required|no reproduction|not for redistribution|noncommercial|non-commercial|creativecommons.org\/licenses\/(by-nc|by-nd)/i.test(x.rights+" "+x.license)))throw Error("document-specific redistribution restriction");
    await fs.writeFile(fp+".tmp",gzipSync(JSON.stringify(pack),{level:5}));await fs.rename(fp+".tmp",fp);
   }
   ok++;records+=pack.records.length;console.log("OK",job.state,job.id,pack.records.length,"TOTAL",ok,records);
  }catch(e){failed.push({state:job.state,id:job.id,error:e.message});console.log("FAIL",job.state,job.id,e.message);}
  if((ok+failed.length)%25===0)await fs.writeFile(path.join(cache,"progress.json"),JSON.stringify({ok,records,failed,attempted:ok+failed.length,total:jobs.length}));
  await pause(250);
 }
}
await Promise.all(Array.from({length:12},work));
await fs.writeFile(path.join(cache,"progress.json"),JSON.stringify({ok,records,failed,attempted:ok+failed.length,total:jobs.length}));
