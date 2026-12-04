/* v16 : données de départ de la version en ligne.
   Organisation 1 « Université de Djibouti » : sponsor, chef de projet, 3 membres, projet PROJ-Manager en cours (recette à signer).
   Organisation 2 « NumériDji » : sponsor, 2 chefs de projet avec chacun 2 membres, 1 projet terminé et 1 projet en cours.
   Une seule fois par navigateur (SEED16_KEY). Remplace les données de départ précédentes (v15). Mots de passe en empreinte PBKDF2 uniquement. */
const SEED16_KEY='projmanager.seed16';
const SEED16_UIDS=['u_moubarak','u_abdoulkani','u_aliel','u_abdoulrahim','u_ahmedad','u_hodan','u_omar','u_deka','u_mahdi','u_sagal','u_houssein','u_amina'];
const SEED16_PIDS=['p_projmanager','p_salles','p_clinique','p_djifood'];
function purgeSeed16(){
  const U=new Set(SEED16_UIDS);db.users.filter(x=>/@(univ|numeridji)\.dj$/i.test(x.email||'')).forEach(x=>U.add(x.id));
  const P=new Set(SEED16_PIDS);db.projects.filter(p=>U.has(p.sponsorId)).forEach(p=>P.add(p.id));
  const T=new Set(db.tasks.filter(t=>P.has(t.projectId)).map(t=>t.id));
  Object.keys(db).forEach(k=>{if(!Array.isArray(db[k])||k==='logs')return;db[k]=db[k].filter(x=>{if(!x||typeof x!=='object')return true;
    if(k==='users')return !U.has(x.id);if(k==='projects')return !P.has(x.id);
    if(x.projectId&&P.has(x.projectId))return false;if(x.taskId&&T.has(x.taskId))return false;
    if(x.userId&&U.has(x.userId))return false;if(x.sponsorId&&U.has(x.sponsorId))return false;if(x.orgId&&U.has(x.orgId))return false;return true})});
  const before=db.logs.length;db.logs=db.logs.filter(l=>!(U.has(l.userId)||U.has(l.org)||P.has(l.projectId)));
  if(db.logs.length!==before){let prev='0';db.logs.forEach(e=>{e.h=cyrb(prev+'|'+e.id+'|'+e.at+'|'+e.userId+'|'+e.action+'|'+e.detail+'|'+e.projectId+'|'+e.ref+'|'+e.org);prev=e.h})}
  if(db.session&&U.has(db.session.uid))db.session=null;
}
function seedTeam16(){
  if(!OWNER_SEED)return false;
  try{if(localStorage.getItem(SEED16_KEY))return false}catch(e){}
  const snap=JSON.stringify(db);
  try{purgeSeed16();seedTeam16b();try{localStorage.setItem(SEED16_KEY,String(Date.now()));localStorage.removeItem('projmanager.seed15');localStorage.removeItem('projmanager.seed15b')}catch(e){}return true}
  catch(e){db=JSON.parse(snap);throw e}
}
function seedTeam16b(){
  [...TABLES,'defects','contracts','programs','scrumEv','maturity'].forEach(k=>{if(!Array.isArray(db[k]))db[k]=[]});
  const H=__H16__;
  const A=(d,h)=>new Date(d+'T'+String(h||9).padStart(2,'0')+':00:00').getTime();
  const U=(key,name,email,role,job,x)=>{db.users.push({id:'u_'+key,name,email,role,job,pass:H[key],status:'active',createdAt:A('2026-09-15'),...x})};
  /* ---------- Organisation 1 : Université de Djibouti ---------- */
  U('moubarak','Dr Moubarak Barré Hassan','moubarak@univ.dj','sponsor','Professeur, encadrant du module de gestion de projet',{orgName:'Université de Djibouti',orgId:'u_moubarak',createdAt:A('2026-09-15'),decidedAt:A('2026-09-15'),paidSignup:true,recov:H.recov,recovAt:A('2026-09-15'),sub:{plan:'year',start:'2026-09-15',end:'2027-09-14'}});
  U('abdoulkani','Abdoulkani Zakaria Omar','abdoulkani@univ.dj','manager','Chef de projet',{orgId:'u_moubarak',registeredBy:'u_moubarak',createdAt:A('2026-09-16')});
  U('aliel','Ali Elmi Adaweh','ali@univ.dj','member','Design et front-end',{orgId:'u_moubarak',registeredBy:'u_abdoulkani',createdAt:A('2026-09-17')});
  U('abdoulrahim','Abdoulrahim Mohamed Abdi','abdoulrahim@univ.dj','member','Back-end',{orgId:'u_moubarak',registeredBy:'u_abdoulkani',createdAt:A('2026-09-17')});
  U('ahmedad','Ahmed Aden Ahmed','ahmed@univ.dj','member','Données, tests et recette',{orgId:'u_moubarak',registeredBy:'u_abdoulkani',createdAt:A('2026-09-17')});
  db.payments.push({id:uid('pay'),ref:'PM-2026-UD09PM',userId:'u_moubarak',name:'Dr Moubarak Barré Hassan',org:'Université de Djibouti',method:'dmoney',acct:'77 ** ** 09',plan:'year',amount:100000,currency:'FDJ',start:'2026-09-15',end:'2027-09-14',kind:'inscription',at:A('2026-09-15',10)});
  db.programs.push({id:'pg_ud',sponsorId:'u_moubarak',name:'Projets du module de gestion de projet',goal:'Suivre les projets informatiques de l’équipe de Licence 3.',at:A('2026-09-20')});
  /* ===================== Projet 1 : PROJ-Manager (terminé) ===================== */
  const P1='p_projmanager';
  const ph1=[['pm1','Gestion de projet','2026-09-21','2026-11-29','en_cours'],['pm2','Analyse','2026-09-22','2026-10-11','validee'],['pm3','Conception','2026-10-05','2026-10-25','validee'],['pm4','Développement','2026-10-26','2026-11-27','validee'],['pm5','Tests et corrections','2026-11-16','2026-11-27','validee'],['pm6','Livraison, recette et soutenance','2026-11-16','2026-11-29','en_cours']].map(([id,name,start,end,state])=>({id,name,start,end,state,note:'',submittedAt:state==='validee'?A(end):null,decidedAt:state==='validee'?A(end,17):null,decidedBy:state==='validee'?'u_moubarak':null}));
  db.projects.push({id:P1,name:'Projet 09 · PROJ-Manager',description:'Application web de gestion de projets informatiques : comptes et rôles, projets, tâches, livrables, risques, budget, planning (WBS, Gantt, PERT), pilotage (valeur acquise, registres), documents automatiques.',objectives:'Livrer le 29/11/2026 une application fonctionnelle\nTenir le budget de 89 700 FDJ\nAtteindre au moins 90 % de tests réussis',
    sponsorId:'u_moubarak',ownerId:'u_abdoulkani',status:'en_cours',priority:'haute',start:'2026-09-21',end:'2026-11-29',budget:89700,currency:'FDJ',rule:'validation',createdAt:A('2026-09-21'),members:[{userId:'u_aliel',role:'member'},{userId:'u_abdoulrahim',role:'member'},{userId:'u_ahmedad',role:'member'}],gates:true,agile:false,rate:300,cap:5,changeLimit:10,phases:ph1,programId:'pg_ud',closedAt:null});
  const pm=db.projects.find(p=>p.id===P1);
  const K=(pid,pre,id,phx,title,a,s,e,st,est,deps,desc)=>db.tasks.push({id:'t_'+pre+id,projectId:pid,parentId:null,title,description:desc||'',assigneeId:'u_'+a,priority:'haute',start:s,due:e,status:st,createdBy:'u_abdoulkani',createdAt:A(s)-864e5,doneAt:st==='terminee'?A(e,17):null,deps:deps.map(d=>'t_'+pre+d),est,phaseId:phx});
  const K1=(...a)=>K(P1,'pm',...a);
  K1('g1','pm1','Charte de projet et planning','abdoulkani','2026-09-21','2026-09-27','terminee',10,[],'Rédaction de la charte, WBS, planning de référence, budget.');
  K1('g2','pm1','Suivi, registres et comptes rendus','abdoulkani','2026-09-28','2026-11-29','en_cours',15,[],'Réunions hebdomadaires, registres des risques, problèmes et changements.');
  K1('a','pm2','A · Analyse des besoins','abdoulkani','2026-09-22','2026-10-04','terminee',18,[],'Entretiens et atelier avec le client métier, recueil des besoins par rôle.');
  K1('b','pm2','B · Exigences et faisabilité (L1)','ahmedad','2026-10-05','2026-10-11','terminee',12,['a'],'Exigences MoSCoW, étude de faisabilité.');
  K1('c','pm3','C · Maquettes des écrans (L3)','aliel','2026-10-05','2026-10-18','terminee',20,['a'],'Maquettes des écrans principaux.');
  K1('d','pm3','D · Modèle de données','ahmedad','2026-10-12','2026-10-16','terminee',10,['b']);
  K1('e','pm3','E · Validation de la conception (M2)','abdoulkani','2026-10-19','2026-10-25','terminee',5,['c','d']);
  K1('f','pm4','F · Développement des modules principaux (L4)','abdoulrahim','2026-10-26','2026-11-15','terminee',70,['e'],'Comptes, projets, tâches, livrables, risques, budget, rapports, paiement, support.');
  K1('f2','pm4','F2 · Planification, pilotage et documents','aliel','2026-11-16','2026-11-27','terminee',8,['f'],'WBS, Gantt, PERT, valeur acquise, documents, site public et aide.');
  K1('h','pm5','H · Tests et corrections (L6, M4)','ahmedad','2026-11-16','2026-11-27','terminee',25,['f'],'Autotests et séries automatiques rejoués à chaque version.');
  K1('i','pm6','I · Documentation, rapport et guide (L7)','abdoulkani','2026-11-16','2026-11-27','terminee',9,['f'],'Rapport en 30 parties, guide d’utilisation, présentation.');
  K1('j','pm6','J · Recette par le sponsor (M5)','abdoulkani','2026-11-27','2026-11-28','en_cours',2,['f2','h']);
  K1('k','pm6','K · Soutenance et clôture (M6, M7)','abdoulkani','2026-11-29','2026-11-29','a_faire',4,['i','j'],'Soutenance devant le jury, bilan, archivage, clôture.');
  db.tasks.filter(t=>t.projectId===P1).forEach(t=>{const h=t.status==='terminee'?+t.est:t.id==='t_pmg2'?12:0;if(h)db.timelogs.push({id:uid('tl'),taskId:t.id,projectId:P1,userId:t.assigneeId,date:t.due>'2026-11-27'?'2026-11-27':t.due,hours:h,note:'',at:A(t.due>'2026-11-27'?'2026-11-27':t.due,18)})});
  [['M1 Besoins validés','2026-10-04',1],['M2 Conception approuvée','2026-10-25',1],['M3 Modules développés','2026-11-15',1],['M4 Tests réussis','2026-11-22',1],['M5 Recette signée','2026-11-28',0],['M6 Soutenance','2026-11-29',0],['M7 Clôture','2026-11-29',0]].forEach(([t,d,ok])=>db.events.push({id:uid('e'),projectId:P1,title:t,date:d,kind:'jalon',done:!!ok,createdBy:'u_abdoulkani'}));
  {const bl={at:A('2026-09-27'),by:'u_abdoulkani',start:pm.start,end:pm.end,budget:pm.budget,tasks:{}};db.tasks.filter(t=>t.projectId===P1).forEach(t=>bl.tasks[t.id]={start:t.start,due:t.due,est:+t.est||0});Object.assign(bl.tasks.t_pmh,{due:'2026-11-22'});Object.assign(bl.tasks.t_pmi,{due:'2026-11-22'});Object.assign(bl.tasks.t_pmj,{start:'2026-11-23',due:'2026-11-27'});pm.baseline=bl}
  pm.charter={why:'Les petites équipes informatiques suivent leurs projets par messages, tableurs et notes : tâches oubliées, échéances ratées, risques découverts trop tard, décisions non tracées. Les outils du marché sont payants, complexes et peu adaptés au contexte local.',
    benefits:'Un outil gratuit, en français, utilisable hors connexion, qui applique les méthodes de gestion de projet du cours ; environ 40 heures par mois récupérées pour une équipe de cinq.',
    scopeIn:'Comptes et 4 rôles, projets, tâches, livrables, risques, budget, planning, rapports, historique, paiement simulé, support.',scopeOut:'Encaissement réel, notifications par e-mail, base de données partagée, application mobile native.',
    scopeProduct:'Application web en un seul fichier HTML, installable, en trois langues.',scopeProject:'L’application, plus la gestion du projet, les tests, la documentation, le guide d’utilisation, la mise en ligne et la soutenance.',
    assumptions:'Chaque membre dispose de 5 heures par semaine. Les outils utilisés sont gratuits.',constraints:'Livraison le 29/11/2026. Budget de 89 700 FDJ, plafond de 200 000 FDJ. Pas de serveur applicatif.',
    milestones:'M1 besoins (04/10) · M2 conception (25/10) · M3 développement (15/11) · M4 tests (22/11) · M5 recette (28/11) · M6 soutenance (29/11) · M7 clôture (29/11).',budgetAuth:'89 700 FDJ, réserves comprises. Le chef de projet décide seul jusqu’à 10 heures sans impact sur les jalons ; au-delà, le sponsor décide.',
    success:'Application livrée, mise en ligne et présentée le 29/11/2026\nAu moins 90 % des tests réussis, aucune anomalie critique\nSatisfaction des utilisateurs testeurs d’au moins 4 sur 5',
    smart:[['Maquettes des écrans validées par le client','Maquettes approuvées','100 %','2026-10-25'],['Projets et membres gérés sans erreur','Erreurs en test','0','2026-11-01'],['Tâches complètes et retards signalés','Cas de test réussis','100 %','2026-11-08'],['Registre des risques avec score automatique','Score calculé','100 %','2026-11-15'],['Avancement comparé au temps écoulé','Tableau de bord','En place','2026-11-22'],['Quatre rôles sécurisés et testés','Droits vérifiés','100 %','2026-11-22'],['Au moins 15 tests, 90 % réussis','Taux de réussite','≥ 90 %','2026-11-29']].map(([text,ind,target,due],i)=>({id:'pm_s'+(i+1),text,ind,target,due,done:true})),
    stake:[{id:'pm_k1',name:'Dr Moubarak Barré Hassan',role:'Sponsor et encadrant',power:4,interest:4,expect:'Méthodes du cours appliquées, livraison à la date'},{id:'pm_k2',name:'Client métier',role:'Utilisateur clé',power:3,interest:4,expect:'Outil simple et complet'},{id:'pm_k3',name:'Équipe projet',role:'Réalisation',power:2,interest:4,expect:'Charge tenable à 5 h par semaine'},{id:'pm_k4',name:'Jury de soutenance',role:'Évaluation',power:4,interest:2,expect:'Dossier et démonstration convaincants'},{id:'pm_k5',name:'Utilisateurs testeurs',role:'Utilisateurs finaux',power:1,interest:3,expect:'Prise en main rapide'}],
    comms:[{id:'pm_c1',what:'Avancement, blocages, actions',who:'Équipe projet',freq:'hebdo',channel:'Réunion de 30 minutes',owner:'u_abdoulkani'},{id:'pm_c2',what:'Indicateurs, registres, décisions',who:'Sponsor',freq:'quinzaine',channel:'Point de suivi',owner:'u_abdoulkani'},{id:'pm_c3',what:'Démonstration des fonctions livrées',who:'Client métier',freq:'jalon',channel:'Démonstration',owner:'u_aliel'}],
    reqs:[['Gérer les comptes et les 4 rôles','must','Un rôle ne voit que ses écrans'],['Créer projets et tâches avec échéances','must','Retard signalé le lendemain de l’échéance'],['Valider ou refuser un livrable avec motif','must','Motif obligatoire en cas de refus'],['Registre des risques avec score','must','Score = probabilité × impact'],['Planning : WBS, Gantt, PERT','must','Chemin critique calculé'],['Documents générés en un clic','should','Fichiers Word et PowerPoint valides'],['Interface en trois langues','could','Français, anglais, arabe']].map(([text,prio,accept],i)=>({id:'pm_r'+(i+1),text,kind:'fonctionnelle',prio,source:'Client métier',accept,how:i<3?'entretien':'atelier',valid:'validee'})),
    quality:[{id:'pm_q1',kind:'aq',what:'Revue de code en binôme',crit:'Chaque version relue',how:'Revue avant livraison',owner:'u_abdoulrahim'},{id:'pm_q2',kind:'cq',what:'Autotests et séries automatiques',crit:'100 % réussis, aucune erreur JavaScript',how:'Rejoués à chaque version',owner:'u_ahmedad'},{id:'pm_q3',kind:'cq',what:'Affichage sur téléphone',crit:'Aucun débordement de 375 à 390 px',how:'Captures automatiques',owner:'u_aliel'}],
    opts:[{id:'pm_o1',name:'Ne rien faire (tableurs)',cost:'0 FDJ',gain:'Aucun',risk:'Retards et oublis persistants',pick:'ecartee'},{id:'pm_o2',name:'Logiciel du marché',cost:'Licences par utilisateur',gain:'Disponible tout de suite',risk:'Coût récurrent, complexe, en anglais',pick:'ecartee'},{id:'pm_o3',name:'Développer PROJ-Manager',cost:'89 700 FDJ',gain:'Gratuit, adapté, conforme au cours',risk:'Délai de 10 semaines',pick:'retenue'}],
    bcCosts:'Main-d’œuvre : 200 h × 300 FDJ = 60 000 FDJ. Connexion, hébergement et impression : 18 000 FDJ. Réserve pour aléas : 7 800 FDJ. Réserve de gestion : 3 900 FDJ.',bcGains:'Environ 40 heures par mois récupérées pour une équipe de cinq ; aucune licence à payer.',bcRoi:'Les 200 heures investies sont remboursées en cinq mois environ.',bcOptions:'Trois options comparées ; le développement sur mesure est retenu.',
    fTech:'Faisable : HTML, CSS et JavaScript ; hébergement statique gratuit (Firebase Hosting).',fEco:'Faisable : outils gratuits, budget sous le plafond.',fOrg:'Faisable : 4 personnes à 5 h par semaine pendant 10 semaines.',fLegal:'Faisable : paiement simulé, aucune donnée de carte conservée.',fVerdict:'Projet faisable ; risques principaux : délai du développement et charge de fin de projet.',
    approvedAt:A('2026-09-27'),approvedBy:'u_moubarak'};
  const RK=(pid,pre,k,title,lv,st,strat,owner,desc,o)=>db.risks.push({id:'r_'+pre+k,projectId:pid,taskId:null,kind:'risque',title,description:desc,level:lv,prob:LVL_PG[lv][0],grav:LVL_PG[lv][1],impact:'',ownerId:'u_'+owner,status:st,reportedBy:'u_abdoulkani',at:A(o.at||'2026-09-27'),resolvedAt:st==='resolu'?A(o.res||'2026-11-20'):null,strategy:strat,cat:o.cat,pct:o.pct,cost:o.cost,...(o.x||{})});
  RK(P1,'pm',1,'Retard du développement','eleve','resolu','reduire','abdoulrahim','Le développement est sur le chemin critique.',{cat:'technique',pct:40,cost:15000});
  RK(P1,'pm',2,'Indisponibilité d’un membre de l’équipe','moyen','ouvert','reduire','abdoulkani','Examens ou maladie pendant le projet.',{cat:'organisationnel',pct:30,cost:9000,res:'2026-11-28'});
  RK(P1,'pm',3,'Perte de données dans le navigateur','eleve','ouvert','reduire','ahmedad','Effacement du navigateur sans sauvegarde.',{cat:'technique',pct:25,cost:12000,res:'2026-11-28',x:{contingency:'Restaurer la dernière sauvegarde depuis Paramètres.',trigger:'Données absentes à l’ouverture'}});
  RK(P1,'pm',4,'Paiement réel impossible sans contrat opérateur','critique','ouvert','accepter','abdoulkani','Le paiement reste simulé dans cette version (risque accepté).',{cat:'externe',pct:90,cost:0,res:'2026-11-28'});
  RK(P1,'pm',5,'Charge des ajouts demandés en fin de projet','eleve','ouvert','reduire','abdoulkani','Plusieurs versions sont arrivées dans les deux dernières semaines.',{cat:'organisationnel',pct:50,cost:7800,res:'2026-11-27'});
  RK(P1,'pm',6,'Réutiliser l’application dans d’autres modules','moyen','ouvert','','abdoulkani','D’autres enseignants pourraient l’utiliser pour leurs projets.',{cat:'organisationnel',pct:30,cost:20000,x:{nature:'opportunite',oppStrat:'exploiter'}});
  db.issues.push({id:'is_pm1',projectId:P1,title:'Bouton de langue sans effet sur l’écran de connexion',description:'',severity:'mineure',ownerId:'u_aliel',action:'Autoriser les actions de langue avant la connexion ; test ajouté',due:'2026-11-24',riskId:null,status:'resolu',createdBy:'u_ahmedad',at:A('2026-11-23'),resolvedAt:A('2026-11-24')},
    {id:'is_pm2',projectId:P1,title:'Procédure pour un sponsor qui a perdu mot de passe et code',description:'',severity:'majeure',ownerId:'u_abdoulkani',action:'Décider de la procédure avec le sponsor',due:'2026-11-29',riskId:null,status:'ouvert',createdBy:'u_abdoulkani',at:A('2026-11-17'),resolvedAt:null});
  const CH=(pid,pre,k,title,st,by,at,o)=>db.changes.push({id:'chg_'+pre+k,projectId:pid,title,description:o.desc||'',reason:o.reason||'',impactDays:o.d||0,impactCost:o.c||0,impactHours:o.h||0,analysis:o.an||'',status:st,createdBy:'u_'+by,decidedBy:st==='soumise'||st==='attente_sponsor'?null:'u_moubarak',decisionNote:o.note||'',at:A(at),decidedAt:st==='soumise'||st==='attente_sponsor'?null:A(at)+864e5});
  CH(P1,'pm',1,'Ajouter un rôle « validateur » distinct du chef de projet','attente_sponsor','abdoulkani','2026-11-10',{h:12,reason:'Demande du client métier.',an:'12 heures de travail en plus ; à décider par le sponsor.'});
  CH(P1,'pm',2,'Compléments après la revue du professeur (WBS, Gantt, PERT, valeur acquise, registres)','acceptee','abdoulkani','2026-11-17',{h:30,reason:'Une partie des outils attendus par le cours manquait.',note:'Accepté : outils indispensables au module.'});
  CH(P1,'pm',3,'Site public, aide, visite guidée, pages légales','acceptee','abdoulkani','2026-11-26',{h:8,reason:'Ce qu’une vraie application web doit avoir.',note:'Dans le seuil du chef de projet.'});
  pm.res12={cont:7800,mgmt:3900,ind:0,uses:[{id:'ru_pm1',kind:'cont',amount:6000,reason:'Heures supplémentaires sur les dernières versions',status:'approuvee',by:'u_abdoulkani',at:A('2026-11-20')}]};
  pm.q12={cov:85,pass:100,sat:[{by:'u_moubarak',v:5,c:'Application complète et conforme au cours.',at:A('2026-11-28')},{by:'u_aliel',v:4,c:'',at:A('2026-11-27')},{by:'u_abdoulrahim',v:5,c:'',at:A('2026-11-27')},{by:'u_ahmedad',v:5,c:'',at:A('2026-11-27')}]};
  db.defects.push({id:'df_pm1',projectId:P1,title:'Relecture d’une sauvegarde impossible (fonction de nettoyage inaccessible)',sev:'majeure',where:'test',taskId:'t_pmh',status:'ferme',by:'u_ahmedad',at:A('2026-11-26')});
  db.expenses.push({id:'x_pm1',projectId:P1,taskId:null,label:'Forfaits de connexion (10 semaines)',category:'Hébergement',amount:12000,date:'2026-10-01',status:'payee',requestedBy:'u_abdoulkani',at:A('2026-10-01'),decidedBy:'u_abdoulkani',decidedAt:A('2026-10-01',14),decisionComment:'',fileId:null,paidAt:A('2026-10-02')},
    {id:'x_pm2',projectId:P1,taskId:null,label:'Impression du rapport et du guide',category:'Autre',amount:6000,date:'2026-11-27',status:'approuvee',requestedBy:'u_abdoulkani',at:A('2026-11-27'),decidedBy:'u_abdoulkani',decidedAt:A('2026-11-27',14),decisionComment:'',fileId:null,paidAt:null});
  db.meetings.push({id:'mt_pm1',projectId:P1,title:'Lancement du projet PROJ-Manager',kind:'lancement',date:'2026-09-21',attendees:['u_moubarak','u_abdoulkani','u_aliel','u_abdoulrahim','u_ahmedad'],agenda:'Objectifs, périmètre, rôles, planning, règles de fonctionnement.',minutes:'Présentation de la charte. Rôles confirmés : Abdoulkani chef de projet, Ali design et front-end, Abdoulrahim back-end, Ahmed données, tests et recette.',decisions:[{id:'dc_pm1',text:'Réunion d’équipe chaque lundi, point avec le sponsor tous les quinze jours.'},{id:'dc_pm2',text:'Livraison fixée au 29/11/2026.'}],actions:[],createdBy:'u_abdoulkani',at:A('2026-09-21',12)},
    {id:'mt_pm2',projectId:P1,title:'Point de suivi avant la recette',kind:'suivi',date:'2026-11-24',attendees:['u_moubarak','u_abdoulkani','u_aliel','u_abdoulrahim','u_ahmedad'],agenda:'Avancement, tests, préparation de la recette et de la soutenance.',minutes:'Tests réussis à 100 %. Livraison au sponsor le 27/11, recette le 28/11, soutenance le 29/11.',decisions:[{id:'dc_pm3',text:'Livraison au sponsor le 27/11.'},{id:'dc_pm4',text:'Répétition de la soutenance le 28/11.'}],actions:[],createdBy:'u_abdoulkani',at:A('2026-11-24',12)});
  [['Tester automatiquement dès la première version','Qualité'],['Confronter tôt le cahier des charges aux outils attendus par le cours','Planification'],['Ouvrir la demande de changement avant de coder','Changements']].forEach(([text,cat],i)=>db.lessons.push({id:'les_pm'+i,orgId:'u_moubarak',projectId:P1,cat,text,by:'u_abdoulkani',at:A('2026-11-28')}));
  pm.acc12={res:{},extra:[],deliveredAt:A('2026-11-27',16)};accCrit12(pm).forEach(x=>{pm.acc12.res[x.k]={st:'ok',note:''}});


  addLog('Création de compte','Dr Moubarak Barré Hassan (Sponsor, Université de Djibouti)',null,null,'u_moubarak','u_moubarak');
  addLog('Création de compte','Abdoulkani Zakaria Omar (Chef de projet)',null,null,'u_moubarak','u_moubarak');
  addLog('Création de compte','Ali Elmi Adaweh, Abdoulrahim Mohamed Abdi, Ahmed Aden Ahmed (Membres)',null,null,'u_abdoulkani','u_moubarak');
  addLog('Livraison','Projet 09 · PROJ-Manager : résultat mis à disposition pour la recette',P1,P1,'u_abdoulkani');
  db.notifications.push({id:uid('n'),userId:'u_moubarak',text:'Le projet « Projet 09 · PROJ-Manager » est livré : les 17 critères sont vérifiés, la recette peut être prononcée.',link:'#/projets/'+P1+'/recette',read:false,at:A('2026-11-27',16)},
    {id:uid('n'),userId:'u_moubarak',text:'Une demande de changement attend votre décision : rôle « validateur ».',link:'#/projets/'+P1,read:false,at:A('2026-11-10',15)});

  /* ---------- Organisation 2 : NumériDji (société de services informatiques) ---------- */
  U('hodan','Hodan Ismaël Farah','hodan@numeridji.dj','sponsor','Directrice générale',{orgName:'NumériDji',orgId:'u_hodan',createdAt:A('2026-07-01'),decidedAt:A('2026-07-01'),paidSignup:true,recov:H.recov2,recovAt:A('2026-07-01'),sub:{plan:'year',start:'2026-07-01',end:'2027-06-30'}});
  U('omar','Omar Hassan Robleh','omar@numeridji.dj','manager','Chef de projet web',{orgId:'u_hodan',registeredBy:'u_hodan',createdAt:A('2026-07-02')});
  U('deka','Deka Abdi Youssouf','deka@numeridji.dj','manager','Cheffe de projet mobile',{orgId:'u_hodan',registeredBy:'u_hodan',createdAt:A('2026-07-02')});
  U('mahdi','Mahdi Ahmed Ali','mahdi@numeridji.dj','member','Développeur web',{orgId:'u_hodan',registeredBy:'u_omar',createdAt:A('2026-07-03')});
  U('sagal','Sagal Moussa Daher','sagal@numeridji.dj','member','Designer UX/UI',{orgId:'u_hodan',registeredBy:'u_omar',createdAt:A('2026-07-03')});
  U('houssein','Houssein Ali Waberi','houssein@numeridji.dj','member','Développeur mobile',{orgId:'u_hodan',registeredBy:'u_deka',createdAt:A('2026-07-03')});
  U('amina','Amina Saïd Kamil','amina@numeridji.dj','member','Testeuse et analyste',{orgId:'u_hodan',registeredBy:'u_deka',createdAt:A('2026-07-03')});
  db.payments.push({id:uid('pay'),ref:'PM-2026-ND07HF',userId:'u_hodan',name:'Hodan Ismaël Farah',org:'NumériDji',method:'waafi',acct:'77 ** ** 41',plan:'year',amount:100000,currency:'FDJ',start:'2026-07-01',end:'2027-06-30',kind:'inscription',at:A('2026-07-01',10)});
  db.programs.push({id:'pg_nd',sponsorId:'u_hodan',name:'Projets clients 2026',goal:'Livrer les projets des clients de NumériDji dans les délais et le budget.',at:A('2026-07-05')});
  const PH=(arr,dec)=>arr.map(([id,name,start,end,state])=>({id,name,start,end,state,note:'',submittedAt:state==='validee'?A(end):null,decidedAt:state==='validee'?A(end,17):null,decidedBy:state==='validee'?dec:null}));
  const KT=(pid,pre,own)=>(id,phx,title,a,s,e,st,est,deps,desc)=>db.tasks.push({id:'t_'+pre+id,projectId:pid,parentId:null,title,description:desc||'',assigneeId:'u_'+a,priority:'normale',start:s,due:e,status:st,createdBy:'u_'+own,createdAt:A(s)-864e5,doneAt:st==='terminee'?A(e,17):null,deps:deps.map(d=>'t_'+pre+d),est,phaseId:phx});
  const LOGH=(pid,map)=>db.tasks.filter(t=>t.projectId===pid).forEach(t=>{const h=t.status==='terminee'?+t.est:(map[t.id]||0);if(h){const d=t.status==='terminee'?t.due:'2026-11-27';db.timelogs.push({id:uid('tl'),taskId:t.id,projectId:pid,userId:t.assigneeId,date:d,hours:h,note:'',at:A(d,18)})}});
  const BASE=(p,own,at,patch)=>{const bl={at:A(at),by:'u_'+own,start:p.start,end:p.end,budget:p.budget,tasks:{}};db.tasks.filter(t=>t.projectId===p.id).forEach(t=>bl.tasks[t.id]={start:t.start,due:t.due,est:+t.est||0});Object.entries(patch||{}).forEach(([k,v])=>Object.assign(bl.tasks[k],v));p.baseline=bl};
  const MS=(pid,own,list)=>list.forEach(([t,d,ok])=>db.events.push({id:uid('e'),projectId:pid,title:t,date:d,kind:'jalon',done:!!ok,createdBy:'u_'+own}));

  /* Projet A : site de la Clinique Hayat (terminé) — chef Omar, membres Mahdi et Sagal */
  const PA='p_clinique';
  db.projects.push({id:PA,name:'Site web et rendez-vous en ligne · Clinique Hayat',description:'Site web de la clinique avec présentation des services et des médecins, prise de rendez-vous en ligne, rappel par SMS et espace d’administration pour l’accueil.',objectives:'Mettre le site en ligne le 30/10/2026\nPermettre la prise de rendez-vous 24 h sur 24\nRéduire de 30 % les appels à l’accueil',
    sponsorId:'u_hodan',ownerId:'u_omar',status:'en_cours',priority:'haute',start:'2026-08-03',end:'2026-10-30',budget:450000,currency:'FDJ',rule:'validation',createdAt:A('2026-08-03'),members:[{userId:'u_mahdi',role:'member'},{userId:'u_sagal',role:'member'}],gates:true,agile:false,rate:1500,cap:6,changeLimit:10,programId:'pg_nd',closedAt:null,
    phases:PH([['ca1','Analyse','2026-08-03','2026-08-16','validee'],['ca2','Conception','2026-08-17','2026-09-06','validee'],['ca3','Développement','2026-09-07','2026-10-11','validee'],['ca4','Tests, recette et mise en ligne','2026-10-12','2026-10-30','validee']],'u_hodan')});
  const pa=db.projects.find(p=>p.id===PA);const KA=KT(PA,'ca','omar');
  KA('a','ca1','A · Recueil des besoins de la clinique','omar','2026-08-03','2026-08-09','terminee',12,[],'Entretiens avec la direction et l’accueil.');
  KA('b','ca1','B · Cahier des charges','omar','2026-08-10','2026-08-16','terminee',10,['a']);
  KA('c','ca2','C · Maquettes et charte graphique','sagal','2026-08-17','2026-08-30','terminee',24,['b']);
  KA('d','ca2','D · Architecture et base de données','mahdi','2026-08-24','2026-09-06','terminee',16,['b']);
  KA('e','ca3','E · Pages du site et fiches des médecins','mahdi','2026-09-07','2026-09-27','terminee',40,['c','d']);
  KA('f','ca3','F · Module de rendez-vous et rappels SMS','mahdi','2026-09-14','2026-10-11','terminee',48,['d']);
  KA('g','ca3','G · Espace d’administration de l’accueil','sagal','2026-09-21','2026-10-11','terminee',30,['c','d']);
  KA('h','ca4','H · Tests et corrections','sagal','2026-10-12','2026-10-23','terminee',20,['e','f','g']);
  KA('i','ca4','I · Recette, formation et mise en ligne','omar','2026-10-24','2026-10-30','terminee',12,['h']);
  LOGH(PA,{});
  MS(PA,'omar',[['M1 Cahier des charges validé','2026-08-16',1],['M2 Maquettes approuvées','2026-09-06',1],['M3 Site développé','2026-10-11',1],['M4 Recette signée','2026-10-29',1],['M5 Mise en ligne','2026-10-30',1]]);
  BASE(pa,'omar','2026-08-16',{t_caf:{due:'2026-10-04'}});
  pa.charter={why:'La clinique prend tous ses rendez-vous par téléphone : l’accueil est saturé aux heures de pointe et les patients attendent longtemps.',benefits:'Rendez-vous possibles à toute heure, moins d’appels à l’accueil, moins de rendez-vous oubliés grâce aux rappels.',
    scopeIn:'Site vitrine, fiches des médecins, prise de rendez-vous, rappels SMS, espace d’administration.',scopeOut:'Dossier médical, paiement en ligne, téléconsultation.',
    constraints:'Mise en ligne avant le 30/10/2026. Budget de 450 000 FDJ.',milestones:'M1 cahier des charges (16/08) · M2 maquettes (06/09) · M3 développement (11/10) · M4 recette (29/10) · M5 mise en ligne (30/10).',
    success:'Site en ligne le 30/10/2026\n100 rendez-vous pris en ligne le premier mois\nAppels à l’accueil réduits de 30 %',
    smart:[['Site en ligne','Date de mise en ligne','30/10/2026','2026-10-30'],['Rendez-vous pris en ligne','Nombre par mois','≥ 100','2026-11-30'],['Appels à l’accueil','Baisse','30 %','2026-12-31']].map(([text,ind,target,due],i)=>({id:'ca_s'+(i+1),text,ind,target,due,done:i===0})),
    stake:[{id:'ca_k1',name:'Direction de la Clinique Hayat',role:'Client',power:4,interest:4,expect:'Site fiable et livré à temps'},{id:'ca_k2',name:'Personnel d’accueil',role:'Utilisateur clé',power:2,interest:4,expect:'Moins d’appels, planning clair'},{id:'ca_k3',name:'Patients',role:'Utilisateurs finaux',power:1,interest:3,expect:'Prendre rendez-vous facilement'}],
    reqs:[['Prendre un rendez-vous en ligne','must','Créneaux libres uniquement'],['Recevoir un rappel par SMS','must','Rappel la veille du rendez-vous'],['Gérer le planning des médecins','must','Modification visible immédiatement'],['Site lisible sur téléphone','should','Aucun débordement à 375 px']].map(([text,prio,accept],i)=>({id:'ca_r'+(i+1),text,kind:'fonctionnelle',prio,source:'Clinique Hayat',accept,how:'entretien',valid:'validee'})),
    approvedAt:A('2026-08-16'),approvedBy:'u_hodan'};
  const RKX=(pid,pre,k,title,lv,st,strat,owner,rep,at,desc,o)=>db.risks.push({id:'r_'+pre+k,projectId:pid,taskId:null,kind:'risque',title,description:desc,level:lv,prob:LVL_PG[lv][0],grav:LVL_PG[lv][1],impact:'',ownerId:'u_'+owner,status:st,reportedBy:'u_'+rep,at:A(at),resolvedAt:st==='resolu'?A(o.res||at):null,strategy:strat,cat:o.cat,pct:o.pct,cost:o.cost,...(o.x||{})});
  RKX(PA,'ca',1,'Retard de l’opérateur pour l’envoi des SMS','eleve','resolu','reduire','mahdi','omar','2026-08-16','Le contrat SMS dépend d’un opérateur externe.',{cat:'externe',pct:40,cost:60000,res:'2026-10-05'});
  RKX(PA,'ca',2,'Contenus (textes, photos) fournis en retard par la clinique','moyen','resolu','reduire','sagal','omar','2026-08-16','Les fiches des médecins dépendent de la clinique.',{cat:'externe',pct:50,cost:30000,res:'2026-09-25'});
  db.issues.push({id:'is_ca1',projectId:PA,title:'Photos des médecins manquantes',description:'',severity:'mineure',ownerId:'u_sagal',action:'Photos provisoires puis remplacement',due:'2026-09-25',riskId:'r_ca2',status:'resolu',createdBy:'u_omar',at:A('2026-09-18'),resolvedAt:A('2026-09-25')});
  db.changes.push({id:'chg_ca1',projectId:PA,title:'Ajouter la langue arabe sur le site',description:'',reason:'Demande de la direction de la clinique.',impactDays:0,impactCost:45000,impactHours:30,analysis:'30 heures, sans effet sur la date de mise en ligne.',status:'acceptee',createdBy:'u_omar',decidedBy:'u_hodan',decisionNote:'Accepté, financé par la réserve de gestion.',at:A('2026-09-10'),decidedAt:A('2026-09-11')});
  db.expenses.push({id:'x_ca1',projectId:PA,taskId:null,label:'Hébergement et nom de domaine (1 an)',category:'Hébergement',amount:35000,date:'2026-09-01',status:'payee',requestedBy:'u_omar',at:A('2026-09-01'),decidedBy:'u_omar',decidedAt:A('2026-09-01',14),decisionComment:'',fileId:null,paidAt:A('2026-09-02')},
    {id:'x_ca2',projectId:PA,taskId:null,label:'Forfait SMS (5 000 messages)',category:'Prestations externes',amount:50000,date:'2026-10-05',status:'payee',requestedBy:'u_omar',at:A('2026-10-05'),decidedBy:'u_omar',decidedAt:A('2026-10-05',14),decisionComment:'',fileId:null,paidAt:A('2026-10-06')});
  db.meetings.push({id:'mt_ca1',projectId:PA,title:'Comité de pilotage de recette',kind:'copil',date:'2026-10-29',attendees:['u_hodan','u_omar','u_mahdi','u_sagal'],agenda:'Résultats des tests, critères d’acceptation, mise en ligne.',minutes:'Tous les critères sont conformes. La cliente valide la mise en ligne du 30/10.',decisions:[{id:'dc_ca1',text:'Recette prononcée sans réserve.'},{id:'dc_ca2',text:'Mise en ligne le 30/10/2026.'}],actions:[],createdBy:'u_omar',at:A('2026-10-29',12)});
  pa.q12={cov:80,pass:100,sat:[{by:'u_hodan',v:5,c:'Site livré à temps, cliente satisfaite.',at:A('2026-10-30')}]};
  pa.acc12={res:{},extra:[],deliveredAt:A('2026-10-27',16)};accCrit12(pa).forEach(x=>{pa.acc12.res[x.k]={st:'ok',note:''}});
  pa.acc12.pv={verdict:'acceptee',comment:'Recette prononcée sans réserve.',by:'u_hodan',at:A('2026-10-29',11)};
  pa.clo12={tech:{prod:true,maint:true,docTech:true,access:true,backup:true},adm:{contracts:true,resources:true,budget:true,archive:true,rex:true}};
  pa.archivedAt=A('2026-10-30',15);
  pa.review={good:'Maquettes validées rapidement par la clinique ; module de rendez-vous livré en avance d’une semaine.',bad:'Contenus et photos reçus en retard ; contrat SMS signé tardivement.',lessons:'Demander les contenus au client dès le lancement ; lancer les contrats externes en première semaine.',by:'u_omar',at:A('2026-10-30',16)};
  [['Demander les contenus au client dès la réunion de lancement','Planification'],['Signer les contrats des prestataires externes en première semaine','Risques']].forEach(([text,cat],i)=>db.lessons.push({id:'les_ca'+i,orgId:'u_hodan',projectId:PA,cat,text,by:'u_omar',at:A('2026-10-30')}));
  pa.status='termine';pa.closedAt=A('2026-10-30',16);

  /* Projet B : application de livraison de repas Dji-Food (en cours) — cheffe Deka, membres Houssein et Amina */
  const PB='p_djifood';
  db.projects.push({id:PB,name:'Application mobile de livraison de repas · Dji-Food',description:'Application mobile pour commander des repas auprès des restaurants partenaires, payer par D-Money ou Waafi et suivre la livraison en temps réel.',objectives:'Publier l’application le 22/01/2027\n20 restaurants partenaires au lancement\nLivraison en moins de 40 minutes',
    sponsorId:'u_hodan',ownerId:'u_deka',status:'en_cours',priority:'haute',start:'2026-10-05',end:'2027-01-22',budget:780000,currency:'FDJ',rule:'validation',createdAt:A('2026-10-05'),members:[{userId:'u_houssein',role:'member'},{userId:'u_amina',role:'member'}],gates:true,agile:false,rate:1500,cap:6,changeLimit:10,programId:'pg_nd',closedAt:null,
    phases:PH([['df1','Analyse','2026-10-05','2026-10-18','validee'],['df2','Conception','2026-10-19','2026-11-08','validee'],['df3','Développement','2026-11-09','2026-12-27','en_cours'],['df4','Tests et publication','2026-12-28','2027-01-22','en_cours']],'u_hodan')});
  const pb=db.projects.find(p=>p.id===PB);const KB=KT(PB,'df','deka');
  KB('a','df1','A · Étude du marché et des restaurants','deka','2026-10-05','2026-10-11','terminee',12,[]);
  KB('b','df1','B · Cahier des charges','amina','2026-10-12','2026-10-18','terminee',14,['a']);
  KB('c','df2','C · Parcours et maquettes de l’application','amina','2026-10-19','2026-11-01','terminee',24,['b']);
  KB('d','df2','D · Architecture, API et base de données','houssein','2026-10-19','2026-11-08','terminee',30,['b']);
  KB('e','df3','E · Catalogue des restaurants et commande','houssein','2026-11-09','2026-11-29','en_cours',50,['c','d']);
  KB('f','df3','F · Paiement D-Money et Waafi','houssein','2026-11-23','2026-12-13','a_faire',36,['d']);
  KB('g','df3','G · Suivi de la livraison en temps réel','houssein','2026-12-07','2026-12-27','a_faire',40,['e']);
  KB('h','df3','H · Espace restaurant (menus, commandes)','amina','2026-11-16','2026-12-13','en_cours',30,['c','d']);
  KB('i','df4','I · Tests sur téléphones et corrections','amina','2026-12-28','2027-01-12','a_faire',30,['f','g','h']);
  KB('j','df4','J · Publication sur Play Store et App Store','deka','2027-01-13','2027-01-22','a_faire',12,['i']);
  LOGH(PB,{t_dfe:32,t_dfh:14});
  MS(PB,'deka',[['M1 Cahier des charges validé','2026-10-18',1],['M2 Maquettes approuvées','2026-11-08',1],['M3 Fonctions développées','2026-12-27',0],['M4 Recette signée','2027-01-12',0],['M5 Publication','2027-01-22',0]]);
  db.events.push({id:uid('e'),projectId:PB,title:'Démonstration aux restaurants partenaires',date:'2026-12-03',kind:'evenement',done:false,createdBy:'u_deka'});
  BASE(pb,'deka','2026-10-18',{t_dfe:{due:'2026-11-27'}});
  pb.charter={why:'Les restaurants de Djibouti-ville livrent par téléphone, sans suivi ni paiement mobile ; les clients ne savent pas quand leur commande arrive.',benefits:'Plus de commandes pour les restaurants, paiement mobile, suivi en temps réel pour les clients.',
    scopeIn:'Application client, espace restaurant, paiement D-Money et Waafi, suivi de livraison.',scopeOut:'Gestion des livreurs salariés, programme de fidélité.',
    constraints:'Publication avant le 22/01/2027. Budget de 780 000 FDJ.',milestones:'M1 cahier des charges (18/10) · M2 maquettes (08/11) · M3 développement (27/12) · M4 recette (12/01) · M5 publication (22/01).',
    success:'Application publiée le 22/01/2027\n20 restaurants partenaires\nNote moyenne d’au moins 4 sur 5',
    smart:[['Application publiée','Date','22/01/2027','2027-01-22'],['Restaurants partenaires','Nombre','≥ 20','2027-01-22'],['Délai de livraison','Moyenne','< 40 min','2027-03-31']].map(([text,ind,target,due],i)=>({id:'df_s'+(i+1),text,ind,target,due,done:false})),
    stake:[{id:'df_k1',name:'Hodan Ismaël Farah',role:'Sponsor',power:4,interest:4,expect:'Lancement avant la fin janvier'},{id:'df_k2',name:'Restaurants partenaires',role:'Clients',power:3,interest:4,expect:'Plus de commandes, outil simple'},{id:'df_k3',name:'Clients finaux',role:'Utilisateurs',power:1,interest:3,expect:'Commander et payer rapidement'}],
    reqs:[['Commander un repas','must','Commande en moins de 2 minutes'],['Payer par D-Money ou Waafi','must','Paiement confirmé avant préparation'],['Suivre la livraison','must','Position mise à jour chaque minute'],['Noter le restaurant','could','Note de 1 à 5']].map(([text,prio,accept],i)=>({id:'df_r'+(i+1),text,kind:'fonctionnelle',prio,source:'Restaurants',accept,how:'atelier',valid:'validee'})),
    approvedAt:A('2026-10-18'),approvedBy:'u_hodan'};
  RKX(PB,'df',1,'Accès tardif aux API de paiement D-Money et Waafi','critique','ouvert','reduire','deka','deka','2026-10-18','Les accès de test ne sont pas encore fournis.',{cat:'externe',pct:50,cost:90000,x:{trigger:'Accès non reçus au 01/12',contingency:'Paiement à la livraison pour le lancement'}});
  RKX(PB,'df',2,'Validation lente par l’App Store','moyen','ouvert','accepter','deka','deka','2026-10-18','La première publication peut prendre plusieurs jours.',{cat:'externe',pct:40,cost:30000});
  RKX(PB,'df',3,'Géolocalisation imprécise dans certains quartiers','eleve','en_traitement','reduire','houssein','houssein','2026-11-12','Adresses peu précises à Djibouti-ville.',{cat:'technique',pct:40,cost:45000});
  db.issues.push({id:'is_df1',projectId:PB,title:'Catalogue des restaurants en retard de 2 jours',description:'',severity:'mineure',ownerId:'u_houssein',action:'Renfort d’Amina sur les écrans du catalogue',due:'2026-12-01',riskId:null,status:'en_cours',createdBy:'u_deka',at:A('2026-11-26'),resolvedAt:null});
  db.changes.push({id:'chg_df1',projectId:PB,title:'Ajouter un programme de fidélité',description:'',reason:'Demande de deux restaurants partenaires.',impactDays:7,impactCost:60000,impactHours:40,analysis:'40 heures et une semaine de décalage sur la publication.',status:'attente_sponsor',createdBy:'u_deka',decidedBy:null,decisionNote:'',at:A('2026-11-25'),decidedAt:null});
  db.expenses.push({id:'x_df1',projectId:PB,taskId:null,label:'Comptes développeur Google Play et Apple',category:'Logiciels et licences',amount:25000,date:'2026-10-20',status:'payee',requestedBy:'u_deka',at:A('2026-10-20'),decidedBy:'u_deka',decidedAt:A('2026-10-20',14),decisionComment:'',fileId:null,paidAt:A('2026-10-21')},
    {id:'x_df2',projectId:PB,taskId:null,label:'Téléphones de test (2 appareils)',category:'Matériel',amount:70000,date:'2026-11-26',status:'demandee',requestedBy:'u_amina',at:A('2026-11-26',15),decidedBy:null,decidedAt:null,decisionComment:'',fileId:null,paidAt:null});
  db.meetings.push({id:'mt_df1',projectId:PB,title:'Lancement du projet Dji-Food',kind:'lancement',date:'2026-10-05',attendees:['u_hodan','u_deka','u_houssein','u_amina'],agenda:'Objectifs, périmètre, planning, rôles.',minutes:'Houssein sur le développement mobile, Amina sur l’analyse, les maquettes et les tests.',decisions:[{id:'dc_df1',text:'Publication visée au 22/01/2027.'}],actions:[],createdBy:'u_deka',at:A('2026-10-05',12)});
  pb.res12={cont:40000,mgmt:30000,ind:0,uses:[]};

  addLog('Création de compte','Hodan Ismaël Farah (Sponsor, NumériDji)',null,null,'u_hodan','u_hodan');
  addLog('Création de compte','Omar Hassan Robleh, Deka Abdi Youssouf (Chefs de projet)',null,null,'u_hodan','u_hodan');
  addLog('Création de compte','Mahdi Ahmed Ali, Sagal Moussa Daher (Membres)',null,null,'u_omar','u_hodan');
  addLog('Création de compte','Houssein Ali Waberi, Amina Saïd Kamil (Membres)',null,null,'u_deka','u_hodan');
  addLog('Procès-verbal de recette','Recette prononcée',PA,PA,'u_hodan');
  addLog('Clôture du projet','Site web et rendez-vous en ligne · Clinique Hayat (avancement 100 %)',PA,PA,'u_omar');
  db.notifications.push({id:uid('n'),userId:'u_deka',text:'Amina Saïd Kamil demande une dépense de 70 000 FDJ : téléphones de test (Dji-Food).',link:'#/projets/'+PB+'/budget',read:false,at:A('2026-11-26',15)},
    {id:uid('n'),userId:'u_hodan',text:'Une demande de changement attend votre décision : programme de fidélité (Dji-Food).',link:'#/projets/'+PB,read:false,at:A('2026-11-25',15)});
}
