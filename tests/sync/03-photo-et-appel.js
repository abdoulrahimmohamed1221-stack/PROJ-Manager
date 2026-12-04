const {device,store,C,launch}=require('./harness.js');
(async()=>{const b=await launch();let ok=0,n=0;const T=(m,v)=>{n++;if(v)ok++;console.log((v?'OK  ':'FAIL')+' '+m)};
async function login(p,e,pw){await p.evaluate(()=>{if(me()){db.session=null;save()}location.hash='#/';render()});await p.waitForTimeout(200);await p.fill('#l-e',e);await p.fill('#l-p',pw);await p.click('form[data-form=login] button[type=submit]');await p.waitForTimeout(1200);return p.evaluate(()=>me()?.email||null)}
const A=await device(b,'A'),B=await device(b,'B'),Cd=await device(b,'C',{viewport:{width:390,height:800}});
await login(A,'abdoulkani@univ.dj','Abdoulkani@2026');await login(B,'ali@univ.dj','Ali@2026');await login(Cd,'ahmed@univ.dj','Ahmed@2026');
// ---- photo de profil ----
const png=await A.evaluate(()=>{const c=document.createElement('canvas');c.width=600;c.height=400;const x=c.getContext('2d');x.fillStyle='#1e88e5';x.fillRect(0,0,600,400);x.fillStyle='#ffca28';x.beginPath();x.arc(300,200,150,0,7);x.fill();return c.toDataURL('image/png').split(',')[1]});
await A.evaluate(()=>{location.hash='#/parametres'});await A.waitForTimeout(500);
T('bouton « Ajouter une photo » dans Paramètres',(await A.innerText('body')).includes('Ajouter une photo'));
await A.setInputFiles('input[data-change=photo17]',{name:'moi.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await A.waitForTimeout(1200);
const ph=await A.evaluate(()=>me().photo||'');T(`photo recadrée en JPEG 192×192 (${Math.round(ph.length/1024)} Ko)`,ph.startsWith('data:image/jpeg')&&ph.length<60000);
T('photo affichée dans l’en-tête',await A.evaluate(()=>!!document.querySelector('header .av img, .top .av img, .av img')));

await A.setInputFiles('input[data-change=photo17]',{name:'x.gif',mimeType:'image/gif',buffer:Buffer.from('GIF89a')});await A.waitForTimeout(500);
T('format refusé (GIF) : photo conservée',await A.evaluate(p=>me().photo===p,ph));
await B.waitForTimeout(800);T('photo visible sur l’appareil de B',await B.evaluate(()=>!!userById('u_abdoulkani').photo));
// ---- appel ----
for(const p of [A,B,Cd]){await p.evaluate(()=>{location.hash='#/projets/p_projmanager/discussion'});}
await A.waitForTimeout(800);
T('bandeau « Appel de groupe » dans la discussion',(await A.innerText('body')).includes('Appel de groupe'));
await A.click('[data-act=call17-join][data-v="1"]');await A.waitForTimeout(1500);
T('A : fenêtre d’appel ouverte',await A.evaluate(()=>!!document.getElementById('call17')&&CALL.room==='p_projmanager'));
await B.waitForTimeout(800);
T('B voit « Appel en cours » avec le nom de A',(await B.innerText('#call17-bar')).includes('Appel en cours')&&(await B.innerText('#call17-bar')).includes('Abdoulkani'));
T('B a reçu une notification d’appel',await B.evaluate(()=>db.notifications.some(x=>x.userId==='u_aliel'&&x.text.includes('appel de groupe'))));
await B.click('[data-act=call17-join][data-v="1"]');await Cd.waitForTimeout(500);await Cd.click('[data-act=call17-join][data-v="0"]');
await A.waitForTimeout(7000);
const st=async p=>p.evaluate(()=>({pcs:[...CALL.pcs.values()].map(x=>x.pc.connectionState),tiles:document.querySelectorAll('#call17 .c17-tile').length,
  vids:[...document.querySelectorAll('#call17 .c17-tile:not([data-id=me]) video')].map(v=>v.srcObject?v.srcObject.getTracks().map(t=>t.kind+':'+t.readyState).join(','):'none'),
  playing:[...document.querySelectorAll('#call17 .c17-tile:not([data-id=me]) video')].map(v=>v.videoWidth)}));
const sa=await st(A),sb=await st(B),sc=await st(Cd);console.log(JSON.stringify({sa,sb,sc}));
T('A connecté à B et C',sa.pcs.length===2&&sa.pcs.every(x=>x==='connected'));
T('B connecté à A et C',sb.pcs.length===2&&sb.pcs.every(x=>x==='connected'));
T('C connecté à A et B',sc.pcs.length===2&&sc.pcs.every(x=>x==='connected'));
T('3 vignettes chez chacun',sa.tiles===3&&sb.tiles===3&&sc.tiles===3);
T('A reçoit la vidéo de B (image affichée)',sa.playing.some(w=>w>0));
T('C (audio seul) apparaît sans vidéo chez A',await A.evaluate(()=>[...document.querySelectorAll('#call17 .c17-tile')].some(t=>t.classList.contains('novid')&&t.textContent.includes('Ahmed'))));

await B.click('#call17 [data-c=mic]');await A.waitForTimeout(1500);
T('B coupe son micro : icône visible chez A',await A.evaluate(()=>[...document.querySelectorAll('#call17 .c17-tile')].some(t=>t.textContent.includes('Ali')&&t.querySelector('.m svg'))));
await Cd.click('#call17 [data-c=cam]');await A.waitForTimeout(3000);
T('C active sa caméra en cours d’appel : vidéo reçue par A',await A.evaluate(()=>{const t=[...document.querySelectorAll('#call17 .c17-tile')].find(t=>t.textContent.includes('Ahmed'));return !!t&&!t.classList.contains('novid')&&t.querySelector('video').videoWidth>0}));
await A.click('#call17 [data-c=min]');await A.waitForTimeout(300);
T('A réduit l’appel : pastille « En appel », navigation possible',await A.evaluate(()=>document.getElementById('call17').classList.contains('min')));
await A.evaluate(()=>{location.hash='#/taches'});await A.waitForTimeout(600);T('l’appel continue en naviguant',await A.evaluate(()=>CALL.room==='p_projmanager'&&[...CALL.pcs.values()].every(x=>x.pc.connectionState==='connected')));
await A.click('#call17 .c17-pill');await A.waitForTimeout(300);await A.click('#call17 [data-c=end]');await A.waitForTimeout(2000);
T('A quitte : plus que 2 vignettes chez B',await B.evaluate(()=>document.querySelectorAll('#call17 .c17-tile').length===2));
T('A : fenêtre fermée, micro et caméra libérés',await A.evaluate(()=>!document.getElementById('call17')&&!CALL.local));
await B.click('#call17 [data-c=end]');await Cd.click('#call17 [data-c=end]');await A.waitForTimeout(1500);
T('plus personne en ligne dans l’appel',[...C('pm_calls/p_projmanager/peers').keys()].length===0);
const errs=[A,B,Cd].flatMap(p=>p.errs).filter(e=>!/Failed to load resource|bad HTTP response code \(404\)/.test(e));T('aucune erreur JavaScript',errs.length===0);if(errs.length)console.log(errs.slice(0,6));
console.log('== '+ok+'/'+n);await b.close()})();
