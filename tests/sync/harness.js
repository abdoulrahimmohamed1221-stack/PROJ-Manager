// Banc de test : simule Firebase Hosting et Firestore (base partagée en mémoire) pour plusieurs « appareils » (navigateurs).
const fs=require('fs');const {chromium}=require('playwright');
const HTML=fs.readFileSync(require('path').resolve(__dirname,'../../public/index.html'),'utf8');
const MA=fs.readFileSync(__dirname+'/mock-app.js','utf8'),MF=fs.readFileSync(__dirname+'/mock-fs.js','utf8');
const store={};const pages=new Set();const stats={writes:0};
const C=n=>store[n]=store[n]||new Map();
async function emit(col,ch){for(const p of pages){try{await p.evaluate(([c,h])=>window.__fsEmit&&window.__fsEmit(c,h),[col,ch])}catch(e){}}}
async function fsOp(src,o,...a){
  if(o==='list')return [...C(a[0]).entries()];
  if(o==='get')return C(a[0]).get(a[1])??null;
  if(o==='set'){const ex=C(a[0]).has(a[1]);C(a[0]).set(a[1],a[2]);stats.writes++;setTimeout(()=>emit(a[0],[[ex?'modified':'added',a[1],a[2]]]),5);return true}
  if(o==='del'){C(a[0]).delete(a[1]);setTimeout(()=>emit(a[0],[['removed',a[1],null]]),5);return true}
  if(o==='batch'){const by={};for(const [k,c,id,d] of a[0]){const ex=C(c).has(id);if(k==='set'){C(c).set(id,d);stats.writes++}else C(c).delete(id);(by[c]=by[c]||[]).push([k==='set'?(ex?'modified':'added'):'removed',id,d||null])}setTimeout(()=>{for(const c in by)emit(c,by[c])},5);return true}
}
async function device(b,name,opt={}){
  const ctx=await b.newContext({viewport:opt.viewport||{width:1280,height:850},deviceScaleFactor:opt.dsf||1.5,permissions:['camera','microphone']});
  await ctx.exposeBinding('__fsOp',(src,...a)=>opt.offline&&opt.offline()?Promise.reject(new Error('hors ligne')):fsOp(src,...a));
  await ctx.route('**/*',r=>{const u=r.request().url();
    if(u.includes('/__/firebase/init.json'))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({apiKey:'AIzaTEST',projectId:'prog-manager',authDomain:'prog-manager.firebaseapp.com',appId:'1:1:web:1'})});
    if(u.endsWith('firebase-app.js'))return r.fulfill({status:200,contentType:'text/javascript',body:MA});
    if(u.endsWith('firebase-firestore.js'))return r.fulfill({status:200,contentType:'text/javascript',body:MF});
    if(u.startsWith('https://prog-manager.web.app/sw.js'))return r.fulfill({status:404,body:''});
    if(u.startsWith('https://prog-manager.web.app/'))return r.fulfill({status:200,contentType:'text/html',body:HTML});
    return r.abort()});
  const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(name+': '+e.message));p.on('console',m=>{if(m.type()==='error')p.errs.push(name+' console: '+m.text())});
  if(opt.time)await p.clock.setFixedTime(opt.time);pages.add(p);await p.goto('https://prog-manager.web.app/');await p.waitForTimeout(2500);return p}
const launch=()=>chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--disable-features=WebRtcHideLocalIpsWithMdns','--autoplay-policy=no-user-gesture-required']});
module.exports={device,store,stats,C,chromium,launch};
