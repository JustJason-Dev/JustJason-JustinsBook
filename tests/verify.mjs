import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
fs.mkdirSync("test-output",{recursive:true});
const box={console,TextEncoder,URL,crypto:globalThis.crypto,write:(p,data)=>fs.writeFileSync("./test-output/"+p,data),assert};
vm.createContext(box);
for(const f of ["data.js","goals-expanded.js","engine.js","exports.js"])vm.runInContext(fs.readFileSync("./"+f,"utf8"),box,{filename:f});
vm.runInContext(`
const s=BUILTIN_STANDARDS.find(x=>x.code==="2.MD.8");
const g={...BUILTIN_GOALS.find(x=>x.title==="Coin values"),id:"goal-test",title:"Individual coin identification",kind:"Individualized"};
const c={topic:"Counting money",state:"OH",grade:"2",subject:"Mathematics",types:["lesson","worksheet","slides","activity","assessment"],level:"Core",duration:45,questions:8,slideCount:7,supports:["Visual instructions"],notes:""};
const p=makeProject(c,[s],[g]);
assert.ok(p.activities.length>20);
assert.equal(p.activities.filter(a=>a.type==="lesson").reduce((v,a)=>v+a.minutes,0),45);
assert.ok(p.activities.every(a=>a.standardIds.includes(s.id)&&a.goalIds.includes(g.id)));
p.activities[0].rationale="Student identifies coin value, scored by correct response.";
p.activities[0].reviewed=true;assert.ok(activityStatus(p.activities[0],p).complete);
assert.ok(!activityStatus(p.activities[1],p).complete);
const clone=JSON.parse(JSON.stringify(p));clone.goals[0].kind="Template";assert.ok(!activityStatus(clone.activities[0],clone).complete);
write("lesson.docx",makeDocx(p,"lesson",true));
write("worksheet.docx",makeDocx(p,"worksheet",false));
write("worksheet-teacher.docx",makeDocx(p,"worksheet",true));
write("student.pptx",makePptx(p,false));write("teacher.pptx",makePptx(p,true));
write("alignment.csv",alignmentCSV(p));write("sample.json",JSON.stringify(p));
assert.throws(()=>makeProject({...c,topic:"Medieval trade"},[],[]),/No offline curriculum/);
const custom=makeProject({...c,topic:"Medieval trade",sourceText:"Trade connected medieval towns and rural villages. Merchants traveled along routes carrying goods to local markets. Craftspeople produced goods to sell in those markets."},[],[]);
assert.ok(custom.sourceBased);assert.ok(custom.activities.every(a=>!a.reviewed&&!a.standardIds.length));assert.equal(custom.activities.filter(a=>a.type==="worksheet"&&a.answer).length,8);
custom.sourceReference={title:"Example source",provider:"Wikipedia",url:"https://en.wikipedia.org/wiki/Trade",license:"CC BY-SA 4.0"};
assert.ok(resourcePrintHTML(custom,"worksheet",false).includes("Reading source"));
assert.ok(!resourcePrintHTML(p,"worksheet",false).includes("Teacher answer key"));
assert.ok(resourcePrintHTML(p,"worksheet",true).includes("Teacher answer key"));
write("worksheet.html",resourcePrintHTML(p,"worksheet",false));write("worksheet-teacher.html",resourcePrintHTML(p,"worksheet",true));write("activities.docx",makeDocx(p,"activity",false));write("activities.html",resourcePrintHTML(p,"activity",false));
for(const pack of PACKS){
 const x=makeProject({...c,topic:pack.name,questions:10},[],[]);
 assert.equal(x.activities.filter(a=>a.type==="worksheet"&&a.answer).length,10,pack.name);
 assert.equal(x.activities.filter(a=>a.type==="assessment"&&a.answer).length,10,pack.name);
 assert.equal(x.activities.filter(a=>a.type==="activity").length,3,pack.name);
 assert.equal(x.activities.filter(a=>a.type==="lesson").reduce((v,a)=>v+a.minutes,0),45,pack.name);
 assert.ok(x.activities.filter(a=>a.type==="lesson").every(a=>a.content.length>250),pack.name);
 assert.ok(!x.template);
}

console.log("Catalog:",Object.keys(STATES).length,"jurisdictions,",BUILTIN_STANDARDS.length,"standards,",BUILTIN_GOALS.length,"goal templates,",PACKS.length,"topic packs.");
console.log("Engine, links, review gating, draft generation passed:",p.activities.length,"activities.");
`,box);
