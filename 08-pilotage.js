const L=require('./lib.js');const {ok,body,toasts,w,login,logout,go,ev,done}=L;
(async()=>{const page=await L.start('demo.html');
const st=await ev(()=>{const r=selfTests();return {n:r.length,ok:r.filter(x=>x.ok).length,bad:r.filter(x=>!x.ok).map(x=>x.g+': '+x.n)}});ok('I01 autotests '+st.ok+'/'+st.n,st.ok===st.n&&st.n===84,JSON.stringify(st.bad));
await login('ayan@mairie.dj','demo1234');
await go('#/projets/p_portail/planning');let b=await body();ok('I02 Gantt : SVG, chemin critique, flèches',await ev(()=>!!document.querySelector('#gx-main svg')&&document.querySelectorAll('#gx-main .gx-bar.crit').length>=4&&document.querySelectorAll('#gx-main path[marker-end]').length>=10),b.slice(0,300));
ok('I03 Gantt : jalons + aujourd’hui + référence',await ev(()=>document.querySelectorAll('#gx-main .g-mile').length===5)&&b.includes('Aujourd’hui'));
await page.screenshot({path:'shots/v9_gantt.png',fullPage:true});
await go('#/projets/p_portail/planning?v=gantt&z=j');ok('I04 zoom jours',await ev(()=>+document.querySelector('#gx-main svg').getAttribute('width')>1500));
await go('#/projets/p_portail/planning?v=pert');b=await body();ok('I05 PERT : durée et chemin critique',b.includes('Durée minimale')&&b.includes('Chemin critique :')&&/Recueillir[^\n]*→[^\n]*Concevoir/.test(b),b.slice(0,800));
const c=await ev(()=>{const r=cpm(projById('p_portail'));return {d:r.dur,crit:r.crit,cyc:r.cyc}});ok('I06 PERT démo : 66 jours',c.d===66&&!c.cyc,JSON.stringify(c));
await page.screenshot({path:'shots/v9_pert.png',fullPage:true});
await go('#/projets/p_portail/planning?v=wbs');b=await body();ok('I07 WBS : codes et phases',b.includes('1.1')&&b.includes('1.2.1')&&b.includes('Analyse et conception')&&b.includes('Dictionnaire du WBS'),b.slice(0,500));
await page.screenshot({path:'shots/v9_wbs.png',fullPage:true});
await go('#/projets/p_portail/planning?v=charge');b=await body();ok('I08 charge : tableau 8 semaines',b.includes('Charge prévue par semaine')&&await ev(()=>document.querySelectorAll('.ld-tbl tbody tr').length===3));
await page.screenshot({path:'shots/v9_charge.png',fullPage:true});
await go('#/projets/p_portail/suivi');b=await body();ok('I09 EVM : indicateurs',['BAC','PV','EV','AC','SV','CV','SPI','CPI','EAC','ETC','VAC','TCPI'].every(k=>b.includes(k+' ·'))&&await ev(()=>!!document.querySelector('svg.scurve polyline')),b.slice(0,400));
await page.screenshot({path:'shots/v9_evm.png',fullPage:true});
await go('#/projets/p_portail/suivi?v=problemes');b=await body();ok('I10 registre des problèmes',b.includes('Service de paiement de la banque')&&b.includes('Critique'));
await go('#/projets/p_portail/suivi?v=changements');b=await body();ok('I11 demandes de changement',b.includes('Décision du sponsor')&&b.includes('Exporter la liste des demandes'));
await go('#/projets/p_portail/cadrage');b=await body();await go('#/projets/p_portail/cadrage?v=parties');const b2=await body();ok('I12 charte, SMART, parties prenantes, communication',b.includes('Approuvée par')&&b.includes('Objectifs SMART')&&b2.includes('Matrice pouvoir')&&b2.includes('Plan de communication')&&b2.includes('Gérer étroitement'));
await page.screenshot({path:'shots/v9_cadrage.png',fullPage:true});
// tâche : temps et dépendances
await go('#/taches/t_p3c');b=await body();ok('I13 tâche : dépendances + temps',b.includes('Dépendances')&&b.includes('Temps passé')&&b.includes('Commence après'));
await page.fill('#tl-h','2.5');await page.click('form[data-form=timelog] button');await w(300);ok('I14 saisie de temps',await ev(()=>db.timelogs.filter(l=>l.taskId==='t_p3c').reduce((s,l)=>s+l.hours,0)===8.5));
// formulaire de tâche : prédécesseurs + boucle refusée
await go('#/taches/t_p2');await page.click('[data-act=task-edit]');await w(200);await page.check('#dep_t_p6');await page.click('form[data-form=task] button[type=submit]');await w(200);ok('I15 boucle refusée',(await page.innerText('#tf-err')).includes('boucle'));await page.keyboard.press('Escape');await ev(()=>closeModal());
// décalage en cascade
await go('#/taches/t_p3c');await page.click('[data-act=task-edit]');await w(200);await page.fill('#tf-e',await ev(()=>addDays(taskById('t_p3c').due,8)));await page.click('form[data-form=task] button[type=submit]');await w(300);
ok('I16 cascade : p6 décalée après p3c',await ev(()=>taskById('t_p6').start===addDays(taskById('t_p3c').due,1)&&db.logs.some(l=>l.action==='Décalage en cascade')));
// gate : p7 bloquée
await ev(()=>setTaskStatus('t_p7','en_cours'));ok('I17 validation de phase bloque le démarrage',await ev(()=>taskById('t_p7').status==='a_faire'),(await toasts()).join('|'));
// changement : chef décide sous seuil
await go('#/projets/p_portail/suivi?v=changements');await page.click('[data-act=chg-an]');await w(200);await page.fill('#ca-h','4');await page.click('form[data-form=change-an] button[value=accepter]');await w(300);ok('I18 chef accepte un petit changement',await ev(()=>byId('changes','chg_xls').status==='acceptee'));
await page.click('[data-act=chg-new]');await w(200);await page.fill('#cg-t','Ajouter un tableau de bord des demandes');await page.click('form[data-form=change] button.btn:not(.ghost)');await w(200);
const nid=await ev(()=>db.changes.find(x=>x.title==='Ajouter un tableau de bord des demandes').id);await page.click(`[data-act=chg-an][data-id="${nid}"]`);await w(200);await page.fill('#ca-h','30');await page.click('form[data-form=change-an] button[value=accepter]');await w(200);
ok('I19 au-delà du seuil le chef ne peut pas accepter',(await page.innerText('#ca-err')).includes('sponsor'));await page.click('form[data-form=change-an] button[value=sponsor]');await w(200);ok('I20 transmis au sponsor',await ev(id=>byId('changes',id).status==='attente_sponsor',nid));
// figer la référence
await logout();await login('kadra@mairie.dj','demo1234');await go('#/projets/p_courrier/suivi');ok('I21 sans référence : avertissement',(await body()).includes('Aucun planning de référence'));
await page.click('.warn-msg [data-act=baseline]');await w(200);ok('I21b référence figée',await ev(()=>!!projById('p_courrier').baseline&&db.logs.some(l=>l.action==='Planning de référence'&&l.projectId==='p_courrier')));await logout();
// sponsor
await login('sponsor@mairie.dj','demo1234');await go('#/projets/p_portail');b=await body();ok('I22 sponsor : décisions attendues',b.includes('Décisions attendues')&&b.includes('Phases'));
const end0=await ev(()=>projById('p_portail').end),bud0=await ev(()=>projById('p_portail').budget);
await page.click('[data-act=chg-sp][data-id=chg_rdv]');await w(200);await page.click('form[data-form=change-sp] button[value=accepter]');await w(300);
ok('I23 changement accepté : fin +12 j, budget +600 000',await ev(([e,b])=>{const p=projById('p_portail');return p.end===addDays(e,12)&&p.budget===b+600000&&p.baseline.budget===b+600000},[end0,bud0]));
await go('#/projets/p_portail/planning');ok('I24 sponsor : Gantt en lecture seule',await ev(()=>!!document.querySelector('#gx-main svg')&&!document.querySelector('#gx-main a')&&!document.querySelector('[data-act=replan]')));
await go('#/projets/p_portail/cadrage');ok('I25 sponsor : charte lisible',(await body()).includes('Contexte et problématique'));
await go('#/lecons');b=await body();ok('I26 leçons apprises',b.includes('Registre des leçons')&&b.includes('maquettes mobiles')&&b.includes('Bilans des projets clôturés'));
await page.fill('#ls-t','Toujours figer le planning de référence avant de lancer la réalisation.');await page.click('form[data-form=lesson] button');await w(200);ok('I27 ajout de leçon',await ev(()=>db.lessons.length===8));
await page.screenshot({path:'shots/v9_lecons.png',fullPage:true});
await logout();
// agile
await login('samatar@port.dj','demo1234').catch(()=>{});const who=await ev(()=>me()&&me().id);
if(who==='u_samatar'){await go('#/projets/p_conteneurs/sprints');b=await body();ok('I28 sprints : backlog, burndown, vélocité',b.includes('Backlog du produit')&&b.includes('Sprint 3')&&b.includes('Vélocité')&&await ev(()=>!!document.querySelector('svg.burn')));await page.screenshot({path:'shots/v9_sprints.png',fullPage:true});
 await page.selectOption('select[data-change=spr-assign][data-id=t_k5]','spr_c3');await w(200);ok('I29 affectation au sprint',await ev(()=>taskById('t_k5').sprintId==='spr_c3'));}
else ok('I28 connexion chef conteneurs',false,who);
await logout();
// membre : problème
await login('ilyas@mairie.dj','demo1234');await go('#/projets/p_portail/suivi?v=problemes');await page.click('[data-act=iss-new]');await w(200);await page.fill('#is-t','Lenteur de la page de saisie');await page.click('form[data-form=issue] button.btn:not(.ghost)');await w(200);
ok('I30 membre signale un problème',await ev(()=>db.issues.some(x=>x.title==='Lenteur de la page de saisie'&&x.createdBy==='u_ilyas')));
ok('I31 membre ne peut pas figer la référence',await ev(()=>{const before=projById('p_portail').baseline.at;const b=document.createElement('button');b.dataset.act='baseline-ok';b.dataset.id='p_portail';onAct(b,{});return projById('p_portail').baseline.at===before}));
// documents générés
await go('#/projets/p_portail');ok('I33 membre : pas de bouton Documents',!(await page.$('[data-act=doc-open]')));await logout();
await login('ayan@mairie.dj','demo1234');await go('#/projets/p_portail');await page.click('[data-act=doc-open]');await w(200);
for(const k of ['report','deck','cdc']){const [dl]=await Promise.all([page.waitForEvent('download',{timeout:30000}),page.click(`[data-act=doc-gen][data-kind=${k}]`)]);const f=await dl.path();const b=require('fs').readFileSync(f);ok('I34 document '+k+' : archive Office valide ('+Math.round(b.length/1024)+' Ko)',b[0]===0x50&&b[1]===0x4B&&b.length>20000&&b.includes(Buffer.from(k==='deck'?'ppt/slides/slide10.xml':'word/document.xml')))}
{const [dl]=await Promise.all([page.waitForEvent('download',{timeout:30000}),page.click('[data-act=doc-gen][data-kind=dossier]')]);const b=require('fs').readFileSync(await dl.path());ok('I34d dossier professionnel : 30 parties',b[0]===0x50&&['2. Résumé exécutif','5. Business case','7. Étude de faisabilité','11. Exigences','21. Plan qualité','24. Product Backlog et Scrum','30. Annexes'].every(t=>b.includes(Buffer.from(t))))}
ok('I35 génération tracée',await ev(()=>db.logs.filter(l=>l.action==='Document généré').length===4));await ev(()=>closeModal());
await go('#/projets/p_portail/cadrage?v=business');let bb=await body();ok('I37 cadrage : business case, faisabilité, méthode',bb.includes('Étude de faisabilité')&&bb.includes('Retour sur investissement')&&bb.includes('Approche méthodologique')&&bb.includes('20 mois'));
await go('#/projets/p_portail/cadrage?v=exigences');bb=await body();ok('I38 cadrage : exigences MoSCoW et plan qualité',bb.includes('EX-07')&&bb.includes('Must')&&bb.includes('Plan qualité'));
await page.click('[data-act=ch-row-new][data-list=reqs]');await w(200);await page.fill('#cr-text','Export PDF des actes délivrés');await page.selectOption('#cr-prio','could');await page.click('form[data-form=ch-row] button.btn:not(.ghost)');await w(200);
ok('I39 ajout d’une exigence',await ev(()=>{const r=projById('p_portail').charter.reqs.at(-1);return r.text==='Export PDF des actes délivrés'&&r.prio==='could'&&!projById('p_portail').charter.approvedAt===false}));await ev(()=>closeModal());
await logout();await login('sponsor@mairie.dj','demo1234');await go('#/projets/p_portail');ok('I36 sponsor : bouton Documents',!!(await page.$('[data-act=doc-open]')));await logout();await login('ilyas@mairie.dj','demo1234');
// mobile
await page.setViewportSize({width:390,height:800});
for(const h of ['#/projets/p_portail/planning','#/projets/p_portail/planning?v=pert','#/projets/p_portail/planning?v=wbs','#/projets/p_portail/planning?v=charge','#/projets/p_portail/suivi','#/projets/p_portail/cadrage','#/taches/t_p3c']){await go(h);const o=await ev(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth}));ok('I32 mobile sans débordement '+h,o.sw<=o.iw+1,JSON.stringify(o))}
await page.screenshot({path:'shots/v9_mobile.png',fullPage:false});
await done();})();
