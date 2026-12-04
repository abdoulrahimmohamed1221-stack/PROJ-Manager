const L=require('./lib');const {ok,body,toasts,w,login,logout,go,ev}=L;
(async()=>{
// mobile 375
let page=await L.start('demo.html',{viewport:{width:375,height:740}});
const over=async()=>ev(()=>{const de=document.documentElement;const bad=[...document.querySelectorAll('.content *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+2&&!e.closest('.tbl-wrap,.gantt,[style*="overflow"]')&&getComputedStyle(e).position!=='fixed'}).slice(0,3).map(e=>e.tagName+'.'+e.className+':'+Math.round(e.getBoundingClientRect().right));return{sw:de.scrollWidth,iw:innerWidth,bad}});
await login('ayan@mairie.dj','demo1234');
for(const h of ['#/','#/projets','#/projets/p_portail','#/projets/p_portail/taches','#/projets/p_portail/planning','#/projets/p_portail/equipe','#/projets/p_portail/livrables','#/projets/p_portail/budget','#/projets/p_portail/risques','#/taches','#/taches/t_p3','#/validations','#/calendrier','#/notifications','#/rapports','#/historique','#/membres','#/parametres']){await go(h);const o=await over();ok('C01 mobile 375px sans débordement '+h,o.sw<=o.iw+1,JSON.stringify(o));await page.screenshot({path:'shots/m_'+h.replace(/[#\/]+/g,'_')+'.png'})}
await page.click('[data-act=side-open]');await w(300);ok('C02 menu mobile s’ouvre',await ev(()=>document.querySelector('#side').classList.contains('open')));await page.screenshot({path:'shots/m_menu.png'});
await page.click('#side a[href="#/projets"]');await w(300);ok('C03 menu mobile se ferme après navigation',await ev(()=>!document.querySelector('#side')?.classList.contains('open')));
await go('#/projets/p_portail/taches');await page.click('[data-act=task-new]');await w(300);const m=await ev(()=>{const r=document.querySelector('.modal').getBoundingClientRect();return r.right<=innerWidth+1&&r.left>=-1});ok('C04 modale tient dans l’écran mobile',m);await page.screenshot({path:'shots/m_modal.png'});
// contraste thème sombre
await page.keyboard.press('Escape');await page.click('[data-act=theme]');await w(200);ok('C05 bascule de thème mémorisée',await ev(()=>['dark','light'].includes(document.documentElement.dataset.theme)&&JSON.parse(localStorage.getItem(PREF)).theme));
await go('#/');await page.screenshot({path:'shots/m_dark.png'});
// compteur « Mes tâches » après réaffectation
await login('sponsor@mairie.dj','demo1234');await ev(async()=>{const f=document.createElement('form');f.dataset.form='project';f.dataset.id='p_portail';const p=projById('p_portail');for(const [k,v] of Object.entries({name:p.name,start:p.start,end:p.end,ownerId:'u_kadra',status:p.status,priority:p.priority,budget:p.budget})){const i=document.createElement('input');i.name=k;i.value=v;f.appendChild(i)}await onSubmit(f,null)});
await login('ayan@mairie.dj','demo1234');const cnt=await ev(()=>({badge:[...document.querySelectorAll('.nav a')].find(a=>a.textContent.includes('Mes tâches')).querySelector('.cnt')?.textContent||'0',real:visibleTasks(me()).filter(t=>t.assigneeId===me().id&&t.status!=='terminee').length}));
ok('C06 compteur « Mes tâches » cohérent après réaffectation',+cnt.badge===cnt.real,JSON.stringify(cnt));
await L.done();
// clavier / accessibilité rapide (desktop)
})().catch(async e=>{console.log('EXCEPTION',e.message.split('\n').slice(0,5).join(' | '));await L.done()});
