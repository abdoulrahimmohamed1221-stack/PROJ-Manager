/* ================= v17 : appel de groupe (audio et vidéo) dans la discussion du projet =================
   WebRTC en maillage (chaque participant est relié aux autres, 6 personnes au plus).
   La mise en relation passe par Firestore : pm_calls/{projet}/peers (présence) et pm_calls/{projet}/sig (offres, réponses, candidats). */
const CALL_MAX=6,CALL_STALE=35000;
const CALL_ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun2.l.google.com:19302']}]};
const CALL={room:null,sid:null,uid:null,local:null,cam:null,screen:null,mic:true,pcs:new Map(),peers:new Map(),remote:new Map(),unsubP:null,unsubS:null,hb:null,min:false,watch:null,watchRoom:null,watchPeers:new Map(),t0:0,tick:null};
const callOn=()=>typeof CLOUD!=='undefined'&&CLOUD.on;
const callLive=(m)=>[...m.values()].filter(x=>Date.now()-(+x.ping||0)<CALL_STALE);
const canCall17=(u,p)=>!!u&&!!p&&p.status!=='termine'&&canSeeProject(u,p);
/* ---- Bandeau au-dessus de la discussion ---- */
function callBar17(u,p){
  if(!canSeeProject(u,p))return '';
  const inThis=CALL.room===p.id;
  if(!callOn())return `<div class="card call17-bar"><div class="call17-ic">${CALL_SVG.phone}</div><div class="grow"><b>Appel de groupe</b><div class="small muted">Disponible sur la version en ligne de l’application (base de données partagée active).</div></div></div>`;
  callWatch17(p.id);
  return `<div class="card call17-bar" id="call17-bar" data-room="${esc(p.id)}">${callBarInner17(u,p)}</div>`}
function callBarInner17(u,p){
  const inThis=CALL.room===p.id;const live=callLive(CALL.watchRoom===p.id?CALL.watchPeers:new Map());
  const names=[...new Set(live.map(x=>x.name))];
  if(p.status==='termine')return `<div class="call17-ic">${CALL_SVG.phone}</div><div class="grow"><b>Appel de groupe</b><div class="small muted">Projet clôturé : les appels ne sont plus possibles.</div></div>`;
  return `<div class="call17-ic${live.length?' on':''}">${CALL_SVG.phone}</div><div class="grow"><b>${live.length?'Appel en cours':'Appel de groupe'}</b><div class="small muted">${live.length?`${esc(names.slice(0,4).join(', '))}${names.length>4?` et ${names.length-4} autre(s)`:''} · ${live.length} personne${live.length>1?'s':''}`:`Audio ou vidéo avec l’équipe du projet, jusqu’à ${CALL_MAX} personnes.`}</div></div>
  ${inThis?`<button class="btn sm" data-act="call17-open">Revenir à l’appel</button>`:CALL.room?`<span class="small muted">Vous êtes déjà dans un autre appel</span>`:
  `<button class="btn ghost sm" data-act="call17-join" data-id="${esc(p.id)}" data-v="0">${CALL_SVG.mic} ${live.length?'Rejoindre (audio)':'Appel audio'}</button><button class="btn sm" data-act="call17-join" data-id="${esc(p.id)}" data-v="1">${CALL_SVG.cam} ${live.length?'Rejoindre (vidéo)':'Appel vidéo'}</button>`}`}
function callBarUpdate17(){const b=document.getElementById('call17-bar');if(!b)return;const p=projById(b.dataset.room),u=me();if(p&&u)b.innerHTML=callBarInner17(u,p)}
function callWatch17(room){
  if(CALL.watchRoom===room&&CALL.watch)return;if(CALL.watch){CALL.watch();CALL.watch=null}
  CALL.watchRoom=room;CALL.watchPeers=new Map();const F=CLOUD.F,fs=CLOUD.fs;
  CALL.watch=F.onSnapshot(F.collection(fs,'pm_calls',room,'peers'),snap=>{
    snap.docChanges().forEach(ch=>{if(ch.type==='removed')CALL.watchPeers.delete(ch.doc.id);else CALL.watchPeers.set(ch.doc.id,ch.doc.data())});callBarUpdate17()},()=>{});
  clearInterval(CALL.tick);CALL.tick=setInterval(()=>{if(!document.getElementById('call17-bar')){if(CALL.watch){CALL.watch();CALL.watch=null;CALL.watchRoom=null}clearInterval(CALL.tick);return}callBarUpdate17()},10000)}
