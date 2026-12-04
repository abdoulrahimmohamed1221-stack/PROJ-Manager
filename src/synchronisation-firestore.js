/* ================= v16 : synchronisation en ligne (Firebase Firestore) =================
   Quand l'application est servie par Firebase Hosting, la configuration du projet est lue à /__/firebase/init.json
   et toutes les données sont partagées entre les appareils :
   - collection pm_rec : un document par enregistrement (table~id), plus « _meta » pour les réglages ;
   - collection pm_files : le contenu des fichiers, découpé en morceaux de 600 000 caractères.
   Ailleurs (fichier ouvert en local, démonstration, artefact), l'application reste en mode local comme avant. */
const CLOUD_SDK='https://www.gstatic.com/firebasejs/10.12.2/';
const CLOUD_CHUNK=600000,CLOUD_CFG_KEY='projmanager.cloudcfg';
const CLOUD={on:false,state:'local',cfg:null,F:null,fs:null,shadow:new Map(),timer:null,pushing:false,again:false,last:0,err:'',unsub:null,cid:Math.random().toString(36).slice(2,10)};
const cloudKey=(t,id)=>(t+'~'+String(id)).replace(/\//g,'%2F');
function cloudDocs(o){
  const m=new Map();const meta={};
  Object.keys(o).forEach(k=>{if(k==='session')return;const v=o[k];
    if(Array.isArray(v)){if(v.every(x=>isObj(x)&&typeof x.id==='string'&&x.id))v.forEach(x=>m.set(cloudKey(k,x.id),JSON.stringify(x)));else m.set('_tbl~'+k,JSON.stringify(v))}
    else meta[k]=v});
  m.set('_meta',JSON.stringify(meta));return m}
function cloudSetBadge(){
  let b=document.getElementById('cloud16');
  if(!CLOUD.on&&CLOUD.state==='local'){if(b)b.remove();return}
  if(!b){b=document.createElement('div');b.id='cloud16';b.className='cloud16';document.body.appendChild(b)}
  const L={sync:['ok','Données partagées en ligne'],busy:['busy','Synchronisation…'],off:['off','Hors ligne : les modifications seront envoyées au retour du réseau'],err:['err','Base en ligne inaccessible']}[CLOUD.state]||['off',''];
  b.dataset.st=L[0];b.title=L[1]+(CLOUD.err?' ('+CLOUD.err+')':'');b.innerHTML=`<span class="d"></span><span class="t">${esc(L[0]==='ok'?'En ligne':L[0]==='busy'?'Envoi…':L[0]==='off'?'Hors ligne':'Erreur')}</span>`}
function cloudState(s,err){CLOUD.state=s;if(err!==undefined)CLOUD.err=err;cloudSetBadge()}
async function cloudConfig(){
  try{const c=JSON.parse(localStorage.getItem(CLOUD_CFG_KEY)||'null');if(c&&c.projectId&&c.apiKey)return c}catch(e){}
  if(location.protocol!=='https:'||/claude\.ai$|claudeusercontent|anthropic/.test(location.hostname))return null;
  try{const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),6000);const r=await fetch('/__/firebase/init.json',{cache:'no-store',signal:ctl.signal});clearTimeout(t);
    if(!r.ok)return null;const c=await r.json();return c&&c.projectId&&c.apiKey?c:null}catch(e){return null}}
