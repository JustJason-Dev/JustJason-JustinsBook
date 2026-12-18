import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const ctx=vm.createContext({console,URL,TextEncoder,assert});
for(const f of ["data.js","goals-expanded.js","framework-index.js","engine.js","catalog.js"])vm.runInContext(fs.readFileSync(f,"utf8"),ctx);
vm.runInContext(`
assert.equal(Object.keys(FRAMEWORK_INDEX).length,51);
assert.equal(Object.values(FRAMEWORK_INDEX).flat().length,4339);
assert.equal(Object.values(FRAMEWORK_INDEX).flat().filter(x=>x.status==="Published").length,3474);
assert.equal(BUILTIN_GOALS.length,305);
assert.equal(new Set(BUILTIN_GOALS.map(x=>x.id)).size,305);
const f="https://example.org/DTEST",s="https://example.org/STEST";
const val=(...arr)=>arr.map(value=>({value}));
const doc={[f]:{"https://example.org/type":val("x/StandardDocument"),"https://example.org/jurisdiction":val("x/OH"),"https://example.org/title":val("Synthetic math framework"),"https://example.org/subject":val("x/math"),"https://example.org/source":val("https://example.org/source"),"https://example.org/valid":val("2026")},[s]:{"https://example.org/type":val("x/Statement"),"https://example.org/description":val("Example only, not an official standard"),"https://example.org/statementNotation":val("TEST.1"),"https://example.org/educationLevel":val("x/K","x/1","x/2")}};
const d=parseASN(doc,"OH");assert.equal(d.records.length,1);assert.equal(d.records[0].code,"TEST.1");assert.ok(hasGrade(d.records[0],"K")&&hasGrade(d.records[0],"2")&&!hasGrade(d.records[0],"3"));assert.throws(()=>parseASN(doc,"TX"));
const cp=parseCASE({CFDocument:{identifier:"test-doc",uri:"https://example.org/framework",title:"Reading",version:"2026",adoptionStatus:"Adopted"},CFItems:[{identifier:"test-item",uri:"https://example.org/item",fullStatement:"Synthetic fixture",humanCodingScheme:"T.1",educationLevel:["K","01","03"]}]},"TX");
assert.equal(cp.records[0].state,"TX");assert.ok(hasGrade(cp.records[0],"3")&&!hasGrade(cp.records[0],"2"));assert.equal(cp.records[0].code,"T.1");
console.log("Framework directory, 305 original templates, source parsers and multigrade metadata passed.");
`,ctx);