/* ---- Rejoindre / quitter ---- */
async function callJoin17(u,p,video){
  if(!callOn())return toast('L’appel de groupe nécessite la version en ligne de l’application.','err');
  if(CALL.room)return callShow17();
  if(!canCall17(u,p))return deny();
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof RTCPeerConnection==='undefined')return toast('Ce navigateur ne permet pas les appels. Utilisez Chrome, Edge, Firefox ou Safari récents.','err');
  if(callLive(CALL.watchRoom===p.id?CALL.watchPeers:new Map()).length>=CALL_MAX)return toast(`L’appel est complet (${CALL_MAX} personnes au maximum).`,'err');
  let st=null;
  try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:video?{width:{ideal:640},height:{ideal:480},facingMode:'user'}:false})}
  catch(e){if(video){try{st=await navigator.mediaDevices.getUserMedia({audio:true});toast('Caméra indisponible : vous rejoignez l’appel en audio.','warn')}catch(e2){}}}
  if(!st)return toast('Micro inaccessible. Autorisez le micro pour ce site dans le navigateur, puis réessayez.','err');
  const F=CLOUD.F,fs=CLOUD.fs;
  Object.assign(CALL,{room:p.id,sid:uid('cs'),uid:u.id,local:st,cam:st.getVideoTracks()[0]||null,screen:null,mic:true,min:false,t0:Date.now()});
  CALL.pcs=new Map();CALL.peers=new Map();CALL.remote=new Map();
  const first=!callLive(CALL.watchRoom===p.id?CALL.watchPeers:new Map()).length;
  await callPresence17();
  CALL.hb=setInterval(callPresence17,10000);
  CALL.unsubP=F.onSnapshot(F.collection(fs,'pm_calls',p.id,'peers'),snap=>{
    snap.docChanges().forEach(ch=>{const id=ch.doc.id;if(id===CALL.sid)return;
      if(ch.type==='removed'){CALL.peers.delete(id);callDrop17(id)}else CALL.peers.set(id,ch.doc.data())});
    callReconcile17()},e=>console.error('appel',e));
  CALL.unsubS=F.onSnapshot(F.collection(fs,'pm_calls',p.id,'sig'),snap=>{
    snap.docChanges().forEach(ch=>{if(ch.type!=='added')return;const d=ch.doc.data();if(!d||d.to!==CALL.sid)return;
      F.deleteDoc(F.doc(fs,'pm_calls',p.id,'sig',ch.doc.id)).catch(()=>{});callSignal17(d)})},e=>console.error('appel',e));
  if(first){participants(p).filter(x=>x!==u.id).forEach(x=>notify(x,`${u.name} a lancé un appel de groupe dans « ${p.name} ». Ouvrez la discussion pour rejoindre.`,'#/projets/'+p.id+'/discussion'));
    addLog('Appel de groupe',`${video?'Appel vidéo':'Appel audio'} lancé`,p.id,p.id);commit()}
  window.addEventListener('beforeunload',callUnload17);
  callShow17();
}
async function callPresence17(){if(!CALL.room)return;const F=CLOUD.F,fs=CLOUD.fs,u=userById(CALL.uid);
  try{await F.setDoc(F.doc(fs,'pm_calls',CALL.room,'peers',CALL.sid),{sid:CALL.sid,uid:CALL.uid,name:u?u.name:'',video:!!(CALL.cam&&CALL.cam.enabled)||!!CALL.screen,mic:CALL.mic,screen:!!CALL.screen,at:CALL.t0,ping:Date.now()})}catch(e){}
  /* le plus ancien participant nettoie les présences abandonnées */
  callLive(CALL.peers);[...CALL.peers.entries()].forEach(([id,x])=>{if(Date.now()-(+x.ping||0)>CALL_STALE*2&&CALL.sid<id)F.deleteDoc(F.doc(fs,'pm_calls',CALL.room,'peers',id)).catch(()=>{})})}
