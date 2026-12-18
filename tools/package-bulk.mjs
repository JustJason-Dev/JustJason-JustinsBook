/* Build small, lossless JSON chunks from the downloaded source records.
 * Run only for source documents whose redistribution you have reviewed. */
import fs from "node:fs/promises";
import path from "node:path";
import {gunzipSync} from "node:zlib";
import {fileURLToPath} from "node:url";
if(!process.argv.includes("--accept-source-terms")){console.error("Review ASN terms and document rights, then rerun with --accept-source-terms.");process.exit(1);}
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),".."),cache=path.join(root,".catalog-cache"),output=path.join(root,"standards-packs"),directory=JSON.parse(await fs.readFile(path.join(root,"framework-index.json"),"utf8"));
const manifest={schema:2,revision:new Date().toISOString(),states:{}};
await fs.mkdir(output,{recursive:true});
const max=6000;let total=0,docs=0;
for(const [state,list] of Object.entries(directory).sort()){
 let files=[],ids=[],n=0,chunk=[],chunkCount=0,part=0;
 const available=(await fs.readdir(path.join(cache,state)).catch(()=>[])).filter(f=>/^D[0-9A-F]+\.json\.gz$/i.test(f)).sort();
 async function flush(){
  if(!chunkCount)return;
  const name=state+"-"+String(++part).padStart(2,"0")+".json";
  const payload={schema:2,groups:chunk,count:chunkCount};
  await fs.writeFile(path.join(output,name),JSON.stringify(payload));files.push({file:name,records:chunkCount});chunk=[];chunkCount=0;
 }
 for(const file of available){
  const pack=JSON.parse(gunzipSync(await fs.readFile(path.join(cache,state,file))));
  if(!pack.records.length||!list.some(f=>f.id===pack.frameworkId)||pack.records.some(r=>r.state!==state))throw Error("Invalid cached document "+file);
  ids.push(pack.frameworkId);
  const keys=Object.keys(pack.records[0]);
  const common=Object.fromEntries(keys.filter(k=>pack.records.every(r=>JSON.stringify(r[k])===JSON.stringify(pack.records[0][k]))).map(k=>[k,pack.records[0][k]]));
  const fields=keys.filter(k=>!(k in common));
  const unique=[...new Map(pack.records.map(r=>[r.id,r])).values()];
  for(let i=0;i<unique.length;){
   const take=Math.min(unique.length-i,max-chunkCount),rows=unique.slice(i,i+take).map(r=>fields.map(k=>r[k]??null));
   chunk.push({common,fields,rows});chunkCount+=rows.length;n+=rows.length;i+=take;if(chunkCount>=max)await flush();
  }
 }
 await flush();if(!n)continue;
 const published=list.filter(f=>f.status==="Published");
 manifest.states[state]={files,records:n,frameworks:ids.length,publishedFrameworks:published.length,publishedLoaded:published.filter(f=>ids.includes(f.id)).length,frameworkIds:ids,revision:manifest.revision,source:"https://asn.desire2learn.com/resources/ASNJurisdiction/"+state};
 total+=n;docs+=ids.length;console.log(state,n,ids.length,files.length);
}
manifest.totalRecords=total;manifest.totalFrameworks=docs;manifest.totalPublished=Object.values(directory).flat().filter(f=>f.status==="Published").length;
await fs.writeFile(path.join(output,"manifest.json.tmp"),JSON.stringify(manifest,null,2));await fs.rename(path.join(output,"manifest.json.tmp"),path.join(output,"manifest.json"));
console.log("TOTAL",total,docs,Object.keys(manifest.states).length);