async function cloudStart(){
  if(typeof IS_DEMO!=='undefined'&&IS_DEMO)return false;
  const cfg=await cloudConfig();if(!cfg)return false;
  CLOUD.cfg=cfg;cloudState('busy');
  try{
    const A=await import(CLOUD_SDK+'firebase-app.js');const F=await import(CLOUD_SDK+'firebase-firestore.js');
    const app=A.initializeApp({apiKey:cfg.apiKey,authDomain:cfg.authDomain,projectId:cfg.projectId,appId:cfg.appId},'pm16');
    let fs;try{fs=F.initializeFirestore(app,{experimentalAutoDetectLongPolling:true,localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}
      catch(e){try{fs=F.initializeFirestore(app,{experimentalAutoDetectLongPolling:true})}catch(e2){fs=F.getFirestore(app)}}
    CLOUD.F=F;CLOUD.fs=fs;
    window.addEventListener('online',()=>{cloudQueue();cloudSetBadge()});window.addEventListener('offline',()=>cloudState('off'));
    await new Promise(res=>{const to=setTimeout(()=>{cloudState('off','première connexion au serveur en attente');res()},15000);cloudListen(()=>{clearTimeout(to);res()})});
    return CLOUD.on;
  }catch(e){console.error('cloud16',e);CLOUD.on=false;cloudState('err',String(e&&e.message||e).slice(0,140));
    setTimeout(()=>{cloudStart().then(ok=>{if(ok)render()})},30000);return false}
}
/* Première image reçue du serveur : la base en ligne fait foi. Si elle est vide, cet appareil la remplit. */
function cloudFirst(snap){
  const remote=new Map();snap.forEach(d=>{const v=d.data();if(v&&typeof v.d==='string')remote.set(d.id,v.d)});
  CLOUD.on=true;
  if(!remote.size){CLOUD.shadow=new Map();cloudPush(true).then(cloudUploadAllFiles)}
  else{const sess=db.session;db=cloudBuild(remote,sess);
    const o=sanitize(JSON.parse(JSON.stringify(db)));if(o){o.session=sess;db=o}
    if(db.session&&!db.users.some(x=>x.id===db.session.uid&&x.status==='active'))db.session=null;
    /* Référence = ce que cet appareil affiche : le nettoyage local ne modifie ni ne supprime rien en ligne */
    CLOUD.shadow=cloudDocs(db);cloudSaveLocal()}
}
function cloudBuild(remote,sess){
  const o=emptyDb();Object.keys(o).forEach(k=>{if(Array.isArray(o[k]))o[k]=[]});
  const pending=[];
  remote.forEach((d,k)=>{let v;try{v=JSON.parse(d)}catch(e){return}
    if(k==='_meta'){if(isObj(v))Object.keys(v).forEach(x=>{if(x!=='session'&&!Array.isArray(v[x]))o[x]=v[x]})}
    else if(k.startsWith('_tbl~')){if(Array.isArray(v))o[k.slice(5)]=v}
    else{const t=k.slice(0,k.indexOf('~'));if(!t)return;pending.push([t,v])}});
  pending.sort((a,b)=>(+a[1].at||+a[1].createdAt||0)-(+b[1].at||+b[1].createdAt||0));
  pending.forEach(([t,v])=>{if(!Array.isArray(o[t]))o[t]=[];if(isObj(v))o[t].push(v)});
  if(Array.isArray(o.logs))o.logs.sort((x,y)=>(+x.at||0)-(+y.at||0));
  o.session=sess;return o}
function cloudSaveLocal(){try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}}
function cloudQueue(){if(!CLOUD.on)return;clearTimeout(CLOUD.timer);CLOUD.timer=setTimeout(()=>cloudPush(false),250)}
async function cloudPush(all){
  if(!CLOUD.on)return;if(CLOUD.pushing){CLOUD.again=true;return}
  CLOUD.pushing=true;const F=CLOUD.F,fs=CLOUD.fs;
  try{
    const cur=cloudDocs(db);const sets=[],dels=[];
    cur.forEach((v,k)=>{if(all||CLOUD.shadow.get(k)!==v)sets.push([k,v])});
    CLOUD.shadow.forEach((v,k)=>{if(!cur.has(k))dels.push(k)});
    if(sets.length||dels.length){
      cloudState('busy');
      const prev=new Map(CLOUD.shadow);sets.forEach(([k,v])=>CLOUD.shadow.set(k,v));dels.forEach(k=>CLOUD.shadow.delete(k));
      const ops=[...sets.map(x=>['s',...x]),...dels.map(k=>['d',k])];
      try{for(let i=0;i<ops.length;i+=400){const b=F.writeBatch(fs);
          ops.slice(i,i+400).forEach(([op,k,v])=>{const r=F.doc(fs,'pm_rec',k);if(op==='s')b.set(r,{d:v,by:CLOUD.cid,at:Date.now()});else b.delete(r)});
          await b.commit()}
        CLOUD.last=Date.now();cloudState(navigator.onLine===false?'off':'sync','');
      }catch(e){CLOUD.shadow=prev;cloudState(navigator.onLine===false?'off':'err',String(e&&e.message||e).slice(0,140));setTimeout(cloudQueue,15000)}
    }
  }finally{CLOUD.pushing=false;if(CLOUD.again){CLOUD.again=false;cloudQueue()}}
}
function cloudListen(onFirst){
  const F=CLOUD.F,fs=CLOUD.fs;if(CLOUD.unsub)CLOUD.unsub();let first=!CLOUD.on;
  CLOUD.unsub=F.onSnapshot(F.collection(fs,'pm_rec'),{includeMetadataChanges:true},snap=>{
    const md=snap.metadata||{};
    if(first){if(md.fromCache)return; /* on attend la réponse du serveur avant de décider */
      first=false;const was=CLOUD.state;cloudFirst(snap);cloudState(navigator.onLine===false?'off':'sync','');
      if(onFirst)onFirst();else{cloudAfterRemote()}return}
    let changed=false;
    snap.docChanges().forEach(ch=>{const k=ch.doc.id;
      if(ch.type==='removed'){if(!CLOUD.shadow.has(k))return;CLOUD.shadow.delete(k);cloudRemove(k);changed=true;return}
      const v=ch.doc.data();if(!v||typeof v.d!=='string'||CLOUD.shadow.get(k)===v.d)return;
      CLOUD.shadow.set(k,v.d);cloudApply(k,v.d);changed=true});
    if(changed)cloudAfterRemote();
    if(!CLOUD.pushing)cloudState(navigator.onLine===false||md.fromCache?'off':'sync');
  },e=>{console.error('cloud16 listen',e);cloudState('err',String(e&&e.message||e).slice(0,140));setTimeout(()=>cloudListen(onFirst),20000)})}
function cloudApply(k,d){let v;try{v=JSON.parse(d)}catch(e){return}
  if(k==='_meta'){if(isObj(v))Object.keys(v).forEach(x=>{if(x!=='session'&&!Array.isArray(v[x]))db[x]=v[x]});return}
  if(k.startsWith('_tbl~')){if(Array.isArray(v))db[k.slice(5)]=v;return}
  const t=k.slice(0,k.indexOf('~'));if(!t||!isObj(v))return;if(!Array.isArray(db[t]))db[t]=[];
  const i=db[t].findIndex(x=>x&&x.id===v.id);if(i>=0)db[t][i]=v;else{db[t].push(v);if(t==='logs')db.logs.sort((x,y)=>(+x.at||0)-(+y.at||0))}}
function cloudRemove(k){if(k==='_meta'||k.startsWith('_tbl~'))return;const t=k.slice(0,k.indexOf('~'));const id=k.slice(k.indexOf('~')+1).replace(/%2F/g,'/');
  if(Array.isArray(db[t]))db[t]=db[t].filter(x=>!(x&&x.id===id))}
let cloudRT=null;
function cloudAfterRemote(){
  if(db.session&&!db.users.some(x=>x.id===db.session.uid&&x.status==='active'))db.session=null;
  cloudSaveLocal();clearTimeout(cloudRT);
  cloudRT=setTimeout(()=>{if(modalOpen){pendingRender=true;return}if(typing()){staleRender=true;return}const y=scrollY;render();scrollTo(0,y)},120)}
/* ---- Fichiers ---- */
async function cloudFilePut(id,data){if(!CLOUD.on||typeof data!=='string')return;const F=CLOUD.F,fs=CLOUD.fs;
  const n=Math.max(1,Math.ceil(data.length/CLOUD_CHUNK));
  try{for(let i=0;i<n;i++)await F.setDoc(F.doc(fs,'pm_files',id+'~'+i),{id,i,n,part:data.slice(i*CLOUD_CHUNK,(i+1)*CLOUD_CHUNK)})}catch(e){console.error('cloud16 fichier',e);cloudState('err','fichier non envoyé : '+String(e&&e.message||e).slice(0,100))}}
async function cloudFileGet(id){if(!CLOUD.on)return null;const F=CLOUD.F,fs=CLOUD.fs;
  try{const d0=await F.getDoc(F.doc(fs,'pm_files',id+'~0'));if(!d0.exists())return null;const f=d0.data();let s=f.part||'';
    for(let i=1;i<(+f.n||1);i++){const d=await F.getDoc(F.doc(fs,'pm_files',id+'~'+i));if(!d.exists())return null;s+=d.data().part||''}
    return s.startsWith('data:')?s:null}catch(e){return null}}
async function cloudFileDel(id){if(!CLOUD.on)return;const F=CLOUD.F,fs=CLOUD.fs;
  try{const d0=await F.getDoc(F.doc(fs,'pm_files',id+'~0'));const n=d0.exists()?(+d0.data().n||1):1;for(let i=0;i<n;i++)await F.deleteDoc(F.doc(fs,'pm_files',id+'~'+i))}catch(e){}}
async function cloudUploadAllFiles(){for(const f of db.files||[]){const v=await idbGet0(f.id);if(v)await cloudFilePut(f.id,v)}}
const idbPut0=idbPut,idbGet0=idbGet,idbDel0=idbDel;
idbPut=async function(id,val){const ok=await idbPut0(id,val);if(ok)await cloudFilePut(id,val);return ok};
idbGet=async function(id){let v=await idbGet0(id);if(!v&&CLOUD.on){v=await cloudFileGet(id);if(v)await idbPut0(id,v)}return v};
idbDel=async function(id){await idbDel0(id);await cloudFileDel(id)};
/* ---- Chaque enregistrement local est aussi envoyé en ligne ---- */
const save0=save;
save=function(){const r=save0.apply(this,arguments);if(r)cloudQueue();return r};
/* ---- Paramètres de l'administrateur ---- */
function cloudCard16(u){if(u.role!=='admin')return '';
  const st={sync:'<span class="badge ok">Connectée</span>',busy:'<span class="badge">Envoi en cours</span>',off:'<span class="badge warn">Hors ligne</span>',err:'<span class="badge bad">Erreur</span>',local:'<span class="badge">Non activée</span>'}[CLOUD.state]||'';
  return `<div class="card" style="margin-top:16px"><h2 style="margin-bottom:6px">Base de données en ligne ${st}</h2>
  ${CLOUD.on?`<p class="muted" style="margin:0 0 12px">Les données sont partagées entre tous les appareils grâce à Firebase Firestore (projet <b>${esc(CLOUD.cfg.projectId)}</b>). Un message, un fichier ou une modification apparaît sur les autres appareils en quelques secondes.</p>
  <div class="grid g4">${kpi(CLOUD.shadow.size,'Enregistrements en ligne')}${kpi((db.files||[]).length,'Fichiers')}${kpi(CLOUD.last?new Date(CLOUD.last).toLocaleTimeString('fr-FR'):'—','Dernier envoi')}</div>
  <div class="row" style="margin-top:12px;justify-content:flex-start"><button class="btn ghost sm" data-act="cloud16-push">Renvoyer toutes les données de cet appareil</button></div>`
  :`<p class="muted" style="margin:0 0 12px">${CLOUD.state==='err'?`La base en ligne n’a pas pu être jointe${CLOUD.err?` : ${esc(CLOUD.err)}`:''}. Vérifiez que Firestore est créé dans la console Firebase et que ses règles sont publiées. Nouvel essai automatique toutes les 30 secondes.`:'Les données sont enregistrées dans ce navigateur uniquement. La base en ligne s’active automatiquement quand l’application est publiée sur Firebase Hosting avec Firestore créé.'}</p>`}
  </div>`}
const viewSettings16=viewSettings;
viewSettings=function(u){return viewSettings16(u)+cloudCard16(u)};
Object.assign(A9,{
  async 'cloud16-push'(el,id,u){if(u.role!=='admin'||!CLOUD.on)return deny();el.disabled=true;await cloudPush(true);await cloudUploadAllFiles();toast('Toutes les données de cet appareil ont été envoyées en ligne.','ok');render()}
});
document.head.insertAdjacentHTML('beforeend',`<style>.cloud16{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:60;display:flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:var(--surface,#fff);border:1px solid var(--surface-2,#ddd);font-size:12px;color:var(--muted,#666);box-shadow:var(--shadow,0 2px 8px rgba(0,0,0,.08));pointer-events:auto}
.cloud16 .d{width:8px;height:8px;border-radius:50%;background:#16a34a}.cloud16[data-st=busy] .d{background:#2563eb}.cloud16[data-st=off] .d{background:#d97706}.cloud16[data-st=err] .d{background:#dc2626}
@media print{.cloud16{display:none}}@media (max-width:900px){.cloud16{right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));padding:6px}.cloud16 .t{display:none}}</style>`);
