const L=require('./lib');const {ok,body,toasts,w,login,logout,go,ev}=L;const fs=require('fs');
(async()=>{const page=await L.start('demo.html');
const st=await ev(()=>{const r=selfTests();return {n:r.length,ok:r.filter(x=>x.ok).length}});ok('J00 autotests '+st.ok+'/'+st.n,st.ok===st.n&&st.n===84);
await login('ayan@mairie.dj','demo1234');
// PERT probabiliste
await go('#/projets/p_portail/planning?v=pert');let b=await body();ok('J01 PERT probabiliste : Te, σ, probabilité, date sûre',b.includes('Analyse probabiliste')&&b.includes('Durée attendue Te')&&b.includes('Date sûre à 95 %')&&/Chance de finir/.test(b));
await page.screenshot({path:'shots/v10_pert.png',fullPage:true});
await go('#/taches/t_p6');await page.click('[data-act=task-edit]');await w(200);await ev(()=>{document.querySelector('form[data-form=task] details').open=true});await page.fill('#tf-po','30');await page.fill('#tf-pm','20');await page.fill('#tf-pp','40');await page.click('form[data-form=task] button[type=submit]');await w(200);
ok('J02 estimation à 3 points incohérente refusée',(await page.innerText('#tf-err')).includes('optimiste'));await page.fill('#tf-po','15');await page.click('form[data-form=task] button[type=submit]');await w(300);ok('J03 estimation à 3 points enregistrée',await ev(()=>{const t=taskById('t_p6');return t.po===15&&t.pm===20&&t.pp===40}));
// Risques
await go('#/projets/p_portail/risques');b=await body();ok('J04 réponse au risque et évolution du score affichées',b.includes('Réponse :')&&b.includes('Évolution du score')&&b.includes('Plan d’action'));
const rid=await ev(()=>db.risks.find(r=>r.projectId==='p_portail'&&!r.strategy&&r.status!=='resolu'&&r.nature!=='opportunite')?.id||db.risks.find(r=>r.projectId==='p_portail').id);
await page.selectOption(`select[data-change=risk-strat][data-id="${rid}"]`,'eviter');await w(200);ok('J05 stratégie enregistrée',await ev(id=>byId('risks',id).strategy==='eviter',rid));
const r0=await ev(id=>{const r=byId('risks',id);return r.prob},rid);await page.selectOption(`select[data-change=risk-eval][data-id="${rid}"][data-k=prob]`,String(r0===3?2:3));await w(200);ok('J06 réévaluation tracée dans l’historique du score',await ev(id=>byId('risks',id).hist.length>=2,rid));
await page.screenshot({path:'shots/v10_risques.png',fullPage:true});
// Réunions
await go('#/projets/p_portail/suivi?v=reunions');b=await body();ok('J07 réunions, actions et registre des décisions',b.includes('Comité de pilotage n° 2')&&b.includes('Registre des décisions')&&b.includes('Validation de phase')&&b.includes('Demande de changement'));
await page.screenshot({path:'shots/v10_reunions.png',fullPage:true});
await page.click('[data-act=meet-new]');await w(200);await page.fill('#mt-t','Réunion de suivi n° 6');await page.fill('#mt-c','Décaler la recette d’une semaine\nAjouter un testeur');await page.click('form[data-form=meeting] button.btn:not(.ghost)');await w(300);
ok('J08 réunion créée avec 2 décisions',await ev(()=>db.meetings.some(m=>m.title==='Réunion de suivi n° 6'&&m.decisions.length===2)));
const mid=await ev(()=>db.meetings.find(m=>m.title==='Réunion de suivi n° 6').id);await page.fill(`form[data-form=meet-action][data-id="${mid}"] input[name=text]`,'Trouver un testeur supplémentaire');await page.click(`form[data-form=meet-action][data-id="${mid}"] button`);await w(200);
const aid=await ev(id=>byId('meetings',id).actions[0]?.id,mid);ok('J09 action ajoutée',!!aid);await page.click(`[data-act=act-task][data-id="${mid}"][data-a="${aid}"]`);await w(200);
ok('J10 action transformée en tâche',await ev(([m,a])=>{const x=byId('meetings',m).actions.find(y=>y.id===a);return !!x.taskId&&taskById(x.taskId).title==='Trouver un testeur supplémentaire'},[mid,aid]));
// Lissage
await go('#/projets/p_portail/planning?v=charge');await page.click('[data-act=level-propose]');await w(300);ok('J11 lissage : proposition ou explication',(await page.$('#modal-root [data-act=level-apply]'))!==null||(await toasts()).some(t=>/surcharge|décalage/i.test(t)),(await toasts()).join('|'));await ev(()=>closeModal());
// Feuilles de temps : chef approuve
await go('#/temps');b=await body();ok('J12 feuilles à approuver (chef)',b.includes('Feuilles à approuver')&&b.includes('Nasra'));await page.screenshot({path:'shots/v10_temps.png',fullPage:true});
await page.click('[data-act=ts-ok][data-id=ts_na]');await w(200);ok('J13 feuille approuvée',await ev(()=>byId('timesheets','ts_na').status==='approuvee'));
// Excel : export puis réimport
await go('#/projets/p_portail/planning');const [dl]=await Promise.all([page.waitForEvent('download'),page.click('[data-act=xl-export]')]);const xf='dl/export.xlsx';await dl.saveAs(xf);const xb=fs.readFileSync(xf);ok('J14 export Excel',xb[0]===0x50&&xb.includes(Buffer.from('Prédécesseurs')));
await page.click('[data-act=xl-import]');await w(200);await page.setInputFiles('#im-f',xf);await w(800);b=await page.innerText('#modal-root');ok('J15 réimport : tâches existantes reconnues',/à mettre à jour/.test(b)&&/0 à créer/.test(b),b.slice(0,300));await ev(()=>closeModal());
fs.writeFileSync('dl/import.csv','Tâche;Début;Échéance;Responsable;Charge (h);Phase;Prédécesseurs\nAudit de sécurité;10/12/2026;14/12/2026;Ilyas Ahmed;12;Réalisation et recette;Tests d’acceptation avec les agents\n');
await page.click('[data-act=xl-import]');await w(200);await page.setInputFiles('#im-f','dl/import.csv');await w(600);await page.click('#im-go');await w(300);ok('J16 import CSV : tâche créée avec dépendance',await ev(()=>{const t=db.tasks.find(x=>x.title==='Audit de sécurité');return !!t&&t.deps.length===1&&t.est===12}));
// Modèle
await page.click('[data-act=tpl-new]');await w(200);await page.fill('#tp-n','Portail municipal');await page.click('form[data-form=tpl-save] button.btn:not(.ghost)');await w(200);ok('J17 projet enregistré comme modèle',await ev(()=>db.templates.some(x=>x.name==='Portail municipal'&&x.tasks.length>8)));
await logout();
// Membre : feuille de temps
await login('ilyas@mairie.dj','demo1234');await go('#/temps');b=await body();ok('J18 feuille de temps du membre',b.includes('Soumettre la semaine')&&b.includes('Portail des services municipaux'));
const inp=await page.$('form[data-form=ts-save][data-id=p_portail] input[type=number]:not([disabled])');if(inp){await inp.fill('3');await page.click('form[data-form=ts-save][data-id=p_portail] [data-act=ts-submit]');await w(300);ok('J19 semaine soumise',await ev(()=>db.timesheets.some(x=>x.userId==='u_ilyas'&&x.status==='soumise')))}else ok('J19 case saisissable',false);
await go('#/temps?w='+await ev(()=>addDays(weekStart(today()),-7)));b=await body();ok('J20 semaine approuvée verrouillée',b.includes('les heures sont verrouillées'));
ok('J21 suppression d’heure verrouillée refusée',await ev(()=>{const l=db.timelogs.find(x=>x.userId==='u_ilyas'&&x.projectId==='p_portail'&&tsLocked(x.userId,x.projectId,x.date));if(!l)return false;const n=db.timelogs.length;const b=document.createElement('button');b.dataset.act='tl-del';b.dataset.id=l.id;onAct(b,{});return db.timelogs.length===n}));
await logout();
// Sponsor : portefeuille et modèle
await login('sponsor@mairie.dj','demo1234');await go('#/portefeuille');b=await body();ok('J22 portefeuille : météo, SPI/CPI, où intervenir',b.includes('Météo des projets')&&b.includes('Où intervenir')&&b.includes('Délai et coût')&&await ev(()=>document.querySelectorAll('table tbody tr').length>=4));
await page.screenshot({path:'shots/v10_portefeuille.png',fullPage:true});
await go('#/projets');await page.click('[data-act=proj-new]');await w(300);ok('J23 création : choix du modèle',await ev(()=>{const s=document.querySelector('#pf-tpl');return !!s&&[...s.options].some(o=>o.textContent.includes('Application mobile'))&&[...s.options].some(o=>o.textContent.includes('Portail municipal'))}));await ev(()=>closeModal());
// Langues
await go('#/parametres');await page.click('[data-act=lang-set][data-id=en]');await w(1200);b=await body();ok('J24 interface en anglais',b.includes('Dashboard')&&b.includes('Portfolio'));
await page.click('[data-act=lang-set][data-id=ar]');await w(1200);ok('J25 interface en arabe, de droite à gauche',await ev(()=>document.documentElement.dir==='rtl')&&(await body()).includes('لوحة القيادة'));
await page.screenshot({path:'shots/v10_arabe.png'});
await page.click('[data-act=lang-set][data-id=fr]');await w(1200);ok('J26 retour en français',await ev(()=>document.documentElement.dir==='ltr')&&(await body()).includes('Tableau de bord'));
// Mobile
await page.setViewportSize({width:390,height:820});for(const h of ['#/portefeuille','#/projets/p_portail/suivi?v=reunions','#/projets/p_portail/planning?v=pert','#/projets/p_portail/risques']){await go(h);const o=await ev(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth}));ok('J27 mobile sans débordement '+h,o.sw<=o.iw+1,JSON.stringify(o))}
await logout();await page.setViewportSize({width:390,height:820});await login('ilyas@mairie.dj','demo1234');await go('#/temps');{const o=await ev(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth}));ok('J27 mobile sans débordement #/temps',o.sw<=o.iw+1,JSON.stringify(o))}
await L.done()})();
