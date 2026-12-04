const L=require('./lib');const {ok,body,toasts,w,login,logout,go,ev}=L;
(async()=>{const page=await L.start('demo.html');
// Langue sur la page de connexion
await page.click('[data-act=lang-set][data-id=en]');await w(1500);ok('K01 connexion : passage en anglais',(await body()).includes('Sign in')&&await ev(()=>LANG==='en'));
await page.click('[data-act=lang-set][data-id=ar]');await w(1500);ok('K02 connexion : passage en arabe (droite à gauche)',await ev(()=>document.documentElement.dir==='rtl'&&LANG==='ar'));
await page.screenshot({path:'shots/v11_login_ar.png'});
await page.click('[data-act=lang-set][data-id=fr]');await w(1500);ok('K03 connexion : retour en français',await ev(()=>document.documentElement.dir==='ltr')&&(await body()).includes('Connexion'));
// Agents (chef)
await login('ayan@mairie.dj','demo1234');await go('#/agents');let b=await body();
ok('K04 page Agents : 8 agents et constats',await ev(()=>document.querySelectorAll('.ag').length===8)&&b.includes('Propositions et alertes')&&b.includes('Agent planificateur'));
const F=await ev(()=>agentFindings(me()).map(f=>f.ag+'|'+f.sev+'|'+f.title));console.log('  constats :',F.length);F.slice(0,14).forEach(x=>console.log('   ',x));
ok('K05 constats du chef de projet',F.length>=3);
await page.screenshot({path:'shots/v11_agents.png',fullPage:true});
const n0=await ev(()=>db.notifications.length);await page.click('[data-act=agents-run]');await w(300);ok('K06 lancer les agents : notifications envoyées',await ev(n=>db.notifications.length>n&&db.notifications.some(x=>x.text.startsWith('Agent')),n0));
const n1=await ev(()=>db.notifications.length);await page.click('[data-act=agents-run]');await w(300);ok('K07 pas de notification en double',await ev(n=>db.notifications.length===n,n1));
const k=await ev(()=>agentFindings(me())[0].key);await page.click(`[data-act=agent-dismiss][data-id="${k}"]`);await w(200);ok('K08 constat ignoré',await ev(k=>!agentFindings(me()).some(f=>f.key===k),k));
await ev(()=>{const b=document.createElement('button');b.dataset.act='agent-report';b.dataset.id='p_portail';onAct(b,{})});await w(300);{const nr=await ev(()=>db.reports.length);await page.click('form[data-form=report] button[type=submit]');await w(300);ok('K09 compte rendu de l’agent publié',await ev(n=>db.reports.length===n+1&&db.reports.some(r=>r.title.startsWith('Point de la semaine')),nr))}
await go('#/agents');await w(200);ok('K10 plus d’assistant IA sur la page Agents',!(await body()).includes('Assistant IA'));
await logout();
// Sponsor : bascule d'un agent
await login('sponsor@mairie.dj','demo1234');await go('#/agents');{const G=await ev(()=>agentFindings(me()).map(f=>f.ag+'|'+f.sev+'|'+f.title));console.log('  constats sponsor :',G.length);G.forEach(x=>console.log('   ',x));ok('K05b au moins 5 agents actifs sur l’organisation',new Set(G.map(x=>x.split('|')[0])).size>=5)}await page.click('[data-change=agent-toggle][data-id=budget] + span');await w(300);ok('K13 sponsor désactive un agent',await ev(()=>!agentOn('u_hassan','budget')&&!agentFindings(me()).some(f=>f.ag==='budget')));
await logout();await login('nasra@mairie.dj','demo1234');ok('K14 membre : pas de page Agents',await ev(()=>!document.querySelector('a[href="#/agents"]')));
await logout();await login('ayan@mairie.dj','demo1234');await page.setViewportSize({width:390,height:820});await go('#/agents');{const o=await ev(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth}));ok('K15 mobile sans débordement',o.sw<=o.iw+1,JSON.stringify(o))}
await L.done()})();
