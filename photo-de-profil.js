/* ================= v17 : photo de profil ================= */
const PHOTO_OK=v=>typeof v==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(v)&&v.length<300000;
function photoBlock17(u){return `<div class="ph17">${av(u,'lg')}<div><div class="row" style="justify-content:flex-start;gap:8px;flex-wrap:wrap">
  <label class="btn ghost sm" style="cursor:pointer">${u.photo?'Changer la photo':'Ajouter une photo'}<input type="file" accept="image/png,image/jpeg,image/webp" data-change="photo17" class="hidden"></label>
  ${u.photo?'<button class="btn ghost sm" type="button" data-act="photo17-del">Retirer</button>':''}</div>
  <p class="hint" style="margin:6px 0 0">JPG, PNG ou WebP, 5 Mo au maximum. La photo est recadrée en carré et visible par les personnes de votre organisation.</p></div></div>`}
async function photoResize17(file){
  if(!/^image\/(png|jpeg|webp)$/.test(file.type))throw new Error('Choisissez une image JPG, PNG ou WebP.');
  if(file.size>5*1048576)throw new Error('L’image dépasse 5 Mo.');
  const url=URL.createObjectURL(file);
  try{const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('Image illisible.'));i.src=url});
    const S=192,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
    const m=Math.min(img.naturalWidth,img.naturalHeight);if(!m)throw new Error('Image illisible.');
    x.fillStyle='#fff';x.fillRect(0,0,S,S);x.drawImage(img,(img.naturalWidth-m)/2,(img.naturalHeight-m)/2,m,m,0,0,S,S);
    return c.toDataURL('image/jpeg',0.85)}finally{URL.revokeObjectURL(url)}}
Object.assign(C9,{
  async photo17(el,u){const f=el.files&&el.files[0];if(!f)return;
    try{const d=await photoResize17(f);if(!PHOTO_OK(d))throw new Error('Image illisible.');u.photo=d;u.photoAt=Date.now();commit('Photo de profil enregistrée');render()}
    catch(e){toast(e.message||'Image illisible.','err');el.value=''}}
});
Object.assign(A9,{
  'photo17-del'(el,id,u){if(!u.photo)return;delete u.photo;delete u.photoAt;commit('Photo retirée');render()}
});
document.head.insertAdjacentHTML('beforeend',`<style>.av{overflow:hidden}.av img{width:100%;height:100%;object-fit:cover;display:block}.av.lg{width:72px;height:72px;font-size:1.4rem}
.ph17{display:flex;align-items:center;gap:16px;margin:0 0 16px}</style>`);
