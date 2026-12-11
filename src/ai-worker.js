import{pipeline,env}from'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.1';
const ort=env.backends.onnx,d=`https://cdn.jsdelivr.net/npm/onnxruntime-web@${ort.versions.web}/dist/`;
ort.wasm.wasmPaths={mjs:d+'ort-wasm-simd-threaded.mjs',wasm:d+'ort-wasm-simd-threaded.wasm'};
let model;
onmessage=async({data})=>{try{model??=pipeline('text-generation','onnx-community/gemma-3-270m-it-ONNX',{dtype:'q4',device:'wasm',progress_callback:p=>p.status==='progress'&&postMessage({progress:`${p.file} ${Math.round(p.progress)}%`})});
const gen=await model;const out=await gen([{role:'user',content:data.prompt}],{max_new_tokens:90,do_sample:false});
postMessage({id:data.id,text:out[0].generated_text.at(-1).content})}catch(e){model=undefined;postMessage({id:data.id,error:String(e.message||e)})}};
