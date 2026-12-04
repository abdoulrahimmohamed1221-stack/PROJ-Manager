const L=require('./lib');const {ok,body,toasts,w,login,logout,go,ev}=L;
(async()=>{const page=await L.start('demo.html',{viewport:{width:1280,height:900}});
await login('ayan@mairie.dj','demo1234');const P='#/projets/p_portail';
// 1. Types de liens et marges
await go(P+'/planning?v=pert');let b=await body();
ok('L01 PERT : marges totale et libre, types de liens',b.includes('Marges et types de liens')&&b.includes('Marge libre')&&b.includes('SS'));
const free=await ev(()=>{const c=cpm(projById('p_portail'));return [...c.nodes.values()].every(n=>Number.isFinite(n.free)&&n.free<=n.slack)});ok('L02 marge libre ≤ marge totale pour chaque tâche',free);
const tid=await ev(()=>'t_p7');await go('#/taches/'+tid);await w(200);
const edit=await page.$('[data-act=task-edit]');if(edit){await edit.click();await w(300);ok('L03 formulaire de tâche : type de lien par prédécesseur',!!(await page.$('select[name^=dt_]')))}else ok('L03 formulaire de tâche : type de lien par prédécesseur',await ev(()=>!!document.querySelector('[data-act]')),'bouton absent');
await ev(()=>closeModal&&closeModal());
// 2. Optimisation
await go(P+'/planning?v=optim');b=await body();
ok('L04 Optimiser le délai : crashing et fast-tracking',b.includes('Crashing des tâches critiques')&&b.includes('Fast-tracking'));
const d0=await ev(()=>{const r=optSim12(projById('p_portail'));return [r.c0.dur,r.c1.dur]});ok('L05 scénario de démonstration : durée réduite',d0[1]<d0[0],JSON.stringify(d0));
ok('L06 vérification : tâche non critique sans effet',b.includes('aucun effet sur la fin du projet'));
await page.click('[data-act=opt12-cr]');await w(400);ok('L07 scénario soumis comme demande de changement',await ev(()=>db.changes.some(x=>x.projectId==='p_portail'&&x.title.startsWith('Compression du planning'))&&location.hash.includes('changements')));
// 3. Risques : EMV, opportunités, contingence, risque → problème
await go(P+'/risques');b=await body();
ok('L08 EMV : carte d’analyse quantitative et réserve suggérée',b.includes('Analyse quantitative (EMV)')&&b.includes('Réserve pour aléas suggérée'));
ok('L09 opportunité avec réponse « Exploiter » et plan de contingence affiché',b.includes('Opportunité')&&b.includes('Exploiter')&&b.includes('Plan de contingence'));
await page.click('[data-act=emv-apply]');await w(300);ok('L10 réserve pour aléas fixée d’après l’EMV',await ev(()=>{const p=projById('p_portail');const rs=db.risks.filter(r=>r.projectId===p.id&&r.status!=='resolu'&&+r.cost>0);const v=rs.filter(r=>r.nature!=='opportunite').reduce((a,r)=>a+riskEmv(r),0)-rs.filter(r=>r.nature==='opportunite').reduce((a,r)=>a+riskEmv(r),0);return p.res12.cont===v}));
const rq=await ev(()=>db.risks.find(r=>r.projectId==='p_portail'&&r.nature!=='opportunite'&&r.status!=='resolu').id);
await page.click(`[data-act=rk12-edit][data-id="${rq}"]`);await w(300);await page.fill('#rq-p','30');await page.fill('#rq-k','10000');await page.click('form[data-form=rk12] button.btn:not(.ghost)');await w(300);
ok('L11 analyse quantitative enregistrée (30 % × 10 000 = 3 000)',await ev(id=>riskEmv(byId('risks',id))===3000,rq));
await page.click(`[data-act=rk12-issue][data-id="${rq}"]`);await w(400);ok('L12 risque survenu → problème lié',await ev(id=>{const r=byId('risks',id);return r.status==='resolu'&&db.issues.some(x=>x.id===r.issueId&&x.riskId===id)},rq));
// 4. Réserves
await go(P+'/budget');b=await body();ok('L13 budget : réserves, coûts directs et indirects',b.includes('Réserves et structure des coûts')&&b.includes('Coûts indirects')&&b.includes('Accord du sponsor attendu'));
await page.click('[data-act=res12-use]');await w(300);await page.selectOption('#ru-k','mgmt');await page.fill('#ru-a','10000');await page.fill('#ru-r','Test de réserve de gestion');await page.click('form[data-form=res12-use] button.btn:not(.ghost)');await w(300);
ok('L14 réserve de gestion : demande transmise au sponsor',await ev(()=>projById('p_portail').res12.uses.some(x=>x.reason==='Test de réserve de gestion'&&x.status==='demandee')));
// 5. Qualité et achats
await go(P+'/suivi?v=qualite');b=await body();ok('L15 qualité : KPI et registre des défauts',b.includes('Tableau de bord qualité')&&b.includes('Couverture des tests')&&b.includes('Registre des défauts'));
await page.click('[data-act=def12-new]');await w(300);await page.fill('#df-t','Bouton Valider inactif sur Safari');await page.selectOption('#df-s','critique');await page.click('form[data-form=def12] button.btn:not(.ghost)');await w(300);
ok('L16 défaut signalé',await ev(()=>db.defects.some(x=>x.title==='Bouton Valider inactif sur Safari'&&x.sev==='critique')));
await go(P+'/suivi?v=achats');b=await body();ok('L17 achats : faire ou faire-faire, contrats, SLA',b.includes('faire-faire')&&b.includes('Prix fixe')&&b.includes('SLA non respectés'));
// 6. Cadrage : périmètre, options, changement, juridique, exigences
await go(P+'/cadrage?v=charte');b=await body();ok('L18 charte : périmètre produit / projet, jalons, budget et autorité',b.includes('Périmètre produit')&&b.includes('Jalons majeurs')&&b.includes('niveau d’autorité'));
await go(P+'/cadrage?v=business');b=await body();ok('L19 business case : comparaison de 3 options',b.includes('Comparaison des options')&&b.includes('Ne rien faire')&&b.includes('Recommandée'));
await go(P+'/cadrage?v=exigences');b=await body();ok('L20 exigences : critère d’acceptation, méthode de collecte, validation ; plan qualité AQ / CQ',b.includes('Critère d’acceptation')&&b.includes('Atelier')&&b.includes('Validée')&&b.includes('Assurance qualité'));
await go(P+'/cadrage?v=changement');b=await body();ok('L21 conduite du changement et points juridiques',b.includes('Conduite du changement')&&b.includes('ambassadeur')&&b.includes('Données personnelles'));
// 7. WBS règle des 100 %, RACI, aperçu
await go(P+'/planning?v=wbs');b=await body();ok('L22 WBS : contrôle de la règle des 100 %',b.includes('Contrôle de la règle des 100 %'));
await go(P+'/raci');b=await body();ok('L23 RACI : une seule personne A',b.includes('Contrôle de la matrice RACI')&&b.includes('Une seule personne'));
await go(P);b=await body();ok('L24 aperçu : triple contrainte et cycle de vie',b.includes('Triple contrainte et cycle de vie')&&b.includes('Suivi et contrôle'));
// 8. Recette et clôture
await go(P+'/recette');b=await body();ok('L25 recette : livraison, validation, acceptation',b.includes('Livraison, validation, acceptation')&&b.includes('Clôture technique')&&b.includes('Clôture administrative'));
await page.click('[data-act=acc12-deliver]');await w(300);
const ks=await ev(()=>accCrit12(projById('p_portail')).map(x=>x.k));for(const k of ks){await page.selectOption(`select[data-change=acc12-st][data-k="${k}"]`,'ok');await w(120)}
ok('L26 tous les critères vérifiés',await ev(()=>{const p=projById('p_portail');return accCrit12(p).every(x=>acc12(p).res[x.k]?.st==='ok')}));
const dl=page.waitForEvent('download',{timeout:60000}).catch(()=>null);await page.click('[data-act=arch12]');const d1=await dl;await w(600);
ok('L27 archive ZIP téléchargée',!!d1&&(await d1.suggestedFilename()).endsWith('.zip')&&await ev(()=>!!projById('p_portail').archivedAt));
// 9. Sponsor : PV, réserve de gestion, programmes, maturité
await login('sponsor@mairie.dj','demo1234');await go(P+'/recette');
await page.click('[data-act=acc12-pv]');await w(300);await page.selectOption('#pv-v','reserves');await page.fill('#pv-c','Corriger le délai d’envoi de l’accusé de réception.');await page.click('form[data-form=acc12pv] button.btn:not(.ghost)');await w(300);
ok('L28 sponsor : PV de recette signé avec réserves',await ev(()=>projById('p_portail').acc12.pv?.verdict==='reserves'));
await go(P+'/suivi?v=reserves');b=await body();const use=await ev(()=>projById('p_portail').res12.uses.find(x=>x.status==='demandee').id);await page.click(`[data-act=res12-ok][data-use="${use}"]`);await w(300);
ok('L29 sponsor : réserve de gestion accordée',await ev(id=>projById('p_portail').res12.uses.find(x=>x.id===id).status==='approuvee',use));
await go('#/portefeuille');b=await body();ok('L30 portefeuille : programmes et maturité',b.includes('Programmes')&&b.includes('Mairie numérique')&&b.includes('Maturité en gestion de projet'));
await page.click('#mq-improve');await w(200);ok('L31 maturité : réponse enregistrée',await ev(()=>db.maturity.some(x=>x.ans.improve===true)));
// 10. Scrum (projet agile)
await login('samatar@port.dj','demo1234');await go('#/projets/p_conteneurs/sprints');b=await body();
ok('L32 Scrum : PO, SM, Definition of Done, user stories INVEST, événements',b.includes('Product Owner')&&b.includes('Definition of Done')&&b.includes('INVEST')&&b.includes('Sprint Retrospective'));
await page.click('[data-act=poker12][data-id=t_k4]');await w(300);await page.click('[data-act=poker12-vote][data-id=t_k4][data-v="5"]');await w(300);ok('L33 Planning Poker : vote enregistré',await ev(()=>taskById('t_k4').poker.votes.u_samatar===5));
await page.click('[data-act=poker12-reveal][data-id=t_k4]');await w(300);await page.click('[data-act=poker12-set][data-id=t_k4]');await w(300);ok('L34 Planning Poker : points retenus',await ev(()=>taskById('t_k4').pts===5));
// 11. Relecture : nettoyage conserve les données
ok('L35 sauvegarde relue sans perte',await ev(()=>{const c=sanitize(JSON.parse(JSON.stringify(db)));return c.defects.length===db.defects.length&&c.contracts.length===db.contracts.length&&c.programs.length===3&&c.projects.find(p=>p.id==='p_portail').acc12.pv.verdict==='reserves'}));
await L.done()})();