function callUnload17(){if(CALL.room){try{CLOUD.F.deleteDoc(CLOUD.F.doc(CLOUD.fs,'pm_calls',CALL.room,'peers',CALL.sid))}catch(e){}}}
async function callLeave17(){
  if(!CALL.room)return;const F=CLOUD.F,fs=CLOUD.fs,room=CALL.room,sid=CALL.sid;
  clearInterval(CALL.hb);if(CALL.unsubP)CALL.unsubP();if(CALL.unsubS)CALL.unsubS();
  CALL.pcs.forEach(x=>{try{x.pc.close()}catch(e){}});
  [CALL.local,CALL.screen&&CALL.screen.stream].forEach(s=>s&&s.getTracks().forEach(t=>t.stop()));if(CALL.cam)CALL.cam.stop();
  Object.assign(CALL,{room:null,sid:null,local:null,cam:null,screen:null,pcs:new Map(),peers:new Map(),remote:new Map(),unsubP:null,unsubS:null,hb:null});
  window.removeEventListener('beforeunload',callUnload17);
  const o=document.getElementById('call17');if(o)o.remove();
  try{await F.deleteDoc(F.doc(fs,'pm_calls',room,'peers',sid))}catch(e){}
  callBarUpdate17();
}
/* ---- Connexions entre participants ---- */
function callReconcile17(){
  const live=new Set(callLive(CALL.peers).map(x=>x.sid));
  [...CALL.pcs.keys()].forEach(id=>{if(!live.has(id))callDrop17(id)});
  live.forEach(id=>{if(!CALL.pcs.has(id)&&CALL.sid<id)callOffer17(id)});
  callTiles17()}
const callVT17=()=>CALL.screen?CALL.screen.track:(CALL.cam&&CALL.cam.readyState==='live'&&CALL.cam.enabled?CALL.cam:null);
function callPc17(other,offerer){
  const pc=new RTCPeerConnection(CALL_ICE);const x={pc,ice:[],vs:null};CALL.pcs.set(other,x);
  if(offerer){const a=CALL.local.getAudioTracks()[0];if(a)pc.addTrack(a,CALL.local);else pc.addTransceiver('audio',{direction:'sendrecv'});
    const tr=pc.addTransceiver('video',{direction:'sendrecv',streams:[CALL.local]});x.vs=tr.sender;const vt=callVT17();if(vt)tr.sender.replaceTrack(vt)}
  pc.onicecandidate=e=>{if(e.candidate)callSend17(other,'ice',e.candidate.toJSON())};
  pc.ontrack=e=>{let s=CALL.remote.get(other);if(!s){s=new MediaStream();CALL.remote.set(other,s)}if(!s.getTracks().includes(e.track))s.addTrack(e.track);callTiles17()};
  pc.onconnectionstatechange=()=>{callTiles17();if(pc.connectionState==='failed'&&CALL.sid<other){try{pc.restartIce();callOffer17(other,true)}catch(e){}}};
  return x}
async function callOffer17(other,restart){
  const x=CALL.pcs.get(other)||callPc17(other,true);
  try{const o=await x.pc.createOffer(restart?{iceRestart:true}:{});await x.pc.setLocalDescription(o);callSend17(other,'offer',{type:o.type,sdp:o.sdp})}catch(e){console.error('appel offre',e)}}
async function callSignal17(d){
  if(!CALL.room)return;let data;try{data=JSON.parse(d.d)}catch(e){return}const other=d.from;
  if(d.kind==='offer'){let x=CALL.pcs.get(other);const fresh=!x;if(!x)x=callPc17(other,false);
    try{await x.pc.setRemoteDescription(data);
      if(fresh){/* répondre sur les canaux proposés par l'appelant */
        x.pc.getTransceivers().forEach(tr=>{const k=tr.receiver.track&&tr.receiver.track.kind;if(!k)return;tr.direction='sendrecv';
          if(k==='audio'){const a=CALL.local.getAudioTracks()[0];if(a)tr.sender.replaceTrack(a).catch(()=>{});tr.sender.setStreams&&tr.sender.setStreams(CALL.local)}
          else if(k==='video'&&!x.vs){x.vs=tr.sender;const vt=callVT17();if(vt)tr.sender.replaceTrack(vt).catch(()=>{});tr.sender.setStreams&&tr.sender.setStreams(CALL.local)}})}
      await callFlush17(x);const a=await x.pc.createAnswer();await x.pc.setLocalDescription(a);callSend17(other,'answer',{type:a.type,sdp:a.sdp})}catch(e){console.error('appel réponse',e)}}
  else if(d.kind==='answer'){const x=CALL.pcs.get(other);if(!x)return;try{await x.pc.setRemoteDescription(data);await callFlush17(x)}catch(e){console.error('appel',e)}}
  else if(d.kind==='ice'){const x=CALL.pcs.get(other);if(!x)return;if(x.pc.remoteDescription)x.pc.addIceCandidate(data).catch(()=>{});else x.ice.push(data)}}
