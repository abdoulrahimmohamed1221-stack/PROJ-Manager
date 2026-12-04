const {device,store,stats,C,chromium}=require('./harness.js');
(async()=>{const b=await chromium.launch();let ok=0,n=0;const T=(m,v)=>{n++;if(v)ok++;console.log((v?'OK  ':'FAIL')+' '+m)};
const A=await device(b,'A');
T('A : base en ligne remplie au premier lancement',C('pm_rec').size>100);
T('A : badge « En ligne »',await A.evaluate(()=>document.getElementById('cloud16')?.dataset.st==='ok'));
const B=await device(b,'B');
const cmp=async k=>[await A.evaluate(k=>db[k].length,k),await B.evaluate(k=>db[k].length,k)];
for(const k of ['users','projects','tasks','payments','logs']){const [x,y]=await cmp(k);T(`B a les mêmes ${k} que A (${x}/${y})`,x===y&&x>0)}
T('B : mêmes identifiants de paiement',JSON.stringify(await A.evaluate(()=>db.payments.map(p=>p.id).sort()))===JSON.stringify(await B.evaluate(()=>db.payments.map(p=>p.id).sort())));
async function login(p,e,pw){await p.evaluate(()=>{if(me()){db.session=null;save()}location.hash='#/';render()});await p.waitForTimeout(200);await p.fill('#l-e',e);await p.fill('#l-p',pw);await p.click('form[data-form=login] button[type=submit]');await p.waitForTimeout(1200);return p.evaluate(()=>me()?.email||null)}
T('A connecté (chef de projet)',await login(A,'abdoulkani@univ.dj','Abdoulkani@2026')==='abdoulkani@univ.dj');
T('B connecté (membre)',await login(B,'ali@univ.dj','Ali@2026')==='ali@univ.dj');
T('la connexion de B ne déconnecte pas A',await A.evaluate(()=>me()?.email)==='abdoulkani@univ.dj');
await A.evaluate(()=>{location.hash='#/projets/p_projmanager/discussion'});await B.evaluate(()=>{location.hash='#/projets/p_projmanager/discussion'});await A.waitForTimeout(600);
await A.fill('form[data-form=comment] textarea','Bonjour l’équipe, test de synchronisation 123');await A.click('form[data-form=comment] button.btn');await A.waitForTimeout(1500);
T('B reçoit le message de A sans recharger',(await B.innerText('body')).includes('test de synchronisation 123'));
// fichier
const big='x'.repeat(1400000);
await A.setInputFiles('form[data-form=comment] input[type=file]',[{name:'cahier.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\n'+big)}]);await A.waitForTimeout(300);
await A.fill('form[data-form=comment] textarea','Voici le fichier');await A.click('form[data-form=comment] button.btn');await A.waitForTimeout(2500);
T('fichier découpé en morceaux en ligne',[...C('pm_files').keys()].filter(k=>k.includes('~')).length>=3);
T('B voit le message avec le fichier',(await B.innerText('body')).includes('cahier.pdf'));
const fid=await B.evaluate(()=>db.files.find(f=>f.name==='cahier.pdf')?.id);
const got=await B.evaluate(async id=>{const v=await idbGet(id);return v?v.length:0},fid);
const orig=await A.evaluate(async id=>{const v=await idbGet0(id);return v?v.length:0},fid);
T(`B ouvre le fichier envoyé par A (${got} = ${orig} caractères)`,got>0&&got===orig);
// B répond
await B.fill('form[data-form=comment] textarea','Bien reçu, merci');await B.click('form[data-form=comment] button.btn');await B.waitForTimeout(1500);
T('A reçoit la réponse de B',(await A.innerText('body')).includes('Bien reçu, merci'));
// saisie en cours protégée
await A.fill('form[data-form=comment] textarea','je suis en train d’écrire');await A.focus('form[data-form=comment] textarea');
await B.fill('form[data-form=comment] textarea','deuxième message de B');await B.click('form[data-form=comment] button.btn');await B.waitForTimeout(1500);
T('le texte en cours de saisie sur A n’est pas effacé',await A.inputValue('form[data-form=comment] textarea')==='je suis en train d’écrire');
await A.evaluate(()=>document.activeElement.blur());await A.waitForTimeout(500);
T('le message arrive dès la fin de la saisie',(await A.innerText('body')).includes('deuxième message de B'));
// suppression
const cid=await A.evaluate(()=>db.comments.find(c=>c.text&&c.text.includes('synchronisation 123'))?.id);
await A.evaluate(id=>{db.comments=db.comments.filter(c=>c.id!==id);commit()},cid);await A.waitForTimeout(1200);
T('suppression répercutée sur B',await B.evaluate(id=>!db.comments.some(c=>c.id===id),cid));
// rechargement
await B.reload();await B.waitForTimeout(2500);T('B rechargé : toujours connecté et synchronisé',await B.evaluate(()=>me()?.email==='ali@univ.dj'&&db.comments.some(c=>c.text==='Bien reçu, merci')));
// nouvel appareil
const Cc=await device(b,'C');T('un 3e appareil voit tout (messages compris)',await Cc.evaluate(()=>db.comments.some(c=>c.text==='deuxième message de B')));
// carte admin
await login(Cc,process.env.PM_ADMIN_EMAIL||'',process.env.PM_ADMIN_PW||'');await Cc.evaluate(()=>{location.hash='#/parametres'});await Cc.waitForTimeout(800);
if(process.env.PM_ADMIN_PW)T('paramètres admin : base en ligne connectée',(await Cc.innerText('body')).includes('Base de données en ligne')&&(await Cc.innerText('body')).includes('Connectée'));
await A.evaluate(()=>{location.hash='#/projets/p_projmanager/discussion'});await A.waitForTimeout(400);
const errs=[A,B,Cc].flatMap(p=>p.errs).filter(e=>!/Failed to load resource|bad HTTP response code \(404\)/.test(e));T('aucune erreur JavaScript',errs.length===0);if(errs.length)console.log(errs.slice(0,6));
T('historique chaîné intact sur A et B',await A.evaluate(()=>{let prev='0';return db.logs.every(e=>{const h=cyrb(prev+'|'+e.id+'|'+e.at+'|'+e.userId+'|'+e.action+'|'+e.detail+'|'+e.projectId+'|'+e.ref+'|'+e.org);prev=e.h;return h===e.h})})&&await B.evaluate(()=>{let prev='0';return db.logs.every(e=>{const h=cyrb(prev+'|'+e.id+'|'+e.at+'|'+e.userId+'|'+e.action+'|'+e.detail+'|'+e.projectId+'|'+e.ref+'|'+e.org);prev=e.h;return h===e.h})}));console.log('écritures en ligne :',stats.writes);console.log('== '+ok+'/'+n);await b.close()})();
