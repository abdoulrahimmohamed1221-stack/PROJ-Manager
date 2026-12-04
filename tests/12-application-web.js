const L=require('./lib');const {ok,body,w,login,logout,go,ev}=L;
(async()=>{const page=await L.start('demo.html',{viewport:{width:1280,height:900}});
await logout();await w(300);
// Pages publiques sans connexion
await go('#/decouvrir');let b=await body();ok('M01 vitrine publique : fonctions, rôles, tarifs',b.includes('Chaque échéance, sous contrôle.')&&b.includes('Comment ça marche')&&b.includes('Tarifs')&&b.includes('FDJ / mois'));
ok('M02 pied de page : mentions, CGU, confidentialité',await ev(()=>['#/mentions','#/cgu','#/confidentialite'].every(h=>!!document.querySelector(`.pub-f a[href="${h}"]`))));
await go('#/aide');b=await body();ok('M03 centre d’aide public : démarrage en 5 étapes',b.includes('Bien démarrer en cinq étapes')&&!b.includes('Lancer la visite guidée'));
await go('#/aide?s=regles');b=await body();ok('M04 règles de gestion',b.includes('Règles de gestion de l’application')&&b.includes('probabilité × impact'));
await go('#/aide?s=roles&r=sponsor');b=await body();ok('M05 guide par rôle : sponsor',b.includes('Sponsor (organisation cliente)')&&b.includes('Prononcer la recette'));
await go('#/aide?s=faq');await page.click('details.faq summary');b=await body();ok('M06 questions fréquentes dépliables',b.includes('J’ai oublié mon mot de passe.')&&await ev(()=>document.querySelector('details.faq').open));
for(const [h,t] of [['#/mentions','Mentions légales'],['#/cgu','Conditions générales d’utilisation et de vente'],['#/confidentialite','Politique de confidentialité']]){await go(h);b=await body();ok('M07 page légale : '+t,b.includes(t)&&b.includes('juriste'))}
await go('#/nouveautes');b=await body();ok('M08 nouveautés : version 13 actuelle',b.includes('Version 13')&&b.includes('actuelle')&&b.includes('Version 12'));
await go('#/nimporte-quoi');b=await body();ok('M09 page 404 pour une adresse inconnue',b.includes('404')&&b.includes('Page introuvable')&&await ev(()=>document.title.startsWith('Page introuvable')));
await go('#/projets');b=await body();ok('M10 page de l’application sans connexion → écran de connexion',b.includes('Connexion')&&!b.includes('404'));
await go('#/');b=await body();ok('M11 écran de connexion : liens vers la vitrine, l’aide et les pages légales',await ev(()=>['#/decouvrir','#/aide','#/cgu'].every(h=>!!document.querySelector(`.login-links a[href="${h}"]`))));
await go('#/inscription');b=await body();ok('M12 inscription : acceptation des CGU et de la confidentialité mentionnée',b.includes('vous acceptez les conditions générales'));
// Connecté : aide, visite guidée
await login('ayan@mairie.dj','demo1234');await go('#/');b=await body();
ok('M13 bannière de bienvenue et menu Aide',b.includes('Lancer la visite')&&!!(await page.$('nav.nav a[href="#/aide"]')));
await page.click('[data-act=tour13]');await w(400);ok('M14 visite guidée : première étape sur le menu',await ev(()=>!!document.querySelector('#tour13 .tour-pop')&&document.querySelector('#tour13 h3').textContent==='Le menu'));
let n=0;while(await page.$('#tour13 [data-t=next]')&&n<20){await page.click('#tour13 [data-t=next]');await w(120);n++}
ok('M15 visite guidée : parcours de toutes les étapes',n>=6,'étapes '+(n+1));
await page.click('#tour13 [data-t=end]');await w(300);ok('M16 visite terminée : bannière masquée ensuite',await ev(()=>!document.getElementById('tour13')&&me().tourDone===true)&&!(await body()).includes('Lancer la visite'));
await go('#/aide');b=await body();ok('M17 aide connectée : guide du rôle et bouton de visite',b.includes('Lancer la visite guidée'));await go('#/aide?s=roles');ok('M18 guide par rôle : le rôle de l’utilisateur par défaut',(await body()).includes('Chef de projet')&&(await body()).includes('Livrer et clôturer'));
await go('#/nouveautes');ok('M19 nouveautés accessibles une fois connecté (dans l’application)',(await body()).includes('Version 13')&&!!(await page.$('nav.nav')));
// Mes données
await go('#/parametres');b=await body();ok('M20 paramètres : mes données, aide et informations',b.includes('Mes données')&&b.includes('Exporter mes données')&&b.includes('Supprimer mon compte'));
ok('M21 chef de projet avec projets en cours : suppression bloquée et expliquée',b.includes('Vous dirigez encore'));
const dl=page.waitForEvent('download',{timeout:20000}).catch(()=>null);await page.click('[data-act=mydata13]');const d1=await dl;
let okExp=false;if(d1){const p=await d1.path();const j=JSON.parse(require('fs').readFileSync(p,'utf8'));okExp=j.compte&&!('pass' in j.compte)&&Array.isArray(j.tachesAssignees)}ok('M22 export JSON téléchargé, sans mot de passe',okExp);
// Suppression d'un membre
const mem=await ev(()=>{const p=projById('p_portail');const m=p.members.map(x=>userById(x.userId)).find(x=>x&&x.role==='member');return {id:m.id,email:m.email}});
await login(mem.email,'demo1234');await go('#/parametres');await page.click('[data-act=del13]');await w(300);await page.fill('#dl-p','demo1234');await page.fill('#dl-c','supprim');await page.click('form[data-form=del13] button.btn.danger');await w(300);
ok('M23 suppression refusée sans confirmation exacte',(await body()).includes('Tapez SUPPRIMER'));
await page.fill('#dl-c','SUPPRIMER');await page.click('form[data-form=del13] button.btn.danger');await w(600);
ok('M24 compte supprimé : déconnecté, anonymisé, tâches désassignées',await ev(id=>{const x=userById(id);return !me()&&x.name==='Compte supprimé'&&x.deleted&&!db.tasks.some(t=>t.assigneeId===id&&t.status!=='terminee'&&projById(t.projectId)?.status!=='termine')},mem.id));
await page.fill('#l-e',mem.email);await page.fill('#l-p','demo1234');await page.click('form[data-form=login] button');await w(400);ok('M25 connexion impossible avec l’ancien compte',await ev(()=>!me()));
// Administrateur : durée d'inactivité ; déconnexion automatique
await login('admin@proj.dj','demo1234');await go('#/parametres');await page.selectOption('#id-m','15');await page.click('form[data-form=idle13] button');await w(300);
ok('M26 administrateur : durée d’inactivité enregistrée',await ev(()=>db.settings.idleMin===15));
await ev(()=>{lastAct13=Date.now()-16*60000;return idleCheck13()});await w(400);b=await body();
ok('M27 déconnexion automatique après inactivité, message affiché',await ev(()=>!me())&&b.includes('déconnecté après 15 minutes'));
await login('admin@proj.dj','demo1234');await w(300);ok('M28 message effacé après reconnexion',!(await ev(()=>idleMsg13)));
await go('#/aide?s=installation');ok('M29 aide : installation et mise en ligne',(await body()).includes('firebase deploy'));
await L.done()})();
