const L=require('./lib');const {ok,body,toasts,w,login,go,ev}=L;const fs=require('fs');const {execSync}=require('child_process');
const act=(a,ds)=>ev(async({a,ds})=>{const b=document.createElement('button');b.dataset.act=a;Object.entries(ds||{}).forEach(([k,v])=>b.dataset[k]=v);document.body.appendChild(b);await onAct(b,{preventDefault(){},target:b});b.remove()},{a,ds});
const forge=(kind,ds,fields)=>ev(async({kind,ds,fields})=>{const f=document.createElement('form');f.dataset.form=kind;Object.entries(ds||{}).forEach(([k,v])=>f.dataset[k]=v);Object.entries(fields||{}).forEach(([k,v])=>{const i=document.createElement('input');i.name=k;i.value=v;f.appendChild(i)});document.body.appendChild(f);await onSubmit(f,null);f.remove()},{kind,ds,fields});
// fichiers d'essai
fs.mkdirSync('dl/att',{recursive:true});
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVR42mNk+M9Qz0AEYBxVSF+FAP5FDvcfRYWgAAAAAElFTkSuQmCC','base64');
fs.writeFileSync('dl/att/capture.png',png);['a','b','c','d'].forEach(x=>fs.writeFileSync(`dl/att/${x}.txt`,'Fichier '+x));fs.writeFileSync('dl/att/virus.exe','x');
const composer=sel=>`${sel} form.composer`;
(async()=>{
let page=await L.start('demo.html');
// ---- ancienne démo purgée
ok('F01 démo : nouvelles données présentes',await ev(()=>db.reports.length===3&&!!projById('p_etatcivil').review&&!!taskById('t_p1').raci&&db.comments.some(c=>c.deleted)&&db.files.some(f=>f.commentId)));
await ev(()=>localStorage.setItem('projmanager.demo.db.v4','{"ancien":1}'));await page.reload();await page.waitForFunction(()=>typeof db==='object'&&db&&!document.body.innerText.includes('Chargement de'));
ok('F02 ancienne base de démo supprimée au démarrage',await ev(()=>localStorage.getItem('projmanager.demo.db.v4')===null));

// =============== DISCUSSIONS (membre Nasra) ===============
await login('nasra@mairie.dj','demo1234');await go('#/projets/p_portail/discussion');let b=await body();
ok('F03 mention affichée en couleur',await ev(()=>[...document.querySelectorAll('.cmt .mention')].some(x=>x.textContent==='@Nasra Youssouf')));
ok('F04 pièce jointe affichée avec son nom et sa taille',b.includes('note-paiement-agence.txt'));
ok('F05 réactions affichées avec leur nombre',await ev(()=>{const r=[...document.querySelectorAll('.react')].map(x=>x.textContent.replace(/\s+/g,''));return r.includes('👍2')&&r.includes('✅1')}));
ok('F06 mention « modifié » sur un message modifié',/modifié le/.test(b));
await page.click('.att');await w(500);ok('F07 ouverture de la pièce jointe',(await page.innerText('#modal-root')).includes('taxes en agence'));await page.keyboard.press('Escape');
// emojis
await page.click(composer('')+' [data-act=emoji-toggle]');await w(150);ok('F08 panneau d’emojis ouvert',await ev(()=>!document.querySelector('form.composer .emoji-pop').classList.contains('hidden')));
await page.screenshot({path:'shots/f_emoji.png'});
await page.fill('form.composer textarea','Bravo ');await ev(()=>{const t=document.querySelector('form.composer textarea');t.focus();t.setSelectionRange(6,6)});
await page.click('form.composer .emoji-pop button[data-e="🎉"]');ok('F09 emoji inséré à la position du curseur',(await page.inputValue('form.composer textarea'))==='Bravo 🎉');
await page.click('h2');await w(100);ok('F10 clic à côté : le panneau se ferme',await ev(()=>document.querySelector('form.composer .emoji-pop').classList.contains('hidden')));
// mention
await page.fill('form.composer textarea','');await page.click('form.composer textarea');await page.keyboard.type('Merci @Il');await w(150);
ok('F11 suggestions après @',(await page.innerText('form.composer .mention-pop')).includes('Ilyas Ahmed')&&await ev(()=>!document.querySelector('form.composer .mention-pop').classList.contains('hidden')));
await page.screenshot({path:'shots/f_mention.png'});
await page.keyboard.press('Enter');await w(100);ok('F12 Entrée choisit la personne',(await page.inputValue('form.composer textarea'))==='Merci @Ilyas Ahmed ');
await page.keyboard.type('pour le formulaire 👍');await page.click('form.composer > button');await w(500);
ok('F13 mention notifiée, sans notification en double',await ev(()=>{const n=db.notifications.filter(x=>x.userId==='u_ilyas'&&x.text.includes('formulaire 👍'));return n.length===1&&n[0].text.includes('vous a mentionné')})&&await ev(()=>db.notifications.some(x=>x.userId==='u_ayan'&&x.text.includes('a commenté')&&x.text.includes('formulaire'))));
ok('F14 la zone de saisie est vidée après envoi',(await page.inputValue('form.composer textarea'))==='');
// fichiers
await page.setInputFiles('form.composer input[name=files]',['dl/att/a.txt','dl/att/b.txt','dl/att/c.txt','dl/att/d.txt']);await w(200);
ok('F15 plus de 3 fichiers : erreur affichée',(await page.innerText('form.composer .cmp-err')).includes('3 fichiers au maximum'));
await page.click('form.composer > button');await w(400);ok('F16 envoi refusé avec 4 fichiers',await ev(()=>!db.comments.some(c=>c.files.length>3)));
await page.setInputFiles('form.composer input[name=files]',['dl/att/virus.exe']);await w(200);ok('F17 type de fichier interdit refusé',(await page.innerText('form.composer .cmp-err')).includes('refusé'));
await page.click('form.composer [data-act=cmt-files-clear]');await w(100);ok('F18 bouton « Retirer » vide la sélection',(await page.innerText('form.composer .cmp-files'))===''&&(await page.innerText('form.composer .cmp-err'))==='');
await page.click('form.composer > button');await w(300);ok('F19 message vide refusé',(await page.innerText('form.composer .cmp-err')).includes('Écrivez un message'));
await page.setInputFiles('form.composer input[name=files]',['dl/att/capture.png','dl/att/a.txt']);await w(150);await page.click('form.composer > button');await w(700);
const fc=await ev(()=>db.comments.filter(c=>c.authorId==='u_nasra'&&c.files.length===2&&!c.text).length);ok('F20 message avec seulement 2 fichiers accepté',fc===1);
ok('F21 miniature de l’image affichée',await ev(()=>{const i=document.querySelector('.att img');return !!i&&i.src.startsWith('data:image/png')}));
await go('#/projets/p_portail/documents');ok('F22 les pièces jointes n’encombrent pas l’onglet Documents',!(await body()).includes('capture.png'));
// réactions
await go('#/projets/p_portail/discussion');const rid=await ev(()=>db.comments.find(c=>c.text.startsWith('Je prends le formulaire')).id);
await page.click(`[data-act=cmt-react][data-id="${rid}"][data-e="👀"]`);await w(300);ok('F23 réaction ajoutée',await ev(r=>(byId('comments',r).reactions['👀']||[]).includes('u_nasra'),rid)&&await page.$eval(`[data-act=cmt-react][data-id="${rid}"][data-e="👀"]`,x=>x.getAttribute('aria-pressed')==='true'));
await page.click(`[data-act=cmt-react][data-id="${rid}"][data-e="👀"]`);await w(300);ok('F24 deuxième clic : réaction retirée',await ev(r=>!byId('comments',r).reactions['👀'],rid));
// brouillon conservé
await page.fill('form.composer textarea','Brouillon en cours');await page.click(`[data-act=cmt-react][data-id="${rid}"][data-e="👍"]`);await w(300);ok('F25 le brouillon survit au rafraîchissement de la page',(await page.inputValue('form.composer textarea'))==='Brouillon en cours');
await page.fill('form.composer textarea','');
// modifier
const mine=await ev(()=>db.comments.filter(c=>c.authorId==='u_nasra'&&c.text.includes('formulaire 👍'))[0].id);
ok('F26 bouton « Modifier » sur mon message récent',!!(await page.$(`[data-act=cmt-edit][data-id="${mine}"]`)));
const old=await ev(()=>db.comments.find(c=>c.text.startsWith('Je vous l’envoie')).id);
ok('F27 pas de « Modifier » après 15 minutes',!(await page.$(`[data-act=cmt-edit][data-id="${old}"]`))&&!!(await page.$(`[data-act=cmt-del][data-id="${old}"]`)));
ok('F28 pas de bouton sur le message d’un autre',!(await page.$(`[data-act=cmt-edit][data-id="${rid}"]`))&&!(await page.$(`[data-act=cmt-del][data-id="${rid}"]`)));
await page.click(`[data-act=cmt-edit][data-id="${mine}"]`);await w(300);await page.fill(`form[data-form=cmt-edit][data-id="${mine}"] textarea`,'Merci @Ilyas Ahmed et @Ayan Djama pour le formulaire');await page.click(`form[data-form=cmt-edit][data-id="${mine}"] button:not(.ghost)`);await w(400);
ok('F29 message modifié, mention « modifié » et historique',await ev(m=>{const c=byId('comments',m);return c.text.includes('@Ayan Djama')&&!!c.editedAt&&db.logs.some(l=>l.action==='Modification de message')},mine));
ok('F30 seule la nouvelle personne mentionnée est notifiée',await ev(()=>db.notifications.filter(n=>n.userId==='u_ayan'&&n.text.includes('vous a mentionné')).length===1&&db.notifications.filter(n=>n.userId==='u_ilyas'&&n.text.includes('vous a mentionné')&&n.text.includes('formulaire')).length===1));
await ev(m=>{byId('comments',m).at=Date.now()-16*6e4;save()},mine);await act('cmt-edit',{id:mine});await w(200);
ok('F31 modification après 15 minutes refusée',(await toasts()).some(t=>t.includes('15 minutes')));
await forge('cmt-edit',{id:rid},{text:'piraté'});ok('F32 modification forgée du message d’un autre refusée',await ev(r=>!byId('comments',r).text.includes('piraté'),rid));
// supprimer
const withFiles=await ev(()=>db.comments.find(c=>c.authorId==='u_nasra'&&c.files.length===2));
await page.click(`[data-act=cmt-del][data-id="${withFiles.id}"]`);await w(200);ok('F33 confirmation avant suppression (fichiers annoncés)',(await page.innerText('#modal-root')).includes('ses 2 fichiers joints'));
await page.click('[data-act=cmt-del-ok]');await w(400);
ok('F34 message remplacé par « Message supprimé par Nasra Youssouf »',(await body()).includes('Message supprimé par Nasra Youssouf'));
ok('F35 fichiers supprimés avec le message + historique',await ev(f=>!db.files.some(x=>f.includes(x.id))&&db.logs.some(l=>l.action==='Suppression de message'),withFiles.files)&&await ev(async f=>!(await idbGet(f[0])),withFiles.files));
await act('cmt-del-ok',{id:rid});ok('F36 suppression forgée du message d’un autre refusée',await ev(r=>!byId('comments',r).deleted,rid));
// tâche
await go('#/taches/t_p6');await page.fill('form.composer textarea','@Ilyas Ahmed peux-tu préparer les comptes de test ?');await page.click('form.composer > button');await w(400);
ok('F37 commentaire de tâche avec mention',await ev(()=>db.notifications.some(n=>n.userId==='u_ilyas'&&n.text.includes('vous a mentionné dans « Tests d’acceptation'))));
// projet clos
await go('#/projets/p_etatcivil/discussion');ok('F38 projet clôturé : pas de saisie ni de réaction',!(await page.$('form.composer'))&&!(await page.$('[data-act=cmt-react]')));

// =============== ÉCHANGE PRIVÉ ===============
await login('ayan@mairie.dj','demo1234');await go('#/projets/p_portail/sponsor');
const spMsg=await ev(()=>db.comments.find(c=>c.channel==='sponsor'&&c.authorId==='u_hassan').id);
ok('F39 le chef ne peut pas supprimer un message du sponsor',!(await page.$(`[data-act=cmt-del][data-id="${spMsg}"]`)));
await page.fill('form.composer textarea','Voici la lettre pour la banque.');await page.setInputFiles('form.composer input[name=files]',['dl/att/capture.png']);await page.click('form.composer > button');await w(700);
const spFile=await ev(()=>db.files.find(f=>f.name==='capture.png'&&byId('comments',f.commentId)?.channel==='sponsor')?.id);ok('F40 fichier joint dans l’échange privé',!!spFile);
ok('F41 historique sans le nom du fichier privé',await ev(()=>{const l=db.logs.filter(x=>x.action==='Pièce jointe dans une discussion').pop();return l&&!l.detail.includes('capture')}));
await login('nasra@mairie.dj','demo1234');await act('file-view',{id:spFile});await w(300);ok('F42 un membre ne peut pas ouvrir le fichier de l’échange privé',(await toasts()).some(t=>t.includes("pas accès"))&&!(await page.$('#modal-root .modal')));
await act('cmt-react',{id:spMsg,e:'👍'});ok('F43 un membre ne peut pas réagir dans l’échange privé',await ev(m=>!(byId('comments',m).reactions['👍']||[]).includes('u_nasra'),spMsg));
await login('sponsor@mairie.dj','demo1234');await go('#/projets/p_portail');await page.click(`.att`);await w(400);ok('F44 le sponsor ouvre le fichier joint',!!(await page.$('#modal-root img')));await page.keyboard.press('Escape');
await page.click('form.composer textarea');await page.keyboard.type('@');await w(150);ok('F45 l’échange privé ne propose que le chef de projet',(await page.innerText('form.composer .mention-pop')).trim()==='AD Ayan Djama'||(await page.$$eval('form.composer .mention-pop button',x=>x.length))===1);
await page.keyboard.press('Escape');await page.fill('form.composer textarea','');

// =============== COMPTES RENDUS ===============
await login('ayan@mairie.dj','demo1234');await go('#/projets/p_portail/comptes');b=await body();
ok('F46 onglet Comptes rendus : 2 comptes rendus, le plus récent ouvert',(b.match(/Point de la semaine du/g)||[]).length===2&&await ev(()=>document.querySelector('details.rpt')?.open===true));
await page.click('[data-act=report-new]');await w(400);const draft=await ev(()=>({t:$('#rp-t').value,d:$('#rp-done').value,o:$('#rp-todo').value,b:$('#rp-blocks').value,n:$('#rp-notes').value}));
ok('F47 brouillon rempli à partir des données',draft.d.includes('Contrôle des champs obligatoires')&&draft.o.includes('en retard')&&draft.b.includes('Service de paiement')&&draft.b.includes('score 6')&&draft.n.includes('SPI 0,94'),JSON.stringify(draft).slice(0,400));
ok('F48 le brouillon ne montre pas le budget (lu par les membres)',!/FDJ|Budget/.test(draft.n));
await page.screenshot({path:'shots/f_draft.png'});
await page.fill('#rp-done','');await page.fill('#rp-todo','');await page.fill('#rp-blocks','');await page.click('#modal-root form button:not(.ghost)');await w(200);ok('F49 compte rendu vide refusé',(await page.innerText('#rp-err')).length>0);
await page.fill('#rp-done',draft.d+'\n<img src=x onerror="window.__xss=1">');await page.click('#modal-root form button:not(.ghost)');await w(500);
ok('F50 compte rendu publié, équipe et sponsor notifiés',await ev(()=>db.reports.filter(r=>r.projectId==='p_portail').length===3&&['u_nasra','u_ilyas','u_hassan'].every(x=>db.notifications.some(n=>n.userId===x&&n.text.includes('a publié un compte rendu')))));
const rpid=await ev(()=>projReports(projById('p_portail'))[0].id);
await page.click(`[data-act=report-edit][data-id="${rpid}"]`);await w(300);await page.fill('#rp-notes','Avancement correct.');await page.click('#modal-root form button:not(.ghost)');await w(400);
ok('F51 compte rendu modifié',await ev(r=>byId('reports',r).notes==='Avancement correct.'&&!!byId('reports',r).updatedAt,rpid));
await login('nasra@mairie.dj','demo1234');await go('#/projets/p_portail/comptes');ok('F52 le membre lit les comptes rendus, sans bouton',(await body()).includes('Avancement correct.')&&!(await page.$('[data-act=report-new]'))&&!(await page.$('[data-act=report-edit]')));
await act('report-del-ok',{id:rpid});await forge('report',{project:'p_portail'},{title:'Faux compte rendu',done:'xxxx'});ok('F53 le membre ne crée ni ne supprime de compte rendu',await ev(r=>!!byId('reports',r)&&!db.reports.some(x=>x.title==='Faux compte rendu'),rpid));
await login('sponsor@mairie.dj','demo1234');await go('#/projets/p_portail');ok('F54 le sponsor lit les comptes rendus',(await body()).includes('Comptes rendus du chef de projet')&&(await body()).includes('Avancement correct.'));
ok('F55 aucune injection dans les comptes rendus',await ev(()=>window.__xss===undefined&&!document.querySelector('img[src="x"]')));
await login('ayan@mairie.dj','demo1234');await go('#/projets/p_portail/comptes');await page.click(`[data-act=report-del][data-id="${rpid}"]`);await w(200);await page.click('[data-act=report-del-ok]');await w(300);ok('F56 compte rendu supprimé et tracé',await ev(r=>!byId('reports',r)&&db.logs.some(l=>l.action==='Suppression de compte rendu'),rpid));

// =============== BILAN ===============
await go('#/projets/p_etatcivil');b=await body();ok('F57 bilan affiché dans l’aperçu du projet clôturé',b.includes('Bilan de clôture')&&b.includes('Ce qui a coincé')&&b.includes('maquettes mobiles'));
await page.click('[data-act=bilan-edit]');await w(300);await page.fill('#bc-bad','Trop court');await page.fill('#bc-lessons','');await page.click('#modal-root form button:not(.ghost)');await w(200);ok('F58 bilan incomplet refusé',(await page.innerText('#bc-err')).includes('leçons apprises'));
await page.fill('#bc-lessons','Prévoir les maquettes mobiles dès la conception et valider le contenu plus tôt.');await page.click('#modal-root form button:not(.ghost)');await w(400);
ok('F59 bilan complété après la clôture, tracé',await ev(()=>!!projById('p_etatcivil').review.updatedAt&&db.logs.some(l=>l.action==='Modification du bilan de clôture'))&&(await body()).includes('complété le'));
let [d]=await Promise.all([page.waitForEvent('download'),page.click('[data-act=pdf-report]')]);await d.saveAs('dl/f_etat.pdf');let txt=execSync('pdftotext -layout dl/f_etat.pdf -').toString();
ok('F60 bilan repris dans le rapport PDF',txt.includes('Bilan de clôture')&&txt.includes('Leçons apprises')&&txt.includes('maquettes mobiles'));
await login('nasra@mairie.dj','demo1234');await go('#/projets/p_etatcivil');ok('F61 le membre lit le bilan sans pouvoir le modifier',(await body()).includes('Bilan de clôture')&&!(await page.$('[data-act=bilan-edit]')));
await forge('bilan',{id:'p_etatcivil'},{good:'aaaaaaaaaaaa',bad:'bbbbbbbbbbbb',lessons:'cccccccccccc'});ok('F62 modification forgée du bilan par un membre refusée',await ev(()=>projById('p_etatcivil').review.good!=='aaaaaaaaaaaa'));
await login('sponsor@mairie.dj','demo1234');await go('#/projets/p_etatcivil');ok('F63 le sponsor lit le bilan',(await body()).includes('Leçons apprises'));

// =============== VALEUR ACQUISE ET COURBE ===============
await login('ayan@mairie.dj','demo1234');await go('#/');b=await body();ok('F64 tableau de bord du chef : SPI et CPI',/SPI 0,94 · CPI \d,\d\d/.test(b),b.match(/SPI[^\n]*/)?.[0]);
await page.screenshot({path:'shots/f_dash.png',fullPage:true});
await go('#/projets/p_portail');b=await body();const e=await ev(()=>evm(projById('p_portail')));
ok('F65 aperçu : SPI 0,94 « Léger retard » et CPI calculé',b.includes('0,94')&&b.includes('Léger retard')&&b.includes(e.cpi.toFixed(2).replace('.',','))&&b.includes('Dans le budget'),JSON.stringify(e));
ok('F66 courbe d’avancement : une valeur par semaine, finit à 44 %',await ev(()=>{const s=progressSeries(projById('p_portail'));return document.querySelectorAll('svg.cv .cv-dot').length===s.length&&s.length>=6&&s[s.length-1].pct===44})&&b.includes('44 % réalisé')&&b.includes('47 % du temps'));
ok('F67 tableau des données de la courbe disponible',await ev(()=>document.querySelectorAll('details table tbody tr').length===progressSeries(projById('p_portail')).length));
await page.screenshot({path:'shots/f_apercu.png',fullPage:true});
[d]=await Promise.all([page.waitForEvent('download'),page.click('[data-act=pdf-report]')]);await d.saveAs('dl/f_portail.pdf');txt=execSync('pdftotext -layout dl/f_portail.pdf -').toString();
ok('F68 PDF : indicateurs et courbe',txt.includes('Indicateurs de valeur acquise')&&txt.includes('SPI · indice de délai')&&txt.includes('CPI · indice de coût')&&txt.includes('Courbe d’avancement')&&txt.includes('44 % réalisé'));
execSync('pdftoppm -r 70 -f 1 -l 2 -png dl/f_portail.pdf shots/f_pdf');
await login('nasra@mairie.dj','demo1234');await go('#/projets/p_portail');b=await body();ok('F69 le membre voit le SPI mais pas le CPI',b.includes('SPI · indice de délai')&&!b.includes('CPI'));
await go('#/');ok('F70 tableau de bord du membre : SPI seulement',(await body()).includes('SPI 0,94')&&!(await body()).includes('CPI'));
await login('sponsor@mairie.dj','demo1234');await go('#/');ok('F71 tableau de bord du sponsor : SPI et CPI',/SPI 0,\d\d · CPI/.test(await body()));
[d]=await Promise.all([page.waitForEvent('download'),page.click('[data-act=pdf-report]')]);await d.saveAs('dl/f_sp.pdf');txt=execSync('pdftotext -layout dl/f_sp.pdf -').toString();
ok('F72 PDF du sponsor : indicateurs, sans le détail des tâches',txt.includes('Indicateurs de valeur acquise')&&!txt.includes('Prochaines échéances'));

// =============== RACI ===============
await login('ayan@mairie.dj','demo1234');await go('#/projets/p_portail/raci');
ok('F73 matrice : une ligne par tâche principale',await ev(()=>document.querySelectorAll('table.raci tbody tr').length===projTasks(projById('p_portail')).filter(t=>!t.parentId).length));
ok('F74 R pour le responsable, A pour le chef',await ev(()=>{const row=[...document.querySelectorAll('table.raci tbody tr')].find(r=>r.textContent.includes('Mise en production'));return row&&row.textContent.includes('R · A')}));
await page.screenshot({path:'shots/f_raci.png',fullPage:true});
await page.selectOption('select[data-change=raci][data-t="t_p6"][data-u="u_ilyas"]','I');await w(300);
ok('F75 choix enregistré et tracé',await ev(()=>taskById('t_p6').raci.i.includes('u_ilyas')&&!taskById('t_p6').raci.c.includes('u_ilyas')&&db.logs.some(l=>l.action==='Matrice RACI')));
await login('nasra@mairie.dj','demo1234');await go('#/projets/p_portail/raci');ok('F76 le membre voit la matrice en lecture seule',!!(await page.$('table.raci'))&&!(await page.$('select[data-change=raci]')));
await ev(()=>{const sl=document.createElement('select');sl.dataset.change='raci';sl.dataset.t='t_p6';sl.dataset.u='u_ilyas';sl.innerHTML='<option value="C" selected>C</option>';return onChange(sl)});ok('F77 changement forgé par un membre refusé',await ev(()=>taskById('t_p6').raci.i.includes('u_ilyas')));
await login('sponsor@mairie.dj','demo1234');await go('#/projets/p_portail/raci');ok('F78 le sponsor n’a pas la matrice',!(await page.$('table.raci')));

// =============== AUTOTESTS ET SÉCURITÉ ===============
await login('admin@proj.dj','demo1234');await go('#/parametres');await page.click('[data-act=selftest]');await w(500);ok('F79 autotests : 84/84',(await page.innerText('#modal-root')).includes('84/84 tests réussis'),(await page.innerText('#modal-root')).split('\n').filter(l=>/Échec/.test(l)).join('|'));
await page.keyboard.press('Escape');
await login('ayan@mairie.dj','demo1234');const X='<img src=x onerror="window.__xss=1">';
await forge('comment',{project:'p_portail'},{text:X+' @Nasra Youssouf'});await forge('bilan',{id:'p_etatcivil'},{good:X+X,bad:X+X,lessons:X+X});
for(const h of ['#/projets/p_portail/discussion','#/projets/p_etatcivil','#/projets/p_portail/comptes','#/projets/p_portail/raci','#/notifications']){await go(h)}
ok('F80 aucune injection (messages, mentions, bilan)',await ev(()=>window.__xss===undefined&&!document.querySelector('img[src="x"]')));
await L.done();

// =============== MOBILE ET THÈME SOMBRE ===============
page=await L.start('demo.html',{viewport:{width:375,height:740},dark:true});await login('ayan@mairie.dj','demo1234');
for(const h of ['#/','#/projets/p_portail','#/projets/p_portail/discussion','#/projets/p_portail/comptes','#/projets/p_portail/raci','#/projets/p_portail/sponsor','#/projets/p_etatcivil','#/taches/t_p3']){await go(h);const o=await ev(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth}));ok('F81 mobile sans débordement '+h,o.sw<=o.iw+1,JSON.stringify(o));await page.screenshot({path:'shots/fm_'+h.replace(/[#\/]+/g,'_')+'.png',fullPage:true})}
await go('#/projets/p_portail/discussion');await page.click('form.composer [data-act=emoji-toggle]');await w(150);ok('F82 mobile : panneau d’emojis dans l’écran',await ev(()=>{const r=document.querySelector('form.composer .emoji-pop').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth}));
await page.screenshot({path:'shots/fm_emoji.png'});
await L.done();
})().catch(async e=>{console.log('EXCEPTION',e.message.split('\n').slice(0,6).join(' | '));try{await L.page.screenshot({path:'shots/f_exc.png'});console.log((await body()).slice(0,500))}catch(_){}await L.done()});
