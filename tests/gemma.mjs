import{pipeline}from'@huggingface/transformers';
const g=await pipeline('text-generation','onnx-community/gemma-3-270m-it-ONNX',{dtype:'q4'});
const o=await g([{role:'user',content:'Say hello in one sentence.'}],{max_new_tokens:30});
const t=o[0].generated_text.at(-1).content;console.log('Gemma output:',t);if(!t.trim())process.exit(1);
