// An Nhiên Boutique v2.0 — Clean Layered Paper-Doll Engine (384×1024 fixed registration).
// Stack order: hair_back -> base_body (hairless) -> bottom -> top/dress -> outer -> shoes -> bag -> accessory -> hair_front.
(()=>{
'use strict';
const W=384,H=1024,VER='2.8.1';
function baseOf(id){
 if(!id)return '';
 const k=String(id).replace(/-(under|back)$/,'').split('_')[0];
 return k==='crop'?'croptop':k;
}
const groups={
 top:['tee','pink','linen','polo','blouse','stripe','knit','croptop','vest','tee_mint','tee_black','tee_lilac','tee_butter','pink_sky','pink_mocha','pink_cream','linen_ivory','linen_sky','linen_rose','linen_camel','polo_forest','polo_cream','polo_wine','blouse_dots','blouse_peach','knit_charcoal','knit_emerald','crop_black','vest_navy','blouse_sakura','linen_matcha','tee_peach','pink_lavender','crop_coral','tee_aqua','stripe_marine','linen_sand','polo_mustard','knit_caramel','vest_camel','blouse_amber','knit_burgundy','knit_ivory','vest_charcoal','polo_pine'],
 bottom:['jeans','trousers','skirt','cargo','widejeans','denimskirt','midiskirt','cargopants','plaidskirt','shorts','jeans_black','jeans_light','jeans_grey','widejeans_dark','widejeans_cream','trousers_black','trousers_mocha','trousers_navy','trousers_olive','cargopants_black','cargopants_sand','cargo_olive','shorts_black','shorts_white','skirt_plaidred','skirt_navy','skirt_cream','denimskirt_black','midiskirt_lilac','midiskirt_sage','skirt_sakura','midiskirt_mint','trousers_cream','widejeans_sky','shorts_sky','shorts_beige','denimskirt_light','skirt_lemon','plaidskirt_brown','cargopants_khaki','trousers_rust','midiskirt_camel','trousers_charcoal','skirt_burgundy','jeans_indigo','cargo_charcoal'],
 outer:['hoodie','denim','cardigan','blazer','bomber','tweed','trench','hoodie_cream','hoodie_forest','denim_black','denim_indigo','cardigan_pink','cardigan_sage','blazer_navy','blazer_black','blazer_cream','bomber_black','bomber_wine','tweed_pink','tweed_black','trench_camel','cardigan_mint','blazer_lilac','tweed_cream','cardigan_butter','denim_sky','bomber_sage','trench_mocha','blazer_terracotta','cardigan_rust','hoodie_burgundy','trench_charcoal','tweed_navy'],
 dress:['floral','satin','blackdress','denimdress','yellowdress','redress','floral_blue','floral_lilac','satin_champagne','satin_emerald','satin_navy','blackdress_wine','blackdress_cream','denimdress_black','denimdress_light','yellowdress_mint','yellowdress_pink','redress_emerald','redress_navy','redress_rose','set_spring_sakura','set_spring_mint','set_spring_butter','set_summer_beach','set_summer_sky','set_summer_coral','set_autumn_camel','set_autumn_plaid','set_autumn_olive','set_winter_velvet','set_winter_knit','set_winter_navy','floral_peach','satin_lavender','yellowdress_lemon','floral_aqua','denimdress_sky','yellowdress_coral','satin_terracotta','blackdress_mocha','redress_rust','redress_cranberry','blackdress_plum','satin_silver','aodai_sen','offshoulder_rose','princess_tulle','overalls_denim','jumpsuit_ivory','boho_tiered','trench_set_camel','qipao_jade','velvet_gown_emerald','furcoat_winter','fest_tet','fest_noel','fest_halloween','fest_trungthu','fest_valentine','fest_summerfest'],
 shoes:['sneakers','loafers','boots','heels','sneakers_black','sneakers_pink','sneakers_cream','loafers_brown','loafers_cream','loafers_wine','boots_black','boots_camel','boots_cream','heels_black','heels_cream','heels_pink','heels_lilac','sneakers_mint','sneakers_sky','loafers_beige','loafers_mocha','boots_rust','boots_burgundy','heels_navy'],
 bag:['tote','crossbody','strawbag','minibag','tote_black','tote_sage','tote_pink','crossbody_cream','crossbody_brown','crossbody_wine','strawbag_cream','strawbag_brown','strawbag_sage','minibag_black','minibag_cream','minibag_lilac','minibag_peach','tote_lavender','strawbag_aqua','tote_coral','crossbody_camel','minibag_olive','crossbody_navy','minibag_ruby'],
 accessory:['beret','cap','sunglasses','pearl','beret_black','beret_wine','beret_camel','cap_cream','cap_navy','cap_olive','sunglasses_amber','pearl_gold','beret_sakura','pearl_rose','cap_sky','sunglasses_rose','beret_mocha','cap_rust','beret_emerald','pearl_silver'],
 hair:['longwave','ponytail','twintails','ashbob','longwave_honey','ponytail_chestnut','ashbob_platinum','twintails_peach','longwave_burgundy','ashbob_milktea','ponytail_jet','twintails_mist','hair_hime','hair_wolf','hair_bun_high','hair_twinbuns','hair_halfup','hair_pixie','hair_sidebraid','hair_curls_short','hair_lowbun','hair_straight_long'],
 face:['face_sweet','face_chic','face_wink','face_glam','face_cool','face_shy','face_laugh','face_pout','face_surprised','face_sleepy','face_smirk','face_starry','face_gentle','face_kitten','face_vintage']
};
const optional=['outer','dress','shoes','bag','accessory','hair','face'];
const hairWithBack=new Set(['ponytail','ponytail_chestnut','ponytail_jet','longwave','longwave_honey','longwave_burgundy','hair_hime']);
const all=['base_body','default_bob']
 .concat(Object.values(groups).flat())
 .concat(groups.dress.map(d=>d+'-under'))
 .concat([...hairWithBack].map(h=>h+'-back'));
const assets=new Map(), revisions=new WeakMap();
function load(id){
 if(!all.includes(id))return Promise.reject(new Error('Unknown fitting sprite '+id));
 if(!assets.has(id))assets.set(id,new Promise((ok,fail)=>{
  const i=new Image();
  i.onload=()=>i.naturalWidth===W&&i.naturalHeight===H?ok(i):fail(new Error('Invalid registration: '+id));
  i.onerror=()=>fail(new Error('Unable to load fitting sprite '+id));
  i.src='Assets/fitting/'+id+'.webp?v='+VER;
 }));
 return assets.get(id);
}
function normalize(o){
 const x=o&&typeof o==='object'?o:{};
 return {
  top:groups.top.includes(x.top)?x.top:'tee',
  bottom:groups.bottom.includes(x.bottom)?x.bottom:'jeans',
  outer:groups.outer.includes(x.outer)?x.outer:null,
  dress:groups.dress.includes(x.dress)?x.dress:null,
  shoes:groups.shoes.includes(x.shoes)?x.shoes:null,
  bag:groups.bag.includes(x.bag)?x.bag:null,
  accessory:groups.accessory.includes(x.accessory)?x.accessory:null,
  hair:groups.hair.includes(x.hair)?x.hair:null,
  face:groups.face.includes(x.face)?x.face:null
 };
}
function wearing(o){
 o=normalize(o);
 return [
  ...(o.dress?[o.dress]:[o.top,o.bottom]),
  ...(o.outer?[o.outer]:[]),
  ...(o.shoes?[o.shoes]:[]),
  ...(o.bag?[o.bag]:[]),
  ...(o.accessory?[o.accessory]:[]),
  ...(o.hair?[o.hair]:[]),
  ...(o.face?[o.face]:[])
 ];
}
function choose(o,id){
 o=normalize(o);
 const layer=Object.keys(groups).find(k=>groups[k].includes(id));
 if(!layer)return o;
 if(optional.includes(layer)){o[layer]=o[layer]===id?null:id}
 else {o[layer]=id;o.dress=null}
 return o;
}
function plan(o){
 o=normalize(o);
 const layers=[];
 const hairId=o.hair||'default_bob';
 if(hairWithBack.has(hairId))layers.push({id:hairId+'-back',role:'hair_back'});
 layers.push({id:'base_body',role:'base'});
 if(o.face)layers.push({id:o.face,role:'face'});
 if(o.dress){
  if(o.outer)layers.push({id:o.dress+'-under',role:'garment'},{id:o.outer,role:'garment'});
  else layers.push({id:o.dress,role:'garment'});
 }else if(!o.outer){
  layers.push({id:o.bottom,role:'garment'},{id:o.top,role:'garment'});
 }else if(baseOf(o.outer)==='hoodie'){
  layers.push({id:o.bottom,role:'garment'},{id:o.outer,role:'garment'});
 }else{
  layers.push({id:o.bottom,role:'garment'},{id:o.top,clip:[120,0,160,370],role:'garment'},{id:o.outer,role:'garment'});
 }
 if(o.shoes)layers.push({id:o.shoes,role:'shoes'});
 if(o.bag)layers.push({id:o.bag,role:'bag'});
 if(o.accessory)layers.push({id:o.accessory,role:'accessory'});
 layers.push({id:hairId,role:'hair_front'});
 return layers;
}
function clipped(c,path,fn){c.save();c.beginPath();path(c);c.clip();fn();c.restore()}
function cloneCanvas(source){const b=document.createElement('canvas');b.width=W;b.height=H;b.getContext('2d').drawImage(source,0,0);return b}
const jacketCuts={blazer:{end:389,left:177,right:233},bomber:{end:418,left:165,right:241},tweed:{end:399,left:176,right:231},trench:{end:418,left:188,right:220}};
const repaired=new Map();
function repairJacket(id,img){
 const bk=baseOf(id);if(!jacketCuts[bk])return img;
 if(repaired.has(id))return repaired.get(id);
 const b=cloneCanvas(img),c=b.getContext('2d'),{end,left,right}=jacketCuts[bk];
 clipped(c,p=>{p.moveTo(154,349);p.lineTo(left,349);p.quadraticCurveTo(left-1,end-11,left-5,end);p.lineTo(154,end);p.closePath()},()=>{
  c.save();c.translate(311,0);c.scale(-1,1);c.drawImage(img,121,349,36,end-349,121,349,36,end-349);c.restore();
 });
 if(right<234)clipped(c,p=>{p.moveTo(right,349);p.lineTo(235,349);p.lineTo(235,end);p.lineTo(right+5,end);p.quadraticCurveTo(right+1,end-12,right,349);p.closePath()},()=>{
  c.save();c.translate(469,0);c.scale(-1,1);c.drawImage(img,234,349,20,end-349,234,349,20,end-349);c.restore();
 });
 repaired.set(id,b);return b;
}
const hems={jeans:908,widejeans:910,trousers:941,cargopants:909};
const dressHems={aodai_sen:912,fest_tet:912,jumpsuit_ivory:914,trench_set_camel:914,overalls_denim:912,velvet_gown_emerald:938,set_spring_mint:941,set_autumn_camel:941,set_autumn_olive:909,set_winter_knit:941};
function replaceShoes(c,img,body,o){
 const base=cloneCanvas(body);
 const hem=o.dress?(dressHems[o.dress]||null):hems[baseOf(o.bottom)];
 c.clearRect(0,946,W,48);c.clearRect(0,930,139,16);c.clearRect(261,930,W-261,16);
 c.drawImage(img,0,0);
 if(hem)c.drawImage(base,0,824,W,hem-824,0,824,W,hem-824);
}
function drawBag(c,img,body,id){
 const bkid=baseOf(id);if(bkid==='crossbody'){
  const cbCol={crossbody:['#302a28','#ad9671'],crossbody_cream:['#dfd6c7','#b8ad99'],crossbody_brown:['#784828','#c79a6b'],crossbody_wine:['#6e1e2b','#c98992'],crossbody_camel:['#8a5e34','#d4aa72'],crossbody_navy:['#1f2d47','#7f95b8']}[id]||['#302a28','#ad9671'];
  c.save();c.lineCap='round';c.strokeStyle=cbCol[0];c.lineWidth=5;
  c.beginPath();c.moveTo(146,188);c.quadraticCurveTo(206,286,284,410);c.stroke();
  c.strokeStyle=cbCol[1];c.lineWidth=1;c.beginPath();c.moveTo(147,189);c.quadraticCurveTo(207,286,285,410);c.stroke();c.restore();
  c.drawImage(img,254,553,96,64,207,404,96,64);
  c.save();c.fillStyle=cbCol[1];c.strokeStyle=cbCol[0];c.lineWidth=1.2;c.beginPath();c.arc(285,411,3,0,Math.PI*2);c.fill();c.stroke();c.restore();
  return;
 }
 const shift={tote:[10,39],strawbag:[3,33],minibag:[13,33]}[bkid];
 c.drawImage(img,shift[0],shift[1]);
 clipped(c,p=>{p.moveTo(309,498);p.lineTo(350,498);p.lineTo(350,556);p.lineTo(316,556);p.lineTo(316,539);p.closePath()},()=>c.drawImage(body,0,0));
}
function fitCheck(item,bodyId){
 if(!item||!bodyId)return{ok:true,level:'ok',label:'Vừa vặn',note:''};
 const s=String(item.size||'Free');
 if(s==='Free'||s==='36–39'||s==='S–XL')return{ok:true,level:'ok',label:'Vừa vặn',note:'Dễ vừa mọi vóc dáng.'};
 if(bodyId==='petite'){
  if(s==='M–XL')return{ok:false,level:'warn',label:'Hơi rộng',note:'Phom M–XL có thể hơi rộng với dáng nhỏ nhắn.'};
  return{ok:true,level:'ok',label:'Vừa vặn',note:'Tôn dáng nhỏ nhắn.'};
 }
 if(bodyId==='curvy'){
  if(s==='S–M')return{ok:false,level:'bad',label:'Hơi chật',note:'Size S–M có thể ôm quá sát với dáng đầy đặn.'};
  return{ok:true,level:'ok',label:'Vừa vặn',note:'Thoải mái, che khuyết điểm tốt.'};
 }
 if(bodyId==='tall'){
  if(s==='S–M')return{ok:false,level:'warn',label:'Hơi ngắn',note:'Phom S–M có thể hơi ngắn với người cao ráo.'};
  return{ok:true,level:'ok',label:'Vừa vặn',note:'Cân đối với vóc dáng cao ráo.'};
 }
 return{ok:true,level:'ok',label:'Vừa vặn',note:'Dễ mặc với dáng mảnh mai.'};
}
const BODY_SCALE={petite:[0.90,0.90],slim:[0.95,0.97],curvy:[1.09,0.95],tall:[0.97,1.01]};
async function draw(canvas,outfit,opts={}){
 const current=(revisions.get(canvas)||0)+1;revisions.set(canvas,current);
 const o=normalize(outfit),layers=plan(o),imgs=await Promise.all(layers.map(l=>load(l.id)));
 if(revisions.get(canvas)!==current)return false;
 canvas.width=W;canvas.height=H;const c=canvas.getContext('2d');
 const b=document.createElement('canvas');b.width=W;b.height=H;const bc=b.getContext('2d');
 const byRole={}, byId=new Map(layers.map((l,i)=>[l.id,imgs[i]]));
 layers.forEach((l,i)=>{if(!byRole[l.role])byRole[l.role]=[];byRole[l.role].push({l,img:imgs[i]})});
 // 1. Hair back layer (behind neck, shoulders & high collars)
 if(byRole.hair_back)byRole.hair_back.forEach(x=>bc.drawImage(x.img,0,0));
 // 2. Clean hairless base body + optional custom photorealistic face
 if(byRole.base)byRole.base.forEach(x=>bc.drawImage(x.img,0,0));
 if(byRole.face)byRole.face.forEach(x=>bc.drawImage(x.img,0,0));
 // 3. Headless, hairless clothing layers (bottom -> top/dress -> outer)
 if(byRole.garment)byRole.garment.forEach(({l,img})=>{
  bc.save();
  if(l.clip){bc.beginPath();bc.rect(...l.clip);bc.clip()}
  bc.drawImage(repairJacket(l.id,img),0,0);bc.restore();
 });
 const body=cloneCanvas(b);
 // 4. Shoes & bags
 if(o.shoes)replaceShoes(bc,byId.get(o.shoes),body,o);
 if(o.bag)drawBag(bc,byId.get(o.bag),body,o.bag);
 // 5. Pearl necklace (sits naturally on base_body's bare neck, behind hair_front)
 const pearlImg=baseOf(o.accessory)==='pearl'?byId.get(o.accessory):null;
 if(pearlImg)bc.drawImage(pearlImg,0,0);
 // 6. Hair front layer & head/face accessories
 if(byRole.hair_front)byRole.hair_front.forEach(x=>bc.drawImage(x.img,0,0));
 if(o.accessory&&baseOf(o.accessory)!=='pearl')bc.drawImage(byId.get(o.accessory),0,0);
 const sc=opts&&opts.bodyShape&&BODY_SCALE[opts.bodyShape]?BODY_SCALE[opts.bodyShape]:[1,1];
 const sh=c.createRadialGradient(200,978,4,200,978,87*sc[0]);sh.addColorStop(0,'rgba(47,28,35,.22)');sh.addColorStop(1,'rgba(47,28,35,0)');
 c.save();c.translate(0,978);c.scale(1,.16);c.translate(0,-978);c.fillStyle=sh;c.fillRect(106,885,188,186);c.restore();
 c.save();c.translate(200,978);c.scale(sc[0],sc[1]);c.translate(-200,-978);c.drawImage(b,0,0);c.restore();
 canvas.dataset.layers=layers.map(l=>l.id).join(',');
 return true;
}
function preloadIds(ids){
 const set=new Set(['base_body','default_bob']);
 for(const id of (ids||[])){
  if(!id)continue;
  set.add(id);
  if(groups.dress.includes(id))set.add(id+'-under');
  if(hairWithBack.has(id))set.add(id+'-back');
 }
 return Promise.all([...set].map(id=>load(id).catch(()=>null)));
}
window.Fitting={groups,all,normalize,choose,wearing,plan,draw,fitCheck,preloadIds,preload:()=>Promise.all(all.map(load))};
})();
