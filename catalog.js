/* Normalize public ASN downloads and CASE framework exports without changing the source wording.
 * Preserve multi-grade coverage, stable IDs, provenance, status, and attribution. */
const ASN_BASE="https://asn.desire2learn.com";
const ASN_TERMS=ASN_BASE+"/legal/terms";
const CASE_HOME="https://rosetta.commongoodlt.com";
const asnLink=id=>ASN_BASE+"/resources/"+id;
const asnDownload=id=>asnLink(id)+"_full.json";
const asnJurisdiction=state=>ASN_BASE+"/resources/ASNJurisdiction/"+state;
function gradeToken(x){
 let s=String(x??"").split("/").pop().replace(/^grade\s*/i,"").trim();
 if(/^(pre[- ]?k|pk|p|prekindergarten|preschool)$/i.test(s))return "Pre-K";
 if(/^(k|kg|kindergarten)$/i.test(s))return "K";
 if(/^0?\d{1,2}$/.test(s)&&+s>=1&&+s<=12)return String(+s);
 return "";
}
function normalizeGrades(values){
 const a=Array.isArray(values)?values:[values],out=[];
 for(const v of a){if(v==null)continue;const s=String(v),m=s.match(/^(K|\d{1,2})\s*[-–]\s*(\d{1,2})$/i);
 if(m){let from=m[1].toUpperCase()==="K"?0:+m[1],end=+m[2];if(from<=end&&end<=12)for(let i=from;i<=end;i++)out.push(i===0?"K":String(i))}
 else{let t=gradeToken(s);if(t)out.push(t)}}
 return [...new Set(out)].sort((a,b)=>GRADES.indexOf(a)-GRADES.indexOf(b));
}
const hasGrade=(x,g)=>!g||(x.grades?.length?x.grades.includes(g):x.grade===g);
const standardGrade=x=>x.grades?.length>1?x.grades.map(g=>g==="Pre-K"||g==="K"?g:g).join(", "):x.grade==="Unspecified"?"Grade not specified":prettyGrade(x.grade);
function catalogSubject(value,title=""){
 const v=String(value||"").split("/").pop().toLowerCase(),t=(v+" "+title).toLowerCase();
 const exact={math:"Mathematics",ela:"English Language Arts",science:"Science",socialStudies:"Social Studies",soc:"Social Studies",ss:"Social Studies",pe:"Health & Physical Education",art:"Fine Arts",arts:"Fine Arts",tech:"Technology",fl:"World Languages",lang:"World Languages",health:"Health & Physical Education",cte:"Career & Transition"};if(exact[v])return exact[v];
 if(v==="math"||/mathematics|math standards|\bmath\b|numeracy|algebra|geometry|calculus/.test(t))return "Mathematics";
 if(/english language proficiency|english language development|\belp\b|\beld\b|multilingual/.test(t))return "English Language Development";
 if(/english|language arts|literacy|reading|writing|ela\b/.test(t))return "English Language Arts";
 if(/science|biology|chemistry|physics|earth science/.test(t)&&!/computer science|health science|social science/.test(t))return "Science";
 if(/social studies|history|civics|government|geography|economics|social science/.test(t))return "Social Studies";
 if(/social.{0,5}emotional|\bsel\b|emotional learning/.test(t))return "Social & Emotional Learning";
 if(/world language|foreign language|language and cultures/.test(t))return "World Languages";
 if(/physical education|health|wellness|fitness/.test(t))return "Health & Physical Education";
 if(/fine arts|visual art|media art|music|dance|theatre|theater|drama|\barts\b/.test(t))return "Fine Arts";
 if(/technology|computer science|digital|computing|information technology/.test(t))return "Technology";
 if(/career|technical education|vocational|\bcte\b|workforce|industrial/.test(t))return "Career & Transition";
 if(/financial literacy|personal finance/.test(t))return "Financial Literacy";
 if(/early learning|early childhood|preschool|prekindergarten/.test(t))return "Early Childhood";
 if(/life skills|adaptive|independent living|consumer sciences|special skills/.test(t))return "Functional Life Skills";
 if(/communication|speech|language therapy/.test(t))return "Communication";
 return "Other";
}
const rdfValues=(obj,tail)=>Object.entries(obj||{}).filter(([k])=>k.split(/[/#]/).pop()===tail).flatMap(([,v])=>Array.isArray(v)?v.map(z=>z.value??z):[]);
const rdfOne=(obj,tail)=>rdfValues(obj,tail)[0]||"";
const kindFrom=(t)=>/extended|access points|essential elements|alternate|alternative achievement|modified achievement/i.test(t)?(/extended/i.test(t)?"Extended":"Alternate"):"General";
function parseASN(doc,expectedState=""){
 if(!doc||Array.isArray(doc)||typeof doc!=="object")throw Error("Not an ASN RDF/JSON framework.");
 const ent=Object.entries(doc),found=ent.find(([,x])=>rdfValues(x,"type").some(z=>String(z).endsWith("/StandardDocument")));
 if(!found)throw Error("ASN framework document metadata not found.");
 const [docUri,d]=found,docId=docUri.split("/").pop(),title=String(rdfOne(d,"title")||docId),sourceJurisdiction=String(rdfOne(d,"jurisdiction")).split("/").pop().toUpperCase();
 let state=sourceJurisdiction;
 if(expectedState&&expectedState!==sourceJurisdiction){
  // Reused national frameworks can be listed in multiple jurisdictions; accept only a documented ASN association.
  if(typeof FRAMEWORK_INDEX!=="undefined"&&FRAMEWORK_INDEX[expectedState]?.some(x=>x.id===docId))state=expectedState;
  else throw Error("Framework source is "+sourceJurisdiction+", not "+expectedState+".");
 }
 if(!STATES[state])throw Error("This framework is not identified with a supported U.S. state. Choose the state from the ASN directory.");
 const status=String(rdfOne(d,"publicationStatus")).split("/").pop()||"Unspecified",version=String(rdfOne(d,"valid")||rdfOne(d,"repositoryDate")||"Not specified"),docGrades=normalizeGrades(rdfValues(d,"educationLevel")),subject=catalogSubject(rdfOne(d,"subject"),title),kind=kindFrom(title);
 const source=safeUrl(rdfOne(d,"source"))||asnLink(docId),pub=String(rdfOne(d,"aut")||rdfOne(d,"publisher")||STATES[state]);
 const meta=ent.find(([k])=>k===docUri+".xml")?.[1]||{};
 const attribution=String(rdfOne(meta,"attributionName")||rdfOne(meta,"rightsHolder")||"Achievement Standards Network / D2L");
 const rights=String(rdfOne(meta,"rights")||rdfOne(d,"rights")||ASN_TERMS),lic=String(rdfOne(meta,"license")||rdfOne(d,"license")||"Not separately specified; see source terms");
 const records=[];
 for(const [uri,x] of ent){
  if(!rdfValues(x,"type").some(z=>String(z).endsWith("/Statement")))continue;
  const description=String(rdfOne(x,"description")||"").trim();if(!description)continue;
  const sid=uri.split("/").pop(),officialCode=String(rdfOne(x,"statementNotation")||"").trim(),grades=normalizeGrades(rdfValues(x,"educationLevel"));
  // A document's grade range describes the framework, not necessarily an item. Do not guess single-grade assignments.
  const effective=grades.length?grades:docGrades.length===1?docGrades:[];
  const label=String(rdfOne(x,"statementLabel")||"Statement"),itemSubject=catalogSubject(rdfOne(x,"subject")||rdfOne(d,"subject"),title);
  records.push({id:state+":ASN:"+docId+":"+sid,state,code:officialCode||"ASN "+sid,officialCode,grade:effective[0]||"Unspecified",grades:effective,subject:itemSubject==="Other"?subject:itemSubject,description,source,version,kind,keywords:title+" "+label,origin:"ASN · "+status+" · verify current adoption",sourceJurisdiction,frameworkId:docId,framework:title,recordId:sid,recordUrl:asnLink(sid),status,label,publisher:pub,attribution,rights,license:lic});
 }
 if(!records.length)throw Error("No standards statements found in the framework.");
 return {state,frameworkId:docId,title,status,records};
}
function parseCASE(pkg,state,subjectOverride=""){
 if(!STATES[state])throw Error("Select the issuing state for this CASE export.");
 const d=pkg.CFDocument||pkg.cfDocument||pkg.document,items=pkg.CFItems||pkg.cfItems||pkg.items;
 if(!d||!Array.isArray(items))throw Error("Not a CASE framework package (CFDocument and CFItems required).");
 const title=String(d.title||d.identifier||"CASE framework"),docId=String(d.identifier||d.uri||"");if(!docId)throw Error("CASE framework identifier missing.");
 const source=safeUrl(d.source)||safeUrl(d.officialSourceURL)||safeUrl(d.uri);if(!source)throw Error("CASE document must provide a source URL or URI.");
 const version=String(d.version||d.adoptionStatus||d.lastChangeDateTime||"Not specified"),status=String(d.adoptionStatus||"Not specified"),kind=kindFrom(title),subject=subjectOverride||catalogSubject([].concat(d.subject||[]).join(" "),title);
 const records=[];
 for(const x of items){const sid=String(x.identifier||x.uri||""),description=String(x.fullStatement||x.abbreviatedStatement||"").trim();if(!sid||!description)continue;
  const grades=normalizeGrades(x.educationLevel||x.educationLevels||[]),code=String(x.humanCodingScheme||"");
  records.push({id:state+":CASE:"+docId+":"+sid,state,code:code||"CASE "+sid,officialCode:code,grade:grades[0]||"Unspecified",grades,subject,description,source,version,kind,keywords:title,origin:"CASE import · verify issuing agency",frameworkId:docId,framework:title,recordId:sid,recordUrl:safeUrl(x.uri)||source,status,label:String(x.CFItemType||"Statement"),publisher:String(d.creator||d.publisher||""),attribution:String(d.creator||""),rights:String(d.licenseURI||""),license:String(d.licenseURI||"Not specified")});
 }
 if(!records.length)throw Error("No CASE items with identifiable statements found.");
 return {state,frameworkId:docId,title,status,records};
}
function openCatalogStorage(){
 return new Promise((resolve,reject)=>{
 if(!globalThis.indexedDB){reject(Error("IndexedDB unavailable"));return;}
 const req=indexedDB.open("justins-book-catalog-v1",1);
 req.onupgradeneeded=()=>{const db=req.result;const s=db.createObjectStore("standards",{keyPath:"id"});s.createIndex("state","state",{unique:false});s.createIndex("frameworkId","frameworkId",{unique:false})};
 req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||Error("Catalog could not be opened"));req.onblocked=()=>reject(Error("Catalog open blocked"));
 });
}
function catalogReadAll(store){return new Promise((resolve,reject)=>{const req=store.transaction("standards","readonly").objectStore("standards").getAll();req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
function catalogWrite(store,records=[],deletions=[],replace=false){
 return new Promise((resolve,reject)=>{const tx=store.transaction("standards","readwrite"),obj=tx.objectStore("standards");
 tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error||Error("Catalog transaction failed"));tx.onabort=()=>reject(tx.error||Error("Catalog transaction aborted"));
 if(replace)obj.clear();for(const id of deletions)obj.delete(id);for(const record of records)obj.put(record);
 });
}

/* Reconstruct compact, lossless bundled standards chunks (legacy arrays still work). */
function unpackStateChunk(raw){
 if(Array.isArray(raw))return raw;
 if(!raw||raw.schema!==2||!Array.isArray(raw.groups))throw Error("Invalid state pack schema");
 const result=[];
 for(const group of raw.groups){
  if(!group.common||!Array.isArray(group.fields)||!Array.isArray(group.rows))throw Error("Invalid state pack group");
  for(const row of group.rows){if(!Array.isArray(row)||row.length!==group.fields.length)throw Error("Invalid state pack row");result.push({...group.common,...Object.fromEntries(group.fields.map((k,i)=>[k,row[i]]))});}
 }
 if(result.length!==raw.count)throw Error("State pack count mismatch");
 return result;
}