async function callFlush17(x){const q=x.ice.splice(0);for(const c of q){try{await x.pc.addIceCandidate(c)}catch(e){}}}
function callSend17(to,kind,data){const F=CLOUD.F,fs=CLOUD.fs;const id=Date.now().toString(36)+'_'+CALL.sid+'_'+Math.random().toString(36).slice(2,7);
  F.setDoc(F.doc(fs,'pm_calls',CALL.room,'sig',id),{from:CALL.sid,to,kind,d:JSON.stringify(data),at:Date.now()}).catch(e=>console.error('appel signal',e))}
function callDrop17(id){const x=CALL.pcs.get(id);if(x){try{x.pc.close()}catch(e){}CALL.pcs.delete(id)}CALL.remote.delete(id);callTiles17()}
/* ---- Micro, caméra, écran ---- */
function callVideoTrack17(t){CALL.pcs.forEach(x=>{if(x.vs)x.vs.replaceTrack(t).catch(()=>{})})}
async function callCam17(){
  if(CALL.screen)return toast('Arrêtez d’abord le partage d’écran.','warn');
  if(CALL.cam&&CALL.cam.readyState==='live'&&CALL.cam.enabled){CALL.cam.enabled=false;CALL.cam.stop();CALL.local.removeTrack(CALL.cam);CALL.cam=null;callVideoTrack17(null)}
  else{try{const s=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},facingMode:'user'}});CALL.cam=s.getVideoTracks()[0];CALL.local.addTrack(CALL.cam);callVideoTrack17(CALL.cam)}catch(e){return toast('Caméra inaccessible : autorisez-la pour ce site dans le navigateur.','err')}}
  callPresence17();callTiles17()}
function callMic17(){CALL.mic=!CALL.mic;CALL.local.getAudioTracks().forEach(t=>t.enabled=CALL.mic);callPresence17();callTiles17()}
async function callScreen17(){
  if(CALL.screen){CALL.screen.track.stop();CALL.screen=null;callVideoTrack17(CALL.cam&&CALL.cam.readyState==='live'?CALL.cam:null);callPresence17();return callTiles17()}
  try{const s=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false});const t=s.getVideoTracks()[0];CALL.screen={stream:s,track:t};
    t.onended=()=>{if(CALL.screen&&CALL.screen.track===t){CALL.screen=null;callVideoTrack17(CALL.cam&&CALL.cam.readyState==='live'?CALL.cam:null);callPresence17();callTiles17()}};
    callVideoTrack17(t);callPresence17();callTiles17()}catch(e){}}
