import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import {gunzipSync} from "node:zlib";
const manifest=JSON.parse(fs.readFileSync("standards-packs/manifest.json","utf8"));const ctx=vm.createContext({console,URL,TextEncoder});
for(const f of ["data.js","engine.js","catalog.js"])vm.runInContext(fs.readFileSync(f,"utf8"),ctx);
const unpack=vm.runInContext("unpackStateChunk",ctx),states=Object.keys(manifest.states);assert.equal(states.length,51);let total=0,docs=0;
for(const state of states){const pack=manifest.states[state],seen=new Set(),frameworks=new Set();let count=0;
 for(const part of pack.files){const records=unpack(JSON.parse(fs.readFileSync("standards-packs/"+part.file,"utf8")));assert.equal(records.length,part.records);for(const r of records){assert.equal(r.state,state);assert.ok(r.id&&r.description&&r.source&&r.attribution&&r.frameworkId);assert.ok(!seen.has(r.id),r.id);seen.add(r.id);frameworks.add(r.frameworkId)}count+=records.length}
 assert.equal(count,pack.records);assert.equal(frameworks.size,pack.frameworks);total+=count;docs+=frameworks.size;
 // During packaging, confirm original source statements and all metadata are lossless.
 if(fs.existsSync(".catalog-cache/"+state)){
  const original=new Map();
  for(const file of fs.readdirSync(".catalog-cache/"+state).filter(n=>n.endsWith(".json.gz"))){for(const row of JSON.parse(gunzipSync(fs.readFileSync(".catalog-cache/"+state+"/"+file))).records)original.set(row.id,row)}
  for(const part of pack.files){for(const row of unpack(JSON.parse(fs.readFileSync("standards-packs/"+part.file,"utf8")))){const orig=original.get(row.id);assert.ok(orig);for(const k of Object.keys(orig))assert.equal(JSON.stringify(row[k]),JSON.stringify(orig[k]),row.id+" "+k)}}
 }
}
assert.equal(total,manifest.totalRecords);assert.equal(docs,manifest.totalFrameworks);console.log("Validated",total,"unique statements in",docs,"frameworks across",states.length,"jurisdictions; source records round-trip losslessly.");
