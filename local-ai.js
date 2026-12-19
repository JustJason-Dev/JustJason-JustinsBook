/* Isolate model loading and inference from the UI. No remote inference. */
let activeAIWorker=null, stopAI=null, aiCancelled=false;
function cancelLocalAI(){aiCancelled=true;stopAI?.();}
function runAIWorker(config,standards,goals,progress,backend){
 return new Promise((resolve,reject)=>{
  let worker, idle, total, done=false;
  const finish=(error,result)=>{if(done)return;done=true;clearTimeout(idle);clearTimeout(total);worker?.terminate();activeAIWorker=null;stopAI=null;error?reject(error):resolve(result);};
  const reset=()=>{clearTimeout(idle);idle=setTimeout(()=>finish(Error(backend+' AI stalled for 90 seconds')),90000);};
  try{worker=new Worker(new URL('ai-worker.js?v=0.5.3',document.baseURI),{type:'module'});activeAIWorker=worker;stopAI=()=>finish(Error('AI cancelled'));worker.onmessage=({data})=>{if(data.error)finish(Error(data.error));else if(data.result)finish(null,data.result);else if(data.progress){reset();progress(data.progress);}};worker.onerror=e=>finish(Error(e.message||'AI worker failed'));worker.onmessageerror=()=>finish(Error('AI worker message failed'));reset();total=setTimeout(()=>finish(Error('AI exceeded five-minute limit')),300000);worker.postMessage({config,standards,goals,backend});}catch(e){finish(e);}
 });
}
async function localGenerate(config,standards,goals,progress){
 aiCancelled=false;let gpu=false;
 try{gpu=!!(navigator.gpu&&await Promise.race([navigator.gpu.requestAdapter(),new Promise(r=>setTimeout(()=>r(null),5000))]));}catch{}
 if(aiCancelled)throw Error('AI cancelled');
 if(gpu){try{return await runAIWorker(config,standards,goals,progress,'gpu');}catch(e){if(aiCancelled)throw e;}}
 // CPU inference is optional: even a worker can exhaust system memory.
 if(!confirm('GPU AI is unavailable. CPU AI may be slow and use substantial memory. Try it in the background? Choose Cancel to use regular resource generation instead.'))throw Error('CPU AI skipped');
 if(aiCancelled)throw Error('AI cancelled');
 progress('Loading CPU AI in background…');return runAIWorker(config,standards,goals,progress,'cpu');
}
