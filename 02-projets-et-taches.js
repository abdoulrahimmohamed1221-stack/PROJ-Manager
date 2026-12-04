const L=require('./lib');const {ok,body,toasts,w,login,logout,go,ev}=L;
// soumet un formulaire forgé (comme le ferait un utilisateur via la console)
const forge=(kind,ds,fields,submitVal)=>ev(async({kind,ds,fields,submitVal})=>{const f=document.createElement('form');f.dataset.form=kind;Object.entries(ds||{}).forEach(([k,v])=>f.dataset[k]=v);Object.entries(fields||{}).forEach(([k,v])=>{const i=document.createElement('input');i.name=k;i.value=v;f.appendChild(i)});document.body.appendChild(f);await onSubmit(f,submitVal?{value:submitVal}:null);f.remove()},{kind,ds,fields,submitVal});
const act=(a,ds)=>ev(async({a,ds})=>{const b=document.createElement('button');b.dataset.act=a;Object.entries(ds||{}).forEach(([k,v])=>b.dataset[k]=v);await onAct(b,{preventDefault(){},target:b})},{a,ds});
(async()=>{const page=await L.start('demo.html');
ok('B01 démo : données chargées',await ev(()=>db.users.length===17&&db.projects.length===6&&db.tasks.length>20),await ev(()=>[db.users.length,db.projects.length,db.tasks.length].join()));
ok('B02 démo : chaîne d’historique intègre',await ev(()=>verifyChain().ok));
// boutons comptes démo
await page.click('[data-act=demo-fill]');ok('B03 bouton compte démo remplit le formulaire',(await page.inputValue('#l-p'))==='demo1234');
// chiffres annoncés
const st=await ev(()=>db.projects.map(p=>({n:p.name,pct:progress(p),tp:timePct(p),s:projStats(p),b:budgetStats(p).pct})));console.log(JSON.stringify(st,null,0));
ok('B04 portail : 44 % réalisé / 47 % du temps',st[0].pct===44&&st[0].tp===47,st[0].pct+'/'+st[0].tp);
ok('B05 courrier : 33 % / 44 %',st[1].pct===33&&st[1].tp===44,st[1].pct+'/'+st[1].tp);
// ---- chef Ayan
await login('ayan@mairie.dj','demo1234');await w(300);
await page.screenshot({path:'shots/dash_chef.png',fullPage:true});
const names=await ev(()=>visibleProjects(me()).map(p=>p.name));console.log('  ayan voit:',names);
ok('B06 chef ne voit que ses projets',names.length===2&&!names.some(n=>/courrier|conteneurs|postes/i.test(n)));
await go('#/projets/p_conteneurs');ok('B07 autre organisation : projet inaccessible par URL',(await body()).includes("pas accès")||(await body()).includes('introuvable'),(await body()).slice(200,400));
await go('#/projets/p_courrier/taches');ok('B08 projet d’un autre chef (même org) inaccessible',(await body()).includes("pas accès")||(await body()).includes('introuvable'));
await go('#/taches/t_k1');ok('B09 tâche d’une autre organisation inaccessible',(await body()).includes("pas accès"));
await act('file-view',{id:'f_dk1'});await w(300);ok('B10 fichier d’une autre organisation refusé',(await toasts()).some(t=>t.includes("pas accès"))&&!(await page.$('#modal-root .modal')),await toasts());
await forge('task',{project:'p_courrier'},{title:'Intrusion',start:'2026-11-12',due:'2026-11-20'});ok('B11 création de tâche forgée dans le projet d’un autre refusée',await ev(()=>!db.tasks.some(t=>t.title==='Intrusion')));
await forge('review',{id:'d_k1'},{comment:'xxxxxx'},'refuse');ok('B12 décision forgée sur livrable d’un autre projet refusée',await ev(()=>byId('deliverables','d_k1').status==='accepte'));
await act('user-toggle',{id:'u_mohamed'});ok('B13 chef ne peut pas suspendre le membre d’un autre chef',await ev(()=>userById('u_mohamed').status==='active'));
await act('user-toggle',{id:'u_kadra'});await act('user-pw',{id:'u_hassan'});ok('B14 chef ne peut pas suspendre un chef / réinitialiser le sponsor',await ev(()=>userById('u_kadra').status==='active')&&!(await page.$('#modal-root .modal')));
await act('proj-del-ok',{id:'p_portail'});ok('B15 chef ne peut pas supprimer un projet',await ev(()=>!!projById('p_portail')));
await act('backup');await act('reset-empty-ok');ok('B16 chef ne peut pas vider/sauvegarder la base',await ev(()=>db.projects.length===6));
// pages du chef
for(const [h,t] of [['#/projets','Portail'],['#/projets/p_portail','Portail'],['#/projets/p_portail/taches','Recueillir'],['#/projets/p_portail/planning','Recueillir'],['#/projets/p_portail/equipe','Nasra'],['#/projets/p_portail/livrables','Maquettes'],['#/projets/p_portail/documents','cahier'],['#/projets/p_portail/discussion',''],['#/projets/p_portail/budget','Hébergement'],['#/projets/p_portail/risques','banque'],['#/projets/p_portail/historique',''],['#/projets/p_portail/sponsor',''],['#/taches','Mise en production'],['#/validations','Guide'],['#/calendrier',''],['#/notifications',''],['#/rapports','Portail'],['#/historique',''],['#/membres','Ilyas'],['#/parametres','Ayan'],['#/taches/t_p3','accusé']]){await go(h);const b=await body();ok('B17 page '+h,!b.includes('ne peut pas être affichée')&&!b.includes('Page introuvable')&&b.includes(t)&&!/undefined|NaN|\[object/.test(b),(b.match(/.{40}(undefined|NaN|\[object|introuvable|ne peut pas).{40}/s)||[b.slice(0,200)])[0]);
  await page.screenshot({path:'shots/chef_'+h.replace(/[#\/]+/g,'_')+'.png',fullPage:true})}
// recherche
await go('#/');await page.fill('#gsearch','conteneur');await w(200);ok('B18 recherche : rien hors périmètre',(await page.innerText('#sres')).includes('Aucun résultat'));
await page.fill('#gsearch','paiem');await w(200);ok('B19 recherche : trouve une tâche (sans accent/casse)',(await page.innerText('#sres')).includes('paiement'));
await page.fill('#gsearch','');
// XSS
const X='<img src=x onerror="window.__xss=1"><script>window.__xss=1</scr'+'ipt>';
await forge('comment',{project:'p_portail'},{text:X});await forge('comment',{project:'p_portail',task:'t_p3'},{text:X});
await forge('task',{project:'p_portail'},{title:X,description:X,start:'2026-11-12',due:'2026-11-20',assigneeId:'u_ilyas'});
await forge('risk',{id:'p_portail'},{title:X,description:X,impact:X,kind:'risque'});
await forge('profile',{},{name:X,job:X});await forge('talk',{project:'p_portail'},{text:X});
await forge('expense',{id:'p_portail'},{label:X,amount:'10',date:'2026-11-12'});await forge('event',{},{projectId:'p_portail',title:X,date:'2026-11-12'});
const xt=await ev(()=>db.tasks.find(t=>t.title.includes('<img'))?.id);
for(const h of ['#/','#/projets','#/projets/p_portail','#/projets/p_portail/taches','#/projets/p_portail/planning','#/projets/p_portail/discussion','#/projets/p_portail/risques','#/projets/p_portail/budget','#/projets/p_portail/historique','#/projets/p_portail/sponsor','#/taches','#/taches/'+xt,'#/calendrier','#/notifications','#/rapports','#/historique','#/parametres']){await go(h)}
await page.fill('#gsearch','img');await w(200);
await act('task-del',{id:xt});await w(200);await page.keyboard.press('Escape');await act('risk-del',{id:await ev(()=>db.risks.find(r=>r.title.includes('<img')).id)});await w(200);await page.keyboard.press('Escape');
await login('ilyas@mairie.dj','demo1234');await go('#/notifications');await go('#/');await go('#/taches/'+xt);
await login('sponsor@mairie.dj','demo1234');await go('#/');await go('#/projets/p_portail');await go('#/notifications');await go('#/chefs');
ok('B20 XSS : aucune injection exécutée (17 pages, 3 rôles)',await ev(()=>window.__xss===undefined&&!document.querySelector('img[src="x"]')));
// PDF avec caractères spéciaux
await login('ayan@mairie.dj','demo1234');await forge('profile',{},{name:'Ayan Djama',job:'Responsable des applications'});await go('#/rapports');
const [d1]=await Promise.all([page.waitForEvent('download'),page.click('[data-act=pdf-report]')]);await d1.saveAs('dl/demo.pdf');ok('B21 PDF généré avec données piégées',true);
// ---- logique métier
// parent terminé + réouverture d'une sous-tâche
await ev(()=>{const p=projById('p_portail');p.rule='libre';save()});
await ev(()=>{setTaskStatus('t_p3c','terminee');setTaskStatus('t_p3','terminee')});
ok('B22 règle « libre » : tâche terminée sans livrable',await ev(()=>taskById('t_p3').status==='terminee'));
await ev(()=>setTaskStatus('t_p3a','en_cours'));
const incoh=await ev(()=>taskById('t_p3').status==='terminee'&&taskById('t_p3a').status==='en_cours');
ok('B23 rouvrir une sous-tâche rouvre la tâche parente',!incoh,'parent reste « Terminée » alors qu’une sous-tâche est rouverte');
// règle auto
await ev(()=>{const p=projById('p_portail');p.rule='auto';save()});
await go('#/taches/t_p4');await page.click('form[data-form=review] button[value=accepte]');await w(400);
ok('B24 règle « auto » : acceptation termine la tâche',await ev(()=>taskById('t_p4').status==='terminee'));
// supprimer un livrable accepté d'une tâche terminée
await act('dlv-del-ok',{id:'d_p4'});
const st2=await ev(()=>({st:taskById('t_p4').status,n:taskDeliverables(taskById('t_p4')).length}));
ok('B25 supprimer le livrable accepté d’une tâche terminée la rouvre (règle « livrable requis »)',!(st2.st==='terminee'&&st2.n===0),'tâche reste « Terminée » sans aucun livrable');
// retirer un membre avec tâches ouvertes
await act('member-rm',{id:'p_portail',user:'u_nasra'});ok('B26 retrait d’un membre ayant des tâches ouvertes refusé',await ev(()=>projById('p_portail').members.some(m=>m.userId==='u_nasra')));
// dates de tâche hors projet
await forge('task',{project:'p_portail'},{title:'Hors période',start:'2030-01-01',due:'2030-02-01'});
ok('B27 tâche hors des dates du projet refusée ou signalée',await ev(()=>!db.tasks.some(t=>t.title==='Hors période')),'tâche 2030 acceptée dans un projet qui finit en déc. 2026');
// sous-tâche de sous-tâche
await forge('task',{project:'p_portail',parent:'t_p3a'},{title:'Niveau 3',start:'2026-11-12',due:'2026-11-13'});
ok('B28 sous-tâche de sous-tâche refusée (2 niveaux max)',await ev(()=>!db.tasks.some(t=>t.title==='Niveau 3')),'acceptée via formulaire forgé (non proposé dans l’interface)');
// fin de projet avant échéances
await go('#/projets/p_portail');await page.click('[data-act=proj-edit]');await w(300);await page.fill('#pf-e','2026-11-13');await page.click('#modal-root form button[type=submit]');await w(400);
const warn=(await toasts()).join('|')+(await page.$('#pf-err')?await page.innerText('#pf-err'):'');
ok('B29 raccourcir le projet avant l’échéance de ses tâches : avertissement',/tâche|échéance/i.test(warn),'aucun avertissement : '+warn);
await page.keyboard.press('Escape');
// membres conservés à l'édition par le chef
ok('B30 édition du projet par le chef conserve l’équipe',await ev(()=>projById('p_portail').members.length===2));
// session expirée
await ev(()=>{db.session.exp=Date.now()-1;save();render()});ok('B31 session expirée → retour à la connexion',(await body()).includes('Connexion')&&await ev(()=>!me()));
// ---- sponsor
await login('sponsor@mairie.dj','demo1234');await page.screenshot({path:'shots/dash_sponsor.png',fullPage:true});
for(const h of ['#/','#/projets','#/projets/p_portail','#/chefs','#/notifications','#/parametres']){await go(h);const b=await body();ok('B32 sponsor page '+h,!/ne peut pas être affichée|undefined|NaN/.test(b),(b.match(/.{40}(undefined|NaN).{40}/s)||[''])[0])}
await go('#/projets/p_portail/taches');const sb=await body();ok('B33 sponsor : pas de détail des tâches',!sb.includes('Recueillir les besoins'),sb.slice(0,300));
await go('#/taches/t_p1');ok('B34 sponsor : tâche inaccessible',(await body()).includes('pas accès'));
await go('#/projets/p_conteneurs');ok('B35 sponsor : projet d’un autre sponsor inaccessible',/pas accès|introuvable/.test(await body()));
await act('user-toggle',{id:'u_samatar'});ok('B36 sponsor ne peut pas suspendre le chef d’un autre sponsor',await ev(()=>userById('u_samatar').status==='active'));
// réaffectation
await go('#/projets/p_portail');await page.click('[data-act=proj-edit]');await w(300);await page.selectOption('#pf-r','u_kadra');await page.click('#modal-root form button[type=submit]');await w(400);
ok('B37 réaffectation du projet à un autre chef',await ev(()=>projById('p_portail').ownerId==='u_kadra'&&db.notifications.some(n=>n.userId==='u_ayan'&&n.text.includes('confié à'))));
const orphan=await ev(()=>db.tasks.filter(t=>t.projectId==='p_portail'&&t.assigneeId==='u_ayan'&&t.status!=='terminee').map(t=>t.title));
ok('B38 après réaffectation, aucune tâche ouverte ne reste attribuée à l’ancien chef',orphan.length===0,'reste attribuée à Ayan (qui n’a plus accès) : '+orphan.join(', '));
// suppression projet
await act('proj-del-ok',{id:'p_postes'});ok('B39 sponsor supprime un projet (cascade)',await ev(()=>!projById('p_postes')&&!db.tasks.some(t=>t.projectId==='p_postes')&&verifyChain().ok));
// ---- membre
await login('nasra@mairie.dj','demo1234');await page.screenshot({path:'shots/dash_membre.png',fullPage:true});
for(const h of ['#/','#/projets','#/projets/p_portail','#/projets/p_portail/taches','#/taches','#/calendrier','#/notifications','#/parametres','#/taches/t_p6']){await go(h);const b=await body();ok('B40 membre page '+h,!/ne peut pas être affichée|undefined|NaN/.test(b))}
await ev(()=>setTaskStatus('t_p7','en_cours'));ok('B41 membre ne change pas le statut d’une tâche d’autrui',await ev(()=>taskById('t_p7').status==='a_faire'));
await forge('project',{id:'p_portail'},{name:'Piraté',start:'2026-01-01',end:'2026-12-31'});ok('B42 membre ne modifie pas le projet',await ev(()=>projById('p_portail').name!=='Piraté'));
await forge('expense',{id:'p_portail'},{label:'Auto-approuvée',amount:'999',date:'2026-11-12',status:'payee'});ok('B43 dépense d’un membre toujours « à approuver »',await ev(()=>db.expenses.find(x=>x.label==='Auto-approuvée')?.status==='demandee'));
await act('exp-approve',{id:await ev(()=>db.expenses.find(x=>x.label==='Auto-approuvée').id)});ok('B44 membre n’approuve pas sa dépense',await ev(()=>db.expenses.find(x=>x.label==='Auto-approuvée').status==='demandee'));
await forge('person',{kind:'membre'},{name:'Faux compte',email:'faux@x.dj',password:'abcd1234'});ok('B45 membre ne crée pas de compte',await ev(()=>!db.users.some(u=>u.email==='faux@x.dj')));
await act('pdf-report');await act('csv-report');ok('B46 membre : rapports refusés',(await toasts()).some(t=>t.includes('non autorisée')));
await forge('password',{},{current:'demo1234',next:'court',confirm:'court'});await forge('password',{},{current:'faux',next:'nouveau123',confirm:'nouveau123'});
ok('B47 changement de mot de passe : règles appliquées',await ev(async()=>await checkPw('demo1234',me().pass)));
// deux onglets
const p2=await L.ctx.newPage();await p2.goto('file://demo.html');await p2.waitForFunction(()=>typeof db==='object'&&db&&!document.body.innerText.includes('Chargement de'));
await p2.evaluate(()=>{setTaskStatus('t_p6','en_cours')});await w(500);
ok('B48 synchronisation entre deux onglets',await ev(()=>taskById('t_p6').status==='en_cours'));await p2.close();
// admin
await login('admin@proj.dj','demo1234');await page.screenshot({path:'shots/dash_admin.png',fullPage:true});
for(const h of ['#/','#/sponsors','#/historique','#/notifications','#/parametres']){await go(h);const b=await body();ok('B49 admin page '+h,!/ne peut pas être affichée|undefined|NaN/.test(b))}
await L.done()})().catch(async e=>{console.log('EXCEPTION',e.message.split('\n').slice(0,6).join(' | '));try{console.log((await body()).slice(0,500))}catch(_){}await L.done()});
