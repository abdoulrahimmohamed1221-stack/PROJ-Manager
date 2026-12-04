const op=(...a)=>window.__fsOp(...a);
window.__fsL=window.__fsL||{};
window.__fsEmit=(col,ch)=>{Object.values(window.__fsL).forEach(l=>{if(l.col===col)l.cb({metadata:{fromCache:false},docChanges:()=>ch.map(([type,id,d])=>({type,doc:{id,data:()=>d}}))})})};
export function initializeFirestore(app,o){return {app}}
export function persistentLocalCache(o){return o}
export function persistentMultipleTabManager(){return {}}
export function getFirestore(app){return {app}}
export function collection(fs,...parts){return {col:parts.join('/')}}
export function doc(fs,...parts){return {col:parts.slice(0,-1).join('/'),id:parts[parts.length-1]}}
export async function getDocs(c){const arr=await op('list',c.col);return {forEach:f=>arr.forEach(([id,d])=>f({id,data:()=>d}))}}
export async function getDoc(r){const d=await op('get',r.col,r.id);return {exists:()=>d!=null,data:()=>d}}
export async function setDoc(r,d){await op('set',r.col,r.id,d)}
export async function deleteDoc(r){await op('del',r.col,r.id)}
export function writeBatch(){const ops=[];return {set:(r,d)=>{ops.push(['set',r.col,r.id,d])},delete:r=>{ops.push(['del',r.col,r.id])},commit:()=>op('batch',ops)}}
export function onSnapshot(c,o,cb,err){if(typeof o==='function'){err=cb;cb=o}const key=String(Math.random());cb({metadata:{fromCache:true},size:0,forEach(){},docChanges:()=>[]});op('list',c.col).then(arr=>{window.__fsL[key]={col:c.col,cb};cb({metadata:{fromCache:false},size:arr.length,forEach:f=>arr.forEach(([id,d])=>f({id,data:()=>d})),docChanges:()=>arr.map(([id,d])=>({type:'added',doc:{id,data:()=>d}}))})}).catch(e=>err&&err(e));return()=>{delete window.__fsL[key]}}
