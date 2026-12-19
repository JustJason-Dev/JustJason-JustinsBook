/* Dependency-free ZIP / Office Open XML export. Teacher exports contain alignment; student exports do not. */
const U8=s=>new TextEncoder().encode(s);
const CRC_TABLE=Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=CRC_TABLE[(c^b)&255]^(c>>>8);return(c^0xffffffff)>>>0}
function zipBytes(files){
 let blocks=[],centrals=[],offset=0,centralSize=0;
 for(const [name,content] of Object.entries(files)){
 const n=U8(name),data=typeof content==="string"?U8(content):content,c=crc32(data);
 const h=new Uint8Array(30+n.length),v=new DataView(h.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x0800,true);v.setUint32(14,c,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,n.length,true);h.set(n,30);
 blocks.push(h,data);
 const ch=new Uint8Array(46+n.length),cv=new DataView(ch.buffer);cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x0800,true);cv.setUint32(16,c,true);cv.setUint32(20,data.length,true);cv.setUint32(24,data.length,true);cv.setUint16(28,n.length,true);cv.setUint32(42,offset,true);ch.set(n,46);centrals.push(ch);centralSize+=ch.length;offset+=h.length+data.length;
 }
 const e=new Uint8Array(22),ev=new DataView(e.buffer);ev.setUint32(0,0x06054b50,true);ev.setUint16(8,centrals.length,true);ev.setUint16(10,centrals.length,true);ev.setUint32(12,centralSize,true);ev.setUint32(16,offset,true);const all=[...blocks,...centrals,e],out=new Uint8Array(all.reduce((sum,a)=>sum+a.length,0));let pos=0;for(let a of all){out.set(a,pos);pos+=a.length}return out;
}
const XML='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const X=s=>esc(String(s??"").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,""));
const relBase="http://schemas.openxmlformats.org/officeDocument/2006/relationships/";
const rels=rows=>XML+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+rows.map(([id,type,target])=>'<Relationship Id="'+id+'" Type="'+relBase+type+'" Target="'+target+'"/>').join("")+'</Relationships>';
const ct=(rows)=>XML+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+rows.map(([path,type])=>'<Override PartName="/'+path+'" ContentType="'+type+'"/>').join("")+'</Types>';
function alignLines(a,p){
 const st=activityStatus(a,p);
 const sl=st.s.map(id=>{const x=p.standards.find(z=>z.id===id);return x.state+" "+x.code+" ["+x.version+", "+x.kind+"]: "+x.description+" | Source: "+x.source});
 const gl=st.g.map(id=>{const x=p.goals.find(z=>z.id===id);return x.title+" ("+x.kind+"): "+x.description});
 return ["Alignment: "+(st.complete?"Teacher reviewed":"DRAFT / not fully reviewed"),"State standards: "+(sl.join("\n")||"None assigned"),"IEP goals: "+(gl.join("\n")||"None assigned"),"Rationale: "+(a.rationale||"Not recorded")];
}
function filename(p,suffix){return p.title.replace(/[^\p{L}\p{N} _-]/gu,"").trim().slice(0,65).replace(/\s+/g,"-")+"-"+suffix}
function saveDownload(data,name,mime){const blob=new Blob([data],{type:mime||"application/octet-stream"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function sourceCredit(p){
 const r=p.sourceReference;if(!r||!safeUrl(r.url))return "";
 return "Reading source: "+r.title+" — "+r.provider+" contributors. "+r.url+" | "+(r.license||"CC BY-SA 4.0")+" https://creativecommons.org/licenses/by-sa/4.0/ | Extract shortened; source-derived reading and excerpts retain the source license. Verify suitability and accuracy.";
}
function isStudentResource(type){return ["worksheet","assessment","activity"].includes(type)}
function responseLines(a){return a.role==="reference"?0:Number.isInteger(a.responseLines)?Math.max(0,Math.min(8,a.responseLines)):a.answer?2:0}
function resourceTitle(type){return TYPES.find(t=>t.id===type)?.name||"Alignment report"}
// Original, deterministic task visuals; never use answer fields.
function taskGraphic(a){
 const q=String(a.content||'').split('Choose one:')[0];let cells=[],label='';
 let m=q.match(/(?:strip|bar) (?:has|is divided into) (\d+) equal parts/i);
 if(m&&+m[1]>=2&&+m[1]<=16){cells=Array(+m[1]).fill('');label='Fraction strip';}
 else if(/\b(count|how much|worth|total)\b/i.test(q)&&!/\b(costs|more|less|change|draw|make)\b/i.test(q)){for(const x of q.matchAll(/\b(\d+)\s+(penn(?:y|ies)|nickels?|dimes?|quarters?)\b/gi)){if(+x[1]>20)return null;for(let i=0;i<+x[1];i++)cells.push(x[2].toLowerCase().startsWith('penn')?'P':x[2][0].toUpperCase());}if(cells.length)label='Coin models (P penny, N nickel, D dime, Q quarter)';}
 if(!cells.length||cells.length>24)return null;return {cells,label};
}
function graphicHTML(a){const g=taskGraphic(a);if(!g)return '';return '<figure style="margin:10px 0"><figcaption>'+esc(g.label)+'</figcaption><div style="display:flex;flex-wrap:wrap;gap:4px">'+g.cells.map(c=>'<span style="display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border:2px solid #444;border-radius:'+(c?'50%':'0')+';color:#111">'+esc(c)+'</span>').join('')+'</div></figure>';}
function graphicWord(a){const g=taskGraphic(a);if(!g)return '';return '<w:p><w:r><w:t>'+X(g.label)+'</w:t></w:r></w:p><w:tbl><w:tblPr><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(k=>'<w:'+k+' w:val="single" w:sz="12" w:color="444444"/>').join('')+'</w:tblBorders></w:tblPr>'+Array.from({length:Math.ceil(g.cells.length/12)},(_,i)=>'<w:tr>'+g.cells.slice(i*12,i*12+12).map(c=>'<w:tc><w:tcPr><w:tcW w:w="600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:t xml:space="preserve">'+X(c||' ')+'</w:t></w:r></w:p></w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>';}
function makeDocx(p,type,teacher){
 const line=(s,style="",bold=false)=>String(s??"").split("\n").map(t=>'<w:p><w:pPr>'+(style?'<w:pStyle w:val="'+style+'"/>':'')+'</w:pPr><w:r>'+(bold?'<w:rPr><w:b/></w:rPr>':'')+'<w:t xml:space="preserve">'+X(t)+'</w:t></w:r></w:p>').join("");
 const title=resourceTitle(type),student=isStudentResource(type);
 const acts=type==="alignment"?p.activities:p.activities.filter(a=>a.type===type);
 const blank=()=>'<w:p><w:pPr><w:spacing w:after="130"/><w:pBdr><w:bottom w:val="single" w:sz="4" w:color="999999"/><w:between w:val="single" w:sz="4" w:color="999999"/></w:pBdr></w:pPr><w:r><w:t xml:space="preserve"> </w:t></w:r></w:p>';
 const pageBreak='<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
 let body=line(p.title,"Title")+line(title+" · "+prettyGrade(p.grade)+" · "+p.subject,"Subtitle");
 if(student){
  body+=line("Name: ____________________________     Date: ______________");
  body+=line(type==="activity"?"Directions: Work through the task cards. Use your usual response tools and record or show your answers.":"Directions: Read the reference or example if provided. Complete each question. Show your work or use your usual response method.");
  for(const [i,a] of acts.entries()){
   if(type==="activity"&&i>0)body+=pageBreak;
   body+=line(a.title,"Heading1")+line(a.content)+graphicWord(a);
   for(let j=0;j<responseLines(a);j++)body+=blank();
  }
  if(sourceCredit(p))body+=line(sourceCredit(p));
  if(teacher){
   body+=pageBreak+line("Teacher answer key and scoring guide","Title");
   for(const a of acts.filter(x=>x.answer))body+=line(a.title,"Heading1")+line(a.answer);
   body+=pageBreak+line("Teacher-only alignment and accommodations","Title")+line(p.supports.join("; "))+line(p.measurement);
   for(const a of acts)body+=line(a.title,"Heading1")+alignLines(a,p).map(x=>line(x)).join("");
  }
 }else{
  body+=line("Learning objective","Heading1")+line(p.objective)+line("Materials","Heading1")+line(p.materials)+line("Duration: "+p.duration+" minutes")+line("Accommodations","Heading1")+line(p.supports.join("; ")||"None entered")+line("Differentiation","Heading1")+line(p.differentiation)+line("Progress monitoring","Heading1")+line(p.measurement);
  if(p.notes)body+=line("Teacher notes","Heading1")+line(p.notes);
  for(const a of acts){body+=line(a.title+(a.minutes?" ("+a.minutes+" min)":""),"Heading1")+line(a.content);if(a.answer)body+=line("Expected response / scoring: "+a.answer,"",true);for(const l of alignLines(a,p))body+=line(l);}
  if(sourceCredit(p))body+=line(sourceCredit(p));
 }
 const document=XML+'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080"/></w:sectPr></w:body></w:document>';
 const style=(id,name,size,color,bold=false)=>'<w:style w:type="paragraph" w:styleId="'+id+'"><w:name w:val="'+name+'"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="140" w:after="90"/></w:pPr><w:rPr><w:color w:val="'+color+'"/><w:sz w:val="'+size+'"/>'+(bold?'<w:b/>':'')+'</w:rPr></w:style>';
 const styles=XML+'<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="'+(p.supports.includes("Large print")?28:23)+'"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:spacing w:after="100"/></w:pPr></w:style>'+style("Title","Title",40,"4836A7",true)+style("Subtitle","Subtitle",24,"6A637A")+style("Heading1","Heading 1",28,"4836A7",true)+'</w:styles>';
 return zipBytes({"[Content_Types].xml":ct([["word/document.xml","application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"],["word/styles.xml","application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"]]),"_rels/.rels":rels([["rId1","officeDocument","word/document.xml"]]),"word/document.xml":document,"word/styles.xml":styles,"word/_rels/document.xml.rels":rels([["rId1","styles","styles.xml"]])});
}
const PPTNS='xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const slideTreeStart='<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
function pptShape(id,name,x,y,w,h,txt="",size=2400,color="25243B",bold=false,bg=null){
 const paras=String(txt).split("\n").map(t=>'<a:p><a:pPr marL="0" marR="0"><a:lnSpc><a:spcPct val="110000"/></a:lnSpc></a:pPr><a:r><a:rPr lang="en-US" sz="'+size+'" b="'+(bold?1:0)+'"><a:solidFill><a:srgbClr val="'+color+'"/></a:solidFill><a:latin typeface="Arial"/></a:rPr><a:t>'+X(t)+'</a:t></a:r><a:endParaRPr lang="en-US"/></a:p>').join("");
 return '<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="'+X(name)+'"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="'+x+'" y="'+y+'"/><a:ext cx="'+w+'" cy="'+h+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>'+(bg?'<a:solidFill><a:srgbClr val="'+bg+'"/></a:solidFill>':'<a:noFill/>')+'<a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0"/><a:lstStyle/>'+paras+'</p:txBody></p:sp>';
}
function splitText(s,max=270){
 const out=[];let current="";
 const flush=()=>{if(current.trim())out.push(current.trim());current=""};
 for(const paragraph of String(s).split("\n")){
  if(current){if(current.length>=max||current.split("\n").length>=5)flush();else current+="\n"}
  for(let word of paragraph.split(/\s+/).filter(Boolean)){
   while(word.length>max){flush();out.push(word.slice(0,max));word=word.slice(max)}
   if(!word)continue;
   const sep=current&&!current.endsWith("\n")?" ":"";
   if(current.length+sep.length+word.length>max)flush();
   current+=(current&&!current.endsWith("\n")?" ":"")+word;
  }
 }
 flush();return out.length?out:[""];
}
function makePptx(p,teacher){
 let slides=[{title:p.title,body:prettyGrade(p.grade)+" · "+p.subject+"\n"+p.objective,footer:"Justin's Book"}];
 const acts=p.activities.filter(a=>a.type==="slides");
 for(const a of acts){const chunks=splitText(a.content,220);chunks.forEach((body,i)=>slides.push({title:a.title+(i?" (continued)":""),body,footer:"Student activity"}))}
 if(sourceCredit(p))splitText(sourceCredit(p),230).forEach((body,i)=>slides.push({title:i?"Reading source (continued)":"Reading source",body,footer:"Source attribution"}));
 if(teacher){
 slides.push({title:"Educator reference",body:"The following slides contain teacher-only IEP and academic alignment details. Do not present or share with students.",footer:"Teacher copy"});
 for(const a of acts){const chunks=splitText((a.answer?"Suggested response: "+a.answer+"\n":"")+alignLines(a,p).join("\n"),270);chunks.forEach((body,i)=>slides.push({title:"Alignment: "+a.title+(i?" (continued)":""),body,footer:"Teacher reference"}))}
 }
 const f={};const presentation=XML+'<p:presentation '+PPTNS+'><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>'+slides.map((s,i)=>'<p:sldId id="'+(256+i)+'" r:id="rId'+(i+2)+'"/>').join("")+'</p:sldIdLst><p:sldSz cx="12192000" cy="6858000" type="screen16x9"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>';
 const master=XML+'<p:sldMaster '+PPTNS+'><p:cSld>'+slideTreeStart+'</p:spTree></p:cSld><p:clrMap accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" bg1="lt1" bg2="lt2" folHlink="folHlink" hlink="hlink" tx1="dk1" tx2="dk2"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle/><p:bodyStyle/><p:otherStyle/></p:txStyles></p:sldMaster>';
 const layout=XML+'<p:sldLayout '+PPTNS+' type="blank" preserve="1"><p:cSld name="Blank">'+slideTreeStart+'</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>';
 const solid=c=>'<a:solidFill><a:srgbClr val="'+c+'"/></a:solidFill>';
 const theme=XML+'<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Justin&apos;s Book"><a:themeElements><a:clrScheme name="Justin&apos;s Book">'+Object.entries({dk1:"25243B",lt1:"FFFFFF",dk2:"4836A7",lt2:"F4F0FF",accent1:"6652D6",accent2:"EA823D",accent3:"178365",accent4:"3873BB",accent5:"A855F7",accent6:"D54E78",hlink:"3145AB",folHlink:"7745AA"}).map(([tag,c])=>'<a:'+tag+'><a:srgbClr val="'+c+'"/></a:'+tag+'>').join("")+'</a:clrScheme><a:fontScheme name="Arial"><a:majorFont><a:latin typeface="Arial"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Arial"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Justin&apos;s Book"><a:fillStyleLst>'+solid("FFFFFF")+solid("F4F0FF")+solid("6652D6")+'</a:fillStyleLst><a:lnStyleLst>'+[9525,19050,28575].map(w=>'<a:ln w="'+w+'">'+solid("6652D6")+'</a:ln>').join("")+'</a:lnStyleLst><a:effectStyleLst>'+Array(3).fill("<a:effectStyle><a:effectLst/></a:effectStyle>").join("")+'</a:effectStyleLst><a:bgFillStyleLst>'+solid("FFFFFF")+solid("F4F0FF")+solid("EAE4FA")+'</a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/></a:theme>';
 const PPTCT="application/vnd.openxmlformats-officedocument.presentationml.";
 f["[Content_Types].xml"]=ct([["ppt/presentation.xml",PPTCT+"presentation.main+xml"],["ppt/slideMasters/slideMaster1.xml",PPTCT+"slideMaster+xml"],["ppt/slideLayouts/slideLayout1.xml",PPTCT+"slideLayout+xml"],["ppt/theme/theme1.xml","application/vnd.openxmlformats-officedocument.theme+xml"],...slides.map((_,i)=>["ppt/slides/slide"+(i+1)+".xml",PPTCT+"slide+xml"])]);
 f["_rels/.rels"]=rels([["rId1","officeDocument","ppt/presentation.xml"]]);f["ppt/presentation.xml"]=presentation;
 f["ppt/_rels/presentation.xml.rels"]=rels([["rId1","slideMaster","slideMasters/slideMaster1.xml"],...slides.map((_,i)=>["rId"+(i+2),"slide","slides/slide"+(i+1)+".xml"])]);
 f["ppt/slideMasters/slideMaster1.xml"]=master;f["ppt/slideMasters/_rels/slideMaster1.xml.rels"]=rels([["rId1","slideLayout","../slideLayouts/slideLayout1.xml"],["rId2","theme","../theme/theme1.xml"]]);
 f["ppt/slideLayouts/slideLayout1.xml"]=layout;f["ppt/slideLayouts/_rels/slideLayout1.xml.rels"]=rels([["rId1","slideMaster","../slideMasters/slideMaster1.xml"]]);f["ppt/theme/theme1.xml"]=theme;
 slides.forEach((s,i)=>{
 const bsize=s.body.length>220?2000:s.body.length>150?2400:3000;
 const shapes=pptShape(2,"Header background",0,0,12192000,1630000,"",100,"FFFFFF",false,i===0?"492477":"6838A8")+pptShape(3,"Header",700000,380000,10800000,1100000,s.title.length>85?s.title.slice(0,82)+"…":s.title,s.title.length>45?2900:3900,"FFFFFF",true)+pptShape(6,"Content panel",570000,1900000,11050000,4000000,"",100,"25243B",false,"F7F2FC")+pptShape(4,"Lesson body",900000,2150000,10400000,3480000,s.body,bsize,"25243B")+pptShape(7,"Accent",700000,6050000,1400000,90000,"",100,"FFFFFF",false,"EA823D")+pptShape(5,"Footer",760000,6250000,10672000,350000,s.footer+"  ·  "+(i+1),1500,"6A637A");

 f["ppt/slides/slide"+(i+1)+".xml"]=XML+'<p:sld '+PPTNS+'><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>'+slideTreeStart+shapes+'</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>';
 f["ppt/slides/_rels/slide"+(i+1)+".xml.rels"]=rels([["rId1","slideLayout","../slideLayouts/slideLayout1.xml"]]);
 });
 return zipBytes(f);
}
function resourcePrintHTML(p,type,teacher){
 const acts=type==="alignment"?p.activities:p.activities.filter(x=>x.type===type),student=isStudentResource(type);
 let html='<header><div class="subject">'+esc(resourceTitle(type)+" · "+prettyGrade(p.grade)+" · "+p.subject)+'</div><h1>'+esc(p.title)+'</h1></header>';
 if(student){
  html+='<div class="name-row"><span>Name: __________________________</span><span>Date: ______________</span></div><p class="instructions">'+(type==="activity"?"Work through the task cards. Show your responses using your preferred method.":"Read the reference or example, if provided. Answer each question using your usual response tools. Show your work where needed.")+'</p>';
  for(const item of acts){
   const ref=item.role==="reference"||!item.answer;
   html+='<section class="'+(ref?"reference":"question")+(type==="activity"?" station":"")+'"><h2>'+esc(item.title)+'</h2><p>'+esc(item.content)+'</p>'+graphicHTML(item);
   for(let j=0;j<responseLines(item);j++)html+='<div class="answer"></div>';
   html+='</section>';
  }
  if(sourceCredit(p))html+='<aside class="credit">'+esc(sourceCredit(p))+'</aside>';
  if(teacher){
   html+='<div class="answer-key"><h1>Teacher answer key</h1><p>Keep separate from student copies.</p>';
   for(const item of acts.filter(x=>x.answer))html+='<section><h2>'+esc(item.title)+'</h2><p>'+esc(item.answer)+'</p></section>';
   html+='</div><div class="answer-key"><h1>Teacher-only alignment</h1><p>'+esc(p.measurement)+'</p><p>'+esc(p.supports.join("; "))+'</p>';
   for(const item of acts)html+='<section><h2>'+esc(item.title)+'</h2>'+alignLines(item,p).map(l=>'<p class="alignment">'+esc(l)+'</p>').join("")+'</section>';
   html+='</div>';
  }
 }else{
 html+='<h2>Learning objective</h2><p>'+esc(p.objective)+'</p><h2>Materials and accommodations</h2><p>'+esc(p.materials+"\n"+p.supports.join("; "))+'</p><h2>Differentiation and monitoring</h2><p>'+esc(p.differentiation+"\n"+p.measurement)+'</p>';
 for(const item of acts)html+='<section><h2>'+esc(item.title+(item.minutes?" ("+item.minutes+" min)":""))+'</h2><p>'+esc(item.content)+'</p>'+(item.answer?'<p><b>Expected response and scoring:</b> '+esc(item.answer)+'</p>':"")+alignLines(item,p).map(l=>'<p class="alignment">'+esc(l)+'</p>').join("")+'</section>';
 if(sourceCredit(p))html+='<aside class="credit">'+esc(sourceCredit(p))+'</aside>';
 }
 return '<!doctype html><html><head><meta charset="utf-8"><title>'+esc(p.title+" — "+resourceTitle(type))+'</title><style>@page{size:letter;margin:0.55in}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#222;max-width:780px;margin:24px auto;padding:12px;font-size:'+(p.supports.includes("Large print")?19:15)+'px}header{border-bottom:3px solid #6541a8;padding:0 0 8px;margin-bottom:14px}.subject{font-size:.78em;font-weight:bold;text-transform:uppercase;letter-spacing:.5px;color:#53437a}h1{font-size:1.75em;margin:8px 0;color:#3b245c}h2{font-size:1.07em;margin:0 0 7px}p{white-space:pre-wrap;line-height:1.5;overflow-wrap:anywhere;margin:5px 0 10px}section{border:1px solid #ccc;border-radius:6px;padding:12px;margin:10px 0;break-inside:avoid}.reference{border-left:4px solid #6541a8;background:#f4f2f8}.name-row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;margin-bottom:12px;font-weight:bold}.instructions{font-style:italic}.answer{height:30px;border-bottom:1px solid #888;margin-top:4px}.alignment,.credit{font-size:.8em;color:#555;overflow-wrap:anywhere}.credit{padding:8px 0;border-top:1px solid #ccc}.answer-key{break-before:page}.station{break-before:page}.station:first-of-type{break-before:auto}button{padding:11px 18px;background:#6541a8;color:#fff;border:0;border-radius:7px;margin-bottom:12px;font-size:14px;cursor:pointer}@media print{button{display:none}body{margin:0;padding:0;max-width:none}.reference{background:white}section{break-inside:avoid}h2{break-after:avoid}}</style></head><body><button onclick="window.print()">Print / Save as PDF</button>'+html+'</body></html>';
}
function printResource(p,type,teacher){
 const w=window.open("","_blank");if(!w){alert("Allow pop-ups to open the print preview.");return}
 w.document.write(resourcePrintHTML(p,type,teacher));w.document.close();
}
function alignmentCSV(p){
 const row=values=>values.map(v=>'"'+String(v??"").replace(/"/g,'""').replace(/^([=+\-@])/,"'$1")+'"').join(",");
 return "\uFEFF"+[row(["Activity ID","Resource","Activity","Content","Standards","IEP goals","Reviewed","Rationale","Suggested response","State","Grade"]),...p.activities.map(a=>row([a.id,a.type,a.title,a.content,activityStatus(a,p).s.map(id=>{let s=p.standards.find(x=>x.id===id);return s.state+" "+s.code+" ["+s.version+"]: "+s.description+" | "+s.source}).join("\n"),activityStatus(a,p).g.map(id=>{let g=p.goals.find(x=>x.id===id);return g.title+": "+g.description}).join("\n"),activityStatus(a,p).complete?"Reviewed":"Draft",a.rationale,a.answer,p.state,p.grade]))].join("\r\n");
}
