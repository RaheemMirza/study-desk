export async function openStore(){
 const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('telangana-study-desk',1);r.onupgradeneeded=()=>r.result.createObjectStore('desk');r.onerror=()=>reject(r.error);r.onsuccess=()=>resolve(r.result)});
 function op(write,value){return new Promise((resolve,reject)=>{const tx=db.transaction('desk',write?'readwrite':'readonly'),s=tx.objectStore('desk'),r=write?s.put(value,'progress'):s.get('progress');tx.oncomplete=()=>resolve(r.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}
 return {read:()=>op(false),save:v=>op(true,v)}
}
export function score(items,answers,penalty=0.2){let right=0,wrong=0;items.forEach((q,i)=>{if(answers[i]!=null){if(answers[i]===q.key)right++;else wrong++}});let attempted=right+wrong;return {right,wrong,attempted,blank:items.length-attempted,marks:+(right-wrong*penalty).toFixed(3),accuracy:attempted?Math.round(right*100/attempted):0}}
