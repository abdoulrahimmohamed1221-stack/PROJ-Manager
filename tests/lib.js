const path=require('path');
// Fichiers testés : la démonstration, la version en ligne et une version vierge (sans administrateur pré-créé)
const FILES={'demo.html':'../demo/index.html','app.html':'fixtures/app-vierge.html','app_prod.html':'../public/index.html'};
const FILE=f=>'file://'+path.resolve(__dirname,FILES[f]||f);
const {chromium}=require('playwright');
const R=[];let page,browser,ctx;const errs=[];
const ok=(name,cond,info)=>{R.push({name,pass:!!cond,info});console.log((cond?'PASS ':'FAIL ')+name+(info!==undefined&&!cond?'  -> '+String(info).slice(0,300):''))};
async function start(file,opts={}){browser=await chromium.launch();ctx=await browser.newContext({viewport:opts.viewport||{width:1280,height:850},acceptDownloads:true,deviceScaleFactor:opts.dsf||1,colorScheme:opts.dark?'dark':'light'});
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  page=await ctx.newPage();page.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERROR',e.message)});page.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|Failed to load resource/.test(m.text())){errs.push(m.text());console.log('CONSOLEERR',m.text())}});
  await page.goto(FILE(file));await page.waitForFunction(()=>!document.body.innerText.includes('Chargement de'));return page}
const body=()=>page.innerText('body');
const toasts=()=>page.$$eval('#toasts .toast',a=>a.map(x=>x.textContent));
const w=(ms=150)=>page.waitForTimeout(ms);
const PW={};
async function login(email,pw){pw=PW[email]||pw;await page.evaluate(()=>{if(me()){db.session=null;save()}location.hash='#/';render()});await page.fill('#l-e',email);await page.fill('#l-p',pw);await page.click('form[data-form=login] button[type=submit]');await w(900);if(await page.$('form[data-form=password] #pw-c')&&(await page.innerText('body')).includes('Choisissez votre mot de passe')){const n=pw+'X9';await page.fill('#pw-c',pw);await page.fill('#pw-n',n);await page.fill('#pw-k',n);await page.click('form[data-form=password] button[type=submit]');await w(1200);PW[email]=n;module.exports.forced=(module.exports.forced||0)+1}}
async function logout(){await page.evaluate(()=>{db.session=null;save();location.hash='#/';render()});await w(100)}
const go=async h=>{await page.evaluate(h=>{location.hash=h},h);await w(200)};
const ev=(f,a)=>page.evaluate(f,a);
const done=async()=>{const f=R.filter(r=>!r.pass);console.log(`\n== ${R.length-f.length}/${R.length} réussis, erreurs JS: ${errs.length}`);f.forEach(x=>console.log('  ECHEC:',x.name,x.info||''));await browser.close()};
module.exports={start,ok,body,toasts,w,login,logout,go,ev,done,R,errs,get page(){return page},get ctx(){return ctx}};
