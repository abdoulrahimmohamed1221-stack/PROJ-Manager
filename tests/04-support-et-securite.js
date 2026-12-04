const L=require('./lib');const {ok,body,toasts,w,login,logout,go,ev}=L;const fs=require('fs');const {execSync}=require('child_process');
const forge=(kind,ds,fields,submitVal)=>ev(async({kind,ds,fields,submitVal})=>{const f=document.createElement('form');f.dataset.form=kind;Object.entries(ds||{}).forEach(([k,v])=>f.dataset[k]=v);Object.entries(fields||{}).forEach(([k,v])=>{const i=document.createElement('input');i.name=k;i.value=v;f.appendChild(i)});document.body.appendChild(f);await onSubmit(f,submitVal?{value:submitVal}:null);f.remove()},{kind,ds,fields,submitVal});
const act=(a,ds)=>ev(async({a,ds})=>{const b=document.createElement('button');b.dataset.act=a;Object.entries(ds||{}).forEach(([k,v])=>b.dataset[k]=v);await onAct(b,{preventDefault(){},target:b})},{a,ds});
(async()=>{
// ---- migration : données créées par l'ancienne version, ouvertes par la nouvelle
let page=await L.start('demo.html');
// ---- pastille démo
await login('ayan@mairie.dj','demo1234');
ok('D04 la pastille démo ne recouvre plus « Se déconnecter »',await ev(()=>{const a=document.querySelector('#demo-bar').getBoundingClientRect(),b=document.querySelector('[data-act=logout]').getBoundingClientRect();return a.right<b.left||a.left>b.right||a.bottom<b.top||a.top>b.bottom}));
// ---- feu d'avancement
await go('#/');ok('D05 feu d’avancement sur le tableau de bord',(await body()).includes('À surveiller'));await page.screenshot({path:'shots/n_dash.png',fullPage:true});
// ---- jalons
await go('#/projets/p_portail');let b=await body();ok('D06 carte Jalons dans l’aperçu',b.includes('Jalons')&&b.includes('Recette signée')&&b.includes('Atteint')&&b.includes('En retard de 3 jours'),b.match(/Jalons[\s\S]{0,300}/)?.[0]);
await page.screenshot({path:'shots/n_apercu.png',fullPage:true});
await page.click('[data-act=event-new][data-kind=jalon]');await w(300);ok('D07 formulaire présélectionne « Jalon » et le projet',await ev(()=>document.querySelector('#ev-k').value==='jalon'&&document.querySelector('#ev-p').value==='p_portail'));
await page.fill('#ev-t','Formation des agents terminée');await page.fill('#ev-d',await ev(()=>addDays(today(),20)));await page.click('#modal-root form button:not(.ghost)');await w(400);
ok('D08 jalon créé, on reste sur le projet, sponsor notifié',await ev(()=>projMiles(projById('p_portail')).length===6&&location.hash.includes('p_portail')&&db.notifications.some(n=>n.userId==='u_hassan'&&n.text.includes('Formation des agents terminée'))));
const jid=await ev(()=>db.events.find(e=>e.title==='Paiement en ligne opérationnel').id);
await page.click(`[data-act=jalon-toggle][data-id="${jid}"]`);await w(300);ok('D09 jalon marqué atteint + historique + notification',await ev(j=>byId('events',j).done&&db.logs.some(l=>l.action==='Jalon atteint')&&db.notifications.some(n=>n.userId==='u_hassan'&&n.text.startsWith('Jalon atteint')),jid));
await go('#/projets/p_portail/planning');ok('D10 jalons sur le planning',await ev(()=>document.querySelectorAll('.gantt .g-mile').length===6&&document.querySelectorAll('.gantt .g-mile.ok').length===3));await page.screenshot({path:'shots/n_planning.png',fullPage:true});
await go('#/calendrier');ok('D11 jalons dans le calendrier',await ev(()=>document.querySelectorAll('.cal .ev.mile').length>=1));
// ---- risques
await go('#/projets/p_portail/risques');b=await body();ok('D12 matrice des risques + score affiché',b.includes('Matrice des risques')&&b.includes('Score 6 · Élevé')&&b.includes('P 2 × I 3'),b.slice(600,1100));
ok('D13 matrice : 1 risque en case P2×I3, 1 en P2×I2',await ev(()=>{const c=[...document.querySelectorAll('.rmx td')].map(t=>t.textContent);return c[1].startsWith('1')&&c[4].startsWith('1')&&c.filter(x=>/^\d/.test(x)).length===2}),await ev(()=>[...document.querySelectorAll('.rmx td')].map(t=>t.textContent).join('|')));
await page.screenshot({path:'shots/n_risques.png',fullPage:true});
await page.selectOption('[data-change=risk-eval][data-id=r_2][data-k=prob]','3');await w(300);
ok('D14 réévaluation par le chef : score 4 → 6, tracée',await ev(()=>riskScore(byId('risks','r_2'))===6&&byId('risks','r_2').level==='eleve'&&db.logs.some(l=>l.action==='Réévaluation de risque'&&l.detail.includes('4 → 6'))));
// ---- sous-tâche rouverte via l'interface
await ev(()=>{projById('p_portail').rule='libre';save();setTaskStatus('t_p3c','terminee');setTaskStatus('t_p3','terminee')});await go('#/taches/t_p3');
await page.uncheck('[data-change=sub-toggle][data-id=t_p3a]');await w(300);ok('D15 décocher une sous-tâche rouvre la tâche parente',await ev(()=>taskById('t_p3').status==='en_cours'&&taskById('t_p3').doneAt===null));
await ev(()=>{projById('p_portail').rule='validation';save()});
// ---- livrable accepté verrouillé
await go('#/taches/t_p1');ok('D16 livrable accepté d’une tâche terminée : pas de bouton Supprimer',!(await page.$('[data-act=dlv-del]')));
await act('dlv-del-ok',{id:'d_p1'});ok('D17 suppression forcée refusée avec explication',await ev(()=>!!byId('deliverables','d_p1'))&&(await toasts()).some(t=>t.includes('Rouvrez')));
await go('#/taches/t_p2');ok('D18 une ancienne version refusée reste supprimable',await ev(()=>canDeleteDeliverable(me(),byId('deliverables','d_p2a'))));
// ---- dates
await go('#/projets/p_portail/taches');await page.click('[data-act=task-new]');await w(300);await page.fill('#tf-t','Tâche hors période');await page.fill('#tf-s','2026-11-20');await page.fill('#tf-e','2027-03-01');await page.click('#modal-root form button[type=submit]');await w(300);
ok('D19 tâche hors période : message clair',(await page.innerText('#tf-err')).includes('période du projet')&&await ev(()=>!db.tasks.some(t=>t.title==='Tâche hors période')),await page.innerText('#tf-err'));
await page.keyboard.press('Escape');await go('#/projets/p_portail');await page.click('[data-act=proj-edit]');await w(300);await page.fill('#pf-e',await ev(()=>addDays(today(),5)));await page.click('#modal-root form button[type=submit]');await w(300);
ok('D20 raccourcir le projet : avertissement + case de confirmation',(await page.innerText('#pf-err')).includes('sortent de la nouvelle période')&&!!(await page.$('#pf-ok'))&&await ev(()=>projById('p_portail').end!==addDays(today(),5)),await page.innerText('#pf-err'));
await page.screenshot({path:'shots/n_dates.png'});
await page.check('#pf-ok');await page.click('#modal-root form button[type=submit]');await w(400);ok('D21 confirmation → dates enregistrées',await ev(()=>projById('p_portail').end===addDays(today(),5)));
await page.click('[data-act=proj-edit]');await w(300);await page.fill('#pf-e',await ev(()=>addDays(today(),40)));await page.click('#modal-root form button[type=submit]');await w(400);ok('D22 prolonger le projet : aucun avertissement',await ev(()=>projById('p_portail').end===addDays(today(),40)));
// ---- PDF du chef
await go('#/projets/p_portail');let [d]=await Promise.all([page.waitForEvent('download'),page.click('[data-act=pdf-report]')]);await d.saveAs('dl/chef.pdf');let txt=execSync('pdftotext -layout dl/chef.pdf -').toString();
ok('D23 PDF du chef : jalons + score des risques + détail des tâches',txt.includes('Jalons')&&txt.includes('Recette signée')&&/6 · Élevé/.test(txt)&&txt.includes('Tâches en retard'),txt.slice(0,200));
// ---- membre : pas de droits sur jalons / score
await login('nasra@mairie.dj','demo1234');await act('jalon-toggle',{id:jid});await ev(()=>{const s=document.createElement('select');s.dataset.change='risk-eval';s.dataset.id='r_1';s.dataset.k='prob';s.innerHTML='<option value="1" selected>1</option>';return onChange(s)});await forge('event',{},{projectId:'p_portail',title:'Faux jalon',date:'2026-11-20',kind:'jalon'});
ok('D24 membre : ni jalon, ni réévaluation',await ev(j=>byId('events',j).done===true&&riskScore(byId('risks','r_1'))===6&&!db.events.some(e=>e.title==='Faux jalon'),jid));
await go('#/projets/p_portail');ok('D25 membre voit les jalons en lecture seule',(await body()).includes('Recette signée')&&!(await page.$('[data-act=jalon-toggle]')));
// ---- sponsor : PDF de synthèse + jalons
await login('sponsor@mairie.dj','demo1234');await go('#/projets/p_portail');b=await body();ok('D26 sponsor voit les jalons, sans action',b.includes('Jalons')&&b.includes('3/6 atteints')&&!(await page.$('[data-act=jalon-toggle]')),b.match(/Jalons[\s\S]{0,80}/)?.[0]);
[d]=await Promise.all([page.waitForEvent('download'),page.click('[data-act=pdf-report]')]);await d.saveAs('dl/sponsor.pdf');txt=execSync('pdftotext -layout dl/sponsor.pdf -').toString();
ok('D27 PDF sponsor : synthèse avec jalons, sans le détail des tâches',txt.includes('Synthèse destinée au sponsor')&&txt.includes('Jalons')&&!txt.includes('Connecter le paiement')&&!txt.includes('Prochaines échéances')&&!txt.includes('Ilyas'),txt.slice(0,300));
await go('#/');[d]=await Promise.all([page.waitForEvent('download'),page.click('[data-act=pdf-report]')]);await d.saveAs('dl/sponsor_all.pdf');txt=execSync('pdftotext -layout dl/sponsor_all.pdf -').toString();
ok('D28 PDF sponsor de tous ses projets (pas ceux du Port)',txt.includes('portefeuille')&&txt.includes('Gestion du courrier')&&!txt.includes('conteneurs'));
await act('pdf-report',{p:'p_conteneurs'});ok('D29 sponsor : PDF d’un projet d’une autre organisation refusé',(await toasts()).some(t=>t.includes("pas accès")));
// réaffectation via interface : indication + transfert
await go('#/projets/p_portail');await page.click('[data-act=proj-edit]');await w(300);ok('D30 la fenêtre annonce le transfert des tâches',(await page.innerText('#modal-root')).includes('tâches ouvertes sont transférées'));
await page.selectOption('#pf-r','u_kadra');await page.click('#modal-root form button[type=submit]');await w(400);
ok('D31 tâches et risques ouverts de l’ancien chef transférés + tracé',await ev(()=>taskById('t_p7').assigneeId==='u_kadra'&&!db.risks.some(r=>r.projectId==='p_portail'&&r.status!=='resolu'&&r.ownerId==='u_ayan')&&db.logs.some(l=>l.action==='Transfert de tâches')&&taskById('t_p1').assigneeId==='u_nasra'&&verifyChain().ok));
// ---- mot de passe provisoire
await go('#/chefs');await page.click('[data-act=chef-new]');await w(300);await page.fill('#modal-root input[name=name]','Nouveau Chef');await page.fill('#modal-root input[name=email]','nc@mairie.dj');await page.fill('#modal-root input[name=password]','provisoire1');await page.click('#modal-root form button:not(.ghost):not([type=button])');await w(1200);
await ev(()=>{db.session=null;save();location.hash='#/';render()});await page.fill('#l-e','nc@mairie.dj');await page.fill('#l-p','provisoire1');await page.click('form[data-form=login] button[type=submit]');await w(900);
ok('D32 première connexion : changement de mot de passe imposé',(await body()).includes('Choisissez votre mot de passe')&&!(await page.$('.nav')));await page.screenshot({path:'shots/n_forcepw.png'});
await go('#/projets');ok('D33 impossible de contourner par l’adresse',(await body()).includes('Choisissez votre mot de passe'));
await page.fill('#pw-c','provisoire1');await page.fill('#pw-n','provisoire1');await page.fill('#pw-k','provisoire1');await page.click('form[data-form=password] button[type=submit]');await w(900);ok('D34 même mot de passe refusé',(await page.innerText('#pw-err')).includes('différent'));
await page.fill('#pw-n','abc');await page.fill('#pw-k','abc');await page.click('form[data-form=password] button[type=submit]');await w(900);ok('D35 mot de passe faible refusé',(await page.innerText('#pw-err')).includes('8 caractères'));
await page.fill('#pw-n','monsecret42');await page.fill('#pw-k','monsecret42');await page.click('form[data-form=password] button[type=submit]');await w(1200);ok('D36 après changement : accès à l’application',await ev(()=>me()?.email==='nc@mairie.dj'&&!me().mustChangePw)&&!!(await page.$('.nav')));
await login('sponsor@mairie.dj','demo1234');await act('user-pw',{id:await ev(()=>db.users.find(u=>u.email==='nc@mairie.dj').id)});await w(900);await page.keyboard.press('Escape');ok('D37 réinitialisation par le sponsor → changement imposé à nouveau',await ev(()=>db.users.find(u=>u.email==='nc@mairie.dj').mustChangePw===true));
ok('D38 comptes de démonstration non concernés',await ev(()=>!userById('u_ayan').mustChangePw));
// ---- inactivité
await ev(()=>{lastAct=Date.now()-31*6e4;localStorage.setItem(AKEY,String(lastAct))});ok('D39 31 min sans activité → déconnexion automatique',await ev(()=>idleCheck()===true&&!me())&&(await body()).includes('Connexion')&&(await toasts()).some(t=>t.includes('30 minutes')));
await login('sponsor@mairie.dj','demo1234');await ev(()=>{lastAct=Date.now()-29*6e4;localStorage.setItem(AKEY,String(lastAct))});ok('D40 29 min : toujours connecté',await ev(()=>idleCheck()===false&&!!me()));
await ev(()=>{lastAct=Date.now()-40*6e4;localStorage.setItem(AKEY,String(Date.now()-60e3))});ok('D41 activité dans un autre onglet : pas de déconnexion',await ev(()=>idleCheck()===false&&!!me()));
// ---- admin : sauvegarde, autotests
await login('admin@proj.dj','demo1234');ok('D42 admin : rappel de sauvegarde',(await body()).includes("Aucune sauvegarde n'a encore été faite"));await page.screenshot({path:'shots/n_admin.png',fullPage:true});
await go('#/parametres');[d]=await Promise.all([page.waitForEvent('download'),page.click('[data-act=backup]')]);await d.saveAs('dl/b2.json');await go('#/');ok('D43 après sauvegarde : rappel disparu',!(await body()).includes('Aucune sauvegarde')&&!(await body()).includes('Dernière sauvegarde'));
await ev(()=>{db.lastBackupAt=Date.now()-9*D;save();render()});ok('D44 sauvegarde de plus de 7 jours : rappel',(await body()).includes('Dernière sauvegarde il y a 9 jours'));
await go('#/parametres');const before=await ev(()=>JSON.stringify({...db,logs:0}));await page.click('[data-act=selftest]');await w(500);const m=await page.innerText('#modal-root');
ok('D45 autotests : 84/84 réussis',m.includes('84/84 tests réussis'),m.split('\n').filter(l=>/Échec|tests réussis/.test(l)).join(' | '));await page.screenshot({path:'shots/n_autotests.png'});
ok('D46 autotests : données réelles intactes',await ev(b=>JSON.stringify({...db,logs:0})===b,before)&&await ev(()=>db.projects.length===6&&verifyChain().ok));
await page.keyboard.press('Escape');await login('ayan@mairie.dj','demo1234');await act('selftest');ok('D47 autotests réservés à l’administrateur',!(await page.$('#modal-root .modal')));
// ---- base illisible
await ev(()=>localStorage.setItem(KEY,'{illisible'));await page.reload();await page.waitForFunction(()=>typeof db==='object'&&db&&!document.body.innerText.includes('Chargement de'));await w(300);
ok('D48 base illisible : copie conservée + message',await ev(()=>localStorage.getItem(KEY+'.illisible')==='{illisible')&&(await toasts()).some(t=>t.includes('illisibles')),await toasts());
await L.done();
// ---- mobile : recherche
page=await L.start('demo.html',{viewport:{width:375,height:740}});await login('ayan@mairie.dj','demo1234');
ok('D49 mobile : bouton loupe visible',await ev(()=>getComputedStyle(document.querySelector('.sbtn')).display!=='none'&&getComputedStyle(document.querySelector('.search')).display==='none'));
await page.click('[data-act=search-toggle]');await w(200);await page.fill('#gsearch','maquette');await w(300);ok('D50 mobile : recherche utilisable',(await page.innerText('#sres')).includes('maquettes'));await page.screenshot({path:'shots/n_msearch.png'});
for(const h of ['#/projets/p_portail','#/projets/p_portail/risques','#/projets/p_portail/planning','#/calendrier','#/']){await go(h);const o=await ev(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth}));ok('D51 mobile sans débordement '+h,o.sw<=o.iw+1,JSON.stringify(o));await page.screenshot({path:'shots/nm_'+h.replace(/[#\/]+/g,'_')+'.png',fullPage:true})}
await login('admin@proj.dj','demo1234');await go('#/parametres');await page.click('[data-act=selftest]');await w(400);ok('D52 mobile : fenêtre des autotests dans l’écran',await ev(()=>{const r=document.querySelector('.modal').getBoundingClientRect();return r.right<=innerWidth+1}));
await L.done()})().catch(async e=>{console.log('EXCEPTION',e.message.split('\n').slice(0,6).join(' | '));try{console.log((await body()).slice(0,400))}catch(_){}await L.done()});