/* ---- Fenêtre d'appel (hors de #root : elle reste ouverte quand on navigue) ---- */
const CALL_SVG={
  phone:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
  mic:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4"/></svg>',
  micOff:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 2l20 20M9 9v2a3 3 0 0 0 5.1 2.1M15 9.3V5a3 3 0 0 0-5.9-.6M19 10v1a7 7 0 0 1-1.1 3.8M5 10v1a7 7 0 0 0 11 5.7M12 18v4"/></svg>',
  cam:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>',
  camOff:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 2l20 20M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5 0h4a2 2 0 0 1 2 2v3.3l7-4.3v12"/></svg>',
  screen:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
  min:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>',
  end:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.7 13.3a16 16 0 0 0 3.4 2.4l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3 4.2 2 2 0 0 1 5 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8.9 9.8M22 2L2 22"/></svg>'};
function callShow17(){CALL.min=false;callTiles17()}
function callTiles17(){
  if(!CALL.room){const o=document.getElementById('call17');if(o)o.remove();return}
  let o=document.getElementById('call17');
  if(!o){o=document.createElement('div');o.id='call17';o.setAttribute('role','dialog');o.setAttribute('aria-label','Appel de groupe');document.body.appendChild(o);
    o.innerHTML=`<div class="c17-top"><div><b class="c17-title"></b><div class="small c17-sub"></div></div><button class="c17-b" data-c="min" title="Réduire (l’appel continue)" aria-label="Réduire">${CALL_SVG.min}</button></div><div class="c17-grid"></div>
    <div class="c17-bar"><button class="c17-b" data-c="mic"></button><button class="c17-b" data-c="cam"></button>${navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia&&!/Android|iPhone|iPad/i.test(navigator.userAgent)?`<button class="c17-b" data-c="screen"></button>`:''}<button class="c17-b end" data-c="end" title="Quitter l’appel" aria-label="Quitter l’appel">${CALL_SVG.end}</button></div>
    <button class="c17-pill" data-c="open"></button>`;
    o.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const c=b.dataset.c;
      if(c==='mic')callMic17();else if(c==='cam')callCam17();else if(c==='screen')callScreen17();else if(c==='end')callLeave17();
      else if(c==='min'){CALL.min=true;callTiles17()}else if(c==='open'){CALL.min=false;callTiles17()}})}
  const p=projById(CALL.room),u=userById(CALL.uid);
  o.classList.toggle('min',CALL.min);
  o.querySelector('.c17-title').textContent='Appel · '+(p?p.name:'');
  const live=callLive(CALL.peers);o.querySelector('.c17-sub').textContent=`${live.length+1} participant${live.length?'s':''} · audio et vidéo de pair à pair`;
  o.querySelector('.c17-pill').innerHTML=`<span class="dot"></span> En appel · ${live.length+1} · Ouvrir`;
  const vOn=!!(CALL.cam&&CALL.cam.readyState==='live'&&CALL.cam.enabled);
  const set=(c,on,ic,icOff,t1,t2)=>{const b=o.querySelector(`[data-c="${c}"]`);if(!b)return;b.innerHTML=on?ic:icOff;b.classList.toggle('off',!on);b.title=on?t1:t2;b.setAttribute('aria-label',b.title)};
  set('mic',CALL.mic,CALL_SVG.mic,CALL_SVG.micOff,'Couper le micro','Activer le micro');
  set('cam',vOn,CALL_SVG.cam,CALL_SVG.camOff,'Couper la caméra','Activer la caméra');
  const sb=o.querySelector('[data-c="screen"]');if(sb){sb.innerHTML=CALL_SVG.screen;sb.classList.toggle('act',!!CALL.screen);sb.title=CALL.screen?'Arrêter le partage d’écran':'Partager l’écran';sb.setAttribute('aria-label',sb.title)}
  const g=o.querySelector('.c17-grid');const want=[{id:'me',name:(u?u.name:'Moi')+' (vous)',user:u,stream:CALL.screen?CALL.screen.stream:CALL.local,video:vOn||!!CALL.screen,mic:CALL.mic,me:true}];
  live.forEach(x=>want.push({id:x.sid,name:x.name,user:userById(x.uid),stream:CALL.remote.get(x.sid)||null,video:!!x.video,mic:x.mic!==false,state:CALL.pcs.get(x.sid)?.pc.connectionState||'new'}));
  g.dataset.n=Math.min(want.length,6);
  [...g.children].forEach(el=>{if(!want.some(w=>w.id===el.dataset.id))el.remove()});
  want.forEach(w=>{let el=g.querySelector(`[data-id="${CSS.escape(w.id)}"]`);
    if(!el){el=document.createElement('div');el.className='c17-tile';el.dataset.id=w.id;el.innerHTML=`<video autoplay playsinline ${w.me?'muted':''}></video><div class="c17-av"></div><div class="c17-name"><span class="m"></span><span class="n"></span></div><div class="c17-st"></div>`;g.appendChild(el)}
    const v=el.querySelector('video');if(w.stream&&v.srcObject!==w.stream){v.srcObject=w.stream;v.play().catch(()=>{})}
    el.classList.toggle('novid',!w.video);el.classList.toggle('mirror',!!w.me&&!CALL.screen);
    const avb=el.querySelector('.c17-av');const k=(w.user&&w.user.photoAt||0)+'|'+(w.user?w.user.id:w.name);if(avb.dataset.k!==k){avb.dataset.k=k;avb.innerHTML=av(w.user||{id:w.id,name:w.name},'lg')}
    el.querySelector('.n').textContent=w.name;el.querySelector('.m').innerHTML=w.mic?'':CALL_SVG.micOff;
    el.querySelector('.c17-st').textContent=w.me?'':w.state==='connected'?'':w.state==='failed'?'Connexion impossible (réseau trop restrictif)':'Connexion…'})}
