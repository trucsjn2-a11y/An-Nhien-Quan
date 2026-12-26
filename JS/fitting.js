// An Nhiên Boutique v2.22.0 — Clean Layered Paper-Doll Engine (768×2048 2× HD fixed registration).
// Stack order: hair_back -> base_body (hairless) -> bottom -> top/dress -> outer -> shoes -> bag -> accessory -> hair_front.
(()=>{
'use strict';
const W=768,H=2048,S=2,VER=(typeof window!=='undefined'&&(window.APP_VER||window.APP_VERSION))||'7.13.25';
function baseOf(id){
 if(!id)return '';
 const k=String(id).replace(/-(under|back)$/,'').split('_')[0];
 return k==='crop'?'croptop':k;
}
const groups={
 top:['tee','pink','linen','polo','blouse','stripe','knit','croptop','vest','tee_mint','pink_sky','linen_ivory','polo_forest','blouse_dots','knit_charcoal','crop_black','vest_navy','stripe_marine','sk_somi_theu','offshoulder_cream','offshoulder_berry'],
 bottom:['jeans','trousers','skirt','cargo','denimskirt','midiskirt','cargopants','plaidskirt','jeans_black','widejeans_dark','trousers_black','cargopants_black','cargo_olive','skirt_plaidred','denimskirt_black','midiskirt_lilac','plaidskirt_brown','satinskirt_champagne','satinskirt_sage'],
 outer:['hoodie','denim','cardigan','blazer','bomber','tweed','trench','hoodie_cream','denim_black','cardigan_pink','blazer_navy','bomber_black','tweed_pink','trench_camel','sk_blazer_kem','sk_aokhoac_gam'],
 dress:['floral','satin','blackdress','denimdress','yellowdress','redress','floral_blue','satin_champagne','blackdress_wine','denimdress_black','yellowdress_mint','redress_emerald','set_spring_sakura','set_spring_mint','set_spring_butter','set_summer_beach','set_summer_sky','set_summer_coral','set_autumn_camel','set_autumn_plaid','set_autumn_olive','set_winter_velvet','set_winter_knit','set_winter_navy','aodai_sen','offshoulder_rose','princess_tulle','overalls_denim','jumpsuit_ivory','boho_tiered','trench_set_camel','qipao_jade','velvet_gown_emerald','furcoat_winter','fest_tet','fest_noel','fest_halloween','fest_trungthu','fest_valentine','fest_summerfest','sk_aodai_sen','sk_dam_nhung','sk_dam_xoe_kem','nat_nhat_binh','nat_kimono_sakura','nat_hanbok_peach','nat_chut_thai','nat_sari_ruby','fest_newyear_gala','fest_dirndl','fest_spring_garden','swim_onepiece_coral','swim_onepiece_navy','swim_sarong_ivory','swim_sarong_rose','swim_dress_mint','swim_dress_black','swim_bikini_wine','swim_bikini_black','swim_bikini_butter','swim_bikini_sky','sleep_pajama_long_ivory','sleep_pajama_long_sky','sleep_pajama_short_rose','sleep_pajama_short_navy','sleep_robe_cream','sleep_robe_wine','sport_tennis_white','sport_tennis_navy','sport_yoga_sage','sport_yoga_mauve','sport_track_cream','sport_track_black','office_suit_beige','office_suit_charcoal','office_tweed_ivory','office_tweed_blush','office_dress_navy','office_dress_mocha','viet_aodai_white','viet_aodai_crimson','viet_aodai_jade','viet_baba_emerald','viet_yem_lotus','viet_nguthan_indigo','wedding_ballgown','wedding_mermaid','wedding_satin_minimal','wedding_aodai_red','wedding_aodai_white'],
 shoes:['sneakers','loafers','boots','heels','sneakers_black','loafers_brown','boots_black','heels_black','maryjane_ivory','maryjane_mocha','heel_stiletto_red','heel_stiletto_nude','heel_pearl_ivory','heel_slingback_black','heel_strappy_gold','heel_crystal_rose'],
 bag:['tote','crossbody','strawbag','minibag','tote_black','crossbody_cream','strawbag_cream','minibag_black'],
 accessory:['pearl','pearl_gold','choker_velvet','choker_ruby','pendant_moon','pendant_star','scarf_silk','scarf_rose'],
 earring:['earring_pearl_drop','earring_gold_hoop','earring_crystal_tassel','earring_ruby_heart'],
 headwear:['tiara_crystal_princess','hairpin_pearl_bow'],
 hair:['longwave','ponytail','twintails','ashbob','longwave_honey','ponytail_chestnut','twintails_peach','longwave_burgundy','ashbob_milktea','ponytail_jet','twintails_mist','hair_hime','hair_wolf','hair_bun_high','hair_twinbuns','hair_halfup','hair_pixie','hair_sidebraid','hair_curls_short','hair_lowbun','hair_straight_long'],
 face:['face_sweet','face_chic','face_wink','face_glam','face_cool','face_shy','face_laugh','face_pout','face_surprised','face_sleepy','face_smirk','face_starry','face_gentle','face_kitten','face_vintage']
};
const optional=['outer','dress','shoes','bag','accessory','earring','headwear','hair','face'];
const builtInOuterDresses=new Set(['furcoat_winter','trench_set_camel','nat_sari_ruby','nat_nhat_binh','nat_kimono_sakura','nat_hanbok_peach','nat_chut_thai','sleep_robe_cream','sleep_robe_wine','sport_track_cream','sport_track_black','office_suit_beige','office_suit_charcoal','office_tweed_ivory','office_tweed_blush','viet_aodai_white','viet_aodai_crimson','viet_aodai_jade','viet_baba_emerald','viet_yem_lotus','viet_nguthan_indigo','wedding_ballgown','wedding_mermaid','wedding_satin_minimal','wedding_aodai_red','wedding_aodai_white']);
const hairWithBack=new Set(['ponytail','ponytail_chestnut','ponytail_jet','longwave','longwave_honey','longwave_burgundy','hair_hime']);
const all=['base_body','default_bob']
 .concat(Object.values(groups).flat())
 .concat(groups.dress.map(d=>d+'-under'))
 .concat([...hairWithBack].map(h=>h+'-back'));
const assets=new Map(), revisions=new WeakMap();
const spriteAlias={
 sk_aodai_sen:'aodai_sen','sk_aodai_sen-under':'aodai_sen-under',
 sk_dam_nhung:'velvet_gown_emerald','sk_dam_nhung-under':'velvet_gown_emerald-under',
 sk_somi_theu:'blouse',
 sk_blazer_kem:'blazer_cream',
 sk_dam_xoe_kem:'princess_tulle','sk_dam_xoe_kem-under':'princess_tulle-under',
 'wedding_ballgown-under':'wedding_ballgown','wedding_mermaid-under':'wedding_mermaid',
 'wedding_satin_minimal-under':'wedding_satin_minimal','wedding_aodai_red-under':'wedding_aodai_red',
 'wedding_aodai_white-under':'wedding_aodai_white'
};
function load(id){
 if(!all.includes(id))return Promise.reject(new Error('Unknown fitting sprite '+id));
 const fileId=spriteAlias[id]||id;
 if(!assets.has(fileId))assets.set(fileId,new Promise((ok,fail)=>{
  const i=new Image();i.decoding='async';
  i.onload=()=>i.naturalWidth===W&&i.naturalHeight===H?ok(i):fail(new Error('Invalid registration: '+fileId));
  i.onerror=()=>fail(new Error('Unable to load fitting sprite '+fileId));
  i.src='Assets/fitting/'+fileId+'.webp?v='+VER;
 }));
 return assets.get(fileId);
}

const INCOMPAT_LIP_FACES=new Set(['face_laugh','face_pout','face_surprised']);
const MAKEUP_PALETTES={
 lip:[
  {id:'lip_rose_tea',name:'Hồng trà sữa',hex:'#c96a6e',rgb:[201,106,110],a:0.46},
  {id:'lip_peach',name:'Cam đào tươi',hex:'#e07058',rgb:[224,112,88],a:0.46},
  {id:'lip_brick',name:'Đỏ đất trendy',hex:'#a83834',rgb:[168,56,52],a:0.54},
  {id:'lip_velvet_red',name:'Đỏ nhung',hex:'#b51d2e',rgb:[181,29,46],a:0.56},
  {id:'lip_berry',name:'Hồng mận berry',hex:'#9e2d56',rgb:[158,45,86],a:0.52},
  {id:'lip_coral',name:'Đỏ san hô',hex:'#d94646',rgb:[217,70,70],a:0.50},
  {id:'lip_nude',name:'Nude Tây ấm',hex:'#b87c68',rgb:[184,124,104],a:0.44},
  {id:'lip_wine',name:'Đỏ rượu vang',hex:'#7a182c',rgb:[122,24,44],a:0.58}
 ],
 blush:[
  {id:'blush_peach',name:'Má hồng đào',hex:'#ee8478',rgb:[238,132,120],a:0.30,style:'classic'},
  {id:'blush_baby',name:'Hồng phấn nhẹ',hex:'#f28ea8',rgb:[242,142,168],a:0.28,style:'classic'},
  {id:'blush_coral',name:'Cam san hô',hex:'#ef7c5a',rgb:[239,124,90],a:0.29,style:'classic'},
  {id:'blush_igari',name:'Say rượu ngang mũi',hex:'#e86f7c',rgb:[232,111,124],a:0.30,style:'igari'},
  {id:'blush_rosewood',name:'Hồng đất tây',hex:'#c96c6b',rgb:[201,108,107],a:0.28,style:'sculpt'},
  {id:'blush_freckles',name:'Cam + Tàn nhang',hex:'#e88262',rgb:[232,130,98],a:0.26,style:'freckles'}
 ],
 eye:[
  {id:'eye_brown',name:'Nâu tây tự nhiên',hex:'#8f5c43',rgb:[143,92,67],a:0.34,style:'lid'},
  {id:'eye_pink_shimmer',name:'Hồng nhũ Hàn',hex:'#df8498',rgb:[223,132,152],a:0.32,shimmer:'#fff0f4',style:'shimmer'},
  {id:'eye_gold_party',name:'Nhũ vàng tiệc',hex:'#c99246',rgb:[201,146,70],a:0.34,shimmer:'#fff4c8',style:'shimmer'},
  {id:'eye_peach',name:'Cam đào ngọt',hex:'#e68e6c',rgb:[230,142,108],a:0.31,style:'lid'},
  {id:'eye_smoky',name:'Khói quyến rũ',hex:'#58454f',rgb:[88,69,79],a:0.38,style:'smoky'},
  {id:'eye_aegyosal',name:'Bọng mắt nhũ',hex:'#f5cfa0',rgb:[245,207,160],a:0.30,shimmer:'#fff6df',style:'aegyosal'}
 ]
};
const makeupById={
 lip:Object.fromEntries(MAKEUP_PALETTES.lip.map(x=>[x.id,x])),
 blush:Object.fromEntries(MAKEUP_PALETTES.blush.map(x=>[x.id,x])),
 eye:Object.fromEntries(MAKEUP_PALETTES.eye.map(x=>[x.id,x]))
};
function normalizeMakeup(m){
 const x=m&&typeof m==='object'?m:{};
 return {
  lip:makeupById.lip[x.lip]?x.lip:null,
  lipGloss:!!x.lipGloss,
  blush:makeupById.blush[x.blush]?x.blush:null,
  eye:makeupById.eye[x.eye]?x.eye:null
 };
}
function normalize(o){
 const x=o&&typeof o==='object'?o:{};
 const dr=groups.dress.includes(x.dress)?x.dress:null;
 return {
  top:groups.top.includes(x.top)?x.top:'tee',
  bottom:groups.bottom.includes(x.bottom)?x.bottom:'jeans',
  outer:(groups.outer.includes(x.outer)&&!builtInOuterDresses.has(dr))?x.outer:null,
  dress:dr,
  shoes:groups.shoes.includes(x.shoes)?x.shoes:null,
  bag:groups.bag.includes(x.bag)?x.bag:null,
  accessory:groups.accessory.includes(x.accessory)?x.accessory:null,
  earring:groups.earring.includes(x.earring)?x.earring:(groups.earring.includes(x.accessory)?x.accessory:null),
  headwear:groups.headwear.includes(x.headwear)?x.headwear:(groups.headwear.includes(x.accessory)?x.accessory:null),
  hair:groups.hair.includes(x.hair)?x.hair:null,
  face:null,
  makeup:normalizeMakeup(x.makeup)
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
  ...(o.earring?[o.earring]:[]),
  ...(o.headwear?[o.headwear]:[]),
  ...(o.hair?[o.hair]:[]),
  ...(o.face?[o.face]:[])
 ];
}
function choose(o,id){
 o=normalize(o);
 const layer=Object.keys(groups).find(k=>groups[k].includes(id));
 if(!layer)return o;
 if(optional.includes(layer)){
  o[layer]=o[layer]===id?null:id;
  if(layer==='dress'&&o.dress&&builtInOuterDresses.has(o.dress))o.outer=null;
  if(layer==='outer'&&o.outer&&o.dress&&builtInOuterDresses.has(o.dress))o.outer=null;
 }else {o[layer]=id;o.dress=null}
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
  if(o.outer&&!builtInOuterDresses.has(o.dress)){
   const isH=baseOf(o.outer)==='hoodie';
   layers.push({id:o.dress+'-under',clipMode:isH?'dress_hoodie':'dress_outer',role:'garment'},{id:o.outer,role:'garment'});
  }else layers.push({id:o.dress,role:'garment'});
 }else if(!o.outer){
  layers.push({id:o.top,role:'garment'},{id:o.bottom,role:'garment'});
 }else if(baseOf(o.outer)==='hoodie'){
  layers.push({id:o.bottom,role:'garment'},{id:o.outer,role:'garment'});
 }else{
  layers.push({id:o.top,clip:[145,165,114,210],role:'garment'},{id:o.bottom,role:'garment'},{id:o.outer,role:'garment'});
 }
 if(o.shoes)layers.push({id:o.shoes,role:'shoes'});
 if(o.bag)layers.push({id:o.bag,role:'bag'});
 if(o.accessory)layers.push({id:o.accessory,role:'accessory'});
 if(o.earring)layers.push({id:o.earring,role:'earring'});
 if(o.headwear)layers.push({id:o.headwear,role:'headwear'});
 layers.push({id:hairId,role:'hair_front'});
 return layers;
}
function clipped(c,path,fn){c.save();c.beginPath();path(c);c.clip();fn();c.restore()}
function cloneCanvas(source){
 const b=document.createElement('canvas');b.width=W;b.height=H;
 const bc=b.getContext('2d');bc.imageSmoothingEnabled=true;bc.imageSmoothingQuality='high';
 bc.drawImage(source,0,0);return b;
}
const jacketCuts={blazer:{end:389,left:177,right:233},bomber:{end:418,left:165,right:241},tweed:{end:399,left:176,right:231},trench:{end:418,left:188,right:220}};
const repaired=new Map();
const nativePhotorealOuters=new Set(['blazer_navy','bomber_black','tweed_pink','trench_camel']);
function repairJacket(id,img){
 if(nativePhotorealOuters.has(id))return img;
 const bk=baseOf(spriteAlias[id]||id);if(!jacketCuts[bk])return img;
 if(repaired.has(id))return repaired.get(id);
 const b=cloneCanvas(img),c=b.getContext('2d'),{end,left,right}=jacketCuts[bk];
 clipped(c,p=>{p.moveTo(154*S,349*S);p.lineTo(left*S,349*S);p.quadraticCurveTo((left-1)*S,(end-11)*S,(left-5)*S,end*S);p.lineTo(154*S,end*S);p.closePath()},()=>{
  c.save();c.translate(311*S,0);c.scale(-1,1);c.drawImage(img,121*S,349*S,36*S,(end-349)*S,121*S,349*S,36*S,(end-349)*S);c.restore();
 });
 if(right<234)clipped(c,p=>{p.moveTo(right*S,349*S);p.lineTo(235*S,349*S);p.lineTo(235*S,end*S);p.lineTo((right+5)*S,end*S);p.quadraticCurveTo((right+1)*S,(end-12)*S,right*S,349*S);p.closePath()},()=>{
  c.save();c.translate(469*S,0);c.scale(-1,1);c.drawImage(img,234*S,349*S,20*S,(end-349)*S,234*S,349*S,20*S,(end-349)*S);c.restore();
 });
 repaired.set(id,b);return b;
}
const hems={jeans:908,trousers:941,cargopants:909};
const dressHems={aodai_sen:912,fest_tet:912,jumpsuit_ivory:914,trench_set_camel:914,overalls_denim:912,velvet_gown_emerald:938,set_spring_mint:941,set_autumn_camel:941,set_autumn_olive:909,set_winter_knit:941,nat_nhat_binh:912,nat_kimono_sakura:920,nat_hanbok_peach:900,nat_chut_thai:910,nat_sari_ruby:942,fest_newyear_gala:942,set_summer_sky:942,qipao_jade:942,fest_dirndl:942,offshoulder_rose:942,boho_tiered:942,furcoat_winter:942,princess_tulle:942,wedding_ballgown:942,wedding_mermaid:942,wedding_satin_minimal:942,wedding_aodai_red:912,wedding_aodai_white:912};
function replaceShoes(c,img,body,o){
 const base=cloneCanvas(body);
 const drKey=o.dress?(spriteAlias[o.dress]||o.dress):null;
 const hem=drKey?(dressHems[drKey]||null):hems[baseOf(o.bottom)];
 c.clearRect(0,944*S,W,50*S);c.clearRect(0,926*S,154*S,18*S);c.clearRect(246*S,926*S,W-246*S,18*S);
 c.drawImage(img,0,0);
 if(hem)c.drawImage(base,0,824*S,W,(hem-824)*S,0,824*S,W,(hem-824)*S);
}
function drawBag(c,img,body,id){
 const bkid=baseOf(id);if(bkid==='crossbody'){
  const cbCol={crossbody:['#302a28','#ad9671'],crossbody_cream:['#dfd6c7','#b8ad99'],crossbody_brown:['#784828','#c79a6b'],crossbody_wine:['#6e1e2b','#c98992'],crossbody_camel:['#8a5e34','#d4aa72'],crossbody_navy:['#1f2d47','#7f95b8']}[id]||['#302a28','#ad9671'];
  const sc=document.createElement('canvas');sc.width=W;sc.height=H;const sctx=sc.getContext('2d');
  sctx.save();sctx.lineCap='round';sctx.shadowColor='rgba(40,24,12,0.22)';sctx.shadowBlur=3.5*S;sctx.shadowOffsetX=1.5*S;sctx.shadowOffsetY=2*S;
  sctx.strokeStyle=cbCol[1];sctx.lineWidth=5.6*S;
  sctx.beginPath();sctx.moveTo(138*S,162*S);sctx.quadraticCurveTo(204*S,282*S,284*S,412*S);sctx.stroke();
  sctx.shadowColor='transparent';sctx.strokeStyle=cbCol[0];sctx.lineWidth=4.2*S;
  sctx.beginPath();sctx.moveTo(138*S,162*S);sctx.quadraticCurveTo(204*S,282*S,284*S,412*S);sctx.stroke();
  sctx.strokeStyle=cbCol[1];sctx.lineWidth=1*S;
  sctx.beginPath();sctx.moveTo(139*S,163*S);sctx.quadraticCurveTo(205*S,282*S,285*S,412*S);sctx.stroke();
  sctx.globalCompositeOperation='destination-in';sctx.drawImage(body,0,0);sctx.restore();
  c.drawImage(sc,0,0);
  c.save();c.shadowColor='rgba(40,24,12,0.18)';c.shadowBlur=4*S;c.shadowOffsetY=2*S;
  c.drawImage(img,254*S,553*S,96*S,64*S,207*S,404*S,96*S,64*S);c.restore();
  c.save();c.fillStyle=cbCol[1];c.strokeStyle=cbCol[0];c.lineWidth=1.2*S;c.beginPath();c.arc(285*S,411*S,3*S,0,Math.PI*2);c.fill();c.stroke();c.restore();
  return;
 }
 const shift={tote:[10,39],strawbag:[3,33],minibag:[13,33]}[bkid];
 c.drawImage(img,shift[0]*S,shift[1]*S);
 clipped(c,p=>{p.moveTo(309*S,498*S);p.lineTo(350*S,498*S);p.lineTo(350*S,556*S);p.lineTo(316*S,556*S);p.lineTo(316*S,539*S);p.closePath()},()=>c.drawImage(body,0,0));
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

function drawSoftRadial(c,cx,cy,rx,ry,rot,rgb,a,op){
 c.save();
 c.globalCompositeOperation=op||'multiply';
 c.translate(cx,cy);
 if(rot)c.rotate(rot);
 c.scale(rx,ry);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,`rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a.toFixed(3)})`);
 g.addColorStop(0.55,`rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(a*0.52).toFixed(3)})`);
 g.addColorStop(1,`rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
 c.fillStyle=g;
 c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.fill();
 c.restore();
}
function drawMakeup(bc,o){
 const mk=o&&o.makeup?o.makeup:null;
 if(!mk||(!mk.lip&&!mk.blush&&!mk.eye))return;
 // 1. Blush (coordinates calibrated to base_body.webp 768x2048)
 if(mk.blush&&makeupById.blush[mk.blush]){
  const bl=makeupById.blush[mk.blush];
  if(bl.style==='igari'){
   drawSoftRadial(bc,352,226,25,13,-0.08,bl.rgb,bl.a,'multiply');
   drawSoftRadial(bc,438,219,25,13,-0.08,bl.rgb,bl.a,'multiply');
   drawSoftRadial(bc,395,222,28,9,-0.08,bl.rgb,bl.a*0.72,'multiply');
  }else if(bl.style==='sculpt'){
   drawSoftRadial(bc,344,230,27,13,-0.32,bl.rgb,bl.a,'multiply');
   drawSoftRadial(bc,444,221,27,13,0.22,bl.rgb,bl.a,'multiply');
  }else{
   drawSoftRadial(bc,348,232,25,15,-0.08,bl.rgb,bl.a,'multiply');
   drawSoftRadial(bc,440,224,25,15,-0.08,bl.rgb,bl.a,'multiply');
   if(bl.style==='freckles'){
    bc.save();bc.globalCompositeOperation='multiply';
    const pts=[[339,228,1.3],[347,232,1.5],[354,226,1.2],[361,231,1.3],[386,225,1.2],[395,223,1.4],[404,224,1.2],[428,224,1.3],[437,221,1.5],[445,225,1.2],[451,219,1.3],[345,237,1.1],[441,229,1.1]];
    for(const [fx,fy,fr] of pts){
     bc.fillStyle='rgba(148,88,62,0.34)';
     bc.beginPath();bc.arc(fx,fy,fr,0,Math.PI*2);bc.fill();
    }
    bc.restore();
   }
  }
 }
 // 2. Eyeshadow & Shimmer
 if(mk.eye&&makeupById.eye[mk.eye]){
  const ey=makeupById.eye[mk.eye];
  if(ey.style==='aegyosal'){
   drawSoftRadial(bc,360,209,16,3.8,-0.06,ey.rgb,ey.a*1.15,'screen');
   drawSoftRadial(bc,431,202,16,3.8,-0.06,ey.rgb,ey.a*1.15,'screen');
   drawSoftRadial(bc,377,204,5,3.5,0,[255,248,232],0.42,'screen');
   drawSoftRadial(bc,414,197,5,3.5,0,[255,248,232],0.42,'screen');
  }else{
   drawSoftRadial(bc,358,194,20,7.5,-0.08,ey.rgb,ey.a,'multiply');
   drawSoftRadial(bc,433,187,20,7.5,-0.08,ey.rgb,ey.a,'multiply');
   if(ey.style==='smoky'){
    drawSoftRadial(bc,343,197,11,6.5,-0.2,ey.rgb,ey.a*0.85,'multiply');
    drawSoftRadial(bc,448,189,11,6.5,0.14,ey.rgb,ey.a*0.85,'multiply');
    drawSoftRadial(bc,359,208,15,3.2,-0.06,ey.rgb,ey.a*0.5,'multiply');
    drawSoftRadial(bc,432,201,15,3.2,-0.06,ey.rgb,ey.a*0.5,'multiply');
   }else if(ey.style==='shimmer'){
    drawSoftRadial(bc,360,196,11,4.5,-0.06,[255,244,234],0.42,'screen');
    drawSoftRadial(bc,432,189,11,4.5,-0.06,[255,244,234],0.42,'screen');
    drawSoftRadial(bc,360,209,13,3.2,-0.06,[255,242,232],0.34,'screen');
    drawSoftRadial(bc,432,202,13,3.2,-0.06,[255,242,232],0.34,'screen');
   }
  }
 }
 // 3. Lipstick (skipped if face is an open-mouth/pout layout)
 if(mk.lip&&makeupById.lip[mk.lip]&&!INCOMPAT_LIP_FACES.has(o.face)){
  const lp=makeupById.lip[mk.lip];
  const traceLips=c=>{
   c.beginPath();
   c.moveTo(377,261.5);
   c.quadraticCurveTo(386,259,394.5,259);
   c.quadraticCurveTo(398.5,260,402,260.5);
   c.quadraticCurveTo(406,259.5,410,258);
   c.quadraticCurveTo(419,257.5,427,256.5);
   c.quadraticCurveTo(420,271,404,275);
   c.quadraticCurveTo(388,273.5,377,261.5);
   c.closePath();
  };
  bc.save();
  traceLips(bc);
  bc.clip();
  // Soft inner-to-outer gradient tint (Korean natural gradient lip)
  bc.globalCompositeOperation='multiply';
  const g1=bc.createRadialGradient(402,264,2,402,265,29);
  g1.addColorStop(0,`rgba(${lp.rgb[0]},${lp.rgb[1]},${lp.rgb[2]},${(lp.a*0.85).toFixed(3)})`);
  g1.addColorStop(0.72,`rgba(${lp.rgb[0]},${lp.rgb[1]},${lp.rgb[2]},${(lp.a*0.62).toFixed(3)})`);
  g1.addColorStop(1,`rgba(${lp.rgb[0]},${lp.rgb[1]},${lp.rgb[2]},${(lp.a*0.18).toFixed(3)})`);
  bc.fillStyle=g1;
  bc.fillRect(370,253,65,26);
  // Subtle true-hue veil so deeper reds/berries stay vibrant
  bc.globalCompositeOperation='source-over';
  const g2=bc.createRadialGradient(402,264,2,402,265,28);
  g2.addColorStop(0,`rgba(${lp.rgb[0]},${lp.rgb[1]},${lp.rgb[2]},${(lp.a*0.42).toFixed(3)})`);
  g2.addColorStop(0.75,`rgba(${lp.rgb[0]},${lp.rgb[1]},${lp.rgb[2]},${(lp.a*0.28).toFixed(3)})`);
  g2.addColorStop(1,`rgba(${lp.rgb[0]},${lp.rgb[1]},${lp.rgb[2]},0)`);
  bc.fillStyle=g2;
  bc.fillRect(370,253,65,26);
  // Optional Glossy Finish
  if(mk.lipGloss){
   drawSoftRadial(bc,403,270,13,3.2,-0.08,[255,248,246],0.52,'screen');
   drawSoftRadial(bc,394,259.5,5.5,1.8,-0.08,[255,248,246],0.34,'screen');
   drawSoftRadial(bc,410,258.5,5.5,1.8,-0.08,[255,248,246],0.34,'screen');
  }
  bc.restore();
 }
}
async function draw(canvas,outfit,opts={}){
 const current=(revisions.get(canvas)||0)+1;revisions.set(canvas,current);
 const o=normalize(outfit),layers=plan(o),imgs=await Promise.all(layers.map(l=>load(l.id)));
 if(revisions.get(canvas)!==current)return false;
 canvas.width=W;canvas.height=H;const c=canvas.getContext('2d');
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 const b=document.createElement('canvas');b.width=W;b.height=H;const bc=b.getContext('2d');
 bc.imageSmoothingEnabled=true;bc.imageSmoothingQuality='high';
 const byRole={}, byId=new Map(layers.map((l,i)=>[l.id,imgs[i]]));
 layers.forEach((l,i)=>{if(!byRole[l.role])byRole[l.role]=[];byRole[l.role].push({l,img:imgs[i]})});
 // 1. Hair back layer (behind neck, shoulders & high collars)
 if(byRole.hair_back)byRole.hair_back.forEach(x=>bc.drawImage(x.img,0,0));
 // 2. Clean hairless base body + optional custom photorealistic face
 if(byRole.base)byRole.base.forEach(x=>bc.drawImage(x.img,0,0));
 if(byRole.face)byRole.face.forEach(x=>bc.drawImage(x.img,0,0));
 drawMakeup(bc,o);
 // 3. Headless, hairless clothing layers (bottom -> top/dress -> outer)
 if(byRole.garment)byRole.garment.forEach(({l,img})=>{
  bc.save();
  if(l.clip){bc.beginPath();bc.rect(l.clip[0]*S,l.clip[1]*S,l.clip[2]*S,l.clip[3]*S);bc.clip()}
  else if(l.clipMode==='dress_hoodie'){bc.beginPath();bc.rect(0,355*S,W,H-355*S);bc.clip()}
  else if(l.clipMode==='dress_outer'){bc.beginPath();bc.rect(144*S,165*S,112*S,210*S);bc.rect(105*S,375*S,180*S,165*S);bc.rect(0,540*S,W,H-540*S);bc.clip()}
  bc.drawImage(repairJacket(l.id,img),0,0);bc.restore();
 });
 const body=cloneCanvas(b);
 // 4. Shoes & bags
 if(o.shoes)replaceShoes(bc,byId.get(o.shoes),body,o);
 if(o.bag)drawBag(bc,byId.get(o.bag),body,o.bag);
 // 5. Pearl necklace (sits naturally on base_body's bare neck, behind hair_front)
 if(o.accessory&&byId.has(o.accessory))bc.drawImage(byId.get(o.accessory),0,0);
 // 6. Hair front layer & head/face accessories
 if(byRole.hair_front)byRole.hair_front.forEach(x=>bc.drawImage(x.img,0,0));
 if(o.earring&&byId.has(o.earring))bc.drawImage(byId.get(o.earring),0,0);
 if(o.headwear&&byId.has(o.headwear))bc.drawImage(byId.get(o.headwear),0,0);
 const sc=opts&&opts.bodyShape&&BODY_SCALE[opts.bodyShape]?BODY_SCALE[opts.bodyShape]:[1,1];
 const sh=c.createRadialGradient(200*S,978*S,4*S,200*S,978*S,87*S*sc[0]);sh.addColorStop(0,'rgba(47,28,35,.22)');sh.addColorStop(1,'rgba(47,28,35,0)');
 c.save();c.translate(0,978*S);c.scale(1,.16);c.translate(0,-978*S);c.fillStyle=sh;c.fillRect(106*S,885*S,188*S,186*S);c.restore();
 c.save();c.translate(200*S,978*S);c.scale(sc[0],sc[1]);c.translate(-200*S,-978*S);c.drawImage(b,0,0);c.restore();
 canvas.dataset.layers=layers.map(l=>l.id).join(',');
 if(window.LiveRig&&canvas&&canvas.id==='model')window.LiveRig.updateSource(canvas);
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
window.Fitting={W,H,S,groups,all,builtInOuterDresses,MAKEUP_PALETTES,INCOMPAT_LIP_FACES,normalize,choose,wearing,plan,draw,fitCheck,preloadIds,preload:()=>Promise.all(all.map(load))};
})();
