// Version en ligne : administrateur pré-créé, données de départ, aucun mot de passe en clair.
// Le mot de passe administrateur n'est jamais écrit dans le dépôt : PM_ADMIN_EMAIL et PM_ADMIN_PW=... node tests/13-version-en-ligne.js
const L=require('./lib.js');const fs=require('fs'),path=require('path');(async()=>{const page=await L.start('app_prod.html');
const b=await L.body();L.ok('Z01 pas d’écran de création d’admin',!b.includes('Créer le compte administrateur')&&b.includes('Connexion'),b.slice(0,200));
L.ok('Z02 admin + 12 comptes de départ, 3 projets',await L.ev(()=>db.users.length===13&&db.projects.length===3&&db.users[0].role==='admin'&&db.users.slice(1).every(u=>/@(univ|numeridji)\.dj$/.test(u.email))));
L.ok('Z03 aucun mot de passe en clair dans le fichier publié',!/password\s*[:=]\s*['"][^'"]{4,}/i.test(fs.readFileSync(path.resolve(__dirname,'../public/index.html'),'utf8')));
if(process.env.PM_ADMIN_EMAIL&&process.env.PM_ADMIN_PW){await L.login(process.env.PM_ADMIN_EMAIL,process.env.PM_ADMIN_PW);L.ok('Z04 connexion admin',await L.ev(()=>me()&&me().role==='admin'))}else console.log('SKIP Z04 (définir PM_ADMIN_EMAIL et PM_ADMIN_PW)');
await L.done()})();
