const {device,store,stats,C,chromium}=require('./harness.js');
(async()=>{const b=await chromium.launch();let ok=0,n=0;const T=(m,v)=>{n++;if(v)ok++;console.log((v?'OK  ':'FAIL')+' '+m)};
const A=await device(b,'A');const B=await device(b,'B');
await B.evaluate(()=>{db.payments.push({id:'pay_extra',userId:'u_moubarak',amount:1,at:Date.now()});commit()});await B.waitForTimeout(800);
const nPay=[...C('pm_rec').keys()].filter(k=>k.startsWith('payments~')).length;
// appareil qui démarre hors ligne
let off=true;const D=await device(b,'D',{offline:()=>off});
T('D démarre hors ligne : badge « Erreur / Hors ligne », application utilisable',await D.evaluate(()=>!CLOUD.on&&['err','off'].includes(CLOUD.state)&&db.users.length>0));
T('D hors ligne n’a rien écrit en ligne',[...C('pm_rec').keys()].filter(k=>k.startsWith('payments~')).length===nPay);
off=false;await D.waitForTimeout(32000);
T('D au retour du réseau : base en ligne chargée',await D.evaluate(()=>CLOUD.on&&CLOUD.state==='sync'&&db.users.length===13));T('pay_extra (incomplet) toujours présent en ligne',C('pm_rec').has('payments~pay_extra'));
T('base en ligne non écrasée par les données locales de D',[...C('pm_rec').keys()].filter(k=>k.startsWith('payments~')).length===nPay);
// coupure en cours d'utilisation
let offA=false;await A.close();const A2=await device(b,'A2',{offline:()=>offA});
offA=true;await A2.evaluate(()=>{db.comments.push({id:'c_off',projectId:'p_projmanager',authorId:'u_abdoulkani',text:'écrit sans réseau',at:Date.now(),files:[],mentions:[]});commit()});await A2.waitForTimeout(1500);
T('message écrit hors ligne : pas encore reçu par B',await B.evaluate(()=>!db.comments.some(c=>c.id==='c_off')));
offA=false;await A2.waitForTimeout(17000);
T('message envoyé automatiquement au retour du réseau',await B.evaluate(()=>db.comments.some(c=>c.id==='c_off')));
console.log('== '+ok+'/'+n);await b.close()})();
