import vm from 'node:vm';import fs from 'node:fs';import assert from 'node:assert/strict';
const source=fs.readFileSync('local-ai.js','utf8');
for(const [gpu,fail,expected] of [[false,false,['cpu']],[true,false,['gpu']],[true,true,['gpu','cpu']]]){
 const calls=[];const box=vm.createContext({navigator:{gpu:gpu?{requestAdapter:async()=>({})}:undefined},calls,fail});vm.runInContext(source,box);vm.runInContext(`generateWithBackend=async (...args)=>{const backend=args.at(-1);calls.push(backend);if(backend==='gpu'&&fail)throw Error('GPU failure');return {backend}}`,box);await vm.runInContext('localGenerate({},[],[],()=>{})',box);assert.deepEqual(calls,expected);
}
console.log('GPU detection and CPU fallback dispatch passed (mocked).');
