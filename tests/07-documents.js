const L=require('./lib');const {ok,body,toasts,w,login,logout,go,ev}=L;
const act=(a,d)=>ev(([a,d])=>{const b=document.createElement('button');b.dataset.act=a;Object.entries(d).forEach(([k,v])=>b.dataset[k]=v);document.body.appendChild(b);b.click();b.remove()},[a,d]);
(async()=>{const page=await L.start('demo.html');
// ---------- Administrateur limité
await login('admin@proj.dj','demo1234');await go('#/sponsors');let b=await body();
ok('H01 page Sponsors : plus de bouton Modifier ni Réinitialiser le mot de passe',!(await page.$('[data-act=user-edit]'))&&!(await page.$('[data-act=user-pw]'))&&await ev(()=>!!document.querySelector('[title^="Abonnement payé"]')));
await act('user-pw',{id:'u_hassan'});await w(300);
ok('H02 réinitialisation du mot de passe d’un sponsor refusée à l’admin',!(await page.$('#modal-root .modal'))&&(await toasts()).some(t=>t.includes('Mot de passe oublié')));
await act('user-edit',{id:'u_hassan'});await w(200);ok('H03 modification des informations d’un sponsor refusée',!(await page.$('#modal-root form[data-form=user-edit]')));
await act('user-toggle',{id:'u_hassan'});await w(200);ok('H04 un sponsor qui a payé ne peut pas être suspendu',await ev(()=>userById('u_hassan').status==='active'));
await ev(()=>{userById('u_moussa').sub.end=addDays(today(),-2);save()});await go('#/');await go('#/sponsors');
ok('H05 sponsor à l’abonnement expiré : bouton « Suspendre (non payé) »',(await body()).includes('Suspendre (non payé)'));
await page.click('[data-act=user-toggle]');await w(300);ok('H06 suspension du sponsor non payé',await ev(()=>userById('u_moussa').status==='suspended'));
await page.screenshot({path:'shots8/admin-sponsors-v8c.png',fullPage:true});
// ---------- Réactivation par paiement
await login('sponsor@edd.dj','demo1234');const le=await page.innerText('#l-err');
ok('H07 sponsor suspendu : message et proposition de payer',le.includes('suspendu faute d')&&!!(await page.$('#l-err [data-act=react-pay]')));
await page.click('#l-err [data-act=react-pay]');await w(300);await page.check('#modal-root input[name=method][value=waafi]');await page.check('#modal-root input[name=plan][value=month]');await page.fill('#pay-ph','77 31 31 31');
await page.click('#modal-root form[data-form=react-pay] button:not([type=button])');await w(1500);
const r=await ev(()=>{const x=userById('u_moussa');return {st:x.status,me:me()?.id,start:x.sub.start,today:today(),k:db.payments.filter(p=>p.userId==='u_moussa').pop().kind}});
ok('H08 paiement : compte réactivé sans l’admin, connecté, nouvelle période depuis aujourd’hui',r.st==='active'&&r.me==='u_moussa'&&r.start===r.today&&r.k==='renouvellement',JSON.stringify(r));
ok('H09 admin notifié de la réactivation',await ev(()=>db.notifications.some(n=>n.userId==='u_admin'&&n.text.includes('compte réactivé automatiquement'))));
await page.click('#modal-root [data-act=modal-close]').catch(()=>{});
// ---------- Mot de passe oublié
await logout();ok('H10 lien « Mot de passe oublié ? » sur la connexion',!!(await page.$('a[href="#/oubli"]')));
await page.click('a[href="#/oubli"]');await w(300);
await page.fill('#fg-e','sponsor@mairie.dj');await page.fill('#fg-c','AAAA-BBBB-CCCC');await page.fill('#fg-p','nouveau123');await page.fill('#fg-k','nouveau123');await page.click('form[data-form=forgot] button');await w(700);
ok('H11 code faux refusé',(await page.innerText('#fg-err')).includes('incorrect'));
await page.fill('#fg-c','demo-2026-code');await page.click('form[data-form=forgot] button');await w(900);
const nc=await ev(()=>document.querySelector('.recov-code')?.textContent);
ok('H12 bon code (casse ignorée) : mot de passe changé et nouveau code affiché',/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(nc||''),nc);
await page.screenshot({path:'shots8/oubli-ok.png',fullPage:true});
await page.click('a[data-act=forgot-done].btn');await w(300);
await login('sponsor@mairie.dj','demo1234');ok('H13 l’ancien mot de passe ne marche plus',await ev(()=>!me()));
await login('sponsor@mairie.dj','nouveau123');ok('H14 le nouveau mot de passe marche',await ev(()=>me()?.id==='u_hassan'));
ok('H15 historique : réinitialisation tracée, chaîne intacte',await ev(()=>db.logs.some(l=>l.action.includes('code de récupération'))&&verifyChain().ok));
await logout();await go('#/oubli');await page.fill('#fg-e','sponsor@mairie.dj');await page.fill('#fg-c','DEMO-2026-CODE');await page.fill('#fg-p','encore1234');await page.fill('#fg-k','encore1234');await page.click('form[data-form=forgot] button');await w(800);
ok('H16 l’ancien code ne fonctionne plus après usage',(await page.innerText('#fg-err')).includes('incorrect'));
await page.fill('#fg-e','ayan@mairie.dj');await page.fill('#fg-c','DEMO-2026-CODE');await page.click('form[data-form=forgot] button');await w(700);
ok('H17 un chef de projet ne peut pas utiliser la page (réservée aux sponsors)',(await page.innerText('#fg-err')).includes('incorrect')&&(await body()).includes('Chefs de projet et membres'));
for(let i=0;i<5;i++){await page.fill('#fg-e','sponsor@port.dj');await page.fill('#fg-c','ZZZZ-ZZZZ-ZZZZ');await page.click('form[data-form=forgot] button');await w(500)}
await page.click('form[data-form=forgot] button');await w(500);ok('H18 blocage après 5 codes faux',(await page.innerText('#fg-err')).includes('Trop de tentatives'));
await ev(()=>localStorage.removeItem(FKEY));
// ---------- Code à l'inscription et dans Paramètres
await go('#/inscription');await page.fill('#sg-n','Sponsor Code');await page.fill('#sg-o','Org Code');await page.fill('#sg-e','code@test.dj');await page.fill('#sg-p','sponsor123');await page.fill('#sg-k','sponsor123');await page.fill('#pay-ph','77 44 55 66');await page.click('form[data-form=signup] button[type=submit]');await w(1700);
const sc=await ev(()=>document.querySelector('#modal-root .recov-code')?.textContent);
ok('H19 code de récupération montré à l’inscription, jamais stocké en clair',!!sc&&await ev(c=>!localStorage.getItem(KEY).includes(c.replace(/-/g,''))&&!localStorage.getItem(KEY).includes(c),sc));
await page.screenshot({path:'shots8/bienvenue-code.png'});
const [dl]=await Promise.all([page.waitForEvent('download',{timeout:5000}).catch(()=>null),page.click('#modal-root [data-act=recov-dl]')]);
ok('H20 le code se télécharge en fichier texte',!!dl&&dl.suggestedFilename().endsWith('.txt'));
await page.click('#modal-root [data-act=modal-close]');await go('#/parametres');
ok('H21 Paramètres : carte « Code de récupération »',(await body()).includes('Code de récupération'));
await page.fill('#rc-p','mauvais123');await page.click('form[data-form=recov-new] button');await w(500);ok('H22 nouveau code : mot de passe actuel exigé',(await page.innerText('#rc-err')).includes('incorrect'));
await page.fill('#rc-p','sponsor123');await page.click('form[data-form=recov-new] button');await w(700);
const c2=await ev(()=>document.querySelector('#modal-root .recov-code')?.textContent);ok('H23 nouveau code généré',!!c2&&c2!==sc);
await page.click('#modal-root [data-act=modal-close]');
// ---------- Téléphone
await page.setViewportSize({width:390,height:844});await logout();await go('#/oubli');ok('H24 mobile : page Mot de passe oublié sans débordement',await ev(()=>document.documentElement.scrollWidth<=innerWidth+1));
await page.screenshot({path:'shots8/oubli-mobile.png',fullPage:true});
await login('admin@proj.dj','demo1234');await go('#/sponsors');ok('H25 mobile : page Sponsors sans débordement',await ev(()=>document.documentElement.scrollWidth<=innerWidth+1));
await L.done();})();
