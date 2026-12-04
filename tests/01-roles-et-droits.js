const L=require('./lib');const {ok,body,toasts,w,login,logout,go,ev}=L;
(async()=>{const page=await L.start('app.html');
// 1. Première configuration
ok('A01 écran de première configuration',(await body()).includes('Première configuration'));
await page.fill('#su-n','Ad');await page.fill('#su-e','pasunmail');await page.fill('#su-p','abc');await page.fill('#su-k','abc');await page.click('form[data-form=setup] button');await w(300);
ok('A02 setup refuse données invalides',(await page.innerText('#su-err')).includes('3 caractères')&&(await ev(()=>db.users.length))===0,await page.innerText('#su-err'));
await page.fill('#su-n','Admin Test');await page.fill('#su-e','admin@test.dj');await page.fill('#su-p','admin1234');await page.fill('#su-k','admin12345');await page.click('form[data-form=setup] button');await w(300);
ok('A03 setup refuse confirmation différente',(await page.innerText('#su-err')).includes('confirmation'));
await page.fill('#su-k','admin1234');await page.click('form[data-form=setup] button');await w(1200);
ok('A04 admin créé et connecté',await ev(()=>me()?.role==='admin'&&location.hash==='#/sponsors'));
ok('A05 mot de passe haché (PBKDF2)',await ev(()=>db.users[0].pass.startsWith('pbkdf2$')&&!JSON.stringify(db).includes('admin1234')));
// 2. Inscription sponsor
await logout();await go('#/inscription');
ok('A06a plus de choix « sans paiement » à l’inscription',await ev(()=>!document.querySelector('input[name=mode]')&&!document.body.innerText.includes('Sans paiement')&&!!document.querySelector('[data-paybox]')));
await page.fill('#sg-n','Sponsor Un');await page.fill('#sg-o','Org Test');await page.fill('#sg-e','sp@test.dj');await page.fill('#sg-p','sponsor123');await page.fill('#sg-k','sponsor123');await page.fill('#pay-ph','77 12 34 56');await page.click('form[data-form=signup] button[type=submit]');await w(1600);
ok('A06 inscription payée : compte actif tout de suite, sans validation',await ev(()=>db.users.find(u=>u.email==='sp@test.dj')?.status==='active'&&me()?.email==='sp@test.dj')&&(await page.innerText('#modal-root')).includes('actif immédiatement'));
await logout();await go('#/inscription');await page.fill('#sg-n','Sponsor Bis');await page.fill('#sg-o','Org');await page.fill('#sg-e','SP@test.dj');await page.fill('#sg-p','sponsor123');await page.fill('#sg-k','sponsor123');await page.fill('#pay-ph','77 12 34 56');await page.click('form[data-form=signup] button[type=submit]');await w(600);
ok('A07 doublon e-mail refusé (casse ignorée)',(await page.innerText('#sg-err')).includes('pas déjà utilisée'),await page.innerText('#sg-err'));
await ev(async()=>{db.users.push({id:'u_old',name:'Sponsor Refus',email:'ko@test.dj',role:'sponsor',orgId:'u_old',orgName:'Org KO',pass:await hashPw('sponsor123'),status:'pending',requestedAt:Date.now(),createdAt:Date.now()});save()});
await login('ko@test.dj','sponsor123');
ok('A08 ancienne demande sans paiement : connexion refusée, invitation à payer',(await page.innerText('#l-err')).includes('uniquement par paiement')&&await ev(()=>!me()));
await login('admin@test.dj','admin1234');await go('#/sponsors');
ok('A09 admin : ancienne demande listée sans bouton Valider',(await body()).includes('Anciennes demandes sans paiement')&&!(await page.$('[data-act=reg-approve]')));
ok('A10 validation par l’admin impossible',await ev(()=>{const b=document.createElement('button');b.dataset.act='reg-approve';b.dataset.id='u_old';onAct(b,{});return userById('u_old').status==='pending'}));
await go('#/sponsors');await page.click('[data-act=reg-refuse]');await w(200);await page.click('form[data-form=reg-refuse] button.danger');await w(200);
ok('A11 refus sans motif bloqué',(await page.innerText('#rr-err')).includes('motif'));
await page.fill('#rr-r','Organisation inconnue');await page.click('form[data-form=reg-refuse] button.danger');await w(300);
await login('ko@test.dj','sponsor123');
ok('A12 motif de refus affiché à la connexion',(await page.innerText('#l-err')).includes('Organisation inconnue'));
// 3. Sponsor : chef + projet
await login('sp@test.dj','sponsor123');
ok('A13 sponsor connecté',await ev(()=>me()?.role==='sponsor'));
await go('#/projets');await page.click('[data-act=proj-new]');await w(300);
ok('A14 projet impossible sans chef de projet',(await toasts()).some(t=>t.includes("Créez d'abord un chef")),await toasts());
await go('#/chefs');await page.click('[data-act=chef-new]');await w(300);
const pf=await page.$$eval('#modal-root form input',a=>a.map(i=>i.name+':'+i.type+':'+(i.value?'v':'')));console.log('  form person:',pf.join(' '));
await page.fill('#modal-root input[name=name]','Chef Un');await page.fill('#modal-root input[name=email]','chef@test.dj');const jobI=await page.$('#modal-root input[name=job]');if(jobI)await jobI.fill('Chef');await page.fill('#modal-root input[name=password]','chef12345');await page.click('#modal-root form button:not(.ghost):not([type=button])');await w(1200);
ok('A15 chef de projet créé par le sponsor',await ev(()=>{const c=db.users.find(u=>u.email==='chef@test.dj');return c&&c.role==='manager'&&c.orgId===me().id}));
await go('#/projets');await page.click('[data-act=proj-new]');await w(300);
await page.fill('#pf-n','Pr');await page.click('#modal-root form button[type=submit]');await w(200);
ok('A16 projet : nom trop court refusé',(await page.innerText('#pf-err')).includes('3 caractères'));
await page.fill('#pf-n','Projet Alpha');await page.fill('#pf-s','2026-11-01');await page.fill('#pf-e','2026-10-01');await page.click('#modal-root form button[type=submit]');await w(200);
ok('A17 projet : fin avant début refusée',(await page.innerText('#pf-err')).includes('postérieure'));
await page.fill('#pf-e','2026-12-31');await page.fill('#pf-b','100000');await page.selectOption('#pf-st','en_cours');await page.click('#modal-root form button[type=submit]');await w(400);
const pid=await ev(()=>db.projects[0]?.id);
ok('A18 projet créé et confié au chef',await ev(()=>db.projects.length===1&&db.projects[0].ownerId===db.users.find(u=>u.email==='chef@test.dj').id&&db.projects[0].budget===100000));
ok('A19 sponsor voit le suivi sans les tâches',!(await body()).includes('Nouvelle tâche'));
await page.screenshot({path:'shots/sponsor_projet.png'});
// 4. Chef : membre, tâches
await login('chef@test.dj','chef12345');
ok('A20 chef notifié du nouveau projet',await ev(()=>db.notifications.some(n=>n.userId===me().id&&n.text.includes('Projet Alpha'))));
await go('#/membres');await page.click('[data-act=member-new]');await w(300);
await page.fill('#modal-root input[name=name]','Membre Un');await page.fill('#modal-root input[name=email]','m1@test.dj');await page.fill('#modal-root input[name=password]','membre123');
const selP=await page.$('#modal-root select[name=projectId]');if(selP)await selP.selectOption(pid);
await page.click('#modal-root form button:not(.ghost):not([type=button])');await w(1200);
ok('A21 membre créé et ajouté au projet',await ev(()=>{const m=db.users.find(u=>u.email==='m1@test.dj');return m&&m.role==='member'&&db.projects[0].members.some(x=>x.userId===m.id)}));
await page.keyboard.press('Escape');
await go('#/projets/'+pid+'/taches');await page.click('[data-act=task-new]');await w(300);
await page.fill('#tf-t','Tâche A');await page.fill('#tf-s','2026-11-10');await page.fill('#tf-e','2026-11-05');await page.click('#modal-root form button[type=submit]');await w(200);
ok('A22 tâche : échéance avant début refusée',(await page.innerText('#tf-err')).includes('postérieure'));
const mid=await ev(()=>db.users.find(u=>u.email==='m1@test.dj').id);
await page.fill('#tf-e','2026-11-20');await page.selectOption('#tf-a',mid);await page.selectOption('#tf-p','haute');await page.click('#modal-root form button[type=submit]');await w(400);
const tid=await ev(()=>db.tasks[0]?.id);
ok('A23 tâche créée, attribuée, notifiée',await ev(m=>db.tasks.length===1&&db.tasks[0].assigneeId===m&&db.notifications.some(n=>n.userId===m&&n.text.includes('Tâche A')),mid));
// tâche en retard
await page.click('[data-act=task-new]');await w(300);await page.fill('#tf-t','Tâche en retard');await page.fill('#tf-s','2026-11-01');await page.fill('#tf-e','2026-11-05');await page.selectOption('#tf-a',mid);await page.click('#modal-root form button[type=submit]');await w(400);
ok('A24 retard signalé (badge)',/En retard de \d+ jours/.test(await body()),(await body()).match(/En retard[^\n]*/)?.[0]);
// sous-tâches
await go('#/taches/'+tid);await page.click('[data-act=sub-new]');await w(300);await page.fill('#tf-t','Sous-tâche 1');await page.click('#modal-root form button[type=submit]');await w(400);
ok('A25 sous-tâche créée',await ev(t=>db.tasks.some(x=>x.parentId===t),tid));
// 5. Membre
await login('m1@test.dj','membre123');
ok('A26 membre : menu restreint',await ev(()=>{const t=document.querySelector('.nav').innerText;return !t.includes('Rapports')&&!t.includes('Historique')&&!t.includes('Validations')&&t.includes('Mes tâches')}));
await go('#/rapports');ok('A27 membre : #/rapports interdit',(await body()).includes("Vous n'avez pas accès"));
await go('#/historique');ok('A28 membre : #/historique interdit',(await body()).includes("Vous n'avez pas accès"));
await go('#/projets/'+pid+'/budget');const bb=await body();ok('A29 membre : pas de vue budget globale',!bb.includes('Budget alloué')||bb.includes("pas accès"),bb.slice(0,400));
await go('#/taches/'+tid);
ok('A30 membre ne peut pas modifier/supprimer la tâche',!(await page.$('[data-act=task-edit]'))&&!(await page.$('[data-act=task-del]')));
await page.selectOption('[data-change=task-status]','en_cours');await w(300);
ok('A31 membre passe sa tâche en cours',await ev(t=>taskById(t).status==='en_cours',tid));
await page.selectOption('[data-change=task-status]','terminee');await w(300);
ok('A32 fin de tâche bloquée (sous-tâche ouverte)',await ev(t=>taskById(t).status==='en_cours',tid)&&(await toasts()).some(t=>t.includes('sous-tâche')),await toasts());
await page.check('[data-change=sub-toggle]');await w(300);
await page.selectOption('[data-change=task-status]','terminee');await w(300);
ok('A33 fin de tâche bloquée (livrable requis)',await ev(t=>taskById(t).status==='en_cours',tid)&&(await toasts()).some(t=>t.includes('livrable accepté')),await toasts());
await page.selectOption('[data-change=task-status]','en_validation');await w(300);
ok('A34 statut « en validation » impossible sans livrable',await ev(t=>taskById(t).status==='en_cours',tid));
// livrable
await page.fill('#dv-t','Rapport A');await page.setInputFiles('#dv-f','dl/bad.exe');await page.click('form[data-form=deliverable] button');await w(400);
ok('A35 type de fichier refusé (.exe)',(await page.innerText('#dv-err')).includes('refusé'),await page.innerText('#dv-err'));
await page.setInputFiles('#dv-f','dl/livrable.txt');await page.fill('#dv-n','Première version');await page.click('form[data-form=deliverable] button');await w(600);
ok('A36 livrable v1 soumis → tâche en validation',await ev(t=>taskById(t).status==='en_validation'&&db.deliverables[0].version===1&&db.deliverables[0].status==='soumis',tid));
ok('A37 pas de 2e dépôt tant que v1 en attente',!(await page.$('form[data-form=deliverable]')));
// 6. Chef valide
await login('chef@test.dj','chef12345');
ok('A38 chef : compteur validations = 1',await ev(()=>pendingReviews(me()).length===1));
await go('#/validations');ok('A39 page validations liste le livrable',(await body()).includes('Rapport A'));
await go('#/taches/'+tid);await page.click('form[data-form=review] button[value=refuse]');await w(300);
ok('A40 refus sans motif bloqué',await ev(()=>db.deliverables[0].status==='soumis'));
await page.fill('form[data-form=review] textarea','Il manque la conclusion');await page.click('form[data-form=review] button[value=refuse]');await w(400);
ok('A41 refus motivé → tâche repasse en cours + notification',await ev(a=>db.deliverables[0].status==='refuse'&&taskById(a.t).status==='en_cours'&&db.notifications.some(n=>n.userId===a.m&&n.text.includes('Il manque la conclusion')),{t:tid,m:mid}));
await page.click('[data-act=file-view]');await w(400);
ok('A42 aperçu du fichier texte',(await page.innerText('#modal-root')).includes('Livrable test v1'));await page.keyboard.press('Escape');
// membre v2
await login('m1@test.dj','membre123');await go('#/taches/'+tid);
ok('A43 formulaire propose la version 2',(await body()).includes('Soumettre la version 2'));
await page.setInputFiles('#dv-f','dl/livrable.txt');await page.click('form[data-form=deliverable] button');await w(600);
await login('chef@test.dj','chef12345');await go('#/taches/'+tid);await page.click('form[data-form=review] button[value=accepte]');await w(400);
ok('A44 v2 acceptée, tâche non terminée automatiquement (règle « validation »)',await ev(t=>db.deliverables.find(d=>d.version===2).status==='accepte'&&taskById(t).status!=='terminee',tid),await ev(t=>taskById(t).status,tid));
console.log('  statut tâche après acceptation:',await ev(t=>taskById(t).status,tid));
await login('m1@test.dj','membre123');await go('#/taches/'+tid);await page.selectOption('[data-change=task-status]','terminee');await w(300);
ok('A45 tâche terminée après livrable accepté',await ev(t=>taskById(t).status==='terminee'&&!!taskById(t).doneAt,tid));
ok('A46 avancement = 50 % (1 feuille sur 2)',await ev(()=>progress(db.projects[0])===50),await ev(()=>progress(db.projects[0])));
// risque par le membre
await go('#/projets/'+pid+'/risques');await page.click('[data-act=risk-new]');await w(300);await page.click('#modal-root form button:not(.ghost)');await w(200);
ok('A47 risque sans intitulé refusé',(await page.innerText('#rk-err')).length>0);
await page.fill('#rk-t','Serveur indisponible');await page.fill('#rk-d','Le serveur de test est en panne');await page.selectOption('#rk-p','3');await page.selectOption('#rk-g','2');await w(100);ok('A47b score affiché en direct : 6 · Élevé',(await page.innerText('#rk-sc')).includes('Score 6 · Élevé'),await page.innerText('#rk-sc'));await page.click('#modal-root form button:not(.ghost)');await w(400);ok('A47c risque enregistré avec P=3, I=2, score 6',await ev(()=>db.risks[0].prob===3&&db.risks[0].grav===2&&riskScore(db.risks[0])===6&&db.risks[0].level==='eleve'));
ok('A48 risque enregistré + chef notifié',await ev(()=>db.risks.length===1&&db.notifications.some(n=>n.userId===db.projects[0].ownerId&&n.text.includes('Serveur indisponible'))));
// dépense
await go('#/projets/'+pid+'/budget');console.log('  budget membre:',(await body()).replace(/\s+/g,' ').slice(300,700));
const expBtn=await page.$('[data-act=exp-new]');ok('A49 membre peut demander une dépense',!!expBtn);
if(expBtn){await expBtn.click();await w(300);await page.fill('#modal-root input[name=label]','Licence outil');await page.fill('#modal-root input[name=amount]','85000');await page.click('#modal-root form button:not(.ghost)');await w(500);
 ok('A50 dépense « à approuver »',await ev(()=>db.expenses[0]?.status==='demandee'),await page.innerText('#modal-root').catch(()=>''))}
await login('chef@test.dj','chef12345');await go('#/projets/'+pid+'/budget');await page.click('[data-act=exp-approve]');await w(400);
ok('A51 approbation → engagé 85 %, alerte 80 % chef+sponsor',await ev(()=>{const p=db.projects[0],b=budgetStats(p);return b.pct===85&&db.notifications.some(n=>n.userId===p.ownerId&&n.text.includes('85 %'))&&db.notifications.some(n=>n.userId===p.sponsorId&&n.text.includes('85 %'))}),await ev(()=>JSON.stringify(budgetStats(db.projects[0]))));
await page.click('[data-act=exp-new]');await w(300);await page.fill('#modal-root input[name=label]','Serveur');await page.fill('#modal-root input[name=amount]','-5');await page.click('#modal-root form button:not(.ghost)');await w(300);
ok('A52 montant négatif refusé',await ev(()=>db.expenses.length===1));
await page.fill('#modal-root input[name=amount]','30000');await page.click('#modal-root form button:not(.ghost)');await w(500);
ok('A53 dépassement de budget signalé',await ev(()=>budgetStats(db.projects[0]).over&&db.notifications.some(n=>n.text.includes('Budget dépassé'))));
await page.screenshot({path:'shots/budget.png',fullPage:true});
// calendrier
await go('#/calendrier');await page.click('[data-act=event-new]');await w(300);await page.fill('#ev-t','Réunion de suivi');await page.click('#modal-root form button:not(.ghost)');await w(400);
ok('A54 événement planifié',await ev(()=>db.events.length===1)&&(await body()).includes('Réunion de suivi'));
await page.screenshot({path:'shots/calendrier.png',fullPage:true});
// planning
await go('#/projets/'+pid+'/planning');const pl=await body();ok('A55 planning (Gantt) affiché',pl.includes('Tâche A'),pl.slice(0,300));await page.screenshot({path:'shots/planning.png',fullPage:true});
// rapports
await go('#/rapports');await page.screenshot({path:'shots/rapports.png',fullPage:true});
const [d1]=await Promise.all([page.waitForEvent('download'),page.click('[data-act=pdf-report]')]);await d1.saveAs('dl/rapport.pdf');
const [d2]=await Promise.all([page.waitForEvent('download'),page.click('[data-act=csv-report]')]);await d2.saveAs('dl/rapport.csv');
ok('A56 rapport PDF et CSV téléchargés',require('fs').statSync('dl/rapport.pdf').size>1000&&require('fs').readFileSync('dl/rapport.csv','utf8').includes('Projet Alpha'));
// historique
await go('#/historique');ok('A57 historique consultable + chaîne intègre',(await body()).includes('Création du projet')&&await ev(()=>verifyChain().ok));
await ev(()=>{db.logs[3].detail='falsifié'});ok('A58 falsification de l’historique détectée',await ev(()=>verifyChain().ok===false));
await ev(()=>{db=load()});
// clôture
await go('#/projets/'+pid);await page.click('[data-act=proj-close]');await w(300);ok('A59 clôture : avertissement tâches restantes',(await page.innerText('#modal-root')).includes("n'est pas terminée"),await page.innerText('#modal-root'));
await page.click('#modal-root form[data-form=proj-close] button:not(.ghost)');await w(300);ok('A59b clôture refusée sans bilan',(await page.innerText('#bc-err')).includes('Complétez le bilan')&&await ev(()=>db.projects[0].status!=='termine'));await page.fill('#bc-good','Bonne coordination de l’équipe');await page.fill('#bc-bad','Une tâche est restée en retard');await page.fill('#bc-lessons','Découper les tâches plus finement');await page.click('#modal-root form[data-form=proj-close] button:not(.ghost)');await w(400);
ok('A60 projet clôturé',await ev(()=>db.projects[0].status==='termine'));
await go('#/projets/'+pid+'/taches');ok('A61 lecture seule après clôture',!(await page.$('[data-act=task-new]')));
ok('A62 action forcée refusée sur projet clos',await ev(t=>{setTaskStatus(t,'terminee');return taskById(t).status!=='terminee'},await ev(()=>db.tasks.find(t=>t.title==='Tâche en retard').id)));
await go('#/projets/'+pid);await page.click('[data-act=proj-reopen]');await w(300);ok('A63 réouverture',await ev(()=>db.projects[0].status==='en_cours'));
// persistance
await page.reload();await page.waitForFunction(()=>!document.body.innerText.includes('Chargement de'));
ok('A64 données et session conservées après rechargement',await ev(()=>me()?.email==='chef@test.dj'&&db.tasks.length===3&&db.deliverables.length===2));
await go('#/taches/'+tid);await page.click('[data-act=file-view]');await w(400);ok('A65 fichier conservé (IndexedDB) après rechargement',(await page.innerText('#modal-root')).includes('Livrable test v1'));await page.keyboard.press('Escape');
// verrouillage
await logout();for(let i=0;i<5;i++){await page.fill('#l-e','chef@test.dj');await page.fill('#l-p','mauvais'+i);await page.click('form[data-form=login] button[type=submit]');await w(700)}
await page.fill('#l-e','chef@test.dj');await page.fill('#l-p','chef12345');await page.click('form[data-form=login] button[type=submit]');await w(700);
ok('A66 verrouillage après 5 échecs',(await page.innerText('#l-err')).includes('Trop de tentatives')&&await ev(()=>!me()),await page.innerText('#l-err'));
await ev(()=>localStorage.removeItem(FKEY));
// suspension
await login('sp@test.dj','sponsor123');await go('#/chefs');await page.click('[data-act=user-toggle]');await w(300);
await login('chef@test.dj','chef12345');ok('A67 chef suspendu ne peut plus se connecter',(await page.innerText('#l-err')).includes('suspendu'));
await login('m1@test.dj','membre123');ok('A68 membre toujours actif',await ev(()=>me()?.role==='member'));
await ev(()=>{const x=db.users.find(u=>u.email==='sp@test.dj');x.sub.end=addDays(today(),-1);save()});await login('admin@test.dj','admin1234');await go('#/sponsors');await page.click('[data-act=user-toggle]');await w(300);
await login('m1@test.dj','membre123');ok('A69 sponsor suspendu → toute l’organisation bloquée',(await page.innerText('#l-err')).includes('organisation'),await page.innerText('#l-err'));
await login('admin@test.dj','admin1234');
ok('A70 admin ne voit aucun projet',await ev(()=>visibleProjects(me()).length===0));await go('#/projets/'+pid);ok('A71 admin : accès projet refusé par URL',(await body()).includes("Vous n'avez pas accès"));
await go('#/historique');const hb=await body();ok('A72 admin : historique sans les données des organisations',!hb.includes('Tâche A'),hb.slice(0,600));
// sauvegarde / restauration
await go('#/parametres');await page.screenshot({path:'shots/parametres_admin.png',fullPage:true});
const [d3]=await Promise.all([page.waitForEvent('download'),page.click('[data-act=backup]')]);await d3.saveAs('dl/backup.json');
const bk=JSON.parse(require('fs').readFileSync('dl/backup.json','utf8'));ok('A73 sauvegarde JSON complète (fichiers inclus)',bk.app==='PROJ-Manager'&&bk.db.projects.length===1&&Object.keys(bk.files).length===2,Object.keys(bk.files).length);
await page.click('[data-act=reset-empty]');await w(300);await page.click('[data-act=reset-empty-ok]');await w(600);
ok('A74 base vidée, admin conservé',await ev(()=>db.users.length===1&&db.projects.length===0&&me()?.role==='admin'));
await go('#/parametres');await page.setInputFiles('input[data-change=restore]','dl/backup.json');await w(500);await page.click('#restore-ok');await w(800);
ok('A75 restauration de la sauvegarde',await ev(()=>db.projects.length===1&&db.tasks.length===3&&db.users.length>=4&&me()?.role==='admin'),await ev(()=>JSON.stringify([db.projects.length,db.tasks.length,db.users.length,!!me()])));
require('fs').writeFileSync('dl/faux.json','{"app":"Autre"}');await go('#/parametres');await page.setInputFiles('input[data-change=restore]','dl/faux.json');await w(400);ok('A76 sauvegarde invalide refusée',(await toasts()).some(t=>t.includes("n'est pas une sauvegarde")));
// stockage corrompu
await ev(()=>localStorage.setItem(KEY,'{corrompu'));await page.reload();await page.waitForFunction(()=>!document.body.innerText.includes('Chargement de'));
ok('A77 base corrompue : pas de plantage',(await body()).includes('Première configuration'));
await L.done()})().catch(async e=>{console.log('EXCEPTION',e.message.split('\n').slice(0,6).join(' | '));try{await L.page.screenshot({path:'shots/exception.png'});console.log((await body()).slice(0,500))}catch(_){}await L.done()});
