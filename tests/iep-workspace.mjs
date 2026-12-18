import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const nodes=new Map(),prefs=new Map();
function node(sel){if(!nodes.has(sel))nodes.set(sel,{innerHTML:"",textContent:"",value:"",dataset:{},setAttribute(k,v){this[k]=v},classList:{add(){},remove(){},toggle(){}},addEventListener(){},showModal(){this.open=true},close(){this.open=false},open:false});return nodes.get(sel)}
const context=vm.createContext({console,URL,URLSearchParams,TextEncoder,crypto:globalThis.crypto,assert,document:{documentElement:{dataset:{}},querySelector:node,querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem:k=>prefs.get(k)||null,setItem(k,v){prefs.set(k,v)}},window:{scrollTo(){}},location:{protocol:"file:"},navigator:{},setTimeout:()=>0,clearTimeout(){},FormData:class {constructor(e){this.e=e}get(k){return this.e[k]??null}getAll(k){return this.e[k]||[]}},fetch:async(url)=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(url.replace(/^\.\//,""),"utf8"))})});
for(const f of ["data.js","goals-expanded.js","framework-index.js","engine.js","catalog.js","exports.js","ieps.js","app.js"]){let s=fs.readFileSync(f,"utf8");if(f==="app.js")s=s.replace(/\ninitTheme\(\);\ninitializeWorkspace\(\);[\s\S]*$/,"");vm.runInContext(s,context,{filename:f})}
await vm.runInContext(`(async()=>{
catalogReady=true;db.config.topic="Counting money";renderStudio();
assert.ok(view.innerHTML.includes("Lesson setup"));assert.ok(view.innerHTML.includes("Find online teaching sources"));assert.ok(view.innerHTML.includes("Hands-on activities"));assert.ok(view.innerHTML.includes("focus-topic"));assert.ok(studioSetupItems()[0].done);assert.ok(!studioSetupItems()[2].done);
initTheme();assert.equal(document.documentElement.dataset.theme,"light");$("#themeToggle").onclick();assert.equal(document.documentElement.dataset.theme,"dark");assert.equal(localStorage.getItem("justins-book-theme"),"dark");initTheme();assert.equal(document.documentElement.dataset.theme,"dark");$("#themeToggle").onclick();assert.equal(document.documentElement.dataset.theme,"light");
const web=sourceResults({query:{pages:[{title:"Photosynthesis",extract:"Green plants use light to produce sugars. Photosynthesis releases oxygen.",fullurl:"https://en.wikipedia.org/wiki/Photosynthesis"},{title:"Ambiguous",extract:"A sentence that contains words. Another full sentence in the extract.",fullurl:"https://en.wikipedia.org/wiki/Test",pageprops:{disambiguation:""}}]}},WEB_PROVIDERS[1]);assert.equal(web.length,1);assert.equal(web[0].license,"CC BY-SA 4.0");
renderIEPs();
assert.ok(view.innerHTML.includes("Start an anonymous IEP profile"));
editIEP();$("#iepForm").onsubmit({preventDefault(){},target:{label:"Learner A",state:"OH",grade:"2",supports:["Visual instructions"],presentLevels:"De-identified baseline",accommodations:"Offer quiet workspace",planNotes:"Private plan notes"}});
assert.equal(db.ieps.length,1);const id=db.ieps[0].id;
editPlanGoal(id);$("#iepGoalForm").onsubmit({preventDefault(){},target:{title:"Coin recognition",category:"Functional mathematics",description:"Given coin images, identify their values in 4 of 5 trials",criterion:"4 of 5",measurement:"Weekly probe"}});
assert.equal(planGoals(id).length,1);assert.ok(view.innerHTML.includes("Coin recognition"));
editIEP();$("#iepForm").onsubmit({preventDefault(){},target:{label:"Learner B",state:"OH",grade:"3",supports:["Large print"]}});const id2=db.ieps[1].id;
editPlanGoal(id2);$("#iepGoalForm").onsubmit({preventDefault(){},target:{title:"Reading goal",category:"Reading",description:"Read five words"}});
selectIEP(id);assert.equal(db.config.goalIds.length,1);assert.equal(studioGoals("OH").filter(g=>g.iepId).length,1);assert.equal(db.config.grade,"2");assert.ok(db.config.supports.includes("Visual instructions"));assert.ok(!db.config.supports.includes("Large print"));
assert.ok(studioSetupItems()[3].done);const picked=studioGoals("OH").filter(x=>db.config.goalIds.includes(x.id));
const pr=makeProject(db.config,[BUILTIN_STANDARDS[0]],picked);assert.ok(pr.activities.every(a=>a.goalIds.includes(picked[0].id)&&a.standardIds.includes(BUILTIN_STANDARDS[0].id)));
assert.ok(!JSON.stringify(pr).includes("Private plan notes"));selectIEP(id2);assert.equal(db.config.goalIds.length,1);assert.equal(db.config.grade,"3");assert.ok(db.config.supports.includes("Large print"));assert.ok(!db.config.goalIds.includes(picked[0].id));selectIEP("");assert.equal(db.config.goalIds.length,0);
location.protocol="https:";await autoLoadStatePack("OH");assert.equal(db.standards.filter(x=>x.state==="OH").length,17696);assert.ok(db.settings.statePackVersions.OH);
assert.ok(validBackup(JSON.parse(JSON.stringify(db))));
const legacy=JSON.parse(JSON.stringify(db));delete legacy.ieps;assert.ok(validBackup(legacy));
console.log("Theme persistence, lesson setup checklist, IEP creation, goal entry, separate profiles, profile selection, activity alignment, private notes isolation, legacy backups, and real Ohio pack loading passed.");
})()`,context);