Object.assign(A9,{
  'call17-join'(el,id,u){const p=projById(id);if(!p)return;callJoin17(u,p,el.dataset.v==='1')},
  'call17-open'(){callShow17()}
});
/* La discussion du projet affiche le bandeau d'appel */
const commentsBlock17=commentsBlock;
commentsBlock=function(u,p,t){const h=commentsBlock17(u,p,t);return t?h:callBar17(u,p)+h};
document.head.insertAdjacentHTML('beforeend',`<style>
.call17-bar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px;padding:14px 18px}
.call17-bar .grow{flex:1;min-width:180px}.call17-bar .btn{display:inline-flex;align-items:center;gap:6px}
.call17-ic{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:var(--surface-2);color:var(--muted);flex:none}
.call17-ic.on{background:#16a34a;color:#fff;animation:c17p 1.6s infinite}@keyframes c17p{0%{box-shadow:0 0 0 0 rgba(22,163,74,.5)}100%{box-shadow:0 0 0 12px rgba(22,163,74,0)}}
#call17{position:fixed;inset:0;z-index:90;background:#0b0f17;color:#fff;display:flex;flex-direction:column}
#call17 .c17-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 18px}
#call17 .c17-sub{color:#9aa4b2}
#call17 .c17-grid{flex:1;display:grid;gap:10px;padding:0 14px;min-height:0;grid-template-columns:1fr;grid-auto-rows:1fr}
#call17 .c17-grid[data-n="2"]{grid-template-columns:1fr 1fr}#call17 .c17-grid[data-n="3"],#call17 .c17-grid[data-n="4"]{grid-template-columns:1fr 1fr}
#call17 .c17-grid[data-n="5"],#call17 .c17-grid[data-n="6"]{grid-template-columns:1fr 1fr 1fr}
@media (max-width:700px){#call17 .c17-grid[data-n="2"]{grid-template-columns:1fr}#call17 .c17-grid[data-n="5"],#call17 .c17-grid[data-n="6"]{grid-template-columns:1fr 1fr}}
.c17-tile{position:relative;background:#151b26;border-radius:14px;overflow:hidden;min-height:120px}
.c17-tile video{width:100%;height:100%;object-fit:cover;display:block}.c17-tile.mirror video{transform:scaleX(-1)}
.c17-tile .c17-av{position:absolute;inset:0;display:none;place-items:center}.c17-tile.novid .c17-av{display:grid}.c17-tile.novid video{opacity:0}
.c17-name{position:absolute;left:10px;bottom:10px;display:flex;align-items:center;gap:6px;background:rgba(0,0,0,.55);padding:4px 10px;border-radius:999px;font-size:13px}
.c17-name .m:empty{display:none}.c17-name .m{color:#f87171;display:inline-flex}
.c17-st{position:absolute;top:10px;left:10px;font-size:12px;color:#fbbf24}
.c17-bar{display:flex;justify-content:center;gap:12px;padding:16px calc(16px + env(safe-area-inset-bottom,0px))}
.c17-b{width:50px;height:50px;border-radius:50%;border:0;background:#273142;color:#fff;display:grid;place-items:center;cursor:pointer}
.c17-b:hover{background:#334155}.c17-b.off{background:#fff;color:#111}.c17-b.act{background:#2563eb}.c17-b.end{background:#dc2626;width:62px;border-radius:999px}
#call17 .c17-pill{display:none}
#call17.min{inset:auto;left:50%;transform:translateX(-50%);bottom:calc(16px + env(safe-area-inset-bottom,0px));background:transparent}
#call17.min>*:not(.c17-pill){display:none}
#call17.min .c17-pill{display:flex;align-items:center;gap:8px;border:0;background:#16a34a;color:#fff;padding:10px 18px;border-radius:999px;font-weight:600;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.3)}
#call17 .c17-pill .dot{width:8px;height:8px;border-radius:50%;background:#fff;animation:c17p 1.6s infinite}
</style>`);
