const {device,launch}=require('./harness.js');
(async()=>{const b=await launch();const A=await device(b,'A');let ok=0,n=0;const T=(m,v)=>{n++;if(v)ok++;console.log((v?'OK  ':'FAIL')+' '+m)};
async function login(p,e,pw){await p.evaluate(()=>{if(me()){db.session=null;save()}location.hash='#/';render()});await p.waitForTimeout(250);await p.fill('#l-e',e);await p.fill('#l-p',pw);await p.click('form[data-form=login] button[type=submit]');await p.waitForTimeout(1200)}
await login(A,'moubarak@univ.dj','Moubarak@2026');await A.evaluate(()=>{location.hash='#/projets/p_projmanager/recette'});await A.waitForTimeout(800);
await A.click('[data-act=acc12-pv]');await A.waitForTimeout(400);await A.fill('#pv-c','Tous les critères sont conformes.');await A.click('.modal form button.btn:not(.ghost), dialog form button.btn:not(.ghost), form[data-form=acc12pv] button[type=submit], form[data-form=acc12pv] .btn:not(.ghost)');await A.waitForTimeout(800);
T('PV prononcé',await A.evaluate(()=>!!projById('p_projmanager').acc12.pv));
T('bouton Télécharger le PV',(await A.innerText('body')).includes('Télécharger le PV (Word)'));
await login(A,'abdoulkani@univ.dj','Abdoulkani@2026');await A.evaluate(()=>{location.hash='#/projets/p_projmanager'});await A.waitForTimeout(800);
await A.click('[data-act=proj-close]');await A.waitForTimeout(500);
await A.fill('#bc-good','Suivi hebdomadaire, tests automatiques à chaque version, sponsor disponible.');await A.fill('#bc-bad','Beaucoup d’ajouts en fin de projet, absorbés par la réserve pour aléas.');await A.fill('#bc-lessons','Tester tôt, ouvrir la demande de changement avant de coder, choisir l’architecture tôt.');
await A.click('form[data-form=proj-close] button.btn:not(.ghost)');await A.waitForTimeout(900);
T('projet clôturé',await A.evaluate(()=>projById('p_projmanager').status==='termine'));
T('aucune erreur',A.errs.filter(e=>!/Failed to load|404/.test(e)).length===0);console.log(A.errs.slice(0,3));
console.log('== '+ok+'/'+n);await b.close()})();
