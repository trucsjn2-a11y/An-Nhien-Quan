(()=>{'use strict';
const {items,names,levels,bodyTypes,spendingTiers,decorCatalog,homes,personalItems,relationships,occasions,weatherList,dailyEvents,npcDialogues,weeklyTrends=[],seasons=[]}=window.FASHION,$=id=>document.getElementById(id),byId=id=>items.find(p=>p.id===id),asset=id=>'Assets/clothes/'+id+'.webp?v='+(window.APP_VERSION||'6.0.7'),KEY='an-nhien-market-v01',fmt=n=>Math.round(n*1000).toLocaleString('vi-VN')+'đ';
const V_IMG='?v='+(window.APP_VERSION||'6.0.7');
const fresh=()=>({day:1,cash:1600,rep:0,level:0,phase:'prep',stock:Object.fromEntries(items.map(p=>[p.id,['pink','linen','hoodie'].includes(p.id)?2:['tee','jeans','trousers','skirt','floral'].includes(p.id)?1:0])),prices:Object.fromEntries(items.map(p=>[p.id,p.price])),display:['tee','pink','linen','hoodie'],visitors:0,revenue:0,sold:0,costSold:0,spent:0,history:[],customer:null,outfit:{top:'tee',bottom:'jeans',outer:null,dress:null},wardrobeSynced:true,weather:0,closed:false});
function validSave(s){return s&&Number.isInteger(s.day)&&s.day>=1&&Number.isFinite(s.cash)&&s.cash>=0&&Number.isInteger(s.level)&&s.level>=0&&s.level<levels.length&&['prep','open','closed'].includes(s.phase)&&items.every(p=>Number.isInteger(s.stock?.[p.id])&&s.stock[p.id]>=0&&Number.isFinite(s.prices?.[p.id])&&(p.layer==='hair'||p.layer==='face'||s.prices[p.id]>0))&&Array.isArray(s.display)&&s.display.every(id=>byId(id))&&s.display.length<=items.length&&Array.isArray(s.history)&&Number.isInteger(s.visitors)&&Number.isFinite(s.rep)&&Number.isFinite(s.revenue)&&Number.isFinite(s.sold)&&Number.isFinite(s.costSold)&&Number.isFinite(s.spent)&&s.outfit&&(!s.customer||names.includes(s.customer.name)&&Number.isFinite(s.customer.budget)&&Array.isArray(s.customer.tried));}
function sanitizeSave(s){if(!s||typeof s!=='object')return null;s.day=Number.isFinite(Number(s.day))?Math.max(1,Math.floor(Number(s.day))):1;s.cash=Number.isFinite(Number(s.cash))?Math.max(0,Math.round(Number(s.cash))):1600;s.level=Number.isFinite(Number(s.level))?Math.max(0,Math.min(levels.length-1,Math.floor(Number(s.level)))):0;if(!['prep','open','closed'].includes(s.phase))s.phase='prep';s.visitors=Number.isFinite(Number(s.visitors))?Math.max(0,Math.floor(Number(s.visitors))):0;s.rep=Number.isFinite(Number(s.rep))?Math.max(0,Number(s.rep)):0;s.revenue=Number.isFinite(Number(s.revenue))?Math.max(0,Number(s.revenue)):0;s.sold=Number.isFinite(Number(s.sold))?Math.max(0,Math.floor(Number(s.sold))):0;s.costSold=Number.isFinite(Number(s.costSold))?Math.max(0,Number(s.costSold)):0;s.spent=Number.isFinite(Number(s.spent))?Math.max(0,Number(s.spent)):0;s.stock=(s.stock&&typeof s.stock==='object')?s.stock:{};s.prices=(s.prices&&typeof s.prices==='object')?s.prices:{};for(const p of items){if(!Number.isInteger(s.stock[p.id])||s.stock[p.id]<0)s.stock[p.id]=Math.max(0,Math.floor(Number(s.stock[p.id])||0));if(!Number.isFinite(s.prices[p.id])||(p.layer!=='hair'&&p.layer!=='face'&&s.prices[p.id]<=0))s.prices[p.id]=p.price;}s.display=Array.isArray(s.display)?s.display.filter(id=>byId(id)).slice(0,items.length):[];if(!Array.isArray(s.history))s.history=[];if(!s.outfit||typeof s.outfit!=='object')s.outfit={top:'tee',bottom:'jeans',outer:null,dress:null};if(s.customer&&(!names.includes(s.customer.name)||!Number.isFinite(s.customer.budget)||!Array.isArray(s.customer.tried)))s.customer=null;return s;}let state=fresh();try{let s=sanitizeSave(JSON.parse(localStorage.getItem(KEY)));if(s&&validSave(s))state=s}catch{}
state.outfit=Fitting.normalize(state.outfit);delete state.lookId;
const DEFAULT_DECOR={sign:'sign_wood',lighting:'light_warm',backdrop:'bg_basic',prop:'prop_none',layout:'lay_classic'};
const DEFAULT_OWNED=['sign_wood','light_warm','bg_basic','prop_none','lay_classic'];
function ensureDecorState(s){
 if(!Array.isArray(s.decorOwned))s.decorOwned=[...DEFAULT_OWNED];
 for(const id of DEFAULT_OWNED)if(!s.decorOwned.includes(id))s.decorOwned.push(id);
 s.decor={...DEFAULT_DECOR,...(s.decor||{})};if(!decorCatalog.some(d=>d.id===s.decor.sign))s.decor.sign='sign_wood';if(typeof s.signText!=='string')s.signText='';if(typeof s.signSub!=='string')s.signSub='';
 delete s.mannequins;
}
ensureDecorState(state);
function syncRacksWithStock(){try{if(window.IsoShop&&typeof window.IsoShop.ensureRackStorage==='function'){window.IsoShop.ensureRackStorage(true);return;}}catch{}if(Array.isArray(state.display))state.display=state.display.filter(id=>(state.stock[id]||0)>0);}
function ensureLifeState(s){
 if(!s.life||typeof s.life!=='object')s.life={};
 const L=s.life;
 if(!Number.isFinite(L.energy))L.energy=85;
 if(!Number.isFinite(L.mood))L.mood=80;
 L.energy=Math.max(0,Math.min(100,Math.round(L.energy)));
 L.mood=Math.max(0,Math.min(100,Math.round(L.mood)));
 if(!L.homeId||!homes.some(h=>h.id===L.homeId))L.homeId='home_room';
 if(!Array.isArray(L.homesOwned))L.homesOwned=['home_room'];
 if(!L.homesOwned.includes('home_room'))L.homesOwned.push('home_room');
 if(!Array.isArray(L.ownedItems))L.ownedItems=[];
 if(!L.rel||typeof L.rel!=='object')L.rel={};
 for(const r of relationships){if(!Number.isFinite(L.rel[r.id]))L.rel[r.id]=r.id==='tran'?15:10}
 if(!Array.isArray(L.talkedToday))L.talkedToday=[];
 if(typeof L.restedToday!=='boolean')L.restedToday=false;
 if(!L.homeDecor||typeof L.homeDecor!=='object'){
  L.homeDecor={inventory:{plant:1,rug:1},items:[{uid:'hd_init_1',type:'rug',gx:2,gy:2,flip:false},{uid:'hd_init_2',type:'plant',gx:0,gy:4,flip:false}],pettedCatToday:false};
 }
 if(!L.homeDecor.inventory||typeof L.homeDecor.inventory!=='object')L.homeDecor.inventory={};
 if(!Array.isArray(L.homeDecor.items))L.homeDecor.items=[];
 if(typeof L.homeDecor.pettedCatToday!=='boolean')L.homeDecor.pettedCatToday=false;
 return L;
}
ensureLifeState(state);

function ensureDailyActivities(s){
 const L=ensureLifeState(s||state);
 const d=(s||state).day||1;
 if(!L.daily||typeof L.daily!=='object'||L.daily.day!==d){
  L.daily={
   day:d,
   lottery:{tickets:[],drawn:false,winNum:null,prize:0,summary:''},
   blindBox:{done:false,result:''},
   thrift:{done:false,pickedIdx:-1,result:''},
   fortune:{done:false,id:'',title:'',desc:'',color:'',bonusType:''},
   importDiscount:0
  };
 }
 const da=L.daily;
 if(!da.lottery)da.lottery={tickets:[],drawn:false,winNum:null,prize:0,summary:''};
 if(!Array.isArray(da.lottery.tickets))da.lottery.tickets=[];
 if(!da.blindBox)da.blindBox={done:false,result:''};
 if(!da.thrift)da.thrift={done:false,pickedIdx:-1,result:''};
 if(!da.fortune)da.fortune={done:false,id:'',title:'',desc:'',color:'',bonusType:''};
 if(!Number.isFinite(da.importDiscount))da.importDiscount=0;
 return da;
}
function pad2(n){return String(Math.max(0,Math.min(99,Math.floor(n)))).padStart(2,'0')}
function drawDailyLottery(isAuto){
 const da=ensureDailyActivities(state),lot=da.lottery;
 if(lot.drawn||!lot.tickets.length)return false;
 const win=Math.floor(Math.random()*100);
 const revWin=(win%10)*10+Math.floor(win/10);
 let totalPrize=0,bestNote='Chưa trúng lần này, chúc bạn may mắn ngày mai!';
 let moodAdd=0,repAdd=0;
 const hits=[];
 for(const tk of lot.tickets){
  if(tk===win){totalPrize+=1800;moodAdd+=25;repAdd+=3;hits.push('Số '+pad2(tk)+' trúng Độc Đắc (+1.800.000đ)');}
  else if(tk===revWin&&win!==revWin){totalPrize+=220;moodAdd+=12;hits.push('Số '+pad2(tk)+' trúng Giải Phụ đảo số (+220.000đ)');}
  else if(tk%10===win%10){totalPrize+=60;moodAdd+=6;hits.push('Số '+pad2(tk)+' trúng Giải Khuyến Khích (+60.000đ)');}
 }
 lot.drawn=true;lot.winNum=win;lot.prize=totalPrize;
 if(totalPrize>0){
  state.cash+=totalPrize;
  const L=ensureLifeState(state);
  L.mood=Math.min(100,L.mood+Math.min(35,moodAdd));
  if(repAdd)state.rep+=repAdd;
  lot.summary='Kết quả 16:30: số '+pad2(win)+' · '+hits.join('; ');
  sfx('levelUp');popCash('+'+fmt(totalPrize)+' Vé số');
  toast('Xổ số 16:30 ra số '+pad2(win)+'! Bạn trúng tổng '+fmt(totalPrize)+'!');
 }else{
  lot.summary='Kết quả 16:30: số '+pad2(win)+' · '+bestNote;
  if(!isAuto)sfx('tap');
  toast('Xổ số 16:30 ra số '+pad2(win)+' — chưa trúng, hẹn ngày mai nhé!');
 }
 save();renderTop();if(tab==='life')renderLife();
 if(window._activeDailyModalKind==='lottery'&&document.getElementById('dailyActModal')&&!document.getElementById('dailyActModal').hidden){
  openDailyActivityModal('lottery');
 }
 return true;
}
window._activeDailyModalKind=null;
function closeDailyActivityModal(){
 const m=document.getElementById('dailyActModal');
 if(m)m.hidden=true;
 window._activeDailyModalKind=null;
}
if(!window._daEscBound){
 window._daEscBound=true;
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&window._activeDailyModalKind){sfx('tap');closeDailyActivityModal();}
 });
}
function openDailyActivityModal(kind){
 const L=ensureLifeState(state),da=ensureDailyActivities(state);
 window._activeDailyModalKind=kind;
 let m=document.getElementById('dailyActModal');
 if(!m){
  m=document.createElement('div');
  m.id='dailyActModal';
  m.className='modal da-modal';
  m.hidden=true;
  m.onclick=(e)=>{if(e.target===m){sfx('tap');closeDailyActivityModal();}};
  document.body.appendChild(m);
 }
 let meta={name:'',role:'',loc:'',img:'',greet:'',tag:'',bodyHtml:''};
 if(kind==='lottery'){
  const lot=da.lottery;
  const curMin=state.shopMinutes||510;
  const canDrawNow=!lot.drawn&&lot.tickets.length>0&&(curMin>=990||state.phase==='closed');
  const canBuyLot=!lot.drawn&&lot.tickets.length<3&&curMin<990&&state.phase!=='closed';
  const lotTicketsHtml=lot.tickets.length
   ?'<div class="da-ticket-list">'+lot.tickets.map(n=>'<span class="da-ticket-pill">Vé #'+pad2(n)+'</span>').join('')+'</div>'
   :'<p class="da-muted">Chưa mua vé nào hôm nay (tối đa 3 tờ, 10.000đ/tờ).</p>';
  const lotStatus=lot.drawn
   ?'<div class="da-result '+(lot.prize>0?'win':'')+'">'+lot.summary+'</div>'
   :(lot.tickets.length
     ?'<p class="da-muted">'+(canDrawNow?'Đã đến giờ xổ số! Bấm Dò số ngay để xem kết quả.':(lot.tickets.length>=3?'Đã mua đủ 3 tờ hôm nay. Tự động dò kết quả lúc 16:30 hoặc khi đóng cửa tiệm.':'Tự động dò kết quả lúc 16:30 trong ca bán hoặc khi đóng cửa tiệm.'))+'</p>'
     :(!canBuyLot?'<p class="da-muted">Đã qua giờ bán vé trước 16:30 (hoặc tiệm đã đóng cửa) — quay lại mua vé vào sáng mai nhé!</p>':''));
  meta={
   name:'Cô Ba Vé Số',
   role:'Vé số kiến thiết · Quán cà phê góc phố',
   img:'Assets/iso/chibi_vendor_lottery.webp'+V_IMG,
   greet:'Vé số kiến thiết chiều 16:30 xổ đây cô chủ ơi! Trúng đuôi +60k, đảo số +220k, Độc Đắc +1.800k luôn đó.',
   tag:lot.tickets.length+'/3 tờ',
   bodyHtml:
    lotTicketsHtml+lotStatus+
    '<div class="da-lot-row">'+
     '<input id="daLotInput" class="tool-search da-lot-input" type="text" inputmode="numeric" maxlength="2" placeholder="00–99" '+(!canBuyLot?'disabled':'')+'>'+
     '<button type="button" class="soft" id="daLotRand" '+(!canBuyLot?'disabled':'')+'>Ngẫu nhiên</button>'+
     '<button type="button" class="primary" id="daLotBuy" '+(!canBuyLot?'disabled':'')+'>Mua 10k</button>'+
    '</div>'+
    (canDrawNow?'<button type="button" class="primary da-full-btn" id="daLotDrawNow">Dò số 16:30 ngay</button>':'')
  };
 }else if(kind==='blindbox'){
  const bb=da.blindBox;
  meta={
   name:'Bé My Túi Mù',
   role:'Quầy Blind Box · Trung tâm thương mại',
   img:'Assets/iso/chibi_vendor_blindbox.webp'+V_IMG,
   greet:'Chào chị An Nhiên! Túi mù hôm nay có phụ kiện, túi xách, đồ Hot Trend hoặc phiếu giảm giá nhập sỉ -15% cực hời luôn nha.',
   tag:bb.done?'Đã mở hôm nay':'90.000đ / ngày',
   bodyHtml:bb.done
    ?'<div class="da-result win">'+bb.result+'</div>'
    :'<button type="button" class="primary da-full-btn" id="daBlindBoxBtn">Bóc túi mù ngay (90.000đ)</button>'
  };
 }else if(kind==='thrift'){
  const th=da.thrift;
  meta={
   name:'Chị Lan Hàng Si',
   role:'Sạp thanh lý kiện hàng · Chợ đầu mối',
   img:'Assets/iso/chibi_vendor_thrift.webp'+V_IMG,
   greet:'Sáng nay mới khui 3 kiện hàng Si tuyển cực đẹp! Chọn 1 thùng để săn đồ Hot Trend, Lễ hội hoặc combo 2 món về kho bán lời.',
   tag:th.done?'Đã săn hôm nay':'50k · 10 NL',
   bodyHtml:th.done
    ?'<div class="da-result win">'+th.result+'</div>'
    :'<div class="da-crates">'+['Thùng A','Thùng B','Thùng C'].map((lb,i)=>'<button type="button" class="soft da-crate-btn" data-crate="'+i+'"><b>'+lb+'</b><small>Chọn khui</small></button>').join('')+'</div>'
  };
 }else{
  const ft=da.fortune;
  meta={
   name:'Thầy Minh Gieo Quẻ',
   role:'Góc gieo quẻ đầu ngày · Công viên xanh',
   img:'Assets/iso/chibi_vendor_fortune.webp'+V_IMG,
   greet:'Hữu duyên gặp cô chủ An Nhiên! Gieo một quẻ miễn phí đầu ngày để xem màu sắc may mắn và vận buôn bán hôm nay nhé.',
   tag:ft.done?'Đã gieo hôm nay':'Miễn phí',
   bodyHtml:ft.done
    ?'<div class="da-result win"><b>'+ft.title+'</b><br>'+ft.desc+'</div>'
    :'<button type="button" class="primary da-full-btn" id="daFortuneBtn">Lắc ống xăm gieo quẻ (Miễn phí)</button>'
  };
 }
 m.innerHTML=
  '<div class="da-modal-box">'+
   '<div class="da-vendor-head">'+
    '<img class="da-vendor-avatar" src="'+meta.img+'" alt="'+meta.name+'" draggable="false">'+
    '<div class="da-vendor-meta"><small>'+meta.role+'</small><h3>'+meta.name+'</h3><span class="da-tag">'+meta.tag+'</span></div>'+
    '<button type="button" class="soft da-close-btn" id="daModalClose" aria-label="Đóng">Đóng</button>'+
   '</div>'+
   '<div class="da-speech-box">'+meta.greet+'</div>'+
   '<div class="da-modal-body">'+meta.bodyHtml+'</div>'+
  '</div>';
 m.hidden=false;

 const closeBtn=document.getElementById('daModalClose');
 if(closeBtn)closeBtn.onclick=()=>{sfx('tap');closeDailyActivityModal();};

 if(kind==='lottery'){
  const lot=da.lottery;
  if($('daLotRand'))$('daLotRand').onclick=()=>{
   const inp=$('daLotInput');if(inp){inp.value=pad2(Math.floor(Math.random()*100));sfx('tap');}
  };
  if($('daLotBuy'))$('daLotBuy').onclick=()=>{
   if(lot.drawn||lot.tickets.length>=3)return;
   const reserve=state.phase==='prep'?shopRent():0;
   if(10>state.cash-reserve){sfx('error');toast(reserve>0?'Không đủ tiền mua vé (cần giữ '+fmt(reserve)+' phí mặt bằng).':'Không đủ tiền mua vé số (10.000đ).');return;}
   const inp=$('daLotInput');
   const raw=(inp?inp.value:'').trim();
   const num=/^\d{1,2}$/.test(raw)?Number(raw):Math.floor(Math.random()*100);
   state.cash-=10;state.spent+=10;
   lot.tickets.push(num);
   sfx('buy');save();renderTop();if(tab==='life')renderLife();
   openDailyActivityModal('lottery');
   toast('Đã mua vé số đuôi '+pad2(num)+' (10.000đ). Chờ 16:30 dò số nhé!');
  };
  if($('daLotDrawNow'))$('daLotDrawNow').onclick=()=>drawDailyLottery(false);
 }else if(kind==='blindbox'){
  const bb=da.blindBox;
  if($('daBlindBoxBtn'))$('daBlindBoxBtn').onclick=()=>{
   if(bb.done)return;
   const reserve=state.phase==='prep'?shopRent():0;
   if(90>state.cash-reserve){sfx('error');toast(reserve>0?'Không đủ tiền (cần giữ '+fmt(reserve)+' phí mặt bằng).':'Không đủ tiền mở túi mù (90.000đ).');return;}
   state.cash-=90;state.spent+=90;
   const roll=Math.random();
   let msg='';
   if(roll<0.25){
    da.importDiscount=0.15;
    msg='Trúng Phiếu giảm giá nhập sỉ -15% áp dụng toàn bộ Chợ sỉ hôm nay!';
    sfx('levelUp');
   }else if(roll<0.45){
    const pool=sellableItems.filter(p=>isTrendItem(p)||p.price>=320);
    const pick=pool[Math.floor(Math.random()*pool.length)]||sellableItems[0];
    state.stock[pick.id]=(state.stock[pick.id]||0)+1;markUnlocked(pick.id);
    L.mood=Math.min(100,L.mood+10);
    msg='Trúng lớn: +1 '+pick.name+' (giá bán '+fmt(state.prices[pick.id])+') đưa vào kho & +10 Tâm trạng!';
    sfx('levelUp');
   }else{
    const pool=sellableItems.filter(p=>['accessory','earring','headwear','bag','shoes'].includes(p.layer));
    const pick=pool[Math.floor(Math.random()*pool.length)]||sellableItems[0];
    state.stock[pick.id]=(state.stock[pick.id]||0)+1;markUnlocked(pick.id);
    msg='Mở ra: +1 '+pick.name+' (giá bán '+fmt(state.prices[pick.id])+') đã đưa vào kho!';
    sfx('buy');
   }
   bb.done=true;bb.result=msg;
   save();renderTop();if(tab==='life')renderLife();
   openDailyActivityModal('blindbox');
   toast(msg);
  };
 }else if(kind==='thrift'){
  const th=da.thrift;
  m.querySelectorAll('[data-crate]').forEach(btn=>btn.onclick=()=>{
   if(th.done)return;
   const reserve=state.phase==='prep'?shopRent():0;
   if(50>state.cash-reserve){sfx('error');toast(reserve>0?'Không đủ tiền (cần giữ '+fmt(reserve)+' phí mặt bằng).':'Không đủ tiền săn hàng Si (50.000đ).');return;}
   if(L.energy<10){sfx('error');toast('Cần ít nhất 10 Năng lượng để đi săn hàng Si.');return;}
   state.cash-=50;state.spent+=50;L.energy=Math.max(0,L.energy-10);
   const idx=Number(btn.dataset.crate)||0;
   const crateName=['Thùng A','Thùng B','Thùng C'][idx]||'Thùng đồ';
   const roll=Math.random();
   let msg='';
   if(roll<0.35){
    const pool=sellableItems.filter(p=>isTrendItem(p)||p.festival);
    const pick=pool[Math.floor(Math.random()*pool.length)]||sellableItems[0];
    state.stock[pick.id]=(state.stock[pick.id]||0)+1;markUnlocked(pick.id);
    msg=crateName+': Đào trúng hàng hiếm +1 '+pick.name+' ('+fmt(state.prices[pick.id])+') đưa vào kho!';
    sfx('levelUp');
   }else if(roll<0.80){
    const pool=sellableItems.filter(p=>['dress','outer','top','bottom'].includes(p.layer));
    const pick=pool[Math.floor(Math.random()*pool.length)]||sellableItems[0];
    state.stock[pick.id]=(state.stock[pick.id]||0)+1;markUnlocked(pick.id);
    msg=crateName+': Nhặt được +1 '+pick.name+' ('+fmt(state.prices[pick.id])+') đưa vào kho!';
    sfx('buy');
   }else{
    const pool=sellableItems.filter(p=>['top','bottom','accessory','earring','headwear'].includes(p.layer));
    const p1=pool[Math.floor(Math.random()*pool.length)]||sellableItems[0];
    const p2=pool[Math.floor(Math.random()*pool.length)]||sellableItems[1]||p1;
    state.stock[p1.id]=(state.stock[p1.id]||0)+1;markUnlocked(p1.id);
    state.stock[p2.id]=(state.stock[p2.id]||0)+1;markUnlocked(p2.id);
    L.mood=Math.min(100,L.mood+8);
    msg=crateName+': Hời kép +1 '+p1.name+' & +1 '+p2.name+' vào kho (+8 Tâm trạng)!';
    sfx('levelUp');
   }
   th.done=true;th.pickedIdx=idx;th.result=msg;
   save();renderTop();if(tab==='life')renderLife();
   openDailyActivityModal('thrift');
   toast(msg);
  });
 }else{
  const ft=da.fortune;
  if($('daFortuneBtn'))$('daFortuneBtn').onclick=()=>{
   if(ft.done)return;
   const luckyColors=['Đỏ','Kem','Đen','Hồng','Xanh','Trắng'];
   const cPick=luckyColors[Math.floor(Math.random()*luckyColors.length)];
   const pool=[
    {id:'lucky_color',title:'Quẻ Sắc Màu: '+cPick,desc:'Mặc hoặc trưng bày đồ màu '+cPick+' hôm nay tăng +8% ngân sách khách & +5 thiện cảm.',color:cPick,bonusType:'lucky_color'},
    {id:'easy_cust',title:'Quẻ Khách Dễ Tính',desc:'Khách ghé tiệm hôm nay vui vẻ hơn: +6% ngân sách & +8 điểm thiện cảm khi tư vấn.',color:'',bonusType:'easy_cust'},
    {id:'busy_day',title:'Quẻ Đắt Hàng',desc:'Lộc buôn bán rực rỡ: thêm +2 lượt khách ghé tiệm hôm nay.',color:'',bonusType:'busy_day'},
    {id:'peace_day',title:'Quẻ Bình An',desc:'Tinh thần thư thái: hồi ngay +15% Tâm trạng và +10% Năng lượng.',color:'',bonusType:'peace_day'}
   ];
   const pick=pool[Math.floor(Math.random()*pool.length)];
   Object.assign(ft,{done:true},pick);
   if(pick.bonusType==='peace_day'){
    L.mood=Math.min(100,L.mood+15);
    L.energy=Math.min(100,L.energy+10);
   }
   sfx('heart');save();renderTop();if(tab==='life')renderLife();
   openDailyActivityModal('fortune');
   toast('Đã gieo được '+pick.title+'!');
  };
 }
}

const isPersonal=p=>!!p&&(p.layer==='hair'||p.layer==='face');
const sellableItems=items.filter(p=>!isPersonal(p));
if((state.priceScaleVer||0)<2){for(const p of sellableItems)state.prices[p.id]=p.price;state.priceScaleVer=2;}
const curWeather=()=>weatherList[state.weather%weatherList.length]||weatherList[0];
const curEvent=()=>dailyEvents.find(e=>e.id===state.eventId)||dailyEvents[0];
function defaultQuests(){
 return [
  {id:'sell',label:'Bán 2 món hàng hôm nay',goal:2,prog:0,rewardCash:80,rewardRep:1,claimed:false},
  {id:'style',label:'Chốt 1 đơn đúng gu khách',goal:1,prog:0,rewardCash:90,rewardRep:1,claimed:false},
  {id:'social',label:'Trò chuyện / tặng quà 1 người quen',goal:1,prog:0,rewardCash:60,rewardRep:1,claimed:false}
 ];
}
function curTrend(day=state.day){
 if(!weeklyTrends.length)return {id:'none',icon:'',name:'Phong cách tự do',styles:[],layers:[],bonus:0,desc:'Tự do phối đồ.'};
 return weeklyTrends[Math.floor(Math.max(0,(day||1)-1)/4)%weeklyTrends.length];
}
function trendDaysLeft(day=state.day){return 4-(Math.max(0,(day||1)-1)%4);}
function curSeason(day=state.day){
 if(!seasons.length)return {id:'Xuân',icon:'',name:'Mùa Xuân',desc:''};
 return seasons[Math.floor(Math.max(0,(day||1)-1)/7)%seasons.length];
}
function seasonIcon(){return ''}
function isSeasonItem(p,day=state.day){return !!(p&&p.season&&p.season===curSeason(day).id)}
function isTrendItem(p,day=state.day){
 if(!p||isPersonal(p))return false;
 const tr=curTrend(day);
 return tr.styles.includes(p.style)||tr.layers.includes(p.layer);
}
const festivalCalendar=[
 {id:'tet',name:'Hội chợ Tết',festival:'Tết',itemId:'fest_tet',budget:0.20,visitors:2,style:'Thanh lịch'},
 {id:'valentine',name:'Đêm Valentine',festival:'Valentine',itemId:'fest_valentine',budget:0.18,visitors:2,style:'Nữ tính'},
 {id:'spring_garden',name:'Lễ Hội Hoa Xuân',festival:'Lễ hội Hoa',itemId:'fest_spring_garden',budget:0.19,visitors:2,style:'Nữ tính'},
 {id:'summerfest',name:'Lễ Hội Biển Hè',festival:'Lễ Hội Hè',itemId:'fest_summerfest',budget:0.18,visitors:2,style:'Đường phố'},
 {id:'trungthu',name:'Đêm Trung Thu',festival:'Trung Thu',itemId:'fest_trungthu',budget:0.20,visitors:2,style:'Nữ tính'},
 {id:'autumn_dirndl',name:'Lễ Hội Mùa Thu',festival:'Lễ hội Thu',itemId:'fest_dirndl',budget:0.19,visitors:2,style:'Nữ tính'},
 {id:'halloween',name:'Đêm Halloween',festival:'Halloween',itemId:'fest_halloween',budget:0.20,visitors:2,style:'Đường phố'},
 {id:'noel',name:'Đêm Giáng Sinh',festival:'Noel',itemId:'fest_noel',budget:0.22,visitors:2,style:'Nữ tính'},
 {id:'newyear_gala',name:'Đêm Gala Giao Thừa',festival:'Giao Thừa',itemId:'fest_newyear_gala',budget:0.24,visitors:3,style:'Thanh lịch'}
];
function curFestivalDay(day=state.day){
 const d=Math.max(1,Number(day)||1);
 if(d%5!==0)return null;
 return festivalCalendar[(Math.floor(d/5)-1)%festivalCalendar.length];
}
function nextFestivalInfo(day=state.day){
 const d=Math.max(1,Number(day)||1);
 const rem=5-(d%5);
 const nextDayNum=d+(d%5===0?5:rem);
 const f=festivalCalendar[(Math.floor(nextDayNum/5)-1)%festivalCalendar.length];
 return {festival:f,daysLeft:d%5===0?0:rem};
}
function createVipOrder(day=1,level=0){
 const fest=curFestivalDay(day);
 const mult=levels[Math.min(level,levels.length-1)]?.budgetMult||1;
 const clientName=names[(day*5+level*3+2)%names.length]||'Chị Minh Anh';
 if(fest){
  const fp=byId(fest.itemId);
  const budget=Math.round((1250+level*340)*mult/10)*10;
  return {
   id:'vip_fest_'+day+'_'+level,clientName,
   occasionId:'fest_'+fest.id,occasionName:fest.name,
   festivalName:fest.name,festivalItemId:fest.itemId,festivalItemName:fp?fp.name:fest.name,
   style:fest.style,minItems:3,budget,bonusCash:480+level*280,bonusRep:6+level,dueDay:day+2,done:false
  };
 }
 const occ=occasions[(day*2+level)%occasions.length]||occasions[0];
 const style=occ.styles[0]||'Thanh lịch';
 const budget=Math.round((1050+level*310)*mult/10)*10;
 const bonusCash=320+level*220;
 const bonusRep=4+level;
 return {id:'vip_'+day+'_'+level,clientName,occasionId:occ.id,occasionName:occ.name,style,minItems:3,budget,bonusCash,bonusRep,dueDay:day+2,done:false};
}
function ensureExtraState(s){
 if(!s.eventId||!dailyEvents.some(e=>e.id===s.eventId))s.eventId='normal';
 if(!Array.isArray(s.lookbook))s.lookbook=[];
 if(!Array.isArray(s.quests)||s.quests.length<3)s.quests=defaultQuests();
 if(!s.vipOrder||typeof s.vipOrder!=='object'||!s.vipOrder.style)s.vipOrder=createVipOrder(s.day||1,s.level||0);
 if(!s.salesLog||typeof s.salesLog!=='object')s.salesLog={};
 if(!s.regulars||typeof s.regulars!=='object')s.regulars={};
 if(!Array.isArray(s.unlocked))s.unlocked=[];
 if(!Array.isArray(s.claimedCollections))s.claimedCollections=[];
 if(!Number.isFinite(s.nextDayBonusVisitors))s.nextDayBonusVisitors=0;
 if(!Number.isFinite(s.regularVisitorBonus))s.regularVisitorBonus=0;
 // Sync unlocked collection items from current stock + outfit
 const uSet=new Set(s.unlocked);
 for(const p of sellableItems){if((s.stock&&s.stock[p.id]>0))uSet.add(p.id);}
 if(s.outfit){Fitting.wearing(Fitting.normalize(s.outfit)).forEach(id=>{if(!isPersonal(byId(id)))uSet.add(id)});}
 s.unlocked=[...uSet];
 // Ensure no hair items are stuck on display rack
 if(Array.isArray(s.display))s.display=s.display.filter(id=>byId(id)&&byId(id).layer!=='hair');
}
function markUnlocked(id){
 ensureExtraState(state);
 if(id&&!isPersonal(byId(id))&&!state.unlocked.includes(id))state.unlocked.push(id);
}
function logItemSold(id,qty=1){if(window.IsoShop&&window.IsoShop.onItemSold)window.IsoShop.onItemSold(id,qty);
 ensureExtraState(state);
 if(!id)return;
 state.salesLog[id]=(state.salesLog[id]||0)+qty;
 if(state.customer&&state.customer.name&&typeof rememberNpcPurchase==='function'){
  rememberNpcPurchase(state.customer.name,id);
 }
}
function recordRegularVisit(c,goodMatch){
 ensureExtraState(state);
 if(!c||!c.name)return {stars:0,bonusTip:0,addedVisitor:false};
 const r=state.regulars[c.name]||{visits:0,stars:0,favStyle:c.style,favColor:c.favColor||'',streak:0};
 r.visits+=1;
 r.stars=Math.min(5,Math.floor(r.visits/2)+1);
 if(c.style)r.favStyle=c.style;
 if(c.favColor)r.favColor=c.favColor;
 let bonusTip=0,addedVisitor=false;
 if(goodMatch){
  r.streak=(r.streak||0)+1;
  if(r.stars>=2)bonusTip=r.stars*8;
  if(r.stars>=3&&(state.nextDayBonusVisitors||0)<2){
   state.nextDayBonusVisitors=(state.nextDayBonusVisitors||0)+1;
   addedVisitor=true;
  }
 }else{
  r.streak=0;
 }
 state.regulars[c.name]=r;
 return {stars:r.stars,bonusTip,addedVisitor};
}
ensureExtraState(state);
const STAFF_ROLES=[
 {id:'advisor',name:'Trợ lý tư vấn',wage:35,desc:'Giữ khách chờ lâu hơn (+18 giây), giảm một nửa hao hụt thời gian khi thử sai và +15% tiền tip khi chốt đơn.'},
 {id:'stylist',name:'Nhân viên chọn đồ',wage:55,desc:'Tự tìm và đánh dấu mẫu hợp gu nhất trên giá treo; khi khách vừa vào sẽ tự lấy sẵn món phù hợp để khách thử.'},
 {id:'stock',name:'Phụ kho',wage:30,desc:'Lấy đồ và size nhanh giúp +10 giây chờ của khách và giảm 40% năng lượng tiêu hao của An Nhiên mỗi lượt bán.'}
];
function ensureStaffState(s){
 if(!Array.isArray(s.staff))s.staff=[];
 const valid=new Set(STAFF_ROLES.map(r=>r.id));
 s.staff=s.staff.filter(id=>valid.has(id));
}
const hasStaff=id=>{ensureStaffState(state);return state.staff.includes(id)};
const staffWageTotal=()=>{ensureStaffState(state);return STAFF_ROLES.filter(r=>state.staff.includes(r.id)).reduce((a,r)=>a+r.wage,0)};
function ensureDramaState(s){
 if(!Number.isInteger(s.streak)||s.streak<0)s.streak=0;
 if(!Number.isInteger(s.rushLeft)||s.rushLeft<0)s.rushLeft=0;
 if(typeof s.rushDoneToday!=='boolean')s.rushDoneToday=false;
 if(typeof s.kocSpawnedToday!=='boolean')s.kocSpawnedToday=false;
 if(!Number.isInteger(s.kocBuff))s.kocBuff=0;
 if(!Number.isInteger(s.kocPending))s.kocPending=0;
}
ensureDramaState(state);
const DEFAULT_PLAYER_NAME='An Nhiên';
const MAX_PLAYER_NAME=14;
const NAME_PRESETS=['An Nhiên','Minh Châu','Thảo Vy','Ngọc Hân','Khánh Linh'];
function sanitizeName(raw){return String(raw||'').replace(/[<>"'`]/g,'').replace(/\s+/g,' ').trim().slice(0,MAX_PLAYER_NAME)}
function playerName(){return sanitizeName(state.playerName)||DEFAULT_PLAYER_NAME}
function formatNpcText(txt){return String(txt||'').replace(/An Nhiên/g,playerName())}
function ensureIdentityState(s){
 if(typeof s.playerName!=='string')s.playerName='';
 s.playerName=sanitizeName(s.playerName);
 if(typeof s.nameSet!=='boolean'){
  s.nameSet=Boolean(s.playerName||(s.day>1)||(s.sold>0)||(Array.isArray(s.history)&&s.history.length>0));
 }
}
ensureIdentityState(state);
function ensureStoryState(s){
 if(typeof s.storySeen!=='boolean')s.storySeen=false;
 if(!Array.isArray(s.storyUnlocked))s.storyUnlocked=[];
 if(!s.storyFlags||typeof s.storyFlags!=='object')s.storyFlags={};
 if(typeof s.storyFlags.day4Done!=='boolean')s.storyFlags.day4Done=false;
 if(typeof s.storyFlags.day8Done!=='boolean')s.storyFlags.day8Done=false;
 if(typeof s.storyFlags.day14Done!=='boolean')s.storyFlags.day14Done=false;
 if(typeof s.storyFlags.day20Done!=='boolean')s.storyFlags.day20Done=false;
 if(typeof s.storyFlags.lvl3Done!=='boolean')s.storyFlags.lvl3Done=false;
 if(s.storyChallenge&&typeof s.storyChallenge!=='object')s.storyChallenge=null;
 if(!Number.isInteger(s.maxStreakToday)||s.maxStreakToday<0)s.maxStreakToday=0;
}
ensureStoryState(state);
function ensureAtelierState(s){
 if(!Number.isInteger(s.craftedDay))s.craftedDay=0;
 if(!Number.isInteger(s.battleDoneDay))s.battleDoneDay=0;
 if(!Array.isArray(s.reviewsToday))s.reviewsToday=[];
 if(!Array.isArray(s.reviewFeed))s.reviewFeed=[];
}
ensureAtelierState(state);
const SKILL_TREE=[
 {id:'aesthetic',name:'Mắt thẩm mỹ',max:5,desc:'Nâng tầm gu chọn hàng và khả năng đọc vị khách, giúp tăng ngân sách khách ghé tiệm và cộng điểm trực tiếp trên sàn Đấu phối đồ.',effectText:lv=>'+'+(lv*3)+'% ngân sách khách · +'+(lv*8)+' điểm Đấu phối đồ',nextText:lv=>'Cấp '+(lv+1)+': +'+( (lv+1)*3 )+'% ngân sách · +'+( (lv+1)*8 )+' điểm Đấu phối đồ'},
 {id:'negotiate',name:'Khéo thương lượng',max:5,desc:'Trả giá khéo với đầu mối Chợ sỉ để hạ vốn nhập, đồng thời khuếch đại tiền thưởng khi giữ chuỗi chốt đơn Streak.',effectText:lv=>'-'+(lv*3)+'% giá nhập Chợ sỉ · +'+(lv*2.5)+'% thưởng Streak',nextText:lv=>'Cấp '+(lv+1)+': -'+( (lv+1)*3 )+'% giá nhập sỉ · +'+( (lv+1)*2.5 )+'% thưởng Streak'},
 {id:'tailor',name:'Tay nghề xưởng may',max:5,desc:'Tối ưu đường cắt vải và sức bền khi may mẫu Sổ phác thảo, đồng thời tăng giá trị chốt đơn cho các thiết kế Limited.',effectText:lv=>'-'+(lv*5)+'% tiền vải Xưởng may · -'+lv+' NL may · +'+(lv*4)+'% thưởng bán Limited',nextText:lv=>'Cấp '+(lv+1)+': -'+( (lv+1)*5 )+'% tiền vải · -'+(lv+1)+' NL may · +'+( (lv+1)*4 )+'% thưởng Limited'}
];
function ensureSkillState(s){
 if(!Number.isFinite(s.skillXp)||s.skillXp<0)s.skillXp=0;
 if(!Number.isInteger(s.skillLevel)||s.skillLevel<0)s.skillLevel=0;
 if(!Number.isInteger(s.skillPoints)||s.skillPoints<0)s.skillPoints=0;
 if(!s.skills||typeof s.skills!=='object')s.skills={aesthetic:0,negotiate:0,tailor:0};
 for(const br of SKILL_TREE){
  const v=Number(s.skills[br.id])||0;
  s.skills[br.id]=Math.max(0,Math.min(br.max,Math.floor(v)));
 }
}
ensureSkillState(state);
function skillXpForNext(lv){return 60+Math.max(0,lv)*45;}
function skillBonus(){
 ensureSkillState(state);
 const sk=state.skills;
 return {
  budget:sk.aesthetic*0.03,
  battle:sk.aesthetic*8,
  wholesaleDisc:sk.negotiate*0.03,
  streakExtra:sk.negotiate*0.025,
  fabricDisc:sk.tailor*0.05,
  energySave:sk.tailor,
  limitedBonus:sk.tailor*0.04
 };
}
function addSkillXp(amount){
 ensureSkillState(state);
 if(!Number.isFinite(amount)||amount<=0)return;
 if(state.skillLevel>=15)return;
 state.skillXp+=Math.round(amount);
 let leveled=0;
 while(state.skillLevel<15&&state.skillXp>=skillXpForNext(state.skillLevel)){
  state.skillXp-=skillXpForNext(state.skillLevel);
  state.skillLevel++;
  state.skillPoints++;
  leveled++;
 }
 if(leveled>0){
  sfx('levelUp');
  toast('Lên cấp Chủ tiệm Lv.'+state.skillLevel+' (+'+leveled+' điểm Kỹ năng trong Hồ sơ)');
 }
}
function openSkillTreeModal(){
 ensureSkillState(state);
 const maxLv=15,need=skillXpForNext(state.skillLevel);
 const pct=state.skillLevel>=maxLv?100:Math.min(100,Math.round((state.skillXp/need)*100));
 const totalSpent=SKILL_TREE.reduce((a,b)=>a+(state.skills[b.id]||0),0);
 const cards=SKILL_TREE.map(br=>{
  const lv=state.skills[br.id]||0;
  const isMax=lv>=br.max;
  const canUp=!isMax&&state.skillPoints>0;
  const pips=Array.from({length:br.max},(_,i)=>'<span class="skill-pip'+(i<lv?' on':'')+'"></span>').join('');
  return '<article class="skill-card'+(isMax?' maxed':'')+'">'+
   '<div class="skill-card-top"><b>'+br.name+'</b><span class="skill-card-lv">Lv.'+lv+'/'+br.max+'</span></div>'+
   '<div class="skill-pips">'+pips+'</div>'+
   '<p class="skill-desc">'+br.desc+'</p>'+
   '<div class="skill-effect">Hiện tại: '+(lv>0?br.effectText(lv):'Chưa kích hoạt')+'</div>'+
   (isMax?'<div class="skill-next">Đã đạt cấp tối đa của nhánh này.</div>':'<div class="skill-next">'+br.nextText(lv)+'</div>')+
   '<button type="button" class="'+(canUp?'primary':'secondary')+'" data-up-skill="'+br.id+'" '+(canUp?'':'disabled')+'>'+(isMax?'Đã tối đa':state.skillPoints>0?'Nâng cấp (1 điểm)':'Cần thêm điểm Kỹ năng')+'</button>'+
  '</article>';
 }).join('');
 modal('Cây kỹ năng chủ tiệm · '+playerName(),
  '<div class="skill-head-bar">'+
   '<div class="skill-lvl-wrap">'+
    '<div class="skill-lvl-top"><b>Cấp chủ tiệm Lv.'+state.skillLevel+' / '+maxLv+'</b><span>'+(state.skillLevel>=maxLv?'Đạt cấp tối đa':(state.skillXp+' / '+need+' XP'))+'</span></div>'+
    '<div class="skill-xp-track"><div class="skill-xp-fill" style="width:'+pct+'%"></div></div>'+
   '</div>'+
   '<span class="skill-pts-pill'+(state.skillPoints>0?'':' empty')+'">Điểm khả dụng: '+state.skillPoints+'</span>'+
  '</div>'+
  '<div class="skill-grid">'+cards+'</div>'+
  '<div class="skill-foot">'+
   '<small>Tích XP khi chốt đơn (+10), giao VIP (+20), may Xưởng (+15) và thắng Đấu phối đồ (+25).</small>'+
   (totalSpent>0?'<button type="button" class="soft" id="respecSkillBtn" '+(state.cash>=150?'':'disabled')+'>Tẩy điểm (150.000đ)</button>':'')+
  '</div>'
 );
 $('modalBody').querySelectorAll('[data-up-skill]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.upSkill,br=SKILL_TREE.find(x=>x.id===id);
  if(!br||state.skillPoints<=0||(state.skills[id]||0)>=br.max)return;
  state.skills[id]=(state.skills[id]||0)+1;
  state.skillPoints--;
  sfx('levelUp');save();render();
  toast('Đã nâng '+br.name+' lên Lv.'+state.skills[id]+'!');
  openSkillTreeModal();
 });
 if($('respecSkillBtn'))$('respecSkillBtn').onclick=()=>{
  if(state.cash<150||totalSpent<=0)return;
  state.cash-=150;state.spent=(state.spent||0)+150;
  for(const br of SKILL_TREE)state.skills[br.id]=0;
  state.skillPoints+=totalSpent;
  sfx('coin');save();render();
  toast('Đã tẩy toàn bộ '+totalSpent+' điểm Kỹ năng để phân bổ lại.');
  openSkillTreeModal();
 };
}
function ensureTutorialState(s){
 if(typeof s.tutorialDone!=='boolean')s.tutorialDone=(Number(s.day)||1)>1;
 if(!Number.isInteger(s.tutorialStep)||s.tutorialStep<0||s.tutorialStep>5)s.tutorialStep=0;
}
ensureTutorialState(state);
function ensureTutorialDom(){
 let el=$('tutorialGuide');
 if(el)return el;
 el=document.createElement('aside');
 el.id='tutorialGuide';
 el.className='tut-guide';
 el.hidden=true;
 document.body.appendChild(el);
 return el;
}
function finishTutorial(withReward){
 ensureTutorialState(state);
 if(state.tutorialDone)return;
 state.tutorialDone=true;
 state.tutorialStep=5;
 if(withReward){
  state.cash+=50;
  addSkillXp(15);
  sfx('levelUp');
  toast('Hoàn tất hướng dẫn tân thủ! Nhận +50.000đ vốn khởi đầu & +15 XP Kỹ năng.');
 }
 save();
 const el=$('tutorialGuide');if(el)el.hidden=true;
 renderTop();
}
const TUT_STEPS=[
 {
  img:'Assets/iso/tut_guide_point.webp'+V_IMG+'',
  mood:'An Nhiên hướng dẫn',
  title:'1/6 · Bày hàng lên từng giá treo 2.5D',
  points:[
   'Chạm trực tiếp vào <b>giá treo trên sàn</b> (hoặc nút <b>Giá treo</b>) để gán mẫu từ kho lên từng giá.',
   'Mỗi giá có sức chứa riêng (4–12 món) và <b>lợi thế vị trí</b> (gần cửa, gần gương, gần quầy).',
   'Bật <b>Tự bổ sung</b> để tiệm tự châm thêm hàng từ kho mỗi khi bán hết.'
  ]
 },
 {
  img:'Assets/iso/tut_guide_point.webp'+V_IMG+'',
  mood:'Mẹo trưng bày',
  title:'2/6 · Trang trí tiệm & tỷ lệ khách mỗi ngày',
  points:[
   'Bấm <b>Trang trí</b> trên thanh dưới để mua, di chuyển, xoay nội thất 2.5D tăng sức chứa & khách chờ.',
   'Mỗi ngày tỷ lệ <b>Mua nhanh / Trả giá / Phối đồ</b> biến động ±10% (xem ngay trên bảng Chuẩn bị).',
   'Đồ cao cấp (tủ kính, kệ nước hoa...) giúp <b>giảm khách trả giá</b>; gương, sofa, tủ váy <b>tăng khách phối đồ</b>.'
  ]
 },
 {
  img:'Assets/iso/tut_guide_welcome.webp'+V_IMG+'',
  mood:'Sẵn sàng mở ca',
  title:'3/6 · Mở cửa tiệm & MC đứng quầy',
  points:[
   'Bấm <b>Mở cửa tiệm</b> để đồng hồ số chạy từ <b>09:00 → 21:00</b> (có nút <b>1x/2x</b>; đúng <b>21:00</b> tiệm tự đóng cửa).',
   'Lúc đóng cửa MC sẽ đi dạo quanh tiệm; vừa mở cửa MC tự động đi ra đứng tại <b>quầy thu ngân</b>.',
   'Khách chibi vào tiệm sẽ tự đi 4 bước: <b>xem giá → soi gương → tới quầy đứng chờ (₫) → ra về</b>.'
  ]
 },
 {
  img:'Assets/iso/tut_guide_welcome.webp'+V_IMG+'',
  mood:'Đón khách tại quầy',
  title:'4/6 · Bấm nút “Thanh toán” khi khách tới quầy',
  points:[
   'Bình thường khi khách đang xem đồ trong tiệm, nút <b>Thanh toán</b> sẽ tạm khóa.',
   'Khi có 1 NPC đi tới đứng chờ ở quầy thu ngân (hiện biểu tượng <b>₫</b>), nút <b>Thanh toán</b> sẽ sáng lên.',
   'Bấm <b>Thanh toán</b> để mở thông tin món khách chọn và xử lý đơn hàng.'
  ]
 },
 {
  img:'Assets/iso/tut_guide_cheer.webp'+V_IMG+'',
  mood:'3 tình huống bán hàng',
  title:'5/6 · Xử lý 3 kiểu khách tại quầy',
  points:[
   '<b>Mua nhanh:</b> Khách đã ưng đúng giá niêm yết → bấm <b>Thu tiền</b> chốt ngay 1 chạm.',
   '<b>Trả giá tại quầy:</b> Khách xin giảm 8%–22% → chọn <b>Đồng ý bán</b>, <b>Giữ giá</b> hoặc <b>Từ chối</b>.',
   '<b>Nhờ phối đồ:</b> Chọn mẫu khớp phong cách/ngân sách trên giá để khách thử. Xong đơn khách tự đi về.'
  ]
 },
 {
  img:'Assets/iso/tut_guide_cheer.webp'+V_IMG+'',
  mood:'Chúc bán đắt hàng!',
  title:'6/6 · Kết ca, Nhập hàng & Nâng cấp tiệm',
  points:[
   'Hết lượt khách, bấm <b>Đóng cửa tiệm</b> để tổng kết doanh thu, tiền mặt bằng và mở sang ngày mới.',
   'Vào <b>Nhập hàng / Kho hàng</b> để nhập mẫu đúng mùa, chỉnh giá bán và xem <b>Sổ sách</b>.',
   'Mở <b>Hồ sơ → Kỹ năng</b> để cộng điểm và nâng cấp mặt bằng rộng hơn. Xem lại hướng dẫn bất kỳ lúc nào trong <b>Cài đặt</b>.'
  ]
 }
];
function renderTutorialGuide(){
 ensureTutorialState(state);
 const el=ensureTutorialDom();
 if(state.tutorialDone||!state.nameSet||!state.storySeen||activeStory){
  el.hidden=true;return;
 }
 // Smart auto-advance when player performs real actions
 if(!state._tutManualBack){
  if(state.tutorialStep===2&&state.phase==='open')state.tutorialStep=3;
  if(state.tutorialStep===3&&state.customer)state.tutorialStep=4;
  if(state.tutorialStep===4&&state.sold>=1)state.tutorialStep=5;
 }
 const step=Math.max(0,Math.min(5,state.tutorialStep));
 const info=TUT_STEPS[step];
 const hasWait=!!(window.IsoShop&&window.IsoShop.hasCounterCustomer&&window.IsoShop.hasCounterCustomer());
 let actLabel='Tiếp theo';
 let actHandler=()=>{state._tutManualBack=false;state.tutorialStep=Math.min(5,step+1);save();if(window.Livestream&&window.Livestream.updateButton)window.Livestream.updateButton();renderTutorialGuide();};
 if(step===0){
  actLabel='Mở Giá treo';
  actHandler=()=>{state._tutManualBack=false;state.tutorialStep=1;save();renderTutorialGuide();if(typeof openRackManager==='function')openRackManager();};
 }else if(step===2&&state.phase==='prep'){
  actLabel=tab!=='shop'?'Về tiệm':'Mở cửa tiệm';
  actHandler=()=>{state._tutManualBack=false;if(tab!=='shop'){setTab('shop');}else{openShop();}};
 }else if(step===3){
  if(state.phase==='open'&&!state.customer&&hasWait){
   actLabel='Thanh toán ngay';
   actHandler=()=>{state._tutManualBack=false;state.tutorialStep=4;save();newCustomer();};
  }else{
   actLabel='Tiếp theo';
  }
 }else if(step===5){
  actLabel='Hoàn tất (+50k & +15 XP)';
  actHandler=()=>finishTutorial(true);
 }
 const pct=Math.round(((step+1)/TUT_STEPS.length)*100);
 el.innerHTML=
  '<div class="tut-wrap">'+
   '<div class="tut-avatar-col">'+
    '<img class="tut-avatar" src="'+info.img+'" alt="An Nhiên" draggable="false">'+
    '<span class="tut-mood">'+info.mood+'</span>'+
   '</div>'+
   '<div class="tut-main">'+
    '<div class="tut-top">'+
     '<span class="tut-badge">Hướng dẫn · Bước '+(step+1)+'/6</span>'+
     '<div class="tut-prog"><i style="width:'+pct+'%"></i></div>'+
     '<button type="button" class="tut-skip" id="tutSkipBtn">Bỏ qua</button>'+
    '</div>'+
    '<div class="tut-text">'+
     '<b>'+info.title+'</b>'+
     '<ul class="tut-points">'+info.points.map(pt=>'<li>'+pt+'</li>').join('')+'</ul>'+
    '</div>'+
    '<div class="tut-actions">'+
     (step>0?'<button type="button" class="secondary" id="tutPrevBtn">Quay lại</button>':'')+
     (step===0?'<button type="button" class="secondary" id="tutNextSkipBtn">Tiếp theo</button>':'')+
     '<button type="button" class="primary" id="tutActBtn">'+actLabel+'</button>'+
    '</div>'+
   '</div>'+
  '</div>';
 el.hidden=false;
 if($('tutSkipBtn'))$('tutSkipBtn').onclick=()=>{finishTutorial(false);toast('Đã bỏ qua hướng dẫn. Bạn có thể mở lại trong Cài đặt.');};
 if($('tutPrevBtn'))$('tutPrevBtn').onclick=()=>{state._tutManualBack=true;state.tutorialStep=Math.max(0,step-1);save();renderTutorialGuide();};
 if($('tutNextSkipBtn'))$('tutNextSkipBtn').onclick=()=>{state._tutManualBack=false;state.tutorialStep=1;save();renderTutorialGuide();};
 if($('tutActBtn'))$('tutActBtn').onclick=actHandler;
}
const SKETCH_ITEMS=items.filter(p=>p.sketchbook);
function ensureCompleteState(s){
 if(!s.achievements||typeof s.achievements!=='object')s.achievements={};
 if(typeof s.activeTitle!=='string')s.activeTitle='';
 if(!s.stats||typeof s.stats!=='object')s.stats={};
 for(const k of ['battleWins','vipDone','craftedCount','maxStreakEver','randEventsDone']){
  if(!Number.isFinite(s.stats[k])||s.stats[k]<0)s.stats[k]=0;
 }
 if(typeof s.finaleSeen!=='boolean')s.finaleSeen=false;
 if(typeof s.endlessMode!=='boolean')s.endlessMode=false;
}
ensureCompleteState(state);
function syncCollectionOwned(){
 ensureExtraState(state);
 const owned=state.unlocked;
 const worn=Fitting.wearing(Fitting.normalize(state.outfit));
 for(const p of sellableItems){
  if(((state.stock[p.id]||0)>0||worn.includes(p.id))&&!owned.includes(p.id))owned.push(p.id);
 }
}
function totalRevenueAll(){return state.history.reduce((a,x)=>a+(x.revenue||0),0)+(state.phase==='closed'?0:(state.revenue||0));}
function totalSoldAll(){return state.history.reduce((a,x)=>a+(x.sold||0),0)+(state.phase==='closed'?0:(state.sold||0));}
function regularLoyalCount(){return Object.values(state.regulars||{}).filter(r=>(r.visits||0)>=2).length;}
function unlockedSketchCount(){syncCollectionOwned();return SKETCH_ITEMS.filter(p=>state.unlocked.includes(p.id)||(state.stock[p.id]||0)>0).length;}
const ACHIEVEMENTS=[
 {id:'first_sale',name:'Đơn hàng mở hàng',desc:'Chốt thành công món hàng đầu tiên tại tiệm.',cash:50,xp:10,title:'Chủ tiệm Tập sự',check:()=>totalSoldAll()>=1},
 {id:'sold_25',name:'Tiệm nhỏ đắt khách',desc:'Đạt tổng cộng 25 món hàng đã bán.',cash:120,xp:15,title:'Tay bán duyên dáng',check:()=>totalSoldAll()>=25},
 {id:'sold_100',name:'Bàn tay chốt đơn',desc:'Đạt tổng cộng 100 món hàng đã bán.',cash:300,xp:25,title:'Bậc thầy Tư vấn',check:()=>totalSoldAll()>=100},
 {id:'streak_3',name:'Nhịp bán mượt mà',desc:'Đạt Chuỗi chốt đơn liên tiếp x3.',cash:100,xp:15,title:'',check:()=>Math.max(state.stats.maxStreakEver||0,state.maxStreakToday||0,state.streak||0)>=3},
 {id:'streak_5',name:'Bão đơn không trượt',desc:'Đạt Chuỗi chốt đơn liên tiếp x5.',cash:220,xp:25,title:'Nữ hoàng Chốt đơn',check:()=>Math.max(state.stats.maxStreakEver||0,state.maxStreakToday||0,state.streak||0)>=5},
 {id:'rev_5m',name:'Cột mốc 5 triệu',desc:'Tích lũy tổng doanh thu đạt 5.000.000đ.',cash:180,xp:20,title:'',check:()=>totalRevenueAll()>=5000},
 {id:'rev_20m',name:'Thương hiệu triệu đô',desc:'Tích lũy tổng doanh thu đạt 20.000.000đ.',cash:500,xp:35,title:'Bà chủ Triệu đô',check:()=>totalRevenueAll()>=20000},
 {id:'rep_25',name:'Tiếng lành đồn xa',desc:'Đạt mốc 25 điểm Danh tiếng.',cash:150,xp:20,title:'',check:()=>(state.rep||0)>=25},
 {id:'rep_80',name:'Biểu tượng thời trang',desc:'Đạt mốc 80 điểm Danh tiếng.',cash:400,xp:35,title:'Biểu tượng Thời trang',check:()=>(state.rep||0)>=80},
 {id:'craft_1',name:'Đường kim mũi chỉ',desc:'Tự may đợt đầu tiên trong Xưởng may Sổ phác thảo.',cash:120,xp:15,title:'',check:()=>(state.stats.craftedCount||0)>=1||unlockedSketchCount()>=1},
 {id:'craft_all',name:'Truyền nhân của bà ngoại',desc:'Mở khóa đủ cả 6 mẫu Limited trong Sổ phác thảo.',cash:450,xp:40,title:'Nghệ nhân Sổ phác thảo',check:()=>unlockedSketchCount()>=SKETCH_ITEMS.length},
 {id:'battle_1',name:'Đánh bại Vân Hà',desc:'Thắng 1 kỳ Đấu phối đồ với Vân Hà Fashion.',cash:150,xp:20,title:'',check:()=>(state.stats.battleWins||0)>=1},
 {id:'battle_3',name:'Áp đảo sàn diễn',desc:'Thắng 3 kỳ Đấu phối đồ với Vân Hà Fashion.',cash:380,xp:30,title:'Quán quân Phối đồ',check:()=>(state.stats.battleWins||0)>=3},
 {id:'regulars_5',name:'Chủ tiệm được lòng khách',desc:'Có ít nhất 5 khách quen ghé tiệm từ 2 lần trở lên.',cash:180,xp:20,title:'Người giữ chân khách',check:()=>regularLoyalCount()>=5},
 {id:'skill_max',name:'Chuyên gia thực thụ',desc:'Nâng tối đa Lv.5 cho một nhánh Kỹ năng chủ tiệm.',cash:260,xp:25,title:'Chủ tiệm Đa tài',check:()=>{ensureSkillState(state);return Object.values(state.skills).some(v=>v>=5);}},
 {id:'boutique_end',name:'Hồi sinh di sản',desc:'Mở khóa cấp tiệm cuối cùng: Flagship Boutique.',cash:600,xp:50,title:'Huyền thoại Boutique',check:()=>(state.level||0)>=4}
];
function checkAchievements(silent=false){
 ensureCompleteState(state);
 syncCollectionOwned();
 let newly=0,lastName='';
 for(const a of ACHIEVEMENTS){
  if(!state.achievements[a.id]&&a.check()){
   state.achievements[a.id]={unlocked:true,claimed:false};
   newly++;lastName=a.name;
  }
 }
 if(newly>0){
  save();
  if(!silent){
   sfx('levelUp');
   toast('Mở khóa Thành tựu: '+lastName+(newly>1?(' (+'+(newly-1)+' mục khác)'):'')+' — Nhận thưởng trong Hồ sơ!');
  }
 }
 return newly;
}
function unclaimedAchCount(){
 ensureCompleteState(state);
 return ACHIEVEMENTS.filter(a=>state.achievements[a.id]?.unlocked&&!state.achievements[a.id]?.claimed).length;
}
function openAchievementsModal(){
 checkAchievements(true);
 const unlockedCnt=ACHIEVEMENTS.filter(a=>state.achievements[a.id]?.unlocked).length;
 const cards=ACHIEVEMENTS.map(a=>{
  const rec=state.achievements[a.id];
  const isUn=!!(rec&&rec.unlocked),isCl=!!(rec&&rec.claimed);
  const canTitle=isUn&&!!a.title;
  const isEquipped=canTitle&&state.activeTitle===a.title;
  return '<article class="ach-card'+(isUn?' unlocked':'')+(isCl?' claimed':'')+'">'+
   '<div class="ach-top"><b>'+a.name+'</b><span class="ach-state">'+(isCl?'Đã nhận':isUn?'Sẵn sàng nhận':'Chưa mở')+'</span></div>'+
   '<p class="ach-desc">'+a.desc+'</p>'+
   '<div class="ach-rew">Thưởng: +'+fmt(a.cash)+' · +'+a.xp+' XP'+(a.title?(' · Danh hiệu: '+a.title):'')+'</div>'+
   '<div class="ach-actions">'+
    (isUn&&!isCl?'<button type="button" class="primary" data-claim-ach="'+a.id+'">Nhận thưởng</button>':'')+
    (canTitle?'<button type="button" class="'+(isEquipped?'secondary':'soft')+'" data-equip-title="'+a.title+'">'+(isEquipped?'Đang gắn danh hiệu':'Gắn danh hiệu')+'</button>':'')+
   '</div>'+
  '</article>';
 }).join('');
 modal('Thành tựu & Danh hiệu · '+playerName(),
  '<div class="ach-head-bar">'+
   '<div><b>Tiến độ: '+unlockedCnt+' / '+ACHIEVEMENTS.length+' thành tựu</b><small>Danh hiệu hiện tại: '+(state.activeTitle||'Chưa gắn')+'</small></div>'+
   (state.finaleSeen||(state.level>=4&&state.day>=20)?'<button type="button" class="primary" id="openFinaleFromAch">Xem Vinh danh hành trình</button>':'')+
  '</div>'+
  '<div class="ach-grid">'+cards+'</div>'
 );
 $('modalBody').querySelectorAll('[data-claim-ach]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.claimAch,a=ACHIEVEMENTS.find(x=>x.id===id),rec=state.achievements[id];
  if(!a||!rec||!rec.unlocked||rec.claimed)return;
  rec.claimed=true;
  state.cash+=a.cash;
  addSkillXp(a.xp);
  sfx('coin');save();render();
  toast('Nhận thưởng thành tựu '+a.name+': +'+fmt(a.cash)+' & +'+a.xp+' XP!');
  openAchievementsModal();
 });
 $('modalBody').querySelectorAll('[data-equip-title]').forEach(b=>b.onclick=()=>{
  const t=b.dataset.equipTitle;
  state.activeTitle=(state.activeTitle===t)?'':t;
  sfx('tap');save();render();
  toast(state.activeTitle?('Đã gắn danh hiệu: '+state.activeTitle):'Đã gỡ danh hiệu hiện tại.');
  openAchievementsModal();
 });
 if($('openFinaleFromAch'))$('openFinaleFromAch').onclick=()=>{closeModal();openFinaleModal();};
}
let custBookTab='regulars';
function openCustomerBookModal(initialTab){
 if(initialTab)custBookTab=initialTab;
 syncCollectionOwned();
 const regs=Object.entries(state.regulars||{}).map(([name,r])=>({name,...r})).sort((a,b)=>(b.visits||0)-(a.visits||0)||(b.stars||0)-(a.stars||0));
 const loyalCnt=regs.filter(r=>(r.visits||0)>=2).length;
 const vipCustCnt=regs.filter(r=>(r.visits||0)>=4).length;
 const styleFreq={};
 for(const r of regs){if(r.favStyle)styleFreq[r.favStyle]=(styleFreq[r.favStyle]||0)+(r.visits||1);}
 const topStyle=Object.entries(styleFreq).sort((a,b)=>b[1]-a[1])[0]?.[0]||'Chưa rõ';
 const ownedSet=new Set(state.unlocked||[]);
 const totalSell=sellableItems.length;
 const ownedSell=sellableItems.filter(p=>ownedSet.has(p.id)||(state.stock[p.id]||0)>0).length;
 const pctCol=totalSell?Math.round((ownedSell/totalSell)*100):0;
 const festAll=sellableItems.filter(p=>p.festival),festOwn=festAll.filter(p=>ownedSet.has(p.id)||(state.stock[p.id]||0)>0).length;
 const limOwn=SKETCH_ITEMS.filter(p=>ownedSet.has(p.id)||(state.stock[p.id]||0)>0).length;
 let bodyHtml='<div class="cb-tabs">'+
  '<button type="button" class="'+(custBookTab==='regulars'?'primary':'secondary')+'" id="cbTabReg">Sổ khách quen ('+regs.length+')</button>'+
  '<button type="button" class="'+(custBookTab==='collection'?'primary':'secondary')+'" id="cbTabCol">Bộ sưu tập ('+ownedSell+'/'+totalSell+')</button>'+
 '</div>';
 if(custBookTab==='regulars'){
  bodyHtml+='<div class="cb-summary">'+
   '<div class="cb-stat"><small>Khách đã ghi sổ</small><b>'+regs.length+'</b></div>'+
   '<div class="cb-stat"><small>Khách quen (>=2 lần)</small><b>'+loyalCnt+' ('+vipCustCnt+' VIP)</b></div>'+
   '<div class="cb-stat"><small>Gu được chuộng nhất</small><b>'+topStyle+'</b></div>'+
  '</div>';
  if(!regs.length){
   bodyHtml+='<p class="muted" style="text-align:center;padding:18px 8px">Chưa có khách quen nào. Hãy mở cửa tiệm và tư vấn hợp gu để giữ chân khách quay lại!</p>';
  }else{
   bodyHtml+='<div class="cb-list">'+regs.map(r=>{
    const tier=r.visits>=4?'Khách ruột VIP':r.visits>=2?'Khách quen':'Khách mới';
    const starsTxt='★'.repeat(Math.min(5,Math.max(1,r.stars||1)));
    return '<div class="cb-row"><div><b>'+r.name+' <span style="color:#f5c56b;font-size:11px;margin-left:4px">'+starsTxt+'</span></b><small>Gu ưa thích: '+(r.favStyle||'Đa dạng')+(r.favColor?(' · Màu '+r.favColor):'')+' · Ghé '+r.visits+' lần</small></div><span class="cb-tier">'+tier+'</span></div>';
   }).join('')+'</div>';
  }
 }else{
  bodyHtml+='<div class="skill-head-bar" style="margin-bottom:10px">'+
   '<div class="skill-lvl-wrap">'+
    '<div class="skill-lvl-top"><b>Tiến độ Bộ sưu tập trang phục</b><span>'+ownedSell+' / '+totalSell+' mẫu ('+pctCol+'%)</span></div>'+
    '<div class="skill-xp-track"><div class="skill-xp-fill" style="width:'+pctCol+'%"></div></div>'+
   '</div>'+
  '</div>'+
  '<div class="cb-summary">'+
   '<div class="cb-stat"><small>Tổng đã mở khóa</small><b>'+ownedSell+'/'+totalSell+'</b></div>'+
   '<div class="cb-stat"><small>Đồ Lễ hội</small><b>'+festOwn+'/'+festAll.length+'</b></div>'+
   '<div class="cb-stat"><small>Limited Sổ phác thảo</small><b>'+limOwn+'/'+SKETCH_ITEMS.length+'</b></div>'+
  '</div>'+
  '<p class="muted" style="margin:4px 0 4px;font-size:12px"><b>Bộ sưu tập Di sản · Sổ phác thảo của bà ngoại</b></p>'+
  '<div class="cb-lim-grid">'+SKETCH_ITEMS.map(p=>{
   const got=ownedSet.has(p.id)||(state.stock[p.id]||0)>0;
   return '<div class="cb-lim-card'+(got?'':' locked')+'"><img src="'+asset(p.id)+'" alt="'+p.name+'"><b>'+p.name+'</b><small>'+(got?'Đã sở hữu':'Chưa may · '+p.unlockRep+' DT')+'</small></div>';
  }).join('')+'</div>';
 }
 modal('Sổ khách quen & Bộ sưu tập',bodyHtml);
 if($('cbTabReg'))$('cbTabReg').onclick=()=>openCustomerBookModal('regulars');
 if($('cbTabCol'))$('cbTabCol').onclick=()=>openCustomerBookModal('collection');
}
function openFinaleModal(){
 ensureCompleteState(state);
 checkAchievements(true);
 const pn=playerName();
 const rev=totalRevenueAll(),sold=totalSoldAll();
 const achCnt=ACHIEVEMENTS.filter(a=>state.achievements[a.id]?.unlocked).length;
 const revs=state.reviewFeed||[];
 const avgStar=revs.length?(revs.reduce((a,r)=>a+(r.stars||5),0)/revs.length).toFixed(1):'5.0';
 const score=(rev>=20000?35:rev>=10000?25:15)+(state.rep>=80?30:state.rep>=60?20:10)+(achCnt*2)+(Number(avgStar)>=4.5?15:8);
 const rank=score>=95?'S+':score>=80?'S':score>=62?'A':'B';
 modal('Vinh danh hành trình · '+pn,
  '<div class="finale-banner">'+
   '<div class="finale-rank">'+rank+'</div>'+
   '<h3>Hồi sinh trọn vẹn di sản Boutique '+pn+'</h3>'+
   '<p>Từ 1.600.000đ mở lại căn tiệm nhỏ trong hẻm cho tới Flagship Boutique và Đêm Gala thương hiệu, bạn đã viết tiếp giấc mơ thời trang của bà ngoại một cách rực rỡ.</p>'+
  '</div>'+
  '<div class="finale-grid">'+
   '<div class="finale-stat"><small>Hành trình</small><b>Ngày '+state.day+'</b></div>'+
   '<div class="finale-stat"><small>Tổng doanh thu</small><b>'+fmt(rev)+'</b></div>'+
   '<div class="finale-stat"><small>Tổng món đã bán</small><b>'+sold+' món</b></div>'+
   '<div class="finale-stat"><small>Danh tiếng</small><b>'+state.rep+' DT</b></div>'+
   '<div class="finale-stat"><small>Đánh giá khách</small><b>'+avgStar+' / 5.0 sao</b></div>'+
   '<div class="finale-stat"><small>Thành tựu</small><b>'+achCnt+' / '+ACHIEVEMENTS.length+'</b></div>'+
  '</div>'+
  '<div class="form-buttons" style="margin-top:10px">'+
   '<button type="button" class="secondary" id="finOpenAch">Xem bảng Thành tựu</button>'+
   '<button type="button" class="primary" id="finEndless">'+(state.endlessMode?'Tiếp tục Chế độ Vô tận':'Chế độ Vô tận (+1.000.000đ)')+'</button>'+
  '</div>'
 );
 $('finOpenAch').onclick=()=>{state.finaleSeen=true;save();closeModal();openAchievementsModal();};
 $('finEndless').onclick=()=>{
  const first=!state.endlessMode;
  state.finaleSeen=true;state.endlessMode=true;
  if(first){state.cash+=1000;sfx('levelUp');toast('Chào mừng vào Chế độ Vô tận! Nhận thưởng vinh danh +1.000.000đ.');}
  save();closeModal();render();
 };
}
function checkGrandFinale(){
 ensureCompleteState(state);
 if(!state.finaleSeen&&state.level>=4&&state.day>=20){
  state.finaleSeen=true;save();
  openFinaleModal();
  return true;
 }
 return false;
}
function openSketchbookModal(){
 ensureAtelierState(state);
 const L=ensureLifeState(state);
 const craftedToday=state.craftedDay===state.day;
 const cards=SKETCH_ITEMS.map(p=>{
  const unlocked=(state.rep||0)>=(p.unlockRep||0);
  const owned=state.stock[p.id]||0;
  const sb=skillBonus();
  const energyNeed=Math.max(10,15-sb.energySave);
  const batchCost=Math.max(1,Math.round(p.cost*(p.craftQty||1)*(1-sb.fabricDisc)));
  const canCraft=unlocked&&!craftedToday&&state.cash>=batchCost&&L.energy>=energyNeed;
  const btnLabel=!unlocked?('Cần '+p.unlockRep+' Danh tiếng'):craftedToday?'Hôm nay đã may':state.cash<batchCost?'Thiếu tiền vải':L.energy<energyNeed?'Thiếu năng lượng':'May ngay · +'+p.craftQty+' cái';
  return '<article class="sketch-card'+(unlocked?'':' locked')+'">'+
   '<div class="sketch-top">'+
    '<img class="sketch-art" src="'+asset(p.id)+'" alt="'+p.name+'">'+
    '<div class="sketch-meta"><b>'+p.name+'</b><small>'+p.type+' · '+p.style+' · '+p.season+'</small><small>Kho hiện có: '+owned+' cái · Limited</small></div>'+
   '</div>'+
   '<p class="sketch-desc">'+p.desc+'</p>'+
   '<div class="sketch-stats"><span>Vốn đợt ('+p.craftQty+' cái): '+fmt(batchCost)+'</span><span>Gợi ý: '+fmt(p.price)+'/cái</span></div>'+
   '<button type="button" class="'+(canCraft?'primary':'secondary')+'" data-craft="'+p.id+'" '+(canCraft?'':'disabled')+'>'+btnLabel+'</button>'+
  '</article>';
 }).join('');
 modal('Sổ phác thảo của bà ngoại · Xưởng may',
  '<p class="muted" style="margin:0 0 6px;font-size:12.5px">Mỗi ngày được tự may 1 đợt mẫu độc bản Limited (tốn '+(Math.max(10,15-skillBonus().energySave))+' năng lượng'+(skillBonus().fabricDisc>0?(', giảm '+Math.round(skillBonus().fabricDisc*100)+'% tiền vải'):'')+'). Đồ Limited không bán ở Chợ sỉ, được khách VIP/KOC ưa chuộng và cộng +25 điểm trong Đấu phối đồ.</p>'+
  '<div class="sketch-grid">'+cards+'</div>'
 );
 $('modalBody').querySelectorAll('[data-craft]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.craft,p=byId(id);if(!p)return;
  const sb=skillBonus();
  const energyNeed=Math.max(10,15-sb.energySave);
  const batchCost=Math.max(1,Math.round(p.cost*(p.craftQty||1)*(1-sb.fabricDisc)));
  if(state.craftedDay===state.day||state.cash<batchCost||L.energy<energyNeed)return;
  state.cash-=batchCost;state.spent=(state.spent||0)+batchCost;
  L.energy=Math.max(0,L.energy-energyNeed);
  state.stock[id]=(state.stock[id]||0)+(p.craftQty||2);
  if(!state.prices[id]||state.prices[id]<=0)state.prices[id]=p.price;
  state.craftedDay=state.day;
  ensureCompleteState(state);state.stats.craftedCount=(state.stats.craftedCount||0)+1;syncCollectionOwned();
  addSkillXp(15);
  sfx('levelUp');save();render();
  toast('Đã may xong +'+p.craftQty+' '+p.name+' (Limited) đưa vào Kho hàng!');
  openSketchbookModal();
 });
}
const BATTLE_THEMES=[
 {id:'poem',name:'Nàng thơ cổ điển',styles:['Nữ tính','Thanh lịch'],season:'Xuân',desc:'Ưu tiên đầm dịu dàng, sơ mi thêu và sắc pastel.'},
 {id:'night',name:'Phố đêm cá tính',styles:['Đường phố','Cơ bản'],season:'Hạ',desc:'Phối lớp năng động, khoác ngoài nổi bật.'},
 {id:'gala',sceneImg:'Assets/iso/loc_gala.webp',name:'Dạ tiệc sang trọng',styles:['Thanh lịch','Nữ tính'],season:'Đông',desc:'Nhung, satin, blazer phom đứng và phụ kiện tinh tế.'},
 {id:'office',name:'Thanh lịch công sở',styles:['Thanh lịch','Cơ bản'],season:'Thu',desc:'Chỉn chu, nhã nhặn, dễ ứng dụng hằng ngày.'},
 {id:'bloom',name:'Sắc hoa mùa xuân',styles:['Nữ tính','Đường phố'],season:'Xuân',desc:'Tươi trẻ, nổi bật với điểm nhấn màu sắc hài hòa.'}
];
function getBattleDayInfo(d=state.day){
 const num=Math.max(1,Number(d)||1);
 if(num%6!==0)return null;
 return BATTLE_THEMES[(Math.floor(num/6)-1)%BATTLE_THEMES.length];
}
function scoreOutfitForBattle(theme){
 const o=Fitting.normalize(state.outfit);
 const worn=Fitting.wearing(o).map(id=>byId(id)).filter(Boolean);
 let stylePts=0,seasonPts=0,completePts=0;
 for(const p of worn){
  if(theme.styles.includes(p.style))stylePts+=26;
  if(p.season===theme.season)seasonPts+=14;
 }
 if(o.dress||(o.top&&o.bottom))completePts+=30;
 if(o.outer)completePts+=16;
 if(o.shoes)completePts+=12;
 if(o.bag)completePts+=12;
 if(o.accessory||o.earring||o.headwear)completePts+=10;
 const limitedInStock=SKETCH_ITEMS.some(p=>(state.stock[p.id]||0)>0);
 const heritagePts=limitedInStock?25:0;
 const skillPts=skillBonus().battle;
 const total=stylePts+seasonPts+completePts+heritagePts+skillPts;
 return {total,stylePts,seasonPts,completePts,heritagePts,skillPts,limitedInStock};
}
function openStylingBattleModal(){
 ensureAtelierState(state);
 const theme=getBattleDayInfo(state.day);
 if(!theme){
  const rem=6-(state.day%6);
  const nextD=state.day+rem;
  const nt=getBattleDayInfo(nextD);
  modal('Đấu phối đồ với Vân Hà Fashion',
   '<p style="margin:0 0 8px">Sàn đấu định kỳ mở vào các ngày chia hết cho 6 (Ngày 6, 12, 18, 24...).</p>'+
   '<div class="cal-ev-card battle"><small>Kỳ đấu kế tiếp · Ngày '+nextD+'</small><b>'+nt.name+'</b><p>'+nt.desc+' Hãy vào Tủ đồ phối sẵn bộ hợp chủ đề và chuẩn bị thêm 1 mẫu Sổ phác thảo Limited để ăn +25 điểm thương hiệu.</p></div>'+
   '<div class="form-buttons" style="margin-top:10px"><button type="button" class="primary" id="btGoWard">Mở Tủ đồ phối sẵn</button></div>'
  );
  if($('btGoWard'))$('btGoWard').onclick=()=>{closeModal();setTab('wardrobe');};
  return;
 }
 if(state.battleDoneDay===state.day){
  modal('Đấu phối đồ · '+theme.name,'<p>Hôm nay bạn đã hoàn thành lượt thi đấu với <b>Vân Hà Fashion</b>. Hãy chờ kỳ đấu tiếp theo vào Ngày '+(state.day+6)+'.</p>');
  return;
 }
 const my=scoreOutfitForBattle(theme);
 const rivalScore=Math.round(155+Math.min(130,(state.day||6)*5.5)+(state.level||0)*18);
 const win=my.total>=rivalScore;
 const rewardCash=260+state.level*100;
 const rewardRep=6+state.level;
 const pn=playerName();
 modal('Sàn đấu phối đồ · '+theme.name,
  '<p class="muted" style="margin:0 0 6px;font-size:12.5px">Chủ đề hôm nay: <b>'+theme.name+'</b> — '+theme.desc+'</p>'+
  '<div class="battle-vs-card">'+
   '<div class="battle-side"><small>'+pn+'</small><b>'+my.total+'</b></div>'+
   '<div class="battle-vs-mid">VS</div>'+
   '<div class="battle-side rival"><small>Vân Hà Fashion</small><b>'+rivalScore+'</b></div>'+
  '</div>'+
  '<div class="battle-breakdown">'+
   '<span>Điểm hợp chủ đề: +'+my.stylePts+'</span>'+
   '<span>Điểm hợp mùa ('+theme.season+'): +'+my.seasonPts+'</span>'+
   '<span>Độ hoàn chỉnh bộ đồ: +'+my.completePts+'</span>'+
   '<span>Di sản Sổ phác thảo (Limited trong kho): +'+my.heritagePts+'</span>'+
   (my.skillPts>0?'<span>Mắt thẩm mỹ (Kỹ năng chủ tiệm): +'+my.skillPts+'</span>':'')+
  '</div>'+
  '<div class="battle-result-pill '+(win?'win':'lose')+'">'+(win?('CHIẾN THẮNG! Thưởng +'+fmt(rewardCash)+' · +'+rewardRep+' Danh tiếng & Viral ngày mai'):('CHƯA VƯỢT QUA (-2 Danh tiếng) · Hãy phối lại đồ hợp chủ đề!'))+'</div>'+
  '<div class="form-buttons" style="margin-top:10px">'+
   '<button type="button" class="secondary" id="btChangeOutfit">Đổi bộ đồ khác</button>'+
   '<button type="button" class="primary" id="btConfirm">'+(win?'Nhận thưởng chiến thắng':'Chấp nhận kết quả')+'</button>'+
  '</div>'
 );
 $('btChangeOutfit').onclick=()=>{closeModal();setTab('wardrobe');};
 $('btConfirm').onclick=()=>{
  state.battleDoneDay=state.day;
  if(win){
   state.cash+=rewardCash;state.revenue+=rewardCash;state.rep+=rewardRep;
   state.kocPending=Math.max(state.kocPending||0,1);
   ensureCompleteState(state);state.stats.battleWins=(state.stats.battleWins||0)+1;
   addSkillXp(25);
   sfx('levelUp');
   flashDramaBanner('Thắng Sàn Đấu Vân Hà','+'+fmt(rewardCash)+' · +'+rewardRep+' Danh tiếng · Viral ngày mai','viral');
   toast('Chiến thắng Vân Hà Fashion! Thưởng +'+fmt(rewardCash)+' & +'+rewardRep+' Danh tiếng.');
  }else{
   state.rep=Math.max(0,state.rep-2);
   sfx('error');
   toast('Chưa vượt qua Vân Hà ở chủ đề '+theme.name+' (-2 Danh tiếng).');
  }
  save();closeModal();render();
 };
}
function logCustomerReview(stars,name,role,text){
 ensureAtelierState(state);
 state.reviewsToday.push({day:state.day,stars,name:name||'Khách ghé tiệm',role:role||'Khách lẻ',text});
}
function finalizeDayReviews(){
 ensureAtelierState(state);
 const pn=playerName();
 if(!state.reviewsToday.length&&state.sold>=1){
  logCustomerReview(4,names[(state.day*3)%names.length]||'Minh Anh','Khách quen','Đồ ở '+pn+' phối dễ mặc, giao tiếp nhẹ nhàng, sẽ rủ bạn ghé tiếp.');
 }
 if(state.reviewsToday.length){
  state.reviewFeed=[...state.reviewsToday.slice().reverse(),...state.reviewFeed].slice(0,15);
 }
}
function unlockStoryChapter(id){
 ensureStoryState(state);
 if(!state.storyUnlocked.includes(id))state.storyUnlocked.push(id);
}
const STORY_CATALOG=[
 {id:'intro',tag:'Chương 1 · Mở đầu',title:'Di sản tiệm may của bà ngoại',hint:'Mở đầu hành trình mở lại tiệm nhỏ của bà ngoại với 1.600.000đ'},
 {id:'crisis_day4',tag:'Biến cố đầu game · Ngày 4',title:'Hạn chót tiền cọc của ông Trịnh',hint:'Mở khóa ở đầu Ngày 4'},
 {id:'crisis_day8',tag:'Biến cố giữa game · Ngày 8',title:'Chiến dịch phá giá của Vân Hà Fashion',hint:'Mở khóa ở đầu Ngày 8'},
 {id:'crisis_day14',tag:'Biến cố mở rộng · Ngày 14',title:'Gian hàng Pop-up Phố Đi Bộ',hint:'Mở khóa ở đầu Ngày 14'},
 {id:'crisis_day20',tag:'Cao trào thương hiệu · Ngày 20',title:'Đêm Gala Thời Trang Đối Đầu Vân Hà',hint:'Mở khóa ở đầu Ngày 20'},
 {id:'lvl_1',tag:'Cột mốc · Tiệm góc phố',title:'Khách cũ của bà ngoại tìm đến',hint:'Mở khóa khi lên Tiệm góc phố'},
 {id:'lvl_2',tag:'Cột mốc · Boutique mặt phố',title:'Chiếc kéo may trở lại dưới ánh đèn',hint:'Mở khóa khi lên Boutique mặt phố'},
 {id:'lvl_3',tag:'Biến cố hậu trung game · Studio',title:'Lời đề nghị mua đứt từ Vân Hà',hint:'Mở khóa khi lên Studio thời trang'},
 {id:'lvl_4',tag:'Chương kết · Flagship Boutique',title:'Hồi sinh thương hiệu trên mảnh đất cũ',hint:'Mở khóa khi lên Flagship Boutique'}
];
function getStoryChapter(id,replay=false){
 const pn=playerName();
 if(id==='intro'){
  return {
   id:'intro',badge:'Chương 1 · Khởi đầu',bg:'Assets/shop.webp',
   scenes:[
    {title:'Tờ giấy đòi mặt bằng',speaker:pn,role:'self',face:'face_sleepy',text:'Tiệm may áo dài và đầm thiết kế của bà ngoại từng là nơi '+pn+' lớn lên giữa những cuộn vải lụa và tiếng máy may đều đặn.\n\nNhưng từ ngày bà yếu đi rồi đóng tiệm, khoản nợ cũ để lại khiến căn nhà phố đứng trước nguy cơ bị thu hồi ngay trong mùa này.'},
    {title:'Tối hậu thư lạnh lùng',speaker:'Ông Trịnh · Chủ nợ mặt bằng',role:'antagonist',face:'face_pout',text:'"Không trả nổi tiền giữ cọc theo từng đợt thì dọn đồ sớm đi. Bên chuỗi Vân Hà Fashion đã ngỏ ý mua lại cả căn mặt tiền này rồi. Thời buổi này ai còn giữ mấy tiệm may cũ kỹ nữa!"'},
    {title:'Không từ bỏ đam mê thời trang',speaker:pn,role:'self',face:'face_gentle',text:'Thừa hưởng đôi mắt thẩm mỹ và cuốn sổ phác thảo cũ của bà, '+pn+' không đành lòng nhìn tâm huyết cả đời của bà rơi vào tay người khác.\n\nGom trọn 1.600.000đ tiền tiết kiệm cuối cùng, cô tự tay lau dọn lại căn tiệm nhỏ của bà, tận dụng chiếc quầy gỗ cũ, hai giá treo và tấm gương viền vàng để nhập lô hàng đầu tiên.'},
    {title:'Ngày đầu tiên mở cửa lại tiệm',speaker:pn,role:'self',face:'face_starry',text:'"Mỗi bộ đồ mình phối vừa vặn cho khách không chỉ để xoay tiền trọ và giữ mặt bằng trước ông Trịnh, mà là từng bước đưa thương hiệu '+pn+' từ căn tiệm nhỏ trong hẻm vươn lên thành một Flagship Boutique thực thụ trên mảnh đất của bà."',doneLabel:'Bắt đầu mở tiệm'}
   ]
  };
 }
 if(id==='crisis_day4'){
  const canPay=state.cash>=450;
  return {
   id:'crisis_day4',badge:'Biến cố đầu game · Ngày 4',bg:lvl().bg||'Assets/shop.webp',
   scenes:[
    {title:'Vị khách không mời ngay trước cửa tiệm',speaker:'Ông Trịnh · Chủ nợ mặt bằng',role:'antagonist',face:'face_surprised',text:'Vừa mở đèn dọn giá treo cho Ngày 4, ông Trịnh đã đứng khoanh tay ngay trước cửa tiệm của '+pn+'.\n\n"Tưởng cháu xoay xở được thế nào, hóa ra vẫn loay hoay trong căn tiệm nhỏ này. Đến hạn giữ cọc đợt 1 rồi: đóng ngay 450.000đ, không thì tuần này tôi chốt sang tay mặt bằng cho bên Vân Hà!"'},
    {title:'Áp lực vốn xoay vòng',speaker:pn,role:'self',face:'face_pout',text:'450.000đ lúc này gần bằng cả một đợt nhập hàng mới. Trả ngay sẽ cạn vốn, nhưng nhượng bộ là mất luôn tiệm cũ của bà ngoại.'},
    {title:'Quyết định trước hạn chót',speaker:pn,role:'self',face:'face_gentle',text:replay?'Bạn đã đi qua bước ngoặt đầu tiên trước áp lực giữ cọc của ông Trịnh để bảo vệ tiệm cũ của bà ngoại.':'Ông Trịnh đang chờ câu trả lời ngay lúc này. '+pn+' sẽ xử lý ra sao?',
     choices:replay?null:[
      {label:'Trả thẳng 450.000đ giữ cọc đợt 1',desc:canPay?'Trừ 450.000đ tiền mặt · Giữ mặt bằng an toàn, nhận +4 Danh tiếng':'Cần đủ 450.000đ tiền mặt (hiện có '+fmt(state.cash)+')',disabled:!canPay,
       apply:()=>{state.cash-=450;state.rep+=4;state.storyFlags.day4Done=true;sfx('coin');toast('Đã đóng cọc giữ mặt bằng an toàn (+4 Danh tiếng)!');}},
      {label:'Nhận kèo bán tối thiểu 3 món tối nay',desc:'0đ trả trước · Đạt >= 3 món thưởng +200.000đ & +5 Danh tiếng; trượt kèo phạt -150.000đ & -2 Danh tiếng',
       apply:()=>{state.storyFlags.day4Done=true;state.storyChallenge={id:'day4_bet',label:'Kèo ông Trịnh: Bán >= 3 món tối nay',goalSold:3,rewardCash:200,rewardRep:5,penaltyCash:150,penaltyRep:2};sfx('tap');toast('Đã nhận kèo với ông Trịnh: Bán tối thiểu 3 món tối nay!');}},
      {label:'Khất nợ tạm thời để giữ vốn nhập hàng',desc:'Giữ nguyên tiền mặt · Mất 2 Danh tiếng và giảm 15% tinh thần',
       apply:()=>{const L=ensureLifeState(state);state.rep=Math.max(0,state.rep-2);L.mood=Math.max(0,L.mood-15);state.storyFlags.day4Done=true;sfx('error');toast('Đã khất nợ tạm thời (-2 Danh tiếng, -15% tinh thần).');}}
     ]
    }
   ]
  };
 }
 if(id==='crisis_day8'){
  const canShowcase=state.cash>=300;
  return {
   id:'crisis_day8',badge:'Biến cố giữa game · Ngày 8',bg:lvl().bg||'Assets/shop.webp',
   scenes:[
    {title:'Tin đồn phá giá từ đối thủ',speaker:'Bảo Trân · Bạn thân',role:'ally',face:'face_surprised',text:'Bảo Trân chạy vội tới báo tin: "'+pn+' ơi, bên Vân Hà Fashion vừa tung bài dìm hàng quanh khu này! Họ bảo tiệm cậu chỉ lấy đồ chợ gắn mác phối gu, còn chạy khuyến mãi phá giá để kéo khách đi!"'},
    {title:'Cuốn sổ phác thảo của bà ngoại',speaker:pn,role:'self',face:'face_pout',text:'Vân Hà không chỉ muốn mua mặt bằng cũ của bà ngoại, họ còn muốn bóp nghẹt thương hiệu '+pn+' ngay khi vừa có lượng khách quen đầu tiên.\n\n'+pn+' mở cuốn sổ phác thảo cũ của bà, hít một hơi thật sâu: đã tới lúc phản công bằng chính cái gu thời trang của mình.'},
    {title:'Chọn nước đi phản công',speaker:pn,role:'self',face:'face_starry',text:replay?'Giữa chiến dịch phá giá của Vân Hà Fashion, '+pn+' đã chọn đối diện trực diện để khẳng định chất riêng của thương hiệu.':'Chọn chiến lược ứng phó cho ca bán hàng hôm nay:',
     choices:replay?null:[
      {label:'Dựng góc di sản & câu chuyện sổ phác thảo (-300.000đ)',desc:canShowcase?'Trừ 300.000đ · Hôm nay +25% ngân sách khách, +2 lượt khách và +6 Danh tiếng':'Cần đủ 300.000đ tiền mặt (hiện có '+fmt(state.cash)+')',disabled:!canShowcase,
       apply:()=>{state.cash-=300;state.rep+=6;state.storyFlags.day8Done=true;state.storyChallenge={id:'day8_showcase',label:'Góc di sản bà ngoại (+25% ngân sách, +2 khách)',budgetMult:1.25,extraVisitors:2};sfx('coin');toast('Góc di sản thu hút mạnh khách hôm nay (+6 Danh tiếng)!');}},
      {label:'Lật kèo bằng thực lực: Bán >= 4 món hoặc Chuỗi x3',desc:'0đ · Thành công thưởng +280.000đ & +6 Danh tiếng; thất bại -3 Danh tiếng',
       apply:()=>{state.storyFlags.day8Done=true;state.storyChallenge={id:'day8_prove',label:'Lật kèo Vân Hà: Bán >= 4 món hoặc Chuỗi x3',goalSold:4,goalStreak:3,rewardCash:280,rewardRep:6,penaltyRep:3};sfx('tap');toast('Đã kích hoạt thử thách lật kèo Vân Hà cho hôm nay!');}},
      {label:'Hạ nhiệt bằng ưu đãi nhẹ để giữ lượng khách',desc:'Không tốn vốn · Hôm nay ngân sách khách giảm 10%, tránh rủi ro mất uy tín',
       apply:()=>{state.storyFlags.day8Done=true;state.storyChallenge={id:'day8_safe',label:'Hạ nhiệt tin đồn (-10% ngân sách hôm nay)',budgetMult:0.90};sfx('tap');toast('Đã chọn phương án giữ khách an toàn cho hôm nay.');}}
     ]
    }
   ]
  };
 }
 if(id==='crisis_day14'){
  const canPopup=state.cash>=300,canMini=state.cash>=120;
  return {
   id:'crisis_day14',badge:'Biến cố mở rộng · Ngày 14',bg:lvl().bg||'Assets/shop.webp',
   scenes:[
    {title:'Thư mời từ Ban tổ chức Phố đi bộ',speaker:'Chị Hạnh · Hội thương nhân',role:'ally',face:'face_starry',text:'"Cuối tuần này phố đi bộ mở khu Pop-up thời trang thiết kế. Chị đã đề cử thương hiệu '+pn+' vào danh sách khách mời đặc biệt, khách sang và giới trẻ sẽ đổ về rất đông!"'},
    {title:'Cơ hội bứt phá giữa chặng',speaker:pn,role:'self',face:'face_gentle',text:'Nếu nhận dựng gian hàng Pop-up, tiệm cần bỏ vốn trang trí nhưng sẽ hút mạnh lượng khách chi tiêu cao. Em chọn phương án nào cho hôm nay?',
     choices:replay?[
      {label:'Đã xem lại biến cố Ngày 14',sub:'Đóng hồi ức',tone:'primary',apply:()=>{}}
     ]:[
      {label:'Đầu tư gian hàng Pop-up lớn (-300.000đ)',sub:'Thử thách bán >= 5 món hôm nay (+18% ngân sách, +2 khách) · Đạt thưởng +750k, +8 DT & Viral',tone:'primary',disabled:!canPopup,
       apply:()=>{state.cash-=300;state.spent=(state.spent||0)+300;state.storyFlags.day14Done=true;state.storyChallenge={id:'day14_popup',label:'Pop-up Phố Đi Bộ: Bán >= 5 món hôm nay',goalSold:5,rewardCash:750,rewardRep:8,fallbackCash:150,fallbackRep:2,budgetMult:1.18,extraVisitors:2};sfx('coin');toast('Đã dựng gian hàng Pop-up! Mục tiêu hôm nay: bán tối thiểu 5 món.');}},
      {label:'Thuê góc trưng bày mini (-120.000đ)',sub:'Ăn chắc +4 Danh tiếng & thêm +2 lượt khách hôm nay',tone:'secondary',disabled:!canMini,
       apply:()=>{state.cash-=120;state.spent=(state.spent||0)+120;state.rep+=4;state.storyFlags.day14Done=true;state.storyChallenge={id:'day14_mini',label:'Góc trưng bày Pop-up mini (+2 khách)',extraVisitors:2};sfx('coin');toast('Đã mở góc trưng bày mini (+4 Danh tiếng, +2 khách hôm nay).');}},
      {label:'Ở lại tập trung giữ tiệm chính',sub:'Giữ nguyên vốn, hồi +15% Năng lượng & +1 Danh tiếng',tone:'secondary',
       apply:()=>{const L=ensureLifeState(state);L.energy=Math.min(100,L.energy+15);state.rep+=1;state.storyFlags.day14Done=true;sfx('tap');toast('Ở lại giữ nhịp tiệm chính (+15% Năng lượng, +1 Danh tiếng).');}}
     ]}
   ]
  };
 }
 if(id==='crisis_day20'){
  const hasLimited=SKETCH_ITEMS.some(p=>(state.stock[p.id]||0)>0);
  return {
   id:'crisis_day20',badge:'Cao trào thương hiệu · Ngày 20',bg:lvl().bg||'Assets/studio.webp',
   scenes:[
    {title:'Lời thách đấu đêm Gala',speaker:'Vân Hà · Chuỗi Vân Hà Fashion',role:'antagonist',face:'face_pout',text:'"Không ngờ tiệm nhỏ của '+pn+' trụ được tới hôm nay. Tối nay là Đêm Gala Thời Trang của cả khu phố — dám lên sân khấu so doanh số và gu thiết kế trực diện với Vân Hà không?"'},
    {title:'Khẳng định di sản tiệm may của bà ngoại',speaker:pn,role:'self',face:'face_starry',text:'Đây là cơ hội lớn nhất từ trước tới nay để cả khu phố công nhận thương hiệu '+pn+'. Bạn sẽ đáp trả thế nào?',
     choices:replay?[
      {label:'Đã xem lại cao trào Ngày 20',sub:'Đóng hồi ức',tone:'primary',apply:()=>{}}
     ]:[
      {label:'Nhận kèo sân khấu chính (Bán >= 6 món hoặc Chuỗi x4)',sub:'+22% ngân sách & +3 khách hôm nay · Thắng nhận +1.100.000đ, +12 DT, +40 XP & Viral',tone:'primary',
       apply:()=>{state.storyFlags.day20Done=true;state.storyChallenge={id:'day20_gala',label:'Đêm Gala Vân Hà: Bán >= 6 món hoặc Chuỗi x4',goalSold:6,goalStreak:4,rewardCash:1100,rewardRep:12,penaltyRep:3,budgetMult:1.22,extraVisitors:3};sfx('levelUp');toast('Đã nhận kèo Đêm Gala với Vân Hà Fashion! Bứt phá tối nay nhé!');}},
      {label:'Trưng bày Bộ sưu tập Sổ phác thảo (Cần >= 1 món Limited)',sub:'Ghi dấu di sản ngay lập tức: +500.000đ, +9 Danh tiếng, +30 XP & Viral ngày mai',tone:'secondary',disabled:!hasLimited,
       apply:()=>{state.cash+=500;state.rep+=9;state.kocPending=Math.max(state.kocPending||0,1);addSkillXp(30);state.storyFlags.day20Done=true;sfx('levelUp');flashDramaBanner('Dấu Ấn Sổ Phác Thảo','+500.000đ · +9 Danh tiếng · Viral ngày mai','viral');toast('Bộ sưu tập Limited gây tiếng vang lớn tại Đêm Gala!');}},
      {label:'Tổ chức đêm tri ân khách quen tại tiệm',sub:'An toàn tuyệt đối: +250.000đ, +4 Danh tiếng & +20% Tinh thần',tone:'secondary',
       apply:()=>{const L=ensureLifeState(state);state.cash+=250;state.rep+=4;L.mood=Math.min(100,L.mood+20);state.storyFlags.day20Done=true;sfx('coin');toast('Đêm tri ân khách quen ấm cúng (+250.000đ, +4 Danh tiếng).');}}
     ]}
   ]
  };
 }
 if(id==='lvl_1'){
  return {
   id:'lvl_1',badge:'Cột mốc · Tiệm góc phố',bg:'Assets/shop.webp',
   scenes:[
    {title:'Khách cũ của bà ngoại tìm đến',speaker:'Khách quen lớn tuổi',role:'ally',face:'face_laugh',text:'"Nhìn cách cháu phối màu áo với dáng váy ở góc phố này, cô nhận ra ngay nét tinh tế giống hệt tiệm may của bà ngoại cháu ngày xưa! Để cô giới thiệu thêm bạn bè ghé ủng hộ."'},
    {title:'Bước đệm đầu tiên',speaker:pn,role:'self',face:'face_starry',text:'Từ căn tiệm nhỏ khuất trong hẻm, không gian tiệm góc phố rộng rãi đón khách đông hơn hẳn. '+pn+' biết mình đang đi đúng hướng để sớm mở rộng ra mặt phố lớn.',doneLabel:'Tiếp tục kinh doanh'}
   ]
  };
 }
 if(id==='lvl_2'){
  return {
   id:'lvl_2',badge:'Cột mốc · Boutique mặt phố',bg:'Assets/shop.webp',
   scenes:[
    {title:'Ánh đèn cửa kính đầu tiên',speaker:pn,role:'self',face:'face_gentle',text:'Ánh đèn vàng hắt qua cửa kính mặt tiền sáng bừng cả góc phố. '+pn+' trang trọng đặt chiếc kéo may cũ và cuốn sổ phác thảo của bà ngoại lên kệ ngay sau quầy thu ngân.'},
    {title:'Lời nhắn từ đối thủ',speaker:'Vân Hà · Giám đốc Vân Hà Fashion',role:'antagonist',face:'face_pout',text:'Một tấm thiệp chúc mừng lạnh lùng được gửi tới: "Mở rộng được ra mặt phố cũng khá đấy. Nhưng để giữ nổi mặt bằng cũ của bà ngoại cô thì còn xa lắm."',doneLabel:'Vào Boutique ngay'}
   ]
  };
 }
 if(id==='lvl_3'){
  return {
   id:'lvl_3',badge:'Biến cố hậu trung game · Studio',bg:'Assets/studio.webp',
   scenes:[
    {title:'Lời đề nghị mua đứt',speaker:'Vân Hà · Giám đốc Vân Hà Fashion',role:'antagonist',face:'face_surprised',text:'Ngay ngày khai trương Studio, đích thân giám đốc Vân Hà bước vào.\n\n"Tài phối đồ của cô khá hơn tôi nghĩ. Sang nhượng lại cuốn sổ phác thảo của bà cô và rút khỏi khu này đi, tôi trả ngay khoản tiền lớn để cô sống nhàn hạ."'},
    {title:'Lựa chọn của người làm thời trang',speaker:pn,role:'self',face:'face_starry',text:replay?'Tại Studio thời trang, '+pn+' đã giữ vững lập trường trước lời đề nghị mua đứt từ Vân Hà Fashion để tiến thẳng tới giấc mơ Boutique cao cấp.':'Trước lời đề nghị đầy cám dỗ của Vân Hà, '+pn+' sẽ trả lời thế nào?',
     choices:replay?null:[
      {label:'Từ chối thẳng thừng — Giữ trọn di sản của bà',desc:'Nhận +10 Danh tiếng và hồi đầy 100% tinh thần để tiến lên Boutique',
       apply:()=>{const L=ensureLifeState(state);state.rep+=10;L.mood=100;state.storyFlags.lvl3Done=true;sfx('levelUp');toast('Đã từ chối Vân Hà, giữ trọn di sản (+10 Danh tiếng, 100% tinh thần)!');}},
      {label:'Không bán di sản — Chỉ nhận hợp đồng tư vấn 1 đợt',desc:'Giữ nguyên sổ phác thảo, nhận +450.000đ vốn xoay vòng & +3 Danh tiếng',
       apply:()=>{state.cash+=450;state.rep+=3;state.storyFlags.lvl3Done=true;sfx('coin');toast('Giữ nguyên di sản và thu về +450.000đ vốn (+3 Danh tiếng)!');}}
     ]
    }
   ]
  };
 }
 return {
  id:'lvl_4',badge:'Chương kết · Flagship Boutique',bg:'Assets/boutique.webp',
  scenes:[
   {title:'Hồi sinh trọn vẹn trên mảnh đất cũ',speaker:pn,role:'self',face:'face_laugh',text:'Đèn chùm pha lê bật sáng, tấm biển hiệu '+pn+' lấp lánh ngay trên mảnh đất từng là tiệm may nhỏ của bà ngoại. Ông Trịnh đã thanh lý xong toàn bộ giấy nợ, còn cuốn sổ phác thảo năm nào nay nằm trang trọng ở vị trí trung tâm.'},
   {title:'Giấc mơ thành hiện thực',speaker:pn,role:'self',face:'face_starry',text:'Từ 1.600.000đ mở lại căn tiệm nhỏ của bà ngoại qua bao ngày lo vốn và cạnh tranh, đam mê thời trang đã đưa '+pn+' chạm tới đỉnh cao Flagship Boutique. Hành trình sáng tạo vẫn còn tiếp tục!',doneLabel:'Khai trương Boutique'}
  ]
 };
}
let activeStory=null;
function ensureStoryDom(){
 let ov=document.getElementById('storyOverlay');
 if(ov)return ov;
 ov=document.createElement('div');
 ov.id='storyOverlay';
 ov.className='story-overlay';
 ov.hidden=true;
 ov.innerHTML='<div class="story-card"><div class="story-bg" id="storyBg"></div><div class="story-stage"><canvas id="storyCanvas" width="768" height="2048"></canvas></div><div class="story-box"><div class="story-top"><span class="story-chapter" id="storyChapter"></span><button type="button" class="story-skip" id="storySkip">Bỏ qua</button></div><div class="story-body"><h2 class="story-title" id="storyTitle"></h2><span class="story-speaker" id="storySpeaker"></span><p class="story-text" id="storyText"></p><div class="story-choices" id="storyChoices" hidden></div></div><div class="story-foot"><div class="story-dots" id="storyDots"></div><div class="story-nav"><button type="button" class="secondary" id="storyPrev">Quay lại</button><button type="button" class="primary" id="storyNext">Tiếp tục</button></div></div></div></div>';
 document.body.appendChild(ov);
 return ov;
}
function closeStoryOverlay(){
 const ov=document.getElementById('storyOverlay');
 if(ov)ov.hidden=true;
 const cb=activeStory&&activeStory.onDone;
 if(activeStory&&activeStory.chapter.id==='intro'&&!state.storySeen){state.storySeen=true;save();}
 activeStory=null;
 if(typeof cb==='function')cb();
 renderTutorialGuide();
 checkGrandFinale();
}
function renderStoryScene(){
 if(!activeStory)return;
 const {chapter,idx}=activeStory;
 const sc=chapter.scenes[idx];
 if(!sc){closeStoryOverlay();return;}
 const ov=ensureStoryDom();
 ov.hidden=false;
 const bgEl=document.getElementById('storyBg');
 if(bgEl)bgEl.style.backgroundImage='url("'+(sc.bg||chapter.bg||'Assets/shop.webp')+'")';
 document.getElementById('storyChapter').textContent=chapter.badge;
 document.getElementById('storyTitle').textContent=sc.title;
 const sp=document.getElementById('storySpeaker');
 sp.textContent=sc.speaker||playerName();
 sp.className='story-speaker'+(sc.role==='antagonist'?' antagonist':sc.role==='ally'?' ally':'');
 document.getElementById('storyText').textContent=sc.text;
 const cv=document.getElementById('storyCanvas');
 if(cv){
  const outfit=Object.assign({},Fitting.normalize(state.outfit),sc.face?{face:sc.face}:{});
  Fitting.draw(cv,outfit).catch(()=>{});
 }
 const chWrap=document.getElementById('storyChoices');
 const prevBtn=document.getElementById('storyPrev');
 const nextBtn=document.getElementById('storyNext');
 const skipBtn=document.getElementById('storySkip');
 const hasChoices=Array.isArray(sc.choices)&&sc.choices.length>0;
 if(hasChoices){
  chWrap.hidden=false;
  chWrap.innerHTML=sc.choices.map((c,ci)=>'<button type="button" class="story-choice-btn" data-sc="'+ci+'" '+(c.disabled?'disabled':'')+'><b>'+c.label+'</b><small>'+c.desc+'</small></button>').join('');
  chWrap.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>{
   const choice=sc.choices[Number(b.dataset.sc)];
   if(!choice||choice.disabled)return;
   if(typeof choice.apply==='function')choice.apply();
   save();render();
   closeStoryOverlay();
  });
  nextBtn.hidden=true;
  skipBtn.hidden=true;
 }else{
  chWrap.hidden=true;
  chWrap.innerHTML='';
  nextBtn.hidden=false;
  skipBtn.hidden=false;
  nextBtn.textContent=(idx===chapter.scenes.length-1)?(sc.doneLabel||'Đóng'):'Tiếp tục';
 }
 prevBtn.hidden=idx===0;
 document.getElementById('storyDots').innerHTML=chapter.scenes.map((_,i)=>'<i class="'+(i===idx?'active':'')+'"></i>').join('');
 prevBtn.onclick=()=>{if(!activeStory||activeStory.idx<=0)return;activeStory.idx--;sfx('tap');renderStoryScene();};
 nextBtn.onclick=()=>{
  if(!activeStory)return;
  if(activeStory.idx>=chapter.scenes.length-1){sfx('tap');closeStoryOverlay();}
  else{activeStory.idx++;sfx('tap');renderStoryScene();}
 };
 skipBtn.onclick=()=>{sfx('tap');closeStoryOverlay();};
}
function openStoryOverlay(chapterId,{replay=false,onDone=null}={}){
 const chapter=getStoryChapter(chapterId,replay);
 if(!chapter)return;
 unlockStoryChapter(chapterId);
 if(chapterId==='intro')state.storySeen=true;
 save();
 activeStory={chapter,idx:0,replay,onDone};
 renderStoryScene();
}
function openStoryArchiveModal(){
 ensureStoryState(state);
 const rows=STORY_CATALOG.map(item=>{
  const unlocked=item.id==='intro'||state.storyUnlocked.includes(item.id);
  return '<div class="story-archive-item '+(unlocked?'':'locked')+'"><div><b>'+item.tag+' — '+item.title+'</b><small>'+(unlocked?'Đã mở khóa':item.hint)+'</small></div>'+(unlocked?'<button type="button" class="soft" data-replay="'+item.id+'">Xem lại</button>':'<span class="muted" style="font-size:11.5px">Chưa mở</span>')+'</div>';
 }).join('');
 modal('Cốt truyện & Biến cố','<p class="muted" style="margin:0 0 6px;font-size:12.5px">Hành trình hồi sinh tiệm may của bà ngoại cùng các biến cố đầu game, giữa game và cột mốc nâng cấp.</p><div class="story-archive-list">'+rows+'</div>');
 $('modalBody').querySelectorAll('[data-replay]').forEach(b=>b.onclick=()=>{
  const cid=b.dataset.replay;
  closeModal();
  openStoryOverlay(cid,{replay:true});
 });
}
function ensureEventDeckState(s){
 if(!Number.isInteger(s.lastRandEvDay)||s.lastRandEvDay<0)s.lastRandEvDay=0;
 if(!Array.isArray(s.seenRandEvIds))s.seenRandEvIds=[];
 if(!s.dayMod||typeof s.dayMod!=='object')s.dayMod={visitors:0,budget:0,label:''};
 if(!Number.isFinite(s.dayMod.visitors))s.dayMod.visitors=0;
 if(!Number.isFinite(s.dayMod.budget))s.dayMod.budget=0;
 if(typeof s.dayMod.label!=='string')s.dayMod.label='';
}
ensureEventDeckState(state);
function topStockItem(){
 const list=sellableItems.filter(p=>!p.sketchbook&&(state.stock[p.id]||0)>0).sort((a,b)=>(state.stock[b.id]||0)-(state.stock[a.id]||0));
 return list[0]||sellableItems.find(p=>(state.stock[p.id]||0)>0)||null;
}
function totalStockCount(){return sellableItems.reduce((a,p)=>a+(state.stock[p.id]||0),0);}
function getRandomEventsPool(){
 const L=ensureLifeState(state),pn=playerName(),topIt=topStockItem(),totStk=totalStockCount();
 return [
  {id:'blackout',tag:'Sự kiện bất ngờ · Khu phố',title:'Cúp điện cục bộ dãy tiệm đầu phố',desc:'Trạm biến áp cuối phố gặp sự cố ngay trước giờ mở cửa. Nhiều cửa tiệm xung quanh đã tối om, nhưng lượng khách dạo phố vẫn khá đông.',choices:[
   {label:'Thuê máy phát điện mini (-120.000đ)',sub:'Tiệm sáng rực hút khách các cửa hàng xung quanh (+2 khách hôm nay, +2 Danh tiếng)',disabled:state.cash<120,apply:()=>{state.cash-=120;state.spent=(state.spent||0)+120;state.rep+=2;state.dayMod={visitors:2,budget:0.05,label:'Máy phát sáng rực (+2 khách)'};sfx('coin');toast('Thuê máy phát thành công! Tiệm sáng nổi bật nhất dãy phố (+2 khách, +2 DT).');}},
   {label:'Thắp đèn pin dự phòng bán ấm cúng (-10 Năng lượng)',sub:'Không tốn tiền mặt, khách thích không gian nhẹ nhàng (+8% ngân sách hôm nay)',disabled:L.energy<10,apply:()=>{L.energy=Math.max(0,L.energy-10);state.dayMod={visitors:0,budget:0.08,label:'Đèn ấm cúng (+8% ngân sách)'};sfx('tap');toast('Bật đèn dự phòng gọn gàng (+8% ngân sách hôm nay).');}},
   {label:'Dành thời gian nghỉ ngơi chỉnh trang lại tiệm',sub:'Hồi +25% Năng lượng & +15% Tinh thần (không mất tiền)',apply:()=>{L.energy=Math.min(100,L.energy+25);L.mood=Math.min(100,L.mood+15);sfx('tap');toast('Nghỉ ngơi lấy sức trước giờ bán (+25% Năng lượng, +15% Tinh thần).');}}
  ]},
  {id:'film_stylist',tag:'Cơ hội hợp tác · Đoàn phim',title:'Stylist đoàn phim ghé mượn đồ gấp',desc:'Một stylist trẻ đang quay MV gần khu phố cần gấp 1 mẫu đồ đẹp cho diễn viên phụ trong tối nay và sẵn sàng trả phí thuê ngay.',choices:[
   {label:'Giao ngay 1 mẫu từ kho ('+(topIt?topIt.name:'Cần có hàng')+')',sub:'Nhận ngay +220.000đ, +3 Danh tiếng & +15 XP Kỹ năng (trừ 1 cái trong kho)',disabled:!topIt,apply:()=>{state.stock[topIt.id]--;state.cash+=220;state.revenue+=220;state.rep+=3;addSkillXp(15);sfx('coin');toast('Stylist cực kỳ hài lòng! Thu +220.000đ & +3 Danh tiếng.');}},
   {label:'Mời xem danh mục bán lẻ nguyên giá',sub:'Giữ nguyên hàng tồn, nhận +1 Danh tiếng & +1 lượt khách tò mò hôm nay',apply:()=>{state.rep+=1;state.dayMod={visitors:1,budget:0,label:'Khách đoàn phim ghé (+1 khách)'};sfx('tap');toast('Đoàn phim hứa hẹn sẽ ghé lại mua lẻ (+1 khách, +1 Danh tiếng).');}}
  ]},
  {id:'surplus_lot',tag:'Đầu mối Chợ sỉ · Giá hời',title:'Lô hàng xuất dư thanh lý cuối buổi',desc:'Chị Hạnh nhắn riêng có 1 lô nhỏ gồm 3 mẫu thời trang đẹp bị dư đơn xuất khẩu, để lại trọn gói chỉ 260.000đ nếu lấy ngay.',choices:[
   {label:'Ôm trọn lô 3 mẫu xuất dư (-260.000đ)',sub:'Cộng thẳng +3 món ngẫu nhiên vào Kho hàng với giá siêu hời',disabled:state.cash<260,apply:()=>{state.cash-=260;state.spent=(state.spent||0)+260;const pool=sellableItems.filter(p=>!p.sketchbook&&!p.festival);const pickedNames=[];for(let i=0;i<3;i++){const it=pool[Math.floor(Math.random()*pool.length)];if(it){state.stock[it.id]=(state.stock[it.id]||0)+1;pickedNames.push(it.name);}}sfx('coin');toast('Đã nhập lô hời (+3 món): '+pickedNames.join(', '));}},
   {label:'Bỏ qua để giữ dòng tiền mặt',sub:'An toàn vốn, +10% Tinh thần',apply:()=>{L.mood=Math.min(100,L.mood+10);sfx('tap');toast('Giữ vững dòng tiền mặt cho kế hoạch nâng cấp.');}}
  ]},
  {id:'stitch_issue',tag:'Chăm sóc khách hàng',title:'Khách quay lại báo đường chỉ bị tuột',desc:'Một vị khách mua đồ hôm trước ghé lại tiệm phàn nàn đường may viền áo bị lỏng chỉ nhẹ. Xung quanh đang có vài khách mới đứng xem.',choices:[
   {label:'Đổi mẫu mới & gửi quà xin lỗi (-140.000đ)',sub:'+4 Danh tiếng & tự động lên đánh giá 5 sao trên Bản tin khách hàng',disabled:state.cash<140,apply:()=>{state.cash-=140;state.spent=(state.spent||0)+140;state.rep+=4;logCustomerReview(5,'Ngọc Diệp','Khách quen','Tiệm '+pn+' xử lý bảo hành cực kỳ có tâm, đổi mới ngay không chần chừ!');sfx('levelUp');toast('Khách tấm tắc khen cách phục vụ (+4 Danh tiếng, đánh giá 5 sao)!');}},
   {label:'Tự tay khâu chỉnh tỉ mỉ tại chỗ (-15 Năng lượng)',sub:'Không tốn tiền, giữ trọn uy tín (+2 Danh tiếng, +12 XP Kỹ năng)',disabled:L.energy<15,apply:()=>{L.energy=Math.max(0,L.energy-15);state.rep+=2;addSkillXp(12);sfx('tap');toast('Đường may gọn đẹp như mới (+2 Danh tiếng, +12 XP Kỹ năng).');}},
   {label:'Từ chối đổi trả vì hàng đã qua sử dụng',sub:'Giữ tiền mặt nhưng mất -2 Danh tiếng',apply:()=>{state.rep=Math.max(0,state.rep-2);sfx('error');toast('Khách rời đi không vui (-2 Danh tiếng).');}}
  ]},
  {id:'night_vlog',tag:'Truyền thông thời trang',title:'YouTuber quay Vlog khám phá boutique ghé tiệm',desc:'Một kênh YouTube 200k lượt theo dõi đang quay vlog các tiệm thời trang địa phương và muốn ghé quay cận cảnh góc trưng bày của '+pn+'.',choices:[
   {label:'Tài trợ 1 mẫu trong kho để lên sóng ('+(topIt?topIt.name:'Cần có hàng')+')',sub:'Trừ 1 món trong kho · Kích hoạt Viral ngày mai (+3 Danh tiếng)',disabled:!topIt,apply:()=>{state.stock[topIt.id]--;state.rep+=3;state.kocPending=Math.max(state.kocPending||0,1);sfx('levelUp');flashDramaBanner('Lên Sóng Vlog Thời Trang','+3 Danh tiếng · Viral ngày mai','viral');toast('Clip lên xu hướng! Ngày mai khách sẽ đổ về đông hơn.');}},
   {label:'Mời quay tự nhiên không tài trợ',sub:'Giữ nguyên kho hàng, nhận +1 lượt khách hôm nay & +1 Danh tiếng',apply:()=>{state.rep+=1;state.dayMod={visitors:1,budget:0,label:'Khách tò mò từ Vlog (+1 khách)'};sfx('tap');toast('Nhóm quay vlog gửi lời cảm ơn (+1 khách hôm nay, +1 Danh tiếng).');}}
  ]},
  {id:'sudden_rain',tag:'Thời tiết bất ngờ',title:'Cơn mưa rào thoáng qua trước giờ mở cửa',desc:'Mưa rào đổ xuống bất chợt làm con phố vắng đi một nhịp, nhưng nhiều người đang tìm chỗ trú mưa dọc hai bên mái hiên.',choices:[
   {label:'Mở cửa đón khách trú mưa & mời trà ấm (-90.000đ)',sub:'Khách trú mưa nán lại xem đồ đông bất ngờ (+2 khách, +12% ngân sách)',disabled:state.cash<90,apply:()=>{state.cash-=90;state.spent=(state.spent||0)+90;state.dayMod={visitors:2,budget:0.12,label:'Trú mưa ấm cúng (+2 khách, +12% ngân sách)'};sfx('coin');toast('Khách trú mưa rất thích không khí ấm cúng của tiệm (+2 khách, +12% ngân sách)!');}},
   {label:'Tự tay thu gọn giá treo vào sâu (-12 Năng lượng)',sub:'Bảo vệ hàng khô ráo, không tốn chi phí',disabled:L.energy<12,apply:()=>{L.energy=Math.max(0,L.energy-12);sfx('tap');toast('Đã che chắn toàn bộ hàng hóa an toàn.');}}
  ]},
  {id:'student_club',tag:'Đơn hàng nhóm',title:'Câu lạc bộ sinh viên hỏi mua nhanh 2 món',desc:'Hai bạn đại diện câu lạc bộ nghệ thuật đang cần gấp 2 món đồ bất kỳ để chụp ảnh sự kiện tối nay với mức giá trọn gói 320.000đ.',choices:[
   {label:'Chốt nhanh đơn nhóm 2 món (+320.000đ)',sub:'Giao 2 món từ kho, thu ngay +320.000đ & +2 Danh tiếng',disabled:totStk<2,apply:()=>{let rem=2;for(const p of sellableItems){if(rem<=0)break;while((state.stock[p.id]||0)>0&&rem>0){state.stock[p.id]--;rem--;}}state.cash+=320;state.revenue+=320;state.rep+=2;addSkillXp(12);sfx('coin');toast('Chốt gọn đơn câu lạc bộ (+320.000đ, +2 Danh tiếng)!');}},
   {label:'Hẹn dịp khác để giữ hàng bày giá',sub:'Không xuất kho, giữ thiện cảm (+1 Danh tiếng)',apply:()=>{state.rep+=1;sfx('tap');toast('Các bạn hẹn sẽ ghé lại vào cuối tuần (+1 Danh tiếng).');}}
  ]},
  {id:'grandma_buttons',tag:'Kỷ vật gia đình',title:'Tìm thấy hộp cúc ngọc trai & ruy băng của bà ngoại',desc:'Khi dọn lại ngăn kéo cũ, bạn thấy hộp cúc ngọc trai và ruy băng lụa bà ngoại cất giữ từ ngày mở tiệm may.',choices:[
   {label:'Gắn trang trí điểm nhấn cho giá treo hôm nay',sub:'Tăng nét thủ công cao cấp (+14% ngân sách khách hôm nay, +2 Danh tiếng)',apply:()=>{state.rep+=2;state.dayMod={visitors:0,budget:0.14,label:'Điểm nhấn ruy băng cổ (+14% ngân sách)'};sfx('levelUp');toast('Khách trầm trồ trước nét thủ công tinh tế (+14% ngân sách, +2 DT).');}},
   {label:'Cất vào hộp dụng cụ Xưởng may',sub:'Truyền cảm hứng nghề may: +20% Năng lượng, +20% Tinh thần & +18 XP Kỹ năng',apply:()=>{L.energy=Math.min(100,L.energy+20);L.mood=Math.min(100,L.mood+20);addSkillXp(18);sfx('levelUp');toast('Cảm hứng nghề may dâng trào (+20% NL, +20% Tinh thần, +18 XP).');}}
  ]},
  {id:'neighbor_help',tag:'Tình làng nghĩa xóm',title:'Cô bán phụ kiện kế bên nhờ trông hàng giúp 1 tiếng',desc:'Cô hàng xóm có việc nhà đột xuất, nhờ bạn trông giúp quầy và bán giùm khách quen nếu có người hỏi.',choices:[
   {label:'Nhận trông giúp (-10 Năng lượng)',sub:'Nhận +150.000đ tiền cảm ơn, +2 Danh tiếng & +10% Tinh thần',disabled:L.energy<10,apply:()=>{L.energy=Math.max(0,L.energy-10);L.mood=Math.min(100,L.mood+10);state.cash+=150;state.rep+=2;sfx('coin');toast('Cô hàng xóm gửi +150.000đ cảm ơn và giới thiệu thêm khách (+2 DT).');}},
   {label:'Khéo từ chối để tập trung tư vấn khách',sub:'Giữ trọn năng lượng, tư vấn kỹ hơn (+10% ngân sách hôm nay)',apply:()=>{state.dayMod={visitors:0,budget:0.10,label:'Tư vấn tập trung (+10% ngân sách)'};sfx('tap');toast('Tập trung tối đa cho ca bán tối nay (+10% ngân sách).');}}
  ]},
  {id:'street_press',tag:'Báo chí địa phương',title:'Phóng viên mục Thời trang phố xin phỏng vấn nhanh',desc:'Một phóng viên báo địa phương ấn tượng với biển hiệu '+pn+' và muốn viết một bài ngắn về câu chuyện khởi nghiệp của bạn.',choices:[
   {label:'Chia sẻ câu chuyện tiệm may của bà ngoại (-8 Năng lượng)',sub:'Bài viết lan tỏa tốt (+4 Danh tiếng & +1 lượt khách hôm nay)',disabled:L.energy<8,apply:()=>{L.energy=Math.max(0,L.energy-8);state.rep+=4;state.dayMod={visitors:1,budget:0.05,label:'Bài báo địa phương (+1 khách)'};sfx('levelUp');toast('Bài báo nhận nhiều phản hồi tích cực (+4 Danh tiếng, +1 khách).');}},
   {label:'Tặng kèm ưu đãi nhỏ cho độc giả ghé tiệm (-100.000đ)',sub:'Kéo lượng khách đông vượt trội (+3 lượt khách hôm nay & +2 Danh tiếng)',disabled:state.cash<100,apply:()=>{state.cash-=100;state.spent=(state.spent||0)+100;state.rep+=2;state.dayMod={visitors:3,budget:0,label:'Ưu đãi độc giả (+3 khách)'};sfx('coin');toast('Độc giả cầm bài báo ghé tiệm rất đông (+3 khách, +2 Danh tiếng)!');}}
  ]},
  {id:'market_inspect',tag:'Quản lý khu phố',title:'Đội quản lý phố kiểm tra an toàn điện & trưng bày',desc:'Ban quản lý khu phố đi rà soát hệ thống điện chiếu sáng và lối đi mặt tiền trước giờ mở cửa.',choices:[
   {label:'Nâng cấp ổ cắm & đèn đạt chuẩn (-110.000đ)',sub:'Đạt danh hiệu gian hàng kiểu mẫu (+3 Danh tiếng, +10% ngân sách)',disabled:state.cash<110,apply:()=>{state.cash-=110;state.spent=(state.spent||0)+110;state.rep+=3;state.dayMod={visitors:0,budget:0.10,label:'Gian hàng kiểu mẫu (+10% ngân sách)'};sfx('coin');toast('Gian hàng đạt chuẩn kiểu mẫu (+3 Danh tiếng, +10% ngân sách).');}},
   {label:'Tự sắp xếp lại dây điện gọn gàng (-14 Năng lượng)',sub:'Qua vòng kiểm tra an toàn không tốn tiền (+1 Danh tiếng)',disabled:L.energy<14,apply:()=>{L.energy=Math.max(0,L.energy-14);state.rep+=1;sfx('tap');toast('Đạt yêu cầu kiểm tra an toàn (+1 Danh tiếng).');}}
  ]},
  {id:'gift_wrap',tag:'Yêu cầu đặc biệt',title:'Khách du lịch muốn đặt gói quà hộp thủ công',desc:'Một vị khách phương xa muốn mua hộp quà bọc giấy kraft kèm thiệp viết tay để tặng người thân ngay tối nay.',choices:[
   {label:'Chuẩn bị hộp kraft & thiệp viết tay (-80.000đ)',sub:'Khách hài lòng thưởng nóng +220.000đ (lãi +140k) & +2 Danh tiếng',disabled:state.cash<80,apply:()=>{state.cash+=140;state.revenue+=220;state.spent=(state.spent||0)+80;state.rep+=2;sfx('coin');toast('Khách cực kỳ ưng ý hộp quà thủ công (+140.000đ lãi ròng, +2 DT)!');}},
   {label:'Gói túi giấy chỉnh chu miễn phí',sub:'Không tốn vốn, nhận +1 Danh tiếng & +10 XP Kỹ năng',apply:()=>{state.rep+=1;addSkillXp(10);sfx('tap');toast('Khách cảm ơn sự chu đáo (+1 Danh tiếng, +10 XP).');}}
  ]}
 ];
}
function pickRandomEvent(){
 ensureEventDeckState(state);
 const pool=getRandomEventsPool();
 const freshPool=pool.filter(e=>!state.seenRandEvIds.includes(e.id));
 const src=freshPool.length?freshPool:pool;
 const ev=src[Math.floor(Math.random()*src.length)];
 state.seenRandEvIds.push(ev.id);
 if(state.seenRandEvIds.length>8)state.seenRandEvIds=state.seenRandEvIds.slice(-8);
 return ev;
}
function openRandomEventModal(){
 const ev=pickRandomEvent();
 state.lastRandEvDay=state.day;
 save();
 const btns=ev.choices.map((ch,idx)=>
  '<button type="button" class="rand-ev-choice" data-rev-idx="'+idx+'" '+(ch.disabled?'disabled':'')+'><b>'+ch.label+'</b><small>'+ch.sub+'</small></button>'
 ).join('');
 modal(ev.title,
  '<span class="rand-ev-tag">'+ev.tag+' · Ngày '+state.day+'</span>'+
  '<p class="rand-ev-desc">'+ev.desc+'</p>'+
  '<div class="rand-ev-choices">'+btns+'</div>'
 );
 $('modalBody').querySelectorAll('[data-rev-idx]').forEach(b=>b.onclick=()=>{
  const idx=Number(b.dataset.revIdx);
  const ch=ev.choices[idx];
  if(!ch||ch.disabled)return;
  ch.apply();
  ensureCompleteState(state);state.stats.randEventsDone=(state.stats.randEventsDone||0)+1;
  addSkillXp(8);
  save();closeModal();render();
 });
}
function checkDailyStoryTrigger(){
 ensureStoryState(state);
 ensureEventDeckState(state);
 if(state.day>=4&&!state.storyFlags.day4Done){openStoryOverlay('crisis_day4');return true;}
 if(state.day>=8&&!state.storyFlags.day8Done){openStoryOverlay('crisis_day8');return true;}
 if(state.day>=14&&!state.storyFlags.day14Done){openStoryOverlay('crisis_day14');return true;}
 if(state.day>=20&&!state.storyFlags.day20Done){openStoryOverlay('crisis_day20');return true;}
 if(state.day>=2&&state.phase==='prep'&&state.lastRandEvDay!==state.day){
  const gap=state.day-state.lastRandEvDay;
  if(gap>=2||(gap>=1&&Math.random()<0.45)){openRandomEventModal();return true;}
 }
 return false;
}
function applyPlayerName(raw){
 const prev=playerName();
 const clean=sanitizeName(raw)||DEFAULT_PLAYER_NAME;
 state.playerName=clean;
 state.nameSet=true;
 if(!state.signText||sanitizeName(state.signText)===prev)state.signText='';
 save();
 render();
}
function openNameModal(isInitial=false){
 const esc=t=>String(t||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 ensureDecorState(state);
 const cur=sanitizeName(state.playerName)||DEFAULT_PLAYER_NAME;
 const signCls=(state.decor.sign||'sign_wood').replace(/_/g,'-');
 const signSub=esc((state.signSub||'').trim().slice(0,28)||('THỜI TRANG • '+lvl().name.toUpperCase()));
 const title=isInitial?'Đặt tên cho nhân vật của bạn':'Đổi tên nhân vật';
 const presetsHtml=NAME_PRESETS.map(n=>'<button type="button" data-np="'+esc(n)+'">'+esc(n)+'</button>').join('');
 modal(title,
  '<div class="name-modal-wrap">'+
   '<div class="name-sign-stage"><div id="nameSignPreview" class="shop-sign '+signCls+'"><span class="sign-main"><span>✦</span> <span id="nameSignPreviewTxt">'+esc(cur)+'</span> <span>✦</span></span><small>'+signSub+'</small></div></div>'+
   '<div>'+
    '<div class="name-field-head"><small>Tên nhân vật &amp; biển hiệu tiệm</small><span id="playerNameCount" class="name-count">'+cur.length+'/'+MAX_PLAYER_NAME+' ký tự</span></div>'+
    '<input id="playerNameInput" class="name-input" type="text" maxlength="'+MAX_PLAYER_NAME+'" value="'+esc(isInitial&&!state.playerName?'':cur)+'" placeholder="Nhập tên (VD: An Nhiên)..." autocomplete="off">'+
    '<p class="name-hint">Tên sẽ tự động cập nhật trên bảng hiệu tiệm, hồ sơ và lời thoại. Giới hạn tối đa '+MAX_PLAYER_NAME+' ký tự để không bị tràn biển hiệu.</p>'+
   '</div>'+
   '<div class="name-presets">'+presetsHtml+'</div>'+
   '<div class="form-buttons">'+
    (isInitial?'<button type="button" class="secondary" id="nameCancelBtn">Dùng tên mặc định</button><button type="button" class="primary" id="nameSaveBtn">Xác nhận &amp; Bắt đầu</button>':'<button type="button" class="secondary" id="nameCancelBtn">Hủy</button><button type="button" class="primary" id="nameSaveBtn">Lưu tên mới</button>')+
   '</div>'+
  '</div>'
 );
 const inp=$('playerNameInput'),cnt=$('playerNameCount'),prevBox=$('nameSignPreview'),prevTxt=$('nameSignPreviewTxt');
 const syncPreview=()=>{
  const v=sanitizeName(inp?inp.value:'');
  const shown=v||DEFAULT_PLAYER_NAME;
  if(prevTxt)prevTxt.textContent=shown;
  if(prevBox){
   prevBox.classList.toggle('sign-med',shown.length>8&&shown.length<=11);
   prevBox.classList.toggle('sign-compact',shown.length>11);
  }
  const len=(inp?inp.value.length:0);
  if(cnt){
   cnt.textContent=len+'/'+MAX_PLAYER_NAME+' ký tự';
   cnt.classList.toggle('at-limit',len>=MAX_PLAYER_NAME);
  }
 };
 syncPreview();
 if(inp){
  inp.oninput=syncPreview;
  inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('nameSaveBtn')?.click();}};
  setTimeout(()=>{inp.focus();if(!isInitial)inp.select();},30);
 }
 $('modalBody').querySelectorAll('[data-np]').forEach(b=>b.onclick=()=>{
  if(inp){inp.value=b.dataset.np;syncPreview();inp.focus();}
 });
 $('nameCancelBtn').onclick=()=>{
  if(isInitial){
   state.nameSet=true;
   if(!state.playerName)state.playerName=DEFAULT_PLAYER_NAME;
   save();render();
   closeModal();
   if(!state.storySeen)openStoryOverlay('intro');
   return;
  }
  closeModal();
 };
 $('nameSaveBtn').onclick=()=>{
  const val=sanitizeName(inp?inp.value:'');
  applyPlayerName(val||DEFAULT_PLAYER_NAME);
  sfx('coin');
  closeModal();
  if(isInitial&&!state.storySeen){openStoryOverlay('intro');}
  else toast(isInitial?('Chào mừng '+playerName()+' khai trương tiệm thời trang!'):('Đã đổi tên thành '+playerName()+' và cập nhật bảng hiệu!'));
 };
}
function streakBonusRate(st){const base=st>=5?0.30:st>=3?0.18:st>=2?0.10:0;return st>=2?base+skillBonus().streakExtra:0}
function streakExtraRep(st){return st>=5?2:st>=3?1:0}
function customerMaxPatience(isCombo,tierId,isRush){
 let base=isCombo?65:(tierId==='vip'?55:48);
 if(isRush)base=Math.max(24,base-16);
 const pMult=1+Math.min(0.45,(decorBonus().patience||0));
 return Math.round((base+(hasStaff('advisor')?18:0)+(hasStaff('stock')?10:0))*pMult);
}
function findBestRackMatch(c){
 if(!c)return null;
 const avail=state.display.filter(id=>hasStock(id)&&!isPersonal(byId(id)));
 if(!avail.length)return null;
 let best=null,bestScore=-999;
 for(const id of avail){
  const p=byId(id);
  if(!p)continue;
  const ev=customerEval(c,p,state.prices[id]);
  let sc=ev.score;
  if(c.mode==='combo'){
   sc=((c.occasionStyles||[c.style]).includes(p.style)?35:0)+(ev.fit.ok?25:ev.fit.level==='warn'?10:-25)+(state.prices[id]<=c.budget*0.6?12:0);
  }else{
   sc=(ev.typeOk?50:-40)+(ev.styleOk?30:0)+(ev.fit.ok?20:ev.fit.level==='warn'?5:-30)+(ev.colorOk?12:0)+(state.prices[id]<=c.budget?18:-20);
  }
  if(sc>bestScore){bestScore=sc;best=id;}
 }
 return bestScore>0?best:avail[0];
}
function openStaffModal(){
 ensureStaffState(state);
 const totalWage=staffWageTotal();
 modal('Nhân viên phụ tiệm',
  '<p>Thuê nhân viên để hỗ trợ giữ chân khách trong thời gian lựa phối đồ. Lương nhân viên trừ cùng phí mặt bằng khi đóng cửa tiệm.</p>'+
  '<div class="staff-list">'+STAFF_ROLES.map(r=>{
   const hired=state.staff.includes(r.id);
   return '<div class="staff-card '+(hired?'hired':'')+'"><div class="staff-info"><b>'+r.name+'</b><span class="staff-wage">'+fmt(r.wage)+'/ngày</span><p>'+r.desc+'</p></div><button type="button" class="'+(hired?'secondary':'primary')+'" data-staff-toggle="'+r.id+'">'+(hired?'Cho nghỉ':'Thuê ngay')+'</button></div>';
  }).join('')+'</div>'+
  '<p class="muted" style="margin-top:10px">Tổng lương hiện tại: <b>'+fmt(totalWage)+'/ngày</b> ('+state.staff.length+'/'+STAFF_ROLES.length+' vị trí).</p>'
 );
 document.querySelectorAll('[data-staff-toggle]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.staffToggle;
  if(state.staff.includes(id)){
   state.staff=state.staff.filter(x=>x!==id);
   toast('Đã cho nhân viên nghỉ việc.');
  }else{
   state.staff.push(id);
   sfx('buy');
   toast('Đã thuê '+STAFF_ROLES.find(x=>x.id===id).name+'.');
  }
  save();render();openStaffModal();
 });
}
let patienceTimer=null,staffSuggestId=null;
function syncPatienceUI(){
 const fill=$('patienceFill'),txt=$('patienceText');
 const c=state.customer;
 if(!fill||!txt||!c||!Number.isFinite(c.maxPatience))return;
 const cur=Math.max(0,Math.ceil(c.patience??c.maxPatience));
 const pct=Math.max(0,Math.min(100,Math.round((cur/Math.max(1,c.maxPatience))*100)));
 fill.style.width=pct+'%';
 fill.className='patience-fill '+(pct>50?'ok':pct>25?'warn':'low');
 txt.textContent=cur+'s';
}
function trimCustomerPatience(sec){
 const c=state.customer;
 if(!c||!Number.isFinite(c.patience))return;
 const real=hasStaff('advisor')?Math.max(1,Math.round(sec*0.5)):sec;
 c.patience=Math.max(0,c.patience-real);
 syncPatienceUI();
}
function ensurePatienceLoop(){
 if(patienceTimer)return;
 patienceTimer=setInterval(()=>{
  const modalEl=$('modal');
  const fbEl=$('fullBodyModal');if(tab!=='shop'||state.phase!=='open'||!state.customer||state.customer.upsell||!modalEl?.hidden||(fbEl&&!fbEl.hidden)||(window.Livestream&&window.Livestream.isOpen&&window.Livestream.isOpen())||(window.Home25D&&window.Home25D.isOpen&&window.Home25D.isOpen())||(window.IsoShop&&window.IsoShop.isBuildMode&&window.IsoShop.isBuildMode()))return;
  const c=state.customer;
  if(!Number.isFinite(c.maxPatience)){c.maxPatience=customerMaxPatience(c.mode==='combo',c.tier);c.patience=c.maxPatience;}
  if(c.patience>0){
   c.patience=Math.max(0,c.patience-1);
   syncPatienceUI();
  }
  if(c.patience<=0){
   sfx('error');
   finishCustomer(c.name+' chờ lâu nên đã rời tiệm.',false);
  }
 },1000);
}
if($('openStaffBtn'))$('openStaffBtn').onclick=openStaffModal;
const DAY_START_MIN=420,SHOP_OPEN_MIN=540,SHOP_CLOSE_MIN=1260,DAY_END_MIN=1440;
let shopClockTimer=null;
function ensureShopClockState(s){
 if(!Number.isFinite(s.shopMinutes)||s.shopMinutes<DAY_START_MIN||s.shopMinutes>DAY_END_MIN){
  s.shopMinutes=s.phase==='open'?SHOP_OPEN_MIN:(s.phase==='closed'?SHOP_CLOSE_MIN:DAY_START_MIN);
 }
 if(s.clockSpeed!==1&&s.clockSpeed!==2)s.clockSpeed=1;
 if(typeof s.lastOrderPending!=='boolean')s.lastOrderPending=false;
}
ensureShopClockState(state);
function getLifePeriod(mins){
 const m=Number.isFinite(mins)?mins:(state.shopMinutes||DAY_START_MIN);
 if(m>=1260)return {id:'night',label:'Đêm',range:'21:00 – 24:00',desc:'Về nhà, chăm sóc bản thân, nghỉ ngơi'};
 if(m>=1020)return {id:'evening',label:'Buổi tối',range:'17:00 – 21:00',desc:'Giờ vàng tan tầm, chợ đêm, cà phê, sự kiện'};
 if(m>=720)return {id:'afternoon',label:'Buổi chiều',range:'12:00 – 17:00',desc:'Kinh doanh, gặp đối tác, đi mua sắm'};
 if(m>=540)return {id:'noon',label:'Buổi trưa',range:'09:00 – 12:00',desc:'Mở cửa hàng, phục vụ khách'};
 return {id:'morning',label:'Buổi sáng',range:'07:00 – 09:00',desc:'Thức dậy, thay đồ, ăn sáng, nhập hàng'};
}
function fmtClock(mins){
 const m=Math.max(DAY_START_MIN,Math.min(DAY_END_MIN,Math.floor(mins||DAY_START_MIN)));
 return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
}
function advanceCityClock(addMin){
 ensureShopClockState(state);
 if(state.phase==='open')return;
 const cap=state.phase==='prep'?1200:DAY_END_MIN;
 state.shopMinutes=Math.min(cap,state.shopMinutes+(addMin||30));
}
function getClockPeriod(mins){
 const m=Number.isFinite(mins)?mins:(state.shopMinutes||SHOP_OPEN_MIN);
 if(state.phase==='prep')return {id:'prep',label:'Chuẩn bị',peak:false,lastCall:false,budgetAdd:0};
 if(state.phase==='closed')return {id:'closed',label:'Đã đóng cửa',peak:false,lastCall:false,budgetAdd:0};
 if(m>=1230)return {id:'lastcall',label:'Sắp đóng cửa',peak:false,lastCall:true,budgetAdd:0};
 if(m>=1170)return {id:'evening',label:'Tối lên đèn',peak:false,lastCall:false,budgetAdd:0.04};
 if(m>=1050)return {id:'prime',label:'Giờ vàng tan tầm',peak:true,lastCall:false,budgetAdd:0.12};
 if(m>=840)return {id:'afternoon',label:'Chiều thong thả',peak:false,lastCall:false,budgetAdd:0};
 if(m>=690)return {id:'lunch',label:'Giờ nghỉ trưa',peak:true,lastCall:false,budgetAdd:0.08};
 return {id:'morning',label:'Sáng dịu',peak:false,lastCall:false,budgetAdd:0};
}
function effectiveMaxVisitors(){
 const base=maxVisitors();
 // Fast players who finish base visitors before 20:00 can welcome up to +4 overtime customers before 21:00
 if(state.phase==='open'&&(state.shopMinutes||SHOP_OPEN_MIN)<1200)return base+4;
 return base;
}
function renderShopClock(){
 const el=$('marketTime');if(!el)return;
 ensureShopClockState(state);
 const vn=lvl().venue||'tiệm';
 const m=state.phase==='open'?Math.min(SHOP_CLOSE_MIN,Math.floor(state.shopMinutes)):Math.max(DAY_START_MIN,Math.min(DAY_END_MIN,Math.floor(state.shopMinutes)));
 const hh=String(Math.floor(m/60)).padStart(2,'0');
 const mm=String(m%60).padStart(2,'0');
 const per=getClockPeriod(m);
 const lp=getLifePeriod(m);
 el.classList.toggle('is-peak',!!per.peak);
 el.classList.toggle('is-lastcall',!!per.lastCall||!!state.lastOrderPending);
 if(state.phase==='open'){
  const spd=state.clockSpeed===2?2:1;
  const sub=state.lastOrderPending?'Khách cuối · 21:00':per.label;
  el.innerHTML='<span class="clock-digits">'+hh+'<i class="clock-colon">:</i>'+mm+'</span><span class="clock-sep">·</span><span class="clock-period">'+sub+'</span><button type="button" class="clock-speed-btn" id="clockSpeedBtn" title="Chỉnh tốc độ đồng hồ">'+spd+'x</button>';
  const sb=$('clockSpeedBtn');
  if(sb)sb.onclick=(ev)=>{ev.stopPropagation();state.clockSpeed=state.clockSpeed===2?1:2;sfx('tap');save();renderShopClock();};
 }else if(state.phase==='prep'){
  el.innerHTML='<span class="clock-digits">'+hh+':'+mm+'</span><span class="clock-sep">·</span><span class="clock-period">'+lp.label+' · Chuẩn bị mở '+vn+'</span>';
 }else{
  el.innerHTML='<span class="clock-digits">'+hh+':'+mm+'</span><span class="clock-sep">·</span><span class="clock-period">'+(m>=DAY_END_MIN?'Khuya · Về nhà nghỉ':lp.label+' · Tự do dạo phố')+'</span>';
 }
}
function ensureShopClockLoop(){
 if(shopClockTimer)return;
 shopClockTimer=setInterval(()=>{
  if(state.phase!=='open'||tab!=='shop')return;
  const modalEl=$('modal');
  const fbEl=$('fullBodyModal');if((modalEl&&!modalEl.hidden)||(fbEl&&!fbEl.hidden)||activeStory||(window.Livestream&&window.Livestream.isOpen&&window.Livestream.isOpen())||(window.Home25D&&window.Home25D.isOpen&&window.Home25D.isOpen())||(window.IsoShop&&window.IsoShop.isBuildMode&&window.IsoShop.isBuildMode()))return;
  ensureShopClockState(state);
  if(state.shopMinutes>=SHOP_CLOSE_MIN)return;
  const step=state.clockSpeed===2?2:1; // 4 in-game mins/sec at 1x, 8 mins/sec at 2x (tick every 250ms)
  const prevMin=Math.floor(state.shopMinutes);
  state.shopMinutes=Math.min(SHOP_CLOSE_MIN,state.shopMinutes+step);
  const curMin=Math.floor(state.shopMinutes);
  if(curMin>=990)drawDailyLottery(true);
  if(prevMin<1230&&curMin>=1230){
   toast('20:30 · Sắp đóng cửa! Ngưng nhận khách mới vào tiệm.');
  }
  if(curMin>=SHOP_CLOSE_MIN){
   renderShopClock();
   if(!state.customer){
    toast('Đã 21:00 · Hết giờ mở cửa! Tự động đóng tiệm tổng kết.');
    closeShop();
   }else if(!state.lastOrderPending){
    state.lastOrderPending=true;
    save();
    renderShopClock();
    toast('Đã 21:00 (Khách cuối) · Hoàn tất đơn này tiệm sẽ tự động đóng cửa.');
   }
   return;
  }
  renderShopClock();
 },250);
}
ensureShopClockLoop();

function bumpQuest(qid,n=1){
 ensureExtraState(state);
 const q=state.quests.find(x=>x.id===qid);
 if(q&&!q.claimed)q.prog=Math.min(q.goal,q.prog+n);
}

const curHome=()=>homes.find(h=>h.id===ensureLifeState(state).homeId)||homes[0];
function lifeBonus(){
 const L=ensureLifeState(state),h=curHome();
 let budget=h.budget||0,rep=h.rep||0,visitors=h.visitors||0,wholesaleMult=1,rentMult=1;
 for(const id of L.ownedItems){
  const it=personalItems.find(x=>x.id===id);
  if(it){budget+=it.budget||0;rep+=it.rep||0;visitors+=it.visitors||0}
 }
 if(L.mood>=80)budget+=0.05;
 if(L.salonGlowToday)budget+=0.08;
 const r=L.rel;
 if((r.hanh||0)>=75)wholesaleMult=0.82;else if((r.hanh||0)>=35)wholesaleMult=0.90;
 const _da=ensureDailyActivities(state);if(_da.importDiscount>0)wholesaleMult=Math.max(0.65,wholesaleMult*(1-_da.importDiscount));
 if((r.khoi||0)>=35)rep+=1;
 if((r.khoi||0)>=75)visitors+=2;
 if((r.tran||0)>=35)visitors+=1;
 if((r.tran||0)>=75)budget+=0.10;
 if((r.tu||0)>=75)rentMult=0.75;else if((r.tu||0)>=35)rentMult=0.85;
 const cr=state.cityNpcRel||{};
 if((cr.minh_anh||0)>=40){visitors+=1;budget+=0.04;}
 if((cr.khanh_vy||0)>=40){rep+=1;}
 if((cr.thanh_phong||0)>=40){visitors+=1;}
 if((cr.hoang_nam||0)>=40){budget+=0.06;}
 if((cr.tu_linh||0)>=40){rep+=1;budget+=0.04;}
 return {budget,rep,visitors,wholesaleMult,rentMult};
}
const shopRent=()=>Math.round(lvl().rent*lifeBonus().rentMult);
const itemCost=p=>Math.max(1,Math.round(p.cost*Math.max(0.60,lifeBonus().wholesaleMult-(curEvent().wholesale||0)-skillBonus().wholesaleDisc)));

let tab='shop',filter='Tất cả',seasonFilter='Tất cả mùa',wardFilter='Tất cả',wardMode='clothes',beautySubTab='makeup',_lastWardZoomMode='',wardDrawerOpen=false,wardWornOpen=false,importQuery='',importQuick='',importSort='default',wardQuery='',wardFavOnly=false,wardTrendOnly=false,rackCat='all',decorTab='sign',decorMatFilter='all',lifeTab='map',worldLocId='boutique',lastWorldLocCoords={x:38,y:45},lifeShopCat='all',catalogPage=0,wardPage=0,picked=null,feedback='',timer=null;
function normText(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().trim()}
const decorById=id=>decorCatalog.find(d=>d.id===id);
function decorBonus(){
 ensureDecorState(state);
 let budget=0,visitors=0,rep=0,patience=0,closeRate=0;
 for(const slot of ['sign','lighting','backdrop','prop','layout']){
  const d=decorById(state.decor[slot]);
  if(d){budget+=d.budget||0;visitors+=d.visitors||0;rep+=d.rep||0}
 }
 if(window.IsoShop&&typeof window.IsoShop.getBonus==='function'){
  const iso=window.IsoShop.getBonus();
  budget+=iso.budget||0;
  visitors+=iso.visitors||0;
  patience+=iso.patience||0;
  closeRate+=iso.closeRate||0;
 }
 if(window.Home25D&&typeof window.Home25D.getBonus==='function'){
  const hb=window.Home25D.getBonus();
  budget+=hb.budget||0;
  rep+=hb.rep||0;
  patience+=hb.patience||0;
  closeRate+=hb.closeRate||0;
 }
 return {budget,visitors,rep,patience,closeRate};
}
const maxDisplaySlots=()=>{
 const isoCap=(window.IsoShop&&typeof window.IsoShop.getTotalRackCap==='function')?window.IsoShop.getTotalRackCap():0;
 const isoSlots=(window.IsoShop&&typeof window.IsoShop.getBonus==='function')?(window.IsoShop.getBonus().slots||0):0;
 return Math.max(lvl().slots+Math.max(0,Math.min(8,isoSlots-4)),isoCap);
};
window.GameEconomy={
 getCash:()=>state.cash,
 getSpendableCash:()=>Math.max(0,state.cash-(state.phase==='prep'?shopRent():0)),
 spendCash:(amount,label)=>{
  const cost=Math.max(0,Math.round(Number(amount)||0));
  if(cost<=0)return true;
  const reserve=state.phase==='prep'?shopRent():0;
  if(cost>state.cash-reserve){
   toast(reserve>0?('Không đủ vốn (cần giữ '+fmt(reserve)+' phí mặt bằng) để mua '+(label||'nội thất')+'.'):('Không đủ vốn ('+fmt(cost)+') để mua '+(label||'nội thất')+'.'));
   return false;
  }
  state.cash-=cost;state.spent+=cost;save();renderTop();return true;
 },
 addCash:(amount)=>{
  const val=Math.max(0,Math.round(Number(amount)||0));
  if(val<=0)return;
  state.cash+=val;save();renderTop();
 },
 refreshShop:()=>{if(window.IsoShop&&window.IsoShop.ensureRackStorage)window.IsoShop.ensureRackStorage(false);if(typeof render==='function')render();},
 openRack:(uid)=>{if(typeof openRackManager==='function')openRackManager(uid);else if(typeof editRack==='function')editRack();},
 getStaffCount:()=>{ensureStaffState(state);return state.staff.length;},
 hasStockStaff:()=>hasStaff('stock'),
 getStockMap:()=>state.stock,
 getDisplayList:()=>state.display,
 setDisplayList:(ids,silent)=>{if(Array.isArray(ids)){state.display=ids.filter(id=>byId(id));save();if(!silent&&typeof render==='function')render();}},
 isTrendId:(id)=>{const p=byId(id);return p?isTrendItem(p):false;},
 getSeason:()=>curSeason().id,
 isShopOpen:()=>state.phase==='open',
 getPhase:()=>state.phase,
 getRemainingVisitors:()=>state.phase==='open'?Math.max(0,effectiveMaxVisitors()-state.visitors):0,
 getShopClock:()=>{ensureShopClockState(state);return {minutes:state.shopMinutes,speed:state.clockSpeed||1,period:getClockPeriod(state.shopMinutes),lastOrder:!!state.lastOrderPending};},
 onCounterQueueChanged:()=>{
  if(state.phase==='open'&&!state.customer&&typeof renderShop==='function')renderShop();
 },
 openUpgradeModal:()=>{
  modal('Mở rộng mặt bằng','<div id="isoUpgradeModalWrap" class="upgrades"></div>');
  renderUpgrade($('isoUpgradeModalWrap'));
 }
};
function outfitStyle(o){
 const ids=Fitting.wearing(Fitting.normalize(o)).filter(id=>!isPersonal(byId(id)));
 const counts={};
 for(const id of ids){const p=byId(id);if(p)counts[p.style]=(counts[p.style]||0)+1}
 return Object.entries(counts).sort((a,b)=>b[1]-a[1])[0]?.[0]||'Cơ bản';
}
function ownerStyleBonus(){
 const o=Fitting.normalize(state.outfit);
 const sellIds=Fitting.wearing(o).filter(id=>!isPersonal(byId(id)));
 const style=outfitStyle(o);
 const trendCount=sellIds.filter(id=>isTrendItem(byId(id))).length;
 const seasonCount=sellIds.filter(id=>isSeasonItem(byId(id))).length;
 const festCount=sellIds.filter(id=>byId(id)?.festival).length;
 const fullCombo=sellIds.length>=3;
 let budget=0,visitors=0,score=0;
 const tags=[];
 if(festCount>=1){budget+=0.08;score+=6;tags.push('Trang phục Lễ hội (+8% · +6 thiện cảm)');}
 if(trendCount>=2){budget+=0.12;visitors+=1;tags.push('Đúng Trend ×2 (+12% · +1 khách)');}
 else if(trendCount===1){budget+=0.08;visitors+=1;tags.push('Đúng Trend (+8% · +1 khách)');}
 if(seasonCount>=1){budget+=0.06;score+=5;tags.push('Đúng Mùa (+6% · +5 thiện cảm)');}
 if(fullCombo){budget+=0.04;score+=4;tags.push('Phối đủ bộ (+4% · +4 thiện cảm)');}
 const _daf=ensureDailyActivities(state).fortune;
 if(_daf&&_daf.done){
  if(_daf.bonusType==='lucky_color'){
   const _lc=normText(_daf.color);
   const _hit=sellIds.concat(state.display||[]).some(id=>normText(byId(id)?.color||'').includes(_lc));
   if(_hit){budget+=0.08;score+=5;tags.push('Màu may mắn '+_daf.color+' (+8% · +5 thiện cảm)');}
  }else if(_daf.bonusType==='easy_cust'){budget+=0.06;score+=8;tags.push('Quẻ Khách Dễ Tính (+6% · +8 thiện cảm)');}
  else if(_daf.bonusType==='busy_day'){visitors+=2;tags.push('Quẻ Đắt Hàng (+2 khách)');}
 }
 return {budget,visitors,score,style,trendCount,seasonCount,festCount,fullCombo,tags};
}
const lvl=()=>levels[state.level],maxVisitors=()=>Math.max(2,lvl().customers+decorBonus().visitors+lifeBonus().visitors+ownerStyleBonus().visitors+(curWeather().visitors||0)+(curEvent().visitors||0)+(curFestivalDay()?.visitors||0)+(state.regularVisitorBonus||0)+(state.kocBuff>0?2:state.kocBuff<0?-2:0)+(state.storyChallenge&&state.storyChallenge.extraVisitors||0)+((state.dayMod&&state.dayMod.visitors)||0)),hasStock=id=>state.stock[id]>0;
const getBody=id=>bodyTypes.find(b=>b.id===id)||bodyTypes[1];
const getTier=id=>spendingTiers.find(t=>t.id===id)||spendingTiers[1];
const BASE_LOOKS=[
 {top:'tee',bottom:'jeans',outer:null,dress:null,shoes:'sneakers',bag:null,accessory:null,hair:null},
 {top:'stripe',bottom:'denimskirt',outer:null,dress:null,shoes:'loafers',bag:null,accessory:null,hair:'ponytail'},
 {top:'pink',bottom:'trousers',outer:null,dress:null,shoes:'sneakers',bag:null,accessory:null,hair:'longwave'},
 {top:'blouse',bottom:'midiskirt',outer:null,dress:null,shoes:'heels',bag:null,accessory:null,hair:'ashbob'}
];
function ensureCustomer(c){
 if(!c)return null;
 if(!c.body||!bodyTypes.some(b=>b.id===c.body))c.body=bodyTypes[c.look%bodyTypes.length].id;
 if(!c.tier||!spendingTiers.some(t=>t.id===c.tier))c.tier=spendingTiers[(c.look+1)%spendingTiers.length].id;
 if(!c.baseOutfit)c.baseOutfit=Fitting.normalize(BASE_LOOKS[(c.look||0)%BASE_LOOKS.length]);
 if(!c.wearing)c.wearing=Fitting.normalize(c.baseOutfit);
 if(!Array.isArray(c.tried))c.tried=[];
 return c;
}
if(state.customer)ensureCustomer(state.customer);
function customerEval(c,p,price){
 const typeOk=c.type===p.type;
 const styleOk=c.style===p.style;
 const fit=Fitting.fitCheck(p,c.body);
 const colorOk=!!(c.favColor&&p.color&&p.color.toLowerCase().includes(c.favColor.toLowerCase()));
 const priceLevel=price<=c.budget*0.88?'ok':price<=c.budget?'ok':price<=c.budget*1.12?'warn':'bad';
 const priceLabel=price<=c.budget*0.88?'Rất hợp lý':price<=c.budget?'Hợp túi tiền':price<=c.budget*1.12?'Hơi cao':'Quá ngân sách';
 let score=(typeOk?30:0)+(styleOk?28:0)+(fit.ok?24:fit.level==='warn'?10:-10)+(colorOk?12:0)+(price<=c.budget?18:price<=c.budget*1.12?-5:-25)+ownerStyleBonus().score+Math.round((decorBonus().closeRate||0)*60);
 return {typeOk,styleOk,fit,colorOk,priceLevel,priceLabel,score};
}
function liveCustomerQuote(c,p){
 const price=state.prices[p.id],ev=customerEval(c,p,price);
 if(!ev.typeOk)return '“Mình thử xem sao thôi, chứ mình đang tìm '+c.type.toLowerCase()+'.”';
 if(ev.fit.level==='bad')return '“Ôi, '+p.name+' size '+p.size+' hơi chật với dáng '+getBody(c.body).name.toLowerCase()+' của mình.”';
 if(ev.priceLevel==='bad')return '“Mặc lên cũng ổn mà '+fmt(price)+' vượt tầm '+fmt(c.budget)+' rồi.”';
 if(ev.styleOk&&ev.fit.ok&&ev.colorOk)return '“Hợp dáng mà màu cũng đúng gu mình thích luôn!”';
 if(ev.styleOk&&ev.fit.ok)return '“Mặc lên vừa vặn, đúng kiểu '+c.style.toLowerCase()+' mình tìm!”';
 if(!ev.styleOk&&ev.fit.ok)return '“Vừa dáng nhưng kiểu hơi khác gu '+c.style.toLowerCase()+' của mình.”';
 if(ev.fit.level==='warn')return '“'+ev.fit.note+' Nếu bớt chút thì mình cân nhắc.”';
 return '“Mình thử '+p.name+' rồi nè, nhìn cũng khá ưng.”';
}
function renderCustomerCanvas(c){
 const cv=$('customerCanvas'),img=$('customerImg');
 if(!cv||!c)return;
 ensureCustomer(c);
 cv.hidden=false;if(img)img.hidden=true;
 const outfit=c.wearing||c.baseOutfit;
 Fitting.draw(cv,outfit,{bodyShape:c.body}).catch(()=>{cv.hidden=true;if(img){img.hidden=false;img.src='Assets/models/customer'+(c.look%3+1)+'.webp'}});
}
function zoomCustomer(){
 const c=ensureCustomer(state.customer);if(!c)return;
 const b=getBody(c.body),t=getTier(c.tier);
 modal(c.name+' · '+b.name+' ('+b.sizes+')','<p style="margin:0 0 8px;color:var(--muted);font-size:12px">'+b.desc+' · '+t.name+' (tầm '+fmt(c.budget)+')</p><div class="zoom-stage"><canvas id="zoomCustCanvas" width="768" height="2048" aria-label="Khách hàng đang mặc thử"></canvas></div>');
 Fitting.draw($('zoomCustCanvas'),c.wearing||c.baseOutfit,{bodyShape:c.body}).catch(()=>toast('Không tải được ảnh thử đồ'));
}
const sfx=k=>{if(window.Sound)window.Sound.play(k)};
function popCash(txt){const el=$('cashPop');if(!el)return;el.textContent=txt;el.classList.remove('show');void el.offsetWidth;el.classList.add('show')}
let dramaBannerTimer=null,sceneFxTimer=null;
function flashDramaBanner(title,sub,tone='gold'){
 const sc=$('scene');
 if(!sc)return;
 let el=document.getElementById('dramaFlashBanner');
 if(!el){el=document.createElement('div');el.id='dramaFlashBanner';el.className='drama-flash-banner';sc.appendChild(el);}
 el.className='drama-flash-banner '+(tone||'gold');
 el.innerHTML='<b>'+title+'</b>'+(sub?'<span>'+sub+'</span>':'');
 void el.offsetWidth;
 el.classList.add('show');
 clearTimeout(dramaBannerTimer);
 dramaBannerTimer=setTimeout(()=>el.classList.remove('show'),2400);
 sc.classList.remove('fx-gold','fx-rush','fx-viral');
 if(tone==='gold'||tone==='rush'||tone==='viral'){
  sc.classList.add('fx-'+tone);
  clearTimeout(sceneFxTimer);
  sceneFxTimer=setTimeout(()=>sc.classList.remove('fx-gold','fx-rush','fx-viral'),1600);
 }
}
function syncSoundBtn(){const b=$('soundToggle');if(!b||!window.Sound)return;const on=window.Sound.enabled;if(!b.querySelector('.ui-ico'))b.innerHTML='<img class="ui-ico ui-ico-round" src="Assets/ui/ico_sound.webp'+V_IMG+'" alt="" draggable="false" aria-hidden="true">';b.classList.toggle('is-muted',!on);b.setAttribute('aria-label',on?'Tắt âm thanh':'Bật âm thanh');}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));$('saveText').textContent='Đã lưu trên thiết bị'}catch{$('saveText').textContent='Không lưu được trên thiết bị'}}
function toast(msg){$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2500)}
let lastNonProfileTab='shop',lastNonWardrobeTab='shop',wardOwnedOnly=false,lastAvatarKey='';
const avatarOffscreen=document.createElement('canvas');avatarOffscreen.width=768;avatarOffscreen.height=2048;
function drawAvatarTo(target){
 if(!target)return;
 const ctx=target.getContext('2d');
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.clearRect(0,0,target.width,target.height);
 ctx.fillStyle='#6d5866';ctx.fillRect(0,0,target.width,target.height);
 const s=avatarOffscreen.width/384;
 ctx.drawImage(avatarOffscreen,94*s,24*s,204*s,204*s,0,0,target.width,target.height);
}
function renderAvatar(force=false){
 const o=Fitting.normalize(state.outfit);
 const key=JSON.stringify(o);
 if(!force&&key===lastAvatarKey){drawAvatarTo($('avatarCanvas'));drawAvatarTo($('profileAvatarCanvas'));return;}
 lastAvatarKey=key;
 Fitting.draw(avatarOffscreen,o).then(()=>{
  if(lastAvatarKey!==key)return;
  drawAvatarTo($('avatarCanvas'));
  drawAvatarTo($('profileAvatarCanvas'));
 }).catch(()=>{});
}
function setTab(t){if(t==='phone'){if(window.AnPhone&&typeof window.AnPhone.open==='function')window.AnPhone.open();return;}closeDailyActivityModal();closeWorldEnterModal();if(t==='home'){if(window.Home25D&&typeof window.Home25D.open==='function'){window.Home25D.open();}else{lifeTab='home';setTab('life');}return;}if(t==='upgrade'||t==='decor'){if(window.GameEconomy&&window.GameEconomy.openUpgradeModal)window.GameEconomy.openUpgradeModal();return;}if(window.IsoShop&&typeof window.IsoShop.isBuildMode==='function'&&window.IsoShop.isBuildMode())window.IsoShop.toggleBuildMode(false);if(t!=='life'&&window.IsoCityScene&&window.IsoCityScene.isOpen())window.IsoCityScene.close(true);if(window.Home25D&&window.Home25D.isOpen&&window.Home25D.isOpen())window.Home25D.close(true);if(window.Cafe25D&&window.Cafe25D.isOpen&&window.Cafe25D.isOpen())window.Cafe25D.close(true);if(window.Park25D&&window.Park25D.isOpen&&window.Park25D.isOpen())window.Park25D.close(true);if(window.Restaurant25D&&window.Restaurant25D.isOpen&&window.Restaurant25D.isOpen())window.Restaurant25D.close(true);if(window.Mall25D&&window.Mall25D.isOpen&&window.Mall25D.isOpen())window.Mall25D.close(true);if(window.Salon25D&&window.Salon25D.isOpen&&window.Salon25D.isOpen())window.Salon25D.close(true);if(window.Resort25D&&window.Resort25D.isOpen&&window.Resort25D.isOpen())window.Resort25D.close(true);if(window.NightMarket25D&&window.NightMarket25D.isOpen&&window.NightMarket25D.isOpen())window.NightMarket25D.close(true);if(t!=='profile')lastNonProfileTab=t;if(t!=='wardrobe')lastNonWardrobeTab=t;if(t==='wardrobe'){_lastWardZoomMode='';wardDrawerOpen=false;wardWornOpen=false;wardBgOpen=false;applyWardrobeBg();}tab=t;window.scrollTo(0,0);document.querySelectorAll('.screen').forEach(el=>el.hidden=el.id!==t);document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));if($('openProfile'))$('openProfile').classList.toggle('active',t==='profile');if(t==='shop'&&window.IsoShopWake)window.IsoShopWake();render();if(window.LiveRig)window.LiveRig.syncVisibility();}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{sfx('tap');setTab(b.dataset.tab)});
if($('openProfile'))$('openProfile').onclick=()=>{sfx('tap');setTab(tab==='profile'?(lastNonProfileTab||'shop'):'profile')};if($('profileGoWardrobeBtn'))$('profileGoWardrobeBtn').onclick=()=>{sfx('tap');setTab('wardrobe')};
if($('profileBackBtn'))$('profileBackBtn').onclick=()=>{sfx('tap');setTab(lastNonProfileTab||'shop')};if($('wardrobeBackBtn'))$('wardrobeBackBtn').onclick=()=>{sfx('tap');setTab(lastNonWardrobeTab||'shop')};
if($('soundToggle'))$('soundToggle').onclick=()=>{if(window.Sound){window.Sound.toggle();syncSoundBtn()}};if($('energyMetric'))$('energyMetric').onclick=()=>{sfx('tap');setTab('life')};
function closeModal(){if($('playerNameInput')&&!state.nameSet){state.nameSet=true;if(!state.playerName)state.playerName=DEFAULT_PLAYER_NAME;save();}$('modal').hidden=true}
function modal(title,body){$('modalTitle').textContent=title;$('modalBody').innerHTML=body;$('modal').hidden=false;$('closeModal').focus()}
$('closeModal').onclick=closeModal;$('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeModal()});document.addEventListener('keydown',e=>{
 if(activeStory){
  const sc=activeStory.chapter.scenes[activeStory.idx];
  const hasCh=sc&&Array.isArray(sc.choices)&&sc.choices.length>0;
  if(e.key==='Escape'&&!hasCh){e.preventDefault();closeStoryOverlay();return;}
  if((e.key==='Enter'||e.key===' '||e.key==='ArrowRight')&&!hasCh){e.preventDefault();document.getElementById('storyNext')?.click();return;}
  if(e.key==='ArrowLeft'&&activeStory.idx>0){e.preventDefault();document.getElementById('storyPrev')?.click();return;}
  return;
 }
 if(e.key!=='Escape')return;
 if(window.AnPhone&&typeof window.AnPhone.isOpen==='function'&&window.AnPhone.isOpen()){e.preventDefault();e.stopImmediatePropagation();sfx('tap');window.AnPhone.close();return;}
 if(window._activeDailyModalKind)return;
 const wem=$('worldEnterModal');if(wem&&!wem.hidden)return;
 const fbm=$('fullBodyModal');if(fbm&&!fbm.hidden)return;
 const ho=document.querySelector('.home-overlay:not([hidden]),#homeOverlay:not([hidden]),.ls-overlay:not([hidden]),#livestreamModal:not([hidden])');if(ho)return;
 const m=$('modal');
 if(m&&!m.hidden){closeModal();return;}
 if(window.IsoShop&&typeof window.IsoShop.handleEscape==='function'&&window.IsoShop.handleEscape())return;
 if(document.activeElement&&(document.activeElement.tagName==='INPUT'||document.activeElement.tagName==='TEXTAREA')){document.activeElement.blur();return;}
 if(window.AnPhone&&typeof window.AnPhone.open==='function'){e.preventDefault();sfx('tap');window.AnPhone.open();return;}
});
function renderTop(){const pn=playerName();const _tv=$('topVipBtn');if(_tv)_tv.classList.toggle('has-vip-dot',!!state.vipOrder);const _np=$('navPhoneBtn');if(_np)_np.classList.toggle('has-vip-dot',!!state.vipOrder);$('day').textContent=String(state.day).padStart(2,'0');$('cash').textContent=fmt(state.cash);$('rep').textContent=state.rep;$('shopLevel').textContent=lvl().name;if($('brandPlayerName'))$('brandPlayerName').textContent=pn;if($('openProfile')){$('openProfile').title='Mở hồ sơ '+pn;$('openProfile').setAttribute('aria-label','Mở hồ sơ '+pn);}document.title=pn+' • '+lvl().name;if($('lifeEyebrow'))$('lifeEyebrow').textContent='CUỘC SỐNG CỦA '+pn.toUpperCase();const vipBtn=document.querySelector('.nav button[data-tab="vip"]');if(vipBtn){const vo=state.vipOrder,activeVip=!!(vo&&!vo.done&&state.day<=vo.dueDay);const urgentVip=activeVip&&(state.day===vo.dueDay||(sellableItems.filter(p=>hasStock(p.id)&&(p.style===vo.style||p.id===vo.festivalItemId)).length>=(vo.minItems||3)));vipBtn.classList.toggle('has-vip-badge',activeVip);vipBtn.classList.toggle('is-urgent',urgentVip);}const calBtn=document.querySelector('.nav button[data-tab="calendar"]');if(calBtn){ensureAtelierState(state);calBtn.classList.toggle('has-battle-badge',!!getBattleDayInfo(state.day)&&state.battleDoneDay!==state.day);}ensureSkillState(state);checkAchievements(false);const _unAch=unclaimedAchCount();if($('openProfile'))$('openProfile').classList.toggle('has-skill-dot',state.skillPoints>0||_unAch>0);if($('openAchBtn'))$('openAchBtn').textContent=_unAch>0?('Thành tựu · +'+_unAch):'Thành tựu';if($('openSkillTreeBtn'))$('openSkillTreeBtn').textContent=state.skillPoints>0?('Kỹ năng · +'+state.skillPoints):('Kỹ năng Lv.'+state.skillLevel);const te=$('topEnergy');if(te)te.textContent=ensureLifeState(state).energy+'%';syncSoundBtn();renderAvatar()}
const weather=['Trời quang · 28°C','Mưa nhẹ · 25°C','Trời mát · 26°C'];
function rackCard(id,{select=false,extra='',blank=false}={}){if(!id)return '<button class="rack-item empty" data-empty><span class="art">＋</span><b>Giá trống</b><small>Chọn hàng</small></button>';const p=byId(id);const hot=isTrendItem(p)?'<span class="hot-trend-badge">Hot</span>':'';return '<button class="rack-item '+(select?'selected':'')+'" data-item="'+id+'">'+hot+'<span class="art"><img src="'+asset(id)+'" alt=""></span><b>'+p.name+'</b><small><span class="price">'+fmt(state.prices[id])+'</span> · Còn '+state.stock[id]+'</small>'+extra+'</button>'}
function getRackPos(n){
 ensureDecorState(state);
 const lay=state.decor.layout;
 if(lay==='lay_showcase'){
  const coords=[[18,32],[28,32],[38,32],[48,32],[58,32],[68,32],[78,32],[86,32],[23,46],[42,46],[62,46],[80,46]];
  return coords.slice(0,n);
 }
 if(lay==='lay_boutique'){
  const coords=[[12,28],[22,39],[32,28],[42,39],[52,28],[62,39],[72,28],[82,39],[90,28],[17,48],[50,48],[84,48]];
  return coords.slice(0,n);
 }
 const coords=state.level>=3?[[9.5,35],[15.5,37],[21.5,39],[27.5,41],[72.5,41],[78.5,39],[84.5,37],[90.5,35],[12.5,49],[24.5,49],[75.5,49],[87.5,49]]:state.level===2?[[18.8,35],[23.2,37],[27.6,39],[31.2,41],[79.8,39],[83.8,37],[87.8,35],[91.1,33]]:state.level===1?[[14.4,38],[21.5,40],[69,37],[77,37],[28.2,41],[85.8,37]]:[[15.1,38],[23.4,40],[69,37],[79,37]];
 return coords.slice(0,n);
}
function renderDecorLayer(el){
 if(!el)return;
 ensureDecorState(state);
 const d=state.decor;
 let html='';
 if(d.backdrop==='bg_wood')html+='<div class="dec-bg-wood"></div>';
 else if(d.backdrop==='bg_velvet')html+='<div class="dec-bg-velvet"></div>';
 else if(d.backdrop==='bg_arch')html+='<div class="dec-bg-arch"></div>';
 else if(d.backdrop==='bg_marble')html+='<div class="dec-bg-marble"></div>';
 if(d.prop==='prop_rug')html+='<div class="dec-prop-rug"></div>';
 else if(d.prop==='prop_mirror')html+='<div class="dec-prop-mirror"></div>';
 else if(d.prop==='prop_plant')html+='<div class="dec-prop-plant"><svg viewBox="0 0 80 110" width="100%" height="100%"><ellipse cx="40" cy="60" rx="22" ry="18" fill="#2e6b4f"/><ellipse cx="24" cy="48" rx="18" ry="13" transform="rotate(-24 24 48)" fill="#3e8a63"/><ellipse cx="56" cy="46" rx="18" ry="13" transform="rotate(24 56 46)" fill="#4ca172"/><ellipse cx="40" cy="34" rx="15" ry="20" fill="#357a57"/><path d="M24 74h32l-4 30H28z" fill="#c88d65"/><rect x="21" y="69" width="38" height="7" rx="3" fill="#dfa57b"/></svg></div>';
 if(d.lighting==='light_lantern')html+='<div class="dec-light-lantern"><span class="dec-lantern"></span><span class="dec-lantern"></span><span class="dec-lantern"></span><span class="dec-lantern"></span><span class="dec-lantern"></span></div>';
 else if(d.lighting==='light_neon')html+='<div class="dec-light-neon"></div>';
 else if(d.lighting==='light_spotlight')html+='<div class="dec-light-spotlight"></div>';
 else if(d.lighting==='light_chandelier')html+='<div class="dec-light-chandelier"></div>';
 const escHtml=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const signCls=(d.sign||'sign_wood').replace(/_/g,'-');
 const rawSign=sanitizeName(state.signText)||playerName();
 const signTitle=escHtml(rawSign);
 const signLenCls=rawSign.length>11?' sign-compact':rawSign.length>8?' sign-med':'';
 const signSub=escHtml((state.signSub||'').trim().slice(0,28)||('THỜI TRANG • '+lvl().name.toUpperCase()));
 html+='<div class="shop-sign '+signCls+signLenCls+'"><span class="sign-main"><span>✦</span> '+signTitle+' <span>✦</span></span><small>'+signSub+'</small></div>';
 el.innerHTML=html;
}
function renderOwnerInScene(el,interactive=true){
 if(!el)return;
 const o=Fitting.normalize(state.outfit),ob=ownerStyleBonus();
 const hasCust=interactive&&state.phase==='open'&&!!state.customer;
 el.classList.toggle('has-customer',hasCust);
 const hasBuff=ob.budget>0||ob.visitors>0;
 const escOwner=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const pn=escOwner(playerName());
 const badgeTxt=hasBuff?(pn+' · '+''+'+'+Math.round(ob.budget*100)+'%'+(ob.visitors?' · +'+ob.visitors+' khách':'')):(pn+' · '+ob.style);
 el.innerHTML='<button type="button" class="owner-slot" aria-label="'+pn+' — Chủ tiệm làm mẫu"><canvas width="768" height="2048"></canvas><span class="owner-badge'+(hasBuff?' buff':'')+'">'+badgeTxt+'</span></button>';
 const cv=el.querySelector('canvas');
 if(cv)Fitting.draw(cv,o).catch(()=>{});
 if(interactive){
  const btn=el.querySelector('.owner-slot');
  if(btn)btn.onclick=()=>{sfx('tap');setTab('wardrobe')};
 }
}
function renderScene(){
 const bg=lvl().bg||'Assets/shop.webp',vn=lvl().venue||'tiệm',oh=lvl().openHour||9;if(!$('sceneImg').getAttribute('src').endsWith(bg))$('sceneImg').src=bg;
 renderShopClock();
 $('weather').textContent=curWeather().label;const eb=$('eventBanner'),evDay=curEvent();if(eb){eb.hidden=evDay.id==='normal';eb.textContent='✦ '+evDay.name}
 $('sceneNotice').textContent=state.phase==='prep'?'Chọn các mẫu trưng bày rồi mở cửa tiệm.':state.phase==='closed'?'Đã kết thúc ca bán.':state.customer?state.customer.name+' đang xem đồ.':'Đang chờ khách mới.';
 const _hasCounterNpc=!!(window.IsoShop&&window.IsoShop.hasCounterCustomer&&window.IsoShop.hasCounterCustomer());
 const _emv=effectiveMaxVisitors();
 const _waitCounter=state.phase==='open'&&!state.customer&&state.visitors<_emv;
 $('sceneAction').disabled=_waitCounter&&!_hasCounterNpc;
 $('sceneAction').textContent=state.phase==='prep'?'Mở '+(lvl().venue||'tiệm'):state.phase==='closed'?'Ngủ · Sang ngày mới':state.customer?'Đang phục vụ':state.visitors>=_emv?'Đóng '+(lvl().venue||'tiệm'):(_hasCounterNpc?'Thanh toán':'Chờ khách...');
 const gcb=$('goCityBtn');
 if(gcb){
  gcb.textContent=state.phase==='prep'?'Ra phố sáng':state.phase==='closed'?'Ra phố tối':'Bản đồ phố';
  gcb.classList.toggle('is-highlight',state.phase!=='open');
  gcb.onclick=()=>{sfx('tap');lifeTab='map';setTab('life');};
 }
 $('sceneAction').onclick=()=>state.phase==='prep'?openShop():state.phase==='closed'?nextDay():state.customer?$('salesPanel')?.scrollIntoView({behavior:'smooth'}):state.visitors>=_emv?closeShop():(_hasCounterNpc?newCustomer():null);
 let c=state.customer;$('customerFigure').hidden=!(state.phase==='open'&&c);if(c){ensureCustomer(c);$('figureName').textContent=c.name+' · '+getBody(c.body).name;renderCustomerCanvas(c)}
 const coords=getRackPos(state.display.length);$('scene').classList.toggle('upgraded',state.level>0);
 const dockItems=state.display.filter(id=>hasStock(id)&&byId(id));
 const cNow=state.customer;
 $('sceneRack').innerHTML=dockItems.length?'<div class="rack-dock" aria-label="Đồ đang trưng bày">'+dockItems.map(id=>{const p=byId(id);const isAct=cNow&&cNow.mode==='combo'?(cNow.comboIds||[]).includes(id):picked===id;return '<button type="button" class="dock-slot'+(isAct?' active':'')+'" data-hang="'+id+'" title="'+p.name+' · '+fmt(state.prices[id])+'"><img src="'+asset(id)+'" alt="'+p.name+'"></button>'}).join('')+'</div>':'';
 $('sceneRack').querySelectorAll('[data-hang]').forEach(b=>b.onclick=()=>choose(b.dataset.hang));
 renderDecorLayer($('sceneDecor'));
 renderOwnerInScene($('sceneOwner'),true);
}
function renderRack(){staffSuggestId=(state.phase==='open'&&state.customer&&!state.customer.upsell&&hasStaff('stylist'))?findBestRackMatch(state.customer):null;$('rackCount').textContent=state.display.length+'/'+maxDisplaySlots()+' mẫu';$('rack').style.gridTemplateColumns='repeat('+Math.min(maxDisplaySlots(),4)+',minmax(0,1fr))';$('rack').innerHTML=Array.from({length:maxDisplaySlots()},(_,i)=>rackCard(state.display[i],{select:picked===state.display[i],extra:state.display[i]&&state.display[i]===staffSuggestId?'<span class="staff-pick-tag">Gợi ý</span>':''})).join('');$('rack').querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>choose(b.dataset.item));$('rack').querySelectorAll('[data-empty]').forEach(b=>b.onclick=editRack)}
function canFormCombo(ids){
 const list=(ids||[]).map(byId).filter(x=>x&&!isPersonal(x));
 for(let i=0;i<list.length;i++){
  for(let j=i+1;j<list.length;j++){
   const a=list[i],b=list[j];
   if(a.layer===b.layer)continue;
   if(a.layer==='dress'&&(b.layer==='top'||b.layer==='bottom'))continue;
   if(b.layer==='dress'&&(a.layer==='top'||a.layer==='bottom'))continue;
   return true;
  }
 }
 return false;
}
function rebuildComboOutfit(c){
 let out=Fitting.normalize(c.baseOutfit);
 for(const cid of (c.comboIds||[]))out=Fitting.choose(out,cid);
 c.wearing=out;
}
function choose(id){
 const p=byId(id);if(!p)return;
 picked=id;feedback='';
 if(state.phase==='prep'){priceModal(id);return}
 if(state.phase==='open'&&state.customer){
  const c=ensureCustomer(state.customer);
  if(c.upsell){toast('Chọn bán kèm phụ kiện hoặc bỏ qua trước nhé.');return}
   if(c.mode==='quick_buy'||c.mode==='counter_haggle'){toast('Khách đã chọn xong mẫu, hãy xử lý tại quầy trước nhé.');return}
  if(!hasStock(id)){feedback='Mẫu này đã hết hàng.';renderShop();return}
  if(c.mode==='combo'){
   if(!Array.isArray(c.comboIds))c.comboIds=[];
   // Replace any existing item on the same layer (or dress<->top/bottom)
   c.comboIds=c.comboIds.filter(x=>{
    const xp=byId(x);if(!xp)return false;
    if(xp.layer===p.layer)return false;
    if(p.layer==='dress'&&(xp.layer==='top'||xp.layer==='bottom'))return false;
    if((p.layer==='top'||p.layer==='bottom')&&xp.layer==='dress')return false;
    return true;
   });
   c.comboIds.push(id);
   rebuildComboOutfit(c);
   feedback='“Mình vừa thử thêm '+p.name+' vào bộ '+c.occasionName.toLowerCase()+' nè!”';
  }else{
   c.wearing=Fitting.choose(c.baseOutfit,id);
   feedback=liveCustomerQuote(c,p);
  }
  if(!c.tried.includes(id))c.tried.push(id);
  sfx('try');
  save();
 }
 renderShop();
}
function renderShopTrendAndVip(){
 const tb=$('shopTrendBar');
 if(tb){
  const tr=curTrend(),fest=curFestivalDay(),nf=nextFestivalInfo();
  const festLine=fest
   ?'<div class="fest-banner-pill active">Sự kiện hôm nay: <b>'+fest.name+'</b> (+'+Math.round(fest.budget*100)+'% ngân sách · +'+fest.visitors+' khách)</div>'
   :'<div class="fest-banner-pill">Lễ hội sắp tới: <b>'+nf.festival.name+'</b> (còn '+nf.daysLeft+' ngày)</div>';
  tb.innerHTML='<div><b>Xu hướng: '+tr.name+'</b> (+'+Math.round(tr.bonus*100)+'%)</div><span>Còn '+trendDaysLeft()+' ngày</span>'+festLine;
 }
}
function findUpsellCandidate(c){
 const pool=sellableItems.filter(x=>['bag','shoes','accessory','earring','headwear'].includes(x.layer)&&hasStock(x.id));
 if(!pool.length)return null;
 const styleMatch=pool.filter(x=>x.style===c.style||isTrendItem(x));
 const pickPool=styleMatch.length?styleMatch:pool;
 return pickPool.sort((a,b)=>state.prices[b.id]-state.prices[a.id])[0];
}
function acceptUpsell(){
 const c=state.customer;
 if(!c||!c.upsell)return;
 const u=c.upsell,acc=byId(u.itemId);
 if(!acc||!hasStock(acc.id)){finishCustomer(u.baseMsg,true);return}
 c.wearing=Fitting.choose(c.wearing||c.baseOutfit,acc.id);
 state.stock[acc.id]--;state.cash+=u.price;state.revenue+=u.price;state.costSold+=itemCost(acc);state.sold++;logItemSold(acc.id,1);syncRacksWithStock();addSkillXp(6);
 state.rep+=1+(isTrendItem(acc)?1:0);
 bumpQuest('sell',1);
 sfx('tip');popCash('+'+fmt(u.price)+' ★ BÁN KÈM');
 finishCustomer(u.baseMsg+' + bán kèm '+acc.name+' ('+fmt(u.price)+')',true);
}
function skipUpsell(){
 const c=state.customer;
 if(!c||!c.upsell)return;
 finishCustomer(c.upsell.baseMsg,true);
}
function renderShop(){if($('shop'))$('shop').dataset.phase=state.phase;ensureStaffState(state);if($('openStaffBtn'))$('openStaffBtn').textContent='Nhân viên ('+state.staff.length+'/'+STAFF_ROLES.length+')';renderScene();renderRack();renderShopTrendAndVip();$('visitorCount').textContent=state.visitors+'/'+maxVisitors();$('revenue').textContent=fmt(state.revenue);$('sold').textContent=state.sold+' món';$('saleFeedback').textContent=feedback;
let title=$('customerHeading'),phase=$('phaseLabel'),body=$('customerContent'),act=$('saleActions'),sale=$('saleItems');sale.innerHTML='';act.innerHTML='';
if(state.phase==='prep'){phase.textContent='CHUẨN BỊ';title.textContent='Trước giờ mở '+lvl().venue;const hasOffSeason=sellableItems.some(p=>(state.stock[p.id]||0)>0&&p.season&&p.season!==curSeason().id);const lowCashHtml=(state.cash<Math.max(250,shopRent()*2)&&hasOffSeason)?'<div class="low-cash-strip"><span>Vốn đang thấp · Có hàng trái mùa trong kho</span><button type="button" class="soft" id="quickClearanceBtn">Xả kho</button></div>':'';body.innerHTML=lowCashHtml+'<p>Trưng bày mẫu còn hàng, chọn giá phù hợp rồi bắt đầu ca bán.</p><div class="detail-list"><div><small>Chi phí mặt bằng</small><b>'+fmt(shopRent())+'</b></div><div><small>Số lượt khách</small><b>'+maxVisitors()+' khách</b></div></div>'+(function(){const rt=getDailyCustomerRates();return '<div class="rate-strip"><span>Mua nhanh <b>'+Math.round(rt.quick*100)+'%</b></span><span>Trả giá <b>'+Math.round(rt.haggle*100)+'%</b></span><span>Phối đồ <b>'+Math.round(rt.consult*100)+'%</b></span></div>';})();if($('quickClearanceBtn'))$('quickClearanceBtn').onclick=offSeasonClearanceModal;act.innerHTML='<button class="primary" id="openBtn">Mở cửa tiệm</button><div class="sale-sub-acts"><button class="secondary" id="goRack">Giá treo</button><button class="secondary" id="goImport">Đi nhập hàng</button></div>';$('openBtn').onclick=openShop;$('goRack').onclick=()=>openRackManager();$('goImport').onclick=()=>setTab('import');return}
if(state.phase==='closed'){phase.textContent='KẾT CA';title.textContent='Tối nay đã kết thúc';let last=state.history[0];body.innerHTML='<div class="detail-list"><div><small>Doanh thu</small><b>'+fmt(state.revenue)+'</b></div><div><small>Lãi gộp sau phí</small><b>'+fmt(state.revenue-state.costSold-(last?.rent||0))+'</b></div></div><p>'+state.sold+' sản phẩm đã được bán.</p>';act.innerHTML='<button class="primary" id="nextBtn">Ngày tiếp theo</button><button class="secondary" id="showLedger">Xem sổ sách</button>';$('nextBtn').onclick=nextDay;$('showLedger').onclick=()=>setTab('ledger');return}
phase.textContent='ĐANG BÁN';if(!state.customer){const hasWait=!!(window.IsoShop&&window.IsoShop.hasCounterCustomer&&window.IsoShop.hasCounterCustomer());const doneAll=state.visitors>=effectiveMaxVisitors();title.textContent=doneAll?'Hết lượt khách':(hasWait?'Có khách chờ thanh toán':'Đang chờ khách tới quầy');body.innerHTML='<p>'+(doneAll?'Đã phục vụ hết lượt khách hôm nay. Đóng cửa tiệm để tổng kết chi phí.':(hasWait?'Khách đã chọn xong đồ và đang đứng chờ tại quầy thu ngân. Bấm Thanh toán để xem chi tiết đơn.':'Khách đang dạo xem giá treo và thử đồ trong tiệm. Khi có khách tới quầy, nút Thanh toán sẽ sáng lên.'))+'</p>';act.innerHTML=doneAll?'<button class="primary" id="closeEarly">Đóng cửa tiệm</button>':'<button class="primary'+(hasWait?' is-counter-ready':'')+'" id="greet"'+(hasWait?'':' disabled')+'>'+(hasWait?'Thanh toán':'Thanh toán (chờ khách)')+'</button><button class="secondary" id="closeEarly">Đóng cửa sớm</button>';if($('greet'))$('greet').onclick=()=>{if(window.IsoShop&&window.IsoShop.hasCounterCustomer&&!window.IsoShop.hasCounterCustomer())return;newCustomer();};$('closeEarly').onclick=confirmClose;return}
const c=ensureCustomer(state.customer),b=getBody(c.body),t=getTier(c.tier);
if(c.upsell){
 const acc=byId(c.upsell.itemId);
 title.textContent=c.name+' · Gợi ý bán kèm';
 body.innerHTML='<p class="quote">“Chốt '+c.upsell.origItem+' rồi! Shop có phụ kiện nào phối cùng ưu đãi không?” </p>';
 if(acc&&hasStock(acc.id)){
  sale.innerHTML='<div class="upsell-card"><img src="'+asset(acc.id)+'" alt="'+acc.name+'"><div class="upsell-info"><b>'+acc.name+'</b><small>'+acc.type+' · '+acc.style+' · Kho còn '+state.stock[acc.id]+'</small><div class="upsell-price"><s>'+fmt(state.prices[acc.id])+'</s>'+fmt(c.upsell.price)+' (-15%)</div></div></div>';
  act.innerHTML='<button class="primary" id="btnUpsellYes">Bán kèm -15% (+'+fmt(c.upsell.price)+')</button><button class="secondary" id="btnUpsellNo">Thôi, cảm ơn khách</button>';
  $('btnUpsellYes').onclick=acceptUpsell;
  $('btnUpsellNo').onclick=skipUpsell;
 }else{skipUpsell()}
 return;
}
ensureDramaState(state);
if(c.mode==='quick_buy'){
 const qp=byId(c.pickId);
 const price=c.offerPrice||(qp?state.prices[qp.id]:0);
 title.textContent=c.name+' · Thanh toán nhanh';
 body.innerHTML='<div class="customer-profile-tags"><span class="cust-tag quick-mode">Tự chọn trên giá</span><span class="cust-tag tier-'+t.id+'">'+fmt(price)+'</span></div>'+
  '<div class="counter-deal-card"><img src="'+(qp?asset(qp.id):'')+'" alt=""><div><b>'+(qp?qp.name:'Sản phẩm')+'</b><small>Khách đã tự thử ở gương và ưng đúng giá niêm yết.</small><span class="deal-price">'+fmt(price)+'</span></div></div>'+
  '<div class="patience-bar-wrap"><div class="patience-bar-head"><span>Thời gian chờ</span><b id="patienceText"></b></div><div class="patience-track"><i id="patienceFill" class="patience-fill ok"></i></div></div>';
 syncPatienceUI();
 sale.innerHTML='';
 act.innerHTML='<button class="primary" id="qbAccept">Thu tiền · +'+fmt(price)+'</button><button class="secondary" id="qbSkip">Để khách đi</button>';
 $('qbAccept').onclick=()=>resolveQuickBuy(true);
 $('qbSkip').onclick=()=>resolveQuickBuy(false);
 return;
}
if(c.mode==='counter_haggle'){
 const hp=byId(c.pickId);
 const baseP=c.basePrice||(hp?state.prices[hp.id]:0);
 const askP=c.askPrice||Math.max(1,Math.round(baseP*0.85));
 const pctOff=Math.round((c.askDiscount||0.15)*100);
 title.textContent=c.name+' · Trả giá tại quầy';
 body.innerHTML='<div class="customer-profile-tags"><span class="cust-tag haggle-mode">Trả giá −'+pctOff+'%</span><span class="cust-tag body">Gốc '+fmt(baseP)+'</span></div>'+
  '<div class="counter-deal-card is-haggle"><img src="'+(hp?asset(hp.id):'')+'" alt=""><div><b>'+(hp?hp.name:'Sản phẩm')+'</b><small>“Mẫu này mặc rất ưng, bớt cho mình còn <b>'+fmt(askP)+'</b> nha?”</small><span class="deal-price">'+fmt(askP)+' <s>'+fmt(baseP)+'</s></span></div></div>'+
  '<div class="patience-bar-wrap"><div class="patience-bar-head"><span>Thời gian chờ</span><b id="patienceText"></b></div><div class="patience-track"><i id="patienceFill" class="patience-fill ok"></i></div></div>';
 syncPatienceUI();
 sale.innerHTML='';
 act.innerHTML='<button class="primary" id="chAccept">Đồng ý bán · '+fmt(askP)+'</button><div class="sale-sub-acts"><button class="secondary" id="chHold">Giữ giá · '+fmt(baseP)+'</button><button class="secondary" id="chReject">Từ chối</button></div>';
 $('chAccept').onclick=()=>resolveCounterHaggle('accept');
 $('chHold').onclick=()=>resolveCounterHaggle('hold');
 $('chReject').onclick=()=>resolveCounterHaggle('reject');
 return;
}
const isCombo=c.mode==='combo';
const availIds=state.display.filter(id=>hasStock(id)&&byId(id));
const comboPossible=canFormCombo(availIds);
const comboIds=isCombo?(c.comboIds||[]).filter(id=>hasStock(id)&&state.display.includes(id)):[];
if(isCombo)c.comboIds=comboIds;
const p=byId(picked),selectedOk=isCombo?comboIds.length>=1:!!(p&&hasStock(p.id)&&state.display.includes(p.id));
title.textContent=c.name+(c.isRush?' · Giờ cao điểm':isCombo?' · Phối bộ':'');
const favTxt=c.favColor?' · '+c.favColor.toLowerCase():'';
const needSummary=isCombo?(c.occasionName+' ('+(c.occasionStyles||[c.style]).join('/')+')'):(c.type+' · '+c.style+favTxt)+(c.isKoc?' · Rất kỹ tính':'');
const regInfo=state.regulars?.[c.name];const regTag=regInfo&&regInfo.visits>0?'<span class="cust-tag regular">Quen '+regInfo.stars+'★</span>':'';const festTag=c.festivalName?'<span class="cust-tag fest-req">'+c.festivalName+'</span>':'';
const dramaPills=[];
if(state.streak>=2)dramaPills.push('<span class="drama-pill streak">Chuỗi x'+state.streak+' (+'+Math.round(streakBonusRate(state.streak)*100)+'%)</span>');
if(c.isRush)dramaPills.push('<span class="drama-pill rush">Giờ cao điểm (+30% ngân sách)</span>');
if(state.storyChallenge&&state.storyChallenge.label)dramaPills.push('<span class="drama-pill story">'+state.storyChallenge.label+'</span>');
 if(state.kocBuff>0)dramaPills.push('<span class="drama-pill viral">Hiệu ứng Viral KOC</span>');
else if(state.kocBuff<0)dramaPills.push('<span class="drama-pill badrev">Review xấu từ KOC</span>');
const dramaBar=dramaPills.length?'<div class="drama-strip">'+dramaPills.join('')+'</div>':'';
const kocClue=c.isKoc?'<span class="cust-tag koc-clue">Khách kỹ tính</span>':'';
body.innerHTML=dramaBar+'<div class="customer-profile-tags">'+(isCombo?'<span class="combo-badge">Combo · '+c.occasionName+'</span>':'')+festTag+kocClue+regTag+'<span class="cust-tag body">'+b.name+' ('+b.sizes+')</span><span class="cust-tag tier-'+t.id+'">'+fmt(c.budget)+'</span></div><p class="quote compact-q">'+needSummary+'</p><div class="patience-bar-wrap"><div class="patience-bar-head"><span>Thời gian chờ</span><b id="patienceText"></b></div><div class="patience-track"><i id="patienceFill" class="patience-fill ok"></i></div></div><div class="live-try-bar compact-try"><button class="soft" id="zoomCust">Xem gần</button><button class="soft" id="assistCust" '+(c.assisted?'disabled':'')+'>'+(c.assisted?'Đã mời trà':'Mời trà')+'</button>'+((isCombo?comboIds.length>0:selectedOk)&&!c.haggle?'<button class="soft" id="revertCust">Cởi đồ</button>':'')+'</div>';
$('zoomCust').onclick=zoomCustomer;
syncPatienceUI();
if($('assistCust'))$('assistCust').onclick=()=>{
 if(c.assisted)return;
 if(!hasStaff('advisor')){
  const L=ensureLifeState(state);
  if(L.energy<5){toast('Không đủ năng lượng để mời trà tư vấn thêm.');return}
  L.energy=Math.max(0,L.energy-5);
 }
 c.assisted=true;
 const add=hasStaff('advisor')?15:12;
 c.patience=Math.min((c.maxPatience||48)+10,(c.patience||0)+add);
 c.maxPatience=Math.max(c.maxPatience||48,c.patience);
 sfx('tap');save();renderShop();
 toast('Khách hài lòng hơn (+'+add+' giây chờ).');
};
if($('revertCust'))$('revertCust').onclick=()=>{c.wearing=Fitting.normalize(c.baseOutfit);if(isCombo)c.comboIds=[];picked=null;feedback='Khách đã mặc lại đồ cũ.';save();renderShop()};
if(c.haggle){
 const hg=c.haggle;
 const askPrice=Math.max(1,Math.round(hg.basePrice*(1-hg.askDiscount)));
 const midPrice=Math.max(1,Math.round(hg.basePrice*0.90));
 const smartPrice=Math.max(1,Math.round(hg.basePrice*0.95));
 const smartFree=hasStaff('advisor');
 sale.innerHTML='<div class="haggle-card"><div class="haggle-head"><b>Khách đang trả giá ngược</b><span>Đòi giảm '+Math.round(hg.askDiscount*100)+'%</span></div><p>“Mẫu này đẹp lắm, bớt mình xuống còn <b>'+fmt(askPrice)+'</b> được không? Giá gốc '+fmt(hg.basePrice)+' hơi căng chút.”</p><div class="haggle-odds"><span>Giữ giá: Lãi tối đa (rủi ro cao)</span><span>Bớt 10%: Rất dễ chốt</span></div></div>';
 act.innerHTML='<button class="primary" id="hgHold">Giữ nguyên giá · '+fmt(hg.basePrice)+'</button><div class="sale-sub-acts"><button class="secondary" id="hgMid">Bớt 10% · '+fmt(midPrice)+'</button><button class="secondary" id="hgSmart">Tư vấn -5%'+(smartFree?'':' (-4 NL)')+'</button></div>';
 $('hgHold').onclick=()=>resolveHaggle('hold');
 $('hgMid').onclick=()=>resolveHaggle('mid');
 $('hgSmart').onclick=()=>resolveHaggle('smart');
 return;
}
const availRack=availIds;
const layerLabel=l=>l==='top'?'Áo':l==='bottom'?'Quần/Váy':l==='dress'?'Đầm':l==='outer'?'Khoác':l==='shoes'?'Giày':l==='bag'?'Túi':l==='earring'?'Bông tai':l==='headwear'?'Vương miện/Cài tóc':'Vòng cổ/Khăn';
const quickStrip=availRack.length?'<div class="quick-pick-wrap"><div class="quick-pick-strip grid-pick">'+availRack.map(id=>{const it=byId(id);const isSel=isCombo?comboIds.includes(id):picked===id;const isSug=staffSuggestId===id;const isMatch=isCombo?(c.occasionStyles||[c.style]).includes(it.style):(it.type===c.type&&it.style===c.style);const tagHtml=isSug?'<i class="qp-tag">Gợi ý</i>':isMatch?'<i class="qp-tag match">Hợp gu</i>':isTrendItem(it)?'<i class="qp-tag trend">Trend</i>':'';return '<button type="button" class="qp-card'+(isSel?' active':'')+(isSug?' sug':'')+'" data-qp="'+id+'" title="'+it.name+' ('+layerLabel(it.layer)+')"><img loading="lazy" decoding="async" src="'+asset(id)+'" alt="'+it.name+'">'+tagHtml+'<b>'+it.name+'</b><span>'+fmt(state.prices[id])+'</span></button>'}).join('')+'</div></div>':'<p class="pick-hint">Giá treo đang hết hàng.</p>';
if(isCombo){
 const total=comboIds.reduce((a,id)=>a+state.prices[id],0);
 const styleHits=comboIds.filter(id=>(c.occasionStyles||[c.style]).includes(byId(id).style)).length;
 const badFit=comboIds.some(id=>Fitting.fitCheck(byId(id),c.body).level==='bad');
 const comboHint=comboIds.length===1&&comboPossible?'<p class="combo-mini-note">Chọn thêm 1 món khác loại để thưởng bộ (+15%), hoặc chốt luôn 1 món.</p>':'';
 sale.innerHTML=quickStrip+comboHint+(comboIds.length?'<div class="fit-checks"><div class="fit-chip '+(styleHits>0?'ok':'warn')+'"><small>Hợp dịp</small><b>'+styleHits+'/'+comboIds.length+'</b></div><div class="fit-chip '+(badFit?'bad':'ok')+'"><small>Dáng</small><b>'+(badFit?'Chật':'Vừa')+'</b></div><div class="fit-chip '+(total<=c.budget?'ok':'bad')+'"><small>Tổng</small><b>'+fmt(total)+'</b></div></div>':'');
 const btnTxt=comboIds.length>=2?'Chốt bộ ('+comboIds.length+' món) · '+fmt(total):comboIds.length===1?'Bán 1 món · '+fmt(total):'Chọn mẫu ở trên';
 act.innerHTML='<button class="primary" id="offer" '+(!selectedOk?'disabled':'')+'>'+btnTxt+'</button><div class="sale-sub-acts"><button class="secondary" id="negotiate" '+(!selectedOk?'disabled':'')+'>Giảm 12%</button><button class="secondary" id="pass">Để khách đi</button></div>';
}else if(selectedOk){
 const ev=customerEval(c,p,state.prices[p.id]);
 sale.innerHTML=quickStrip+'<div class="fit-checks"><div class="fit-chip '+(ev.styleOk?'ok':'warn')+'"><small>Kiểu dáng</small><b>'+(ev.styleOk?'Hợp gu':'Khác gu')+'</b></div><div class="fit-chip '+ev.fit.level+'"><small>Vóc dáng</small><b>'+ev.fit.label+'</b></div><div class="fit-chip '+ev.priceLevel+'"><small>Giá bán</small><b>'+ev.priceLabel+'</b></div></div>';
 act.innerHTML='<button class="primary" id="offer">Mời mua · '+fmt(state.prices[p.id])+'</button><div class="sale-sub-acts"><button class="secondary" id="negotiate">Giảm 12%</button><button class="secondary" id="pass">Để khách đi</button></div>';
}else{
 sale.innerHTML=quickStrip;
 act.innerHTML='<button class="primary" id="offer" disabled>Chọn 1 mẫu ở trên để mời mua</button><div class="sale-sub-acts"><button class="secondary" id="negotiate" disabled>Giảm 12%</button><button class="secondary" id="pass">Để khách đi</button></div>';
}
sale.querySelectorAll('[data-qp]').forEach(btn=>btn.onclick=()=>choose(btn.dataset.qp));
$('offer').onclick=()=>offer(0);$('negotiate').onclick=()=>offer(0.12);$('pass').onclick=()=>finishCustomer('Khách đi xem chỗ khác.',false)}

function rollDailyCustomerRates(){
 const j1=(Math.random()*0.20)-0.10;
 const j2=(Math.random()*0.20)-0.10;
 const j3=(Math.random()*0.20)-0.10;
 state.dayModeJitter={q:j1,h:j2,s:j3};
}
function getDailyCustomerRates(){
 if(!state.dayModeJitter)rollDailyCustomerRates();
 const j=state.dayModeJitter;
 const iso=(window.IsoShop&&window.IsoShop.getBonus)?window.IsoShop.getBonus():{};
 const hMod=iso.haggleMod||0,sMod=iso.styleMod||0;
 const per=getClockPeriod();
 let haggle=Math.max(0.08,0.25+j.h+hMod);
 let consult=Math.max(0.10,0.25+j.s+sMod+(per.id==='prime'?0.06:0));
 let quick=Math.max(0.25,0.50+j.q-hMod*0.5-sMod*0.5+(per.id==='morning'?0.06:0));
 const sum=quick+haggle+consult;
 return {quick:quick/sum,haggle:haggle/sum,consult:consult/sum,hMod,sMod};
}
function resolveQuickBuy(accept){
 const c=state.customer;
 if(!c||c.mode!=='quick_buy')return;
 const p=byId(c.pickId);
 if(!accept||!p||!hasStock(p.id)){
  finishCustomer('Khách tạm gác lại và rời tiệm.',false);
  return;
 }
 const price=c.offerPrice||state.prices[p.id];
 const nextSt=(state.streak||0)+1;
 ensureCompleteState(state);
 state.stats.maxStreakEver=Math.max(state.stats.maxStreakEver||0,nextSt);
 const stBonus=Math.round(price*streakBonusRate(nextSt));
 const regRes=recordRegularVisit(c,true);
 const earned=price+stBonus+(regRes.bonusTip||0);
 state.stock[p.id]--;state.cash+=earned;state.revenue+=earned;state.costSold+=itemCost(p);state.sold++;syncRacksWithStock();
 logItemSold(p.id,1);
 state.rep+=1+(isTrendItem(p)?1:0)+(itemChannelId(p)==='showroom'?1:0);
 const L=ensureLifeState(state);L.energy=Math.max(0,L.energy-(hasStaff('stock')?2:3));L.mood=Math.min(100,L.mood+2);
 bumpQuest('sell',1);addSkillXp(6);
 sfx('coin');popCash('+'+fmt(earned));
 finishCustomer('Đã thanh toán nhanh '+p.name+' · +'+fmt(earned)+(regRes.bonusTip?' (+tip quen '+fmt(regRes.bonusTip)+')':'')+(nextSt>=2?' · Chuỗi x'+nextSt:''),true);
}
function resolveCounterHaggle(action){
 const c=state.customer;
 if(!c||c.mode!=='counter_haggle')return;
 const p=byId(c.pickId);
 if(!p||!hasStock(p.id)||action==='reject'){
  finishCustomer('Bạn giữ giá và từ chối bán lỗ. Khách cảm ơn rồi rời tiệm.',false);
  return;
 }
 const baseP=c.basePrice||state.prices[p.id];
 const askP=c.askPrice||Math.max(1,Math.round(baseP*0.85));
 if(action==='accept'){
  const nextSt=(state.streak||0)+1;
  ensureCompleteState(state);
  state.stats.maxStreakEver=Math.max(state.stats.maxStreakEver||0,nextSt);
  const regRes=recordRegularVisit(c,true);
  const earned=askP+(regRes.bonusTip||0);
  state.stock[p.id]--;state.cash+=earned;state.revenue+=earned;state.costSold+=itemCost(p);state.sold++;syncRacksWithStock();
  logItemSold(p.id,1);
  state.rep+=1+(itemChannelId(p)==='showroom'?1:0);
  const L=ensureLifeState(state);L.energy=Math.max(0,L.energy-(hasStaff('stock')?2:3));L.mood=Math.min(100,L.mood+1);
  bumpQuest('sell',1);addSkillXp(6);
  sfx('coin');popCash('+'+fmt(earned));
  finishCustomer('Đã đồng ý bớt giá bán '+p.name+' · +'+fmt(earned)+(regRes.bonusTip?' (+tip quen '+fmt(regRes.bonusTip)+')':''),true);
  return;
 }
 // Hold full price: probability scales with rep + luxury decor haggleMod + advisor staff
 const iso=(window.IsoShop&&window.IsoShop.getBonus)?window.IsoShop.getBonus():{};
 const chance=Math.max(0.32,Math.min(0.88,0.44+(state.rep||0)*0.004+Math.max(0,-(iso.haggleMod||0))*1.5+(hasStaff('advisor')?0.12:0)-(c.askDiscount||0.15)*0.6));
 if(Math.random()<chance){
  const nextSt=(state.streak||0)+1;
  ensureCompleteState(state);
  state.stats.maxStreakEver=Math.max(state.stats.maxStreakEver||0,nextSt);
  const regRes=recordRegularVisit(c,true);
  const earned=baseP+(regRes.bonusTip||0);
  state.stock[p.id]--;state.cash+=earned;state.revenue+=earned;state.costSold+=itemCost(p);state.sold++;syncRacksWithStock();
  logItemSold(p.id,1);
  state.rep+=2;
  const L=ensureLifeState(state);L.energy=Math.max(0,L.energy-(hasStaff('stock')?2:4));L.mood=Math.min(100,L.mood+3);
  bumpQuest('sell',1);addSkillXp(9);
  sfx('levelUp');popCash('+'+fmt(earned)+' ★ GIỮ GIÁ');
  finishCustomer('Thuyết phục thành công! Khách chốt '+p.name+' đúng giá gốc +'+fmt(earned)+(regRes.bonusTip?' (+tip quen '+fmt(regRes.bonusTip)+')':'')+' (+2 DT).',true);
 }else{
  sfx('miss');
  finishCustomer('Khách thấy giá hơi cao nên tiếc nuối đặt lại đồ và rời tiệm.',false);
 }
}

function openShop(){if(state.phase!=='prep')return;if(!state.display.some(hasStock)){toast('Cần ít nhất một mẫu còn hàng trên giá.');return}if(state.cash<shopRent()){toast('Giữ đủ '+fmt(shopRent())+' để trả phí mặt bằng.');return}state.phase='open';state.shopMinutes=Math.max(SHOP_OPEN_MIN,Math.min(1200,state.shopMinutes||SHOP_OPEN_MIN));state.lastOrderPending=false;feedback='Đã mở '+(lvl().venue||'tiệm')+'!';sfx('open');save();render()}
function newCustomer(){
 if(state.phase!=='open'||state.customer||state.visitors>=effectiveMaxVisitors())return;
 const available=state.display.filter(id=>hasStock(id)&&!isPersonal(byId(id)));
 const basePool=available.length&&state.visitors%4!==3?available.map(byId):sellableItems;
 const w=curWeather(),evDay=curEvent(),fest=curFestivalDay();
 const ob=ownerStyleBonus();
 let pool=basePool;
 const tr=curTrend();
 let festMatch=false;
 if(fest&&Math.random()<0.45){
  const fp=byId(fest.itemId);
  if(fp){pool=[fp];festMatch=true;}
 }else if(w.id==='rain'&&Math.random()<0.38){
  const warm=basePool.filter(x=>x.layer==='outer'||x.id==='boots'||x.id==='knit');
  if(warm.length)pool=warm;
 }else if(Math.random()<0.40){
  const trItems=basePool.filter(x=>isTrendItem(x));
  if(trItems.length)pool=trItems;
 }else if(ob.style&&Math.random()<0.40){
  const st=basePool.filter(x=>x.style===ob.style);
  if(st.length)pool=st;
 }
 const p=pool[Math.floor(Math.random()*pool.length)];
 const body=bodyTypes[(state.day*2+state.visitors*3+Math.floor(Math.random()*2))%bodyTypes.length];
 const vr=lvl().vipRate||0.10,roll=Math.random();
 const tier=roll<vr*0.55?spendingTiers[3]:roll<vr*1.25?spendingTiers[2]:roll<0.78?spendingTiers[1]:spendingTiers[0];
 const look=(state.day+state.visitors)%BASE_LOOKS.length;
 const baseOutfit=Fitting.normalize(BASE_LOOKS[look]);
 // 35% chance to pick a returning regular customer
 const regNames=Object.keys(state.regulars||{});
 let custName=names[(state.day*3+(state.visitors+1)*5)%names.length];
 let favColor=Math.random()<0.6&&p.color?p.color.split(' ')[0]:'';
 let wantedStyle=p.style;
 if(regNames.length&&Math.random()<0.35){
  custName=regNames[Math.floor(Math.random()*regNames.length)];
  const reg=state.regulars[custName];
  if(!festMatch&&reg?.favStyle)wantedStyle=reg.favStyle;
  if(!festMatch&&reg?.favColor)favColor=reg.favColor;
 }else if(typeof CITY_NPCS!=='undefined'&&Math.random()<0.32){
  const cn=CITY_NPCS[Math.floor(Math.random()*CITY_NPCS.length)];
  custName=cn.name;
  if(!festMatch&&cn.favStyle)wantedStyle=cn.favStyle;
 }
 const isCombo=!festMatch&&canFormCombo(available)&&(state.visitors%3===2||tier.id==='vip'&&Math.random()<0.55);
 const occ=occasions[(state.day+state.visitors)%occasions.length];
 const trendBoost=(isTrendItem(p)?(tr.bonus||0):0)+(isSeasonItem(p)?0.10:0)+(fest?fest.budget:0);
 ensureDramaState(state);
 let isRush=false;
 if(state.rushLeft>0){isRush=true;state.rushLeft--;}
 else if(!state.rushDoneToday&&state.visitors>=2&&state.visitors<=maxVisitors()-2&&Math.random()<0.45){
  state.rushDoneToday=true;state.rushLeft=1;isRush=true;flashDramaBanner('Giờ cao điểm ập tới','2 khách kế tiếp +30% ngân sách · Chờ nhanh hơn','rush');
  toast('Giờ Cao Điểm bắt đầu! Chốt nhanh để giữ chuỗi thưởng lớn!');
 }
 let isKoc=false;
 if(!state.kocSpawnedToday&&!festMatch&&state.visitors>=2&&Math.random()<0.28){
  state.kocSpawnedToday=true;isKoc=true;
 }
 const dramaMult=Math.min(1.65,(isRush?1.22:1)*(isKoc?1.15:1)*(state.kocBuff>0?1.12:1)*(state.storyChallenge&&state.storyChallenge.budgetMult?state.storyChallenge.budgetMult:1));
 const totalMult=tier.mult*(lvl().budgetMult||1)*dramaMult*(1+Math.min(0.95,decorBonus().budget+lifeBonus().budget+(getClockPeriod().budgetAdd||0)+ob.budget+skillBonus().budget+(evDay.budget||0)+((state.dayMod&&state.dayMod.budget)||0)+trendBoost+(w.id==='rain'&&(p.layer==='outer'||p.id==='boots')?w.warmBonus:0)));
 state.visitors++;
 const rates=getDailyCustomerRates();
 const rollMode=Math.random();
 const forceConsult=!!(!available.length||festMatch||isKoc||(tier.id==='vip'&&Math.random()<0.45));
 const custMode=forceConsult?'consult':(rollMode<rates.quick?'quick_buy':(rollMode<rates.quick+rates.haggle?'counter_haggle':'consult'));
 if(custMode==='quick_buy'){
  const qp=byId(available[Math.floor(Math.random()*available.length)])||p;
  const qPrice=state.prices[qp.id];
  state.customer={
   mode:'quick_buy',pickId:qp.id,offerPrice:qPrice,
   name:custName,type:qp.type,style:qp.style,favColor:'',
   body:body.id,tier:tier.id,budget:qPrice,
   look,baseOutfit,wearing:Fitting.choose(baseOutfit,qp.id),tried:[qp.id]
  };
 }else if(custMode==='counter_haggle'){
  const hp=byId(available[Math.floor(Math.random()*available.length)])||p;
  const basePrice=state.prices[hp.id];
  const askDiscount=(8+Math.floor(Math.random()*15))/100; // 8% - 22%
  const askPrice=Math.max(1,Math.round(basePrice*(1-askDiscount)));
  state.customer={
   mode:'counter_haggle',pickId:hp.id,basePrice,askDiscount,askPrice,
   name:custName,type:hp.type,style:hp.style,favColor:'',
   body:body.id,tier:tier.id,budget:basePrice,
   look,baseOutfit,wearing:Fitting.choose(baseOutfit,hp.id),tried:[hp.id]
  };
 }else if(isCombo){
  const avgPrice=available.reduce((a,id)=>a+state.prices[id],0)/available.length;
  state.customer={
   mode:'combo',occasionId:occ.id,occasionName:occ.name,occasionStyles:occ.styles,occasionQuote:occ.quote,
   comboIds:[],
   name:custName,
   type:'Nguyên bộ (≥2 món)',style:occ.styles[0],favColor:'',
   body:body.id,tier:tier.id,
   budget:Math.round(avgPrice*2.5*occ.mult*totalMult/10)*10,
   look,baseOutfit,wearing:Fitting.normalize(baseOutfit),tried:[]
  };
 }else{
  state.customer={
   mode:'single',
   name:custName,
   festivalName:festMatch?fest.name:'',
   type:p.type,style:wantedStyle,favColor,
   body:body.id,tier:tier.id,
   budget:Math.round(p.price*totalMult/5)*5,
   look,baseOutfit,wearing:Fitting.normalize(baseOutfit),tried:[]
  };
 }
 if(state.customer){
  state.customer.isRush=isRush;
  state.customer.isKoc=isKoc;
  state.customer.haggle=null;
  state.customer.haggled=false;
  state.customer.maxPatience=customerMaxPatience(state.customer.mode==='combo',state.customer.tier,isRush);
  state.customer.patience=state.customer.maxPatience;
  state.customer.assisted=false;
 }
 picked=null;feedback='';
 if(state.customer&&hasStaff('stylist')){
  const autoId=findBestRackMatch(state.customer);
  if(autoId&&state.display.includes(autoId)){
   if(state.customer.mode==='combo'){
    state.customer.comboIds=[autoId];
    rebuildComboOutfit(state.customer);
   }else{
    picked=autoId;
    state.customer.wearing=Fitting.choose(state.customer.baseOutfit,autoId);
   }
   feedback='Nhân viên chọn đồ đã lấy sẵn '+byId(autoId).name+' cho khách thử.';
  }
 }
 sfx('tap');save();render();
}
function finishCustomer(msg,sold){
 ensureDramaState(state);
 const c=state.customer;
 let extraNote='';
 if(sold){
  state.streak=(state.streak||0)+1;state.maxStreakToday=Math.max(state.maxStreakToday||0,state.streak);
  if(c&&c.isKoc){
   logCustomerReview(5,c.name,'Fashion Blogger (KOC)','Bất ngờ với chất đồ của '+playerName()+'! Gu thẩm mỹ rất ổn, đáng để giới thiệu lên kênh.');
   state.kocPending=1;
   state.rep+=5;
   extraNote=' · Khách bí ẩn là Fashion Blogger! Ngày mai Viral (+2 khách · +12% ngân sách, +5 Danh tiếng)!';
   flashDramaBanner('KOC Lộ Diện · Lên Xu Hướng','Ngày mai +2 khách, +12% ngân sách & +5 Danh tiếng','viral');
  }else if(c&&Math.random()<0.45){logCustomerReview(state.streak>=2?5:4,c.name,'Khách ghé tiệm',state.streak>=2?'Tư vấn đúng gu nhanh gọn, mặc thử lên form đẹp lắm!':'Mẫu mã xinh, giá dễ chịu, sẽ quay lại ủng hộ.');}
  if(state.streak===3){
   flashDramaBanner('Chuỗi Chốt Đơn x3','Thưởng +18% tiền lời & +1 Danh tiếng','gold');
  }else if(state.streak>=5&&state.streak%5===0){
   flashDramaBanner('Chuỗi Đỉnh Cao x'+state.streak,'Thưởng +30% tiền lời & +2 Danh tiếng','gold');
  }
 }else{
  if(state.streak>=2)extraNote=' · Đứt chuỗi x'+state.streak+'!';
  state.streak=0;
  if(c&&c.isKoc){
   logCustomerReview(2,c.name,'Fashion Blogger (KOC)','Chờ hơi lâu mà chưa chọn được bộ ưng ý tại '+playerName()+', mong tiệm cải thiện sớm.');
   state.kocPending=-1;
   state.rep=Math.max(0,state.rep-2);
   extraNote+=' · Khách bí ẩn là Fashion Blogger và vừa đánh giá xấu! Ngày mai vắng khách hơn (-2 khách).';flashDramaBanner('KOC Đánh Giá Xấu','Ngày mai vắng khách hơn (-2 lượt khách)','warn');
  }
 }
 state.customer=null;picked=null;feedback=msg+extraNote;if(window.IsoShop&&window.IsoShop.releaseCounterCustomer)window.IsoShop.releaseCounterCustomer();const _doAutoClose=!!(state.lastOrderPending||state.shopMinutes>=SHOP_CLOSE_MIN);state.lastOrderPending=false;save();render();if(_doAutoClose&&state.phase==='open'){toast('Đã xong khách cuối lúc 21:00 · Tự động đóng cửa tiệm!');closeShop();return;}
 if(sold||extraNote)toast(msg+extraNote);
}
function resolveHaggle(choice){
 const c=ensureCustomer(state.customer);
 if(!c||!c.haggle)return;
 const hg=c.haggle;
 c.haggle=null;c.haggled=true;
 if(choice==='smart'){
  if(!hasStaff('advisor')){
   const L=ensureLifeState(state);
   if(L.energy<4){c.haggle=hg;c.haggled=false;sfx('error');toast('Cần ít nhất 4 Năng lượng để tư vấn chốt khéo.');return;}
   L.energy=Math.max(0,L.energy-4);
  }
  const okChance=Math.min(0.95,0.78+(hg.matchScore||0)*0.08+(hasStaff('advisor')?0.10:0));
  if(Math.random()<okChance){
   state.rep+=1;
   offer(0.05,true);
  }else{
   sfx('error');
   finishCustomer('Khách vẫn thấy hơi cao nên từ chối mua.',false);
  }
  return;
 }
 if(choice==='mid'){
  const midPrice=Math.round(hg.basePrice*0.90);
  const okChance=midPrice<=c.budget*1.06?0.94:0.72;
  if(Math.random()<okChance){
   offer(0.10,true);
  }else{
   sfx('error');
   finishCustomer('Khách lắc đầu vì giá vẫn vượt dự tính.',false);
  }
  return;
 }
 // choice === 'hold' (keep full price)
 const holdChance=Math.min(0.84,0.48+(hg.matchScore||0)*0.11+(hasStaff('advisor')?0.12:0)-(hg.basePrice>c.budget?0.22:0));
 if(Math.random()<holdChance){
  offer(0,true);
 }else{
  sfx('error');
  finishCustomer('Bạn giữ cứng giá nên khách quyết định đi xem tiệm khác.',false);
 }
}
function offer(discount,skipHaggle){
 const c=ensureCustomer(state.customer);
 if(!c||state.phase!=='open')return;
 const t=getTier(c.tier);
 if(c.mode==='combo'){
  const ids=(c.comboIds||[]).filter(id=>hasStock(id)&&state.display.includes(id));
  if(ids.length<1){sfx('error');feedback='Chọn ít nhất 1 món để mời khách nhé.';renderShop();return}
  const rawTotal=ids.reduce((a,id)=>a+state.prices[id],0);
  const price=Math.max(1,Math.round(rawTotal*(1-discount)));
  const badItem=ids.map(byId).find(x=>Fitting.fitCheck(x,c.body).level==='bad');
  if(badItem){sfx('error');feedback='“Món '+badItem.name+' hơi chật với dáng '+getBody(c.body).name.toLowerCase()+', đổi món khác nha.”';renderShop();return}
  const styleHits=ids.filter(id=>(c.occasionStyles||[c.style]).includes(byId(id).style)).length;
  if(styleHits===0&&price>Math.round(c.budget*0.82)){sfx('error');feedback='“Bộ này chưa hợp dịp '+c.occasionName.toLowerCase()+', đổi vài món hợp gu hơn nhé.”';renderShop();return}
  if(price>c.budget){sfx('error');feedback='“Tổng bộ '+fmt(price)+' vượt tầm '+fmt(c.budget)+' của mình rồi.”';renderShop();return}
  const comboBonus=ids.length>=2?(styleHits>=2?Math.round(price*0.15):Math.round(price*0.08)):0;
  const regRes=recordRegularVisit(c,styleHits>=1);
  const nextSt=(state.streak||0)+1;ensureCompleteState(state);state.stats.maxStreakEver=Math.max(state.stats.maxStreakEver||0,nextSt);
  const limBonus=ids.some(id=>byId(id)?.sketchbook)?Math.round(price*skillBonus().limitedBonus):0;
  const stBonus=Math.round(price*streakBonusRate(nextSt))+(c.isRush?Math.round(price*0.15):0);
  const earned=price+comboBonus+regRes.bonusTip+stBonus+limBonus;
  for(const id of ids){state.stock[id]--;state.costSold+=itemCost(byId(id));state.sold++;logItemSold(id,1);}syncRacksWithStock();
  const hotCombo=ids.some(id=>isTrendItem(byId(id)));
  state.cash+=earned;state.revenue+=earned;
  state.rep+=2+styleHits+(hotCombo?1:0)+(state.level>=4?1:0)+streakExtraRep(nextSt);
  const L=ensureLifeState(state);L.energy=Math.max(0,L.energy-(hasStaff('stock')?5:8));L.mood=Math.min(100,L.mood+6);
  bumpQuest('sell',ids.length);if(styleHits>0)bumpQuest('style',1);addSkillXp(10*ids.length);
  sfx('tip');popCash('+'+fmt(earned)+(nextSt>=2?' · x'+nextSt:''));
  finishCustomer('Chốt '+ids.length+' món · +'+fmt(price)+(comboBonus?' (+combo '+fmt(comboBonus)+')':'')+(stBonus?' (+thưởng chuỗi/cao điểm '+fmt(stBonus)+')':''),true);
  return;
 }
 const p=byId(picked);
 if(!p||!hasStock(p.id)||!state.display.includes(p.id))return;
 const price=Math.max(1,Math.round(state.prices[p.id]*(1-discount)));
 const ev=customerEval(c,p,price);
 if(!ev.typeOk){trimCustomerPatience(5);sfx('error');feedback='“Mình muốn '+c.type.toLowerCase()+', không phải mẫu này.”';renderShop();return}
 if(ev.fit.level==='bad'){trimCustomerPatience(5);sfx('error');feedback='“Size '+p.size+' hơi chật với dáng '+getBody(c.body).name.toLowerCase()+' của mình, đổi mẫu khác nha.”';renderShop();return}
 if(!ev.styleOk&&price>Math.round(c.budget*.80)){trimCustomerPatience(4);sfx('error');feedback='“Kiểu này chưa hợp gu '+c.style.toLowerCase()+', giảm chút hoặc đổi mẫu khác nha.”';renderShop();return}
 // Interactive Haggle trigger on full-price offer when price is tight or customer feels like bargaining
 if(!skipHaggle&&discount===0&&!c.haggled&&price<=Math.round(c.budget*1.16)&&((price>c.budget)||(price>c.budget*0.84&&Math.random()<0.42)||(c.isKoc&&Math.random()<0.45))){
  const matchScore=(ev.styleOk?1:0)+(ev.fit.ok?1:0)+(ev.colorOk?1:0);
  c.haggle={basePrice:price,askDiscount:price>c.budget?0.20:0.18,matchScore};
  c.patience=Math.min((c.maxPatience||48)+6,(c.patience||20)+6);
  sfx('tap');save();renderShop();return;
 }
 if(!skipHaggle&&price>c.budget){trimCustomerPatience(4);sfx('error');feedback='“Giá '+fmt(price)+' cao hơn ngân sách '+fmt(c.budget)+' của mình.”';renderShop();return}
 const baseTip=(ev.styleOk&&ev.fit.ok&&ev.colorOk&&t.tip>0)?t.tip:((ev.styleOk&&ev.fit.ok&&t.id==='vip')?20:0);
 const regRes=recordRegularVisit(c,ev.styleOk&&ev.fit.ok);
 const nextSt=(state.streak||0)+1;
 const limBonus=p.sketchbook?Math.round(price*skillBonus().limitedBonus):0;
 const stBonus=Math.round(price*streakBonusRate(nextSt))+(c.isRush?Math.round(price*0.15):0);
 const tip=Math.round((baseTip+regRes.bonusTip)*(hasStaff('advisor')?1.15:1))+stBonus+limBonus;
 const earned=price+tip;
 state.stock[p.id]--;state.cash+=earned;state.revenue+=earned;state.costSold+=itemCost(p);state.sold++;syncRacksWithStock();logItemSold(p.id,1);
 const L=ensureLifeState(state);L.energy=Math.max(0,L.energy-(hasStaff('stock')?3:5));if(ev.styleOk&&ev.fit.ok)L.mood=Math.min(100,L.mood+3);
 const hotHit=isTrendItem(p);
 state.rep+=1+(ev.styleOk?1:0)+(ev.fit.ok?1:0)+(ev.colorOk?1:0)+(hotHit?1:0)+(state.level>=4&&ev.styleOk&&ev.fit.ok?1:0)+streakExtraRep(nextSt);
 bumpQuest('sell',1);if(ev.styleOk)bumpQuest('style',1);addSkillXp(10+(c.isKoc||p.sketchbook?6:0));
 const msg='Đã bán '+p.name+' · +'+fmt(price)+(tip?' (+thưởng '+fmt(tip)+')':'')+(nextSt>=2?' · Chuỗi x'+nextSt:'');
 sfx(tip?'tip':'cash');popCash('+'+fmt(earned)+(nextSt>=2?' · x'+nextSt:''));
 if(['top','bottom','outer','dress'].includes(p.layer)){
  const acc=findUpsellCandidate(c);
  if(acc){
   c.upsell={itemId:acc.id,price:Math.max(1,Math.round(state.prices[acc.id]*0.85)),baseMsg:msg,origItem:p.name};
   picked=null;feedback=msg+' — Gợi ý thêm phụ kiện -15% nhé!';
   save();render();return;
  }
 }
 finishCustomer(msg,true);
}
function confirmClose(){if(state.visitors<maxVisitors()){modal('Đóng cửa sớm?', '<p>Vẫn còn '+(maxVisitors()-state.visitors)+' lượt khách. Phí mặt bằng hôm nay vẫn phải trả.</p><div class="form-buttons"><button class="secondary" id="keepOpen">Bán tiếp</button><button class="primary" id="confirmClose">Đóng cửa tiệm</button></div>');$('keepOpen').onclick=closeModal;$('confirmClose').onclick=()=>{closeModal();closeShop()}}else closeShop()}
function closeShop(){
 if(state.phase!=='open'||state.customer)return;
 drawDailyLottery(true);
 const sRent=shopRent(),hRent=curHome().rent;
 const streakBonus=state.sold>=6?70:state.sold>=3?40:0;
 if(streakBonus>0){state.cash+=streakBonus;state.revenue+=streakBonus}
 const paidShop=Math.min(state.cash,sRent);
 state.cash-=paidShop;
 const paidHome=state.cash>=hRent?hRent:0;
 state.cash-=paidHome;
 const wTotal=staffWageTotal();
 const paidStaff=Math.min(state.cash,wTotal);
 state.cash-=paidStaff;
 const rent=paidShop+paidHome+paidStaff;
 state.history.unshift({day:state.day,revenue:state.revenue,cost:state.costSold,spent:state.spent,rent,shopRent:paidShop,homeRent:paidHome,staffWage:paidStaff,sold:state.sold,level:state.level});
 const bonusRep=decorBonus().rep+lifeBonus().rep+(curEvent().rep||0)+(state.sold>=3?1:0);
 if(bonusRep>0)state.rep+=bonusRep;
 let storyOutcome='';
 if(state.storyChallenge){
  const sc=state.storyChallenge;
  if(sc.id==='day4_bet'){
   if(state.sold>=sc.goalSold){
    state.cash+=sc.rewardCash;state.rep+=sc.rewardRep;
    storyOutcome=' · Thắng kèo ông Trịnh (+'+fmt(sc.rewardCash)+', +'+sc.rewardRep+' DT)!';
    toast('Vượt kèo ông Trịnh thành công! Thưởng +'+fmt(sc.rewardCash)+' & +'+sc.rewardRep+' Danh tiếng.');
   }else{
    const pen=Math.min(state.cash,sc.penaltyCash);
    state.cash-=pen;state.rep=Math.max(0,state.rep-sc.penaltyRep);
    storyOutcome=' · Trượt kèo ông Trịnh (-'+fmt(pen)+', -'+sc.penaltyRep+' DT)';
    toast('Chưa đạt 3 món trong kèo ông Trịnh (-'+fmt(pen)+', -'+sc.penaltyRep+' Danh tiếng).');
   }
  }else if(sc.id==='day8_prove'){
   const ok=(state.sold>=(sc.goalSold||99))||((state.maxStreakToday||0)>=(sc.goalStreak||99));
   if(ok){
    state.cash+=sc.rewardCash;state.rep+=sc.rewardRep;
    storyOutcome=' · Lật kèo Vân Hà thành công (+'+fmt(sc.rewardCash)+', +'+sc.rewardRep+' DT)!';
    toast('Lật kèo Vân Hà Fashion ngoạn mục! +'+fmt(sc.rewardCash)+' & +'+sc.rewardRep+' Danh tiếng.');
   }else{
    state.rep=Math.max(0,state.rep-sc.penaltyRep);
    storyOutcome=' · Tin đồn Vân Hà ảnh hưởng (-'+sc.penaltyRep+' DT)';
    toast('Chưa đạt mục tiêu lật kèo Vân Hà (-'+sc.penaltyRep+' Danh tiếng).');
   }
  }else if(sc.id==='day14_popup'){
   if(state.sold>=(sc.goalSold||5)){
    state.cash+=sc.rewardCash;state.rep+=sc.rewardRep;state.kocPending=Math.max(state.kocPending||0,1);addSkillXp(30);
    storyOutcome=' · Pop-up Phố Đi Bộ thành công rực rỡ (+'+fmt(sc.rewardCash)+', +'+sc.rewardRep+' DT)!';
    toast('Gian hàng Pop-up vượt chỉ tiêu! Thưởng +'+fmt(sc.rewardCash)+', +'+sc.rewardRep+' Danh tiếng & Viral ngày mai.');
   }else{
    state.cash+=sc.fallbackCash;state.rep+=sc.fallbackRep;
    storyOutcome=' · Pop-up hoàn vốn một phần (+'+fmt(sc.fallbackCash)+', +'+sc.fallbackRep+' DT)';
    toast('Chưa đạt 5 món tại Pop-up, thu về +'+fmt(sc.fallbackCash)+' & +'+sc.fallbackRep+' Danh tiếng.');
   }
  }else if(sc.id==='day20_gala'){
   const ok=(state.sold>=(sc.goalSold||6))||((state.maxStreakToday||0)>=(sc.goalStreak||4));
   if(ok){
    state.cash+=sc.rewardCash;state.rep+=sc.rewardRep;state.kocPending=Math.max(state.kocPending||0,1);addSkillXp(40);
    storyOutcome=' · Thắng Đêm Gala Vân Hà (+'+fmt(sc.rewardCash)+', +'+sc.rewardRep+' DT)!';
    toast('Chiến thắng Đêm Gala Thời Trang! Thưởng +'+fmt(sc.rewardCash)+', +'+sc.rewardRep+' Danh tiếng & Viral ngày mai.');
   }else{
    state.rep=Math.max(0,state.rep-(sc.penaltyRep||3));
    storyOutcome=' · Chưa vượt qua Đêm Gala (-'+(sc.penaltyRep||3)+' DT)';
    toast('Chưa đạt mục tiêu Đêm Gala (-'+(sc.penaltyRep||3)+' Danh tiếng).');
   }
  }
  state.storyChallenge=null;
 }
 finalizeDayReviews();state.phase='closed';state.closed=true;
 sfx('close');
 feedback=(streakBonus?'Thưởng đắt khách +'+fmt(streakBonus)+' · ':'')+'Phí mặt bằng '+fmt(paidShop)+(paidHome?' + thuê nhà '+fmt(paidHome):'')+(paidStaff?' + lương nhân viên '+fmt(paidStaff):'')+(bonusRep?' · +'+bonusRep+' danh tiếng':'')+storyOutcome;
 save();render();
}
function nextDay(){closeDailyActivityModal();closeWorldEnterModal();
 if(state.phase!=='closed')return;
 state.day++;state.phase='prep';state.shopMinutes=DAY_START_MIN;state.lastOrderPending=false;state.showroomBoughtToday={};deliverPendingOrders();rollDailyWholesaleDeals();rollDailyCustomerRates();if(window.IsoShop&&window.IsoShop.onNewDay)window.IsoShop.onNewDay();state.visitors=0;state.revenue=0;state.sold=0;state.costSold=0;state.spent=0;state.customer=null;state.weather=(state.weather+1)%weather.length;state.closed=false;picked=null;feedback='';
 const L=ensureLifeState(state),h=curHome();
 let eBonus=0,mBonus=0;
 for(const id of L.ownedItems){const it=personalItems.find(x=>x.id===id);if(it){eBonus+=it.energy||0;mBonus+=it.mood||0}}
 if((state.cityNpcRel&&state.cityNpcRel.bao_ngoc||0)>=40)eBonus+=10;
 if(window.IsoCityScene&&typeof window.IsoCityScene.getHomeDecorBonus==='function'){const hdb=window.IsoCityScene.getHomeDecorBonus();eBonus+=hdb.energy||0;mBonus+=hdb.mood||0;}
 if(L.homeDecor)L.homeDecor.pettedCatToday=false;
 L.energy=Math.min(100,Math.max(L.energy,h.energy)+eBonus);
 L.mood=Math.min(100,Math.max(L.mood,h.mood)+mBonus);
 L.talkedToday=[];L.restedToday=false;L.cityUsedToday={};L.wholesaleOutfitBuff=false;L.trendPeekDone=false;L.cityNpcTalked=[];L.npcTextedToday=[];L.cafeSatToday=[];L.parkWalkedNpcsToday=[];L.restDinedToday=[];L.mallShoppedToday=[];L.salonChattedToday=[];if(state.romance){state.romance.datedToday=false;state.romance.giftedToday=[];if(state.romance.spouseId&&state.romance.weddingDay&&state.day>state.romance.weddingDay&&((state.day-state.romance.weddingDay)%28===0)){L.mood=Math.min(100,(L.mood||80)+20);L.energy=Math.min(100,(L.energy||80)+20);state.rep=(state.rep||0)+5;const _sp=CITY_NPCS.find(x=>x.id===state.romance.spouseId);setTimeout(()=>toast('Chúc mừng Kỷ niệm ngày cưới bên '+(_sp?_sp.name:'bạn đời')+'! +20 TT, +20 NL & +5 Danh tiếng.'),500);}}L.cityEventsToday=0;L.cityEventsSeenToday=[];L.salonGlowToday=false;L.contestDoneToday=false;state.quests=defaultQuests();state.regularVisitorBonus=Math.min(8,state.nextDayBonusVisitors||0);state.nextDayBonusVisitors=0;state.streak=0;state.rushLeft=0;state.rushDoneToday=false;state.kocSpawnedToday=false;state.kocBuff=state.kocPending||0;state.kocPending=0;state.maxStreakToday=0;state.storyChallenge=null;state.reviewsToday=[];state.dayMod={visitors:0,budget:0,label:''};const evRoll=Math.random();state.eventId=evRoll<0.20?'normal':dailyEvents[1+Math.floor(Math.random()*(dailyEvents.length-1))].id;if(curFestivalDay(state.day)||!state.vipOrder||state.vipOrder.done||state.day>state.vipOrder.dueDay)state.vipOrder=createVipOrder(state.day,state.level);
 save();if(window.Livestream&&window.Livestream.updateButton)window.Livestream.updateButton();render();if(!checkDailyStoryTrigger()){if(!checkGrandFinale())setTimeout(showMorningBriefing,140);}
}
function autoFillRack(){
 if(state.customer){toast('Phục vụ khách hiện tại trước khi thay giá treo.');return}
 const slots=maxDisplaySlots();
 const pool=sellableItems.filter(p=>hasStock(p.id)).map(p=>{
  const profit=Math.max(0,state.prices[p.id]-itemCost(p));
  const sc=(isTrendItem(p)?45:0)+(isSeasonItem(p)?28:0)+(p.festival?22:0)+Math.min(30,profit/6)+(state.stock[p.id]>=2?5:0);
  return {p,sc};
 }).sort((a,b)=>b.sc-a.sc);
 if(!pool.length){toast('Kho đang trống, hãy nhập hàng trước.');return}
 const pickedIds=[],usedTypes=new Set();
 for(const x of pool){
  if(pickedIds.length>=slots)break;
  if(!usedTypes.has(x.p.type)||pickedIds.length>=slots-2){pickedIds.push(x.p.id);usedTypes.add(x.p.type);}
 }
 for(const x of pool){
  if(pickedIds.length>=slots)break;
  if(!pickedIds.includes(x.p.id))pickedIds.push(x.p.id);
 }
 state.display=pickedIds;
 save();render();sfx('tap');
 toast('Đã tự xếp '+pickedIds.length+' mẫu phù hợp nhất lên giá treo.');
}
function restockRackModal(){
 const low=state.display.filter(id=>(state.stock[id]||0)<=1).map(id=>{
  const p=byId(id),cur=state.stock[id]||0,need=cur===0?2:1;
  return {p,cur,need,cost:need*itemCost(p)};
 });
 if(!low.length){toast('Các mẫu trên giá treo đều còn đủ hàng.');return}
 const total=low.reduce((a,x)=>a+x.cost,0);
 const avail=Math.max(0,state.cash-shopRent());
 modal('Nhập bù cho giá treo',
  '<p>Các mẫu đang treo sắp hết hoặc đã về 0. Dự phòng phí mặt bằng: '+fmt(shopRent())+'.</p>'+
  '<div class="restock-list">'+low.map(x=>'<div class="restock-row"><img loading="lazy" decoding="async" src="'+asset(x.p.id)+'" alt=""><div><b>'+x.p.name+'</b><small>Kho '+x.cur+' · Nhập thêm '+x.need+' ('+fmt(x.cost)+')</small></div></div>').join('')+'</div>'+
  '<p class="restock-total">Tổng chi: <b>'+fmt(total)+'</b> · Vốn khả dụng: <b>'+fmt(avail)+'</b></p>'+
  '<div class="form-buttons"><button class="primary" id="confirmRestock">Nhập bù tất cả</button></div>'
 );
 $('confirmRestock').onclick=()=>{
  if(total>avail){toast('Không đủ vốn (cần giữ tiền phí mặt bằng).');return}
  low.forEach(x=>{state.stock[x.p.id]=(state.stock[x.p.id]||0)+x.need;markUnlocked(x.p.id)});
  state.cash-=total;state.spent+=total;
  save();closeModal();render();sfx('buy');
  toast('Đã nhập bù '+low.reduce((a,x)=>a+x.need,0)+' món cho giá treo.');
 };
}

function openRackManager(uid,cat='all',q=''){
 if(state.customer){toast('Phục vụ khách hiện tại trước khi chỉnh giá treo.');return}
 if(!window.IsoShop||!window.IsoShop.getPlacedRacks){editRack(q);return;}
 const racks=window.IsoShop.getPlacedRacks();
 if(!racks.length){toast('Chưa có giá treo nào trong tiệm. Hãy vào tab Trang trí để đặt giá treo.');return;}
 const curUid=uid&&racks.some(r=>r.uid===uid)?uid:racks[0].uid;
 const rack=racks.find(r=>r.uid===curUid);
 const pct=Math.min(100,Math.round((rack.used/Math.max(1,rack.cap))*100));
 const autoOn=window.IsoShop.getAutoRestock();
 const seasonNow=curSeason().id;
 const tabsHtml=racks.map(r=>'<button type="button" class="rack-sw-btn'+(r.uid===curUid?' active':'')+'" data-ruid="'+r.uid+'"><span>'+r.label+'</span><b>'+r.used+'/'+r.cap+'</b></button>').join('');
 const cats=[['all','Tất cả'],['top','Áo'],['bottom','Quần/Váy'],['dress','Đầm/Bộ'],['outer','Khoác'],['extra','Giày/Túi/PK'],['trend','Hot Trend']];
 const seasonsList=['Xuân','Hạ','Thu','Đông'];
 const seasonBtns=seasonsList.map(sn=>{
  const has=window.IsoShop.hasSeasonPreset(sn);
  return '<div class="rack-season-chip"><span>'+sn+'</span><button type="button" class="soft" data-sp-save="'+sn+'">Lưu</button><button type="button" class="soft" data-sp-load="'+sn+'"'+(has?'':' disabled')+'>Nạp</button></div>';
 }).join('');

 modal(rack.label,
  '<div class="rack-mgr-wrap">'+
   '<div class="rack-sw-bar">'+tabsHtml+'</div>'+
   '<div class="rack-mgr-head">'+
    '<div><div class="rack-mgr-title"><b>'+rack.label+'</b><span class="rack-cap-num">'+rack.used+'/'+rack.cap+' món</span></div>'+
    '<div class="rack-cap-bar"><i style="width:'+pct+'%"></i></div></div>'+
    '<div class="rack-zone-pill'+(rack.zone.warn?' is-warn':'')+'"><b>'+rack.zone.badge+'</b><span>'+rack.zone.effect+'</span></div>'+
   '</div>'+
   '<div class="rack-quick-bar">'+
    '<label class="rack-auto-toggle"><input type="checkbox" id="rackAutoChk"'+(autoOn?' checked':'')+'><span>Tự bổ sung từ kho'+(hasStaff('stock')?' (NV phụ trách)':'')+'</span></label>'+
    '<div class="rack-quick-btns">'+
     '<button type="button" class="soft" id="rackFillSeason">Lấp theo mùa '+seasonNow+'</button>'+
     '<button type="button" class="soft" id="rackFillTrend">Ưu tiên Hot Trend</button>'+
     '<button type="button" class="soft" id="rackClearBtn">Dọn trống</button>'+
    '</div>'+
   '</div>'+
   '<details class="rack-season-box"><summary>Bộ sưu tập theo mùa (lưu / đổi nhanh 1 chạm)</summary><div class="rack-season-row">'+seasonBtns+'</div></details>'+
   '<div class="rack-modal-bar"><input type="search" id="rackMgrSearch" class="tool-search" placeholder="Tìm món trong kho..." value="'+q.replace(/"/g,'&quot;')+'" autocomplete="off"></div>'+
   '<div class="filters rack-cat-filters" id="rackMgrCats">'+cats.map(([k,l])=>'<button type="button" class="'+(k===cat?'active':'')+'" data-rcat="'+k+'">'+l+'</button>').join('')+'</div>'+
   '<div class="rack-item-list" id="rackMgrList"></div>'+
  '</div>'
 );

 const drawList=()=>{
  const freshRack=window.IsoShop.getPlacedRacks().find(r=>r.uid===curUid)||rack;
  const term=($('rackMgrSearch')?.value||'').trim().toLowerCase();
  const list=sellableItems.filter(p=>{
   const onRack=freshRack.items[p.id]||0;
   const inStock=state.stock[p.id]||0;
   if(inStock<=0&&onRack<=0)return false;
   if(cat==='trend'&&!isTrendItem(p))return false;
   else if(cat==='extra'&&!['shoes','bag','accessory','earring','headwear'].includes(p.layer))return false;
   else if(cat!=='all'&&cat!=='trend'&&cat!=='extra'&&p.layer!==cat)return false;
   if(term&&!(p.name+' '+(p.color||'')+' '+(p.style||'')+' '+(p.season||'')).toLowerCase().includes(term))return false;
   return true;
  }).sort((a,b)=>(freshRack.items[b.id]||0)-(freshRack.items[a.id]||0)||(isTrendItem(b)?1:0)-(isTrendItem(a)?1:0)||(state.stock[b.id]||0)-(state.stock[a.id]||0));

  const el=$('rackMgrList');
  if(!el)return;
  if(!list.length){
   el.innerHTML='<p class="muted" style="text-align:center;padding:18px 8px">Chưa có món phù hợp trong kho. Hãy nhập thêm hàng trước nhé.</p>';
   return;
  }
  el.innerHTML=list.map(p=>{
   const qty=freshRack.items[p.id]||0;
   const totalStock=state.stock[p.id]||0;
   const totalAssigned=window.IsoShop.getTotalAssignedForItem(p.id);
   const freeStock=Math.max(0,totalStock-totalAssigned);
   const canAdd=freshRack.used<freshRack.cap&&freeStock>0;
   const tags=(isTrendItem(p)?'<span class="rack-tag-hot">Hot</span>':'')+(p.season===seasonNow?'<span class="rack-tag-sea">'+p.season+'</span>':'');
   return '<div class="rack-item-row'+(qty>0?' is-on':'')+'">'+
    '<img class="rack-item-thumb" src="'+asset(p.id)+'" alt="'+p.name+'">'+
    '<div class="rack-item-meta"><b>'+p.name+' '+tags+'</b><small>Kho còn: '+freeStock+'/'+totalStock+' · '+fmt(state.prices[p.id])+'</small></div>'+
    '<div class="rack-stepper">'+
     '<button type="button" class="rack-step-btn" data-rdec="'+p.id+'"'+(qty<=0?' disabled':'')+'>−</button>'+
     '<span class="rack-step-val">'+qty+'</span>'+
     '<button type="button" class="rack-step-btn" data-rinc="'+p.id+'"'+(!canAdd?' disabled':'')+'>+</button>'+
    '</div>'+
   '</div>';
  }).join('');

  const refreshHeader=()=>{
   const allR=window.IsoShop.getPlacedRacks(),fr=allR.find(r=>r.uid===curUid);
   if(!fr)return;
   const p=Math.min(100,Math.round((fr.used/Math.max(1,fr.cap))*100));
   const cn=document.querySelector('.rack-cap-num');if(cn)cn.textContent=fr.used+'/'+fr.cap+' món';
   const cb=document.querySelector('.rack-cap-bar i');if(cb)cb.style.width=p+'%';
   document.querySelectorAll('.rack-sw-btn').forEach(btn=>{const rr=allR.find(x=>x.uid===btn.dataset.ruid);if(rr&&btn.querySelector('b'))btn.querySelector('b').textContent=rr.used+'/'+rr.cap;});
  };
  el.querySelectorAll('[data-rinc]').forEach(b=>b.onclick=()=>{
   const st=el.scrollTop;
   if(window.IsoShop.setRackItemQty(curUid,b.dataset.rinc,1)){sfx('tap');refreshHeader();drawList();el.scrollTop=st;}
  });
  el.querySelectorAll('[data-rdec]').forEach(b=>b.onclick=()=>{
   const st=el.scrollTop;
   if(window.IsoShop.setRackItemQty(curUid,b.dataset.rdec,-1)){sfx('tap');refreshHeader();drawList();el.scrollTop=st;}
  });
 };

 document.querySelectorAll('.rack-sw-btn').forEach(b=>b.onclick=()=>{sfx('tap');openRackManager(b.dataset.ruid,cat,'');});
 $('rackAutoChk').onchange=e=>{window.IsoShop.setAutoRestock(e.target.checked);toast(e.target.checked?'Đã bật tự động bổ sung hàng từ kho.':'Đã tắt tự động bổ sung hàng.');};
 $('rackFillSeason').onclick=()=>{const n=window.IsoShop.autoFillRack(curUid,'season');sfx('tap');toast('Đã xếp nhanh '+n+' món hợp mùa '+seasonNow+' lên giá.');openRackManager(curUid,cat,'');};
 $('rackFillTrend').onclick=()=>{const n=window.IsoShop.autoFillRack(curUid,'trend');sfx('tap');toast('Đã ưu tiên xếp '+n+' món Hot Trend lên giá.');openRackManager(curUid,cat,'');};
 $('rackClearBtn').onclick=()=>{window.IsoShop.autoFillRack(curUid,'clear');sfx('tap');toast('Đã cất toàn bộ đồ trên giá về kho.');openRackManager(curUid,cat,'');};
 document.querySelectorAll('[data-sp-save]').forEach(b=>b.onclick=()=>{window.IsoShop.saveSeasonPreset(b.dataset.spSave);sfx('tap');toast('Đã lưu bộ sưu tập mùa '+b.dataset.spSave+'.');openRackManager(curUid,cat,$('rackMgrSearch')?.value||'');});
 document.querySelectorAll('[data-sp-load]').forEach(b=>b.onclick=()=>{if(window.IsoShop.loadSeasonPreset(b.dataset.spLoad)){sfx('levelUp');toast('Đã áp dụng bộ sưu tập mùa '+b.dataset.spLoad+' cho cả tiệm!');openRackManager(curUid,cat,'');}});
 $('rackMgrCats').querySelectorAll('button').forEach(b=>b.onclick=()=>{cat=b.dataset.rcat;openRackManager(curUid,cat,$('rackMgrSearch')?.value||'');});
 $('rackMgrSearch').oninput=drawList;
 drawList();
}

function editRack(rackQ=''){
 if(state.customer){toast('Phục vụ khách hiện tại trước khi thay giá treo.');return}
 const cats=[['all','Tất cả'],['top','Áo'],['bottom','Quần/Váy'],['dress','Đầm/Bộ'],['outer','Khoác'],['extra','Giày/Túi/PK'],['trend','Hot Trend']];
 modal('Sắp xếp giá treo',
  '<div class="rack-modal-bar"><input type="search" id="rackSearch" class="tool-search" placeholder="Tìm tên, màu, kiểu..." value="'+rackQ.replace(/"/g,'&quot;')+'" autocomplete="off"><button type="button" class="soft" id="rackAutoBtn">Tự xếp theo Trend</button></div>'+
  '<div class="rack-cat-pills" id="rackCatPills">'+cats.map(c=>'<button type="button" class="'+(rackCat===c[0]?'active':'')+'" data-rcat="'+c[0]+'">'+c[1]+'</button>').join('')+'</div>'+
  '<p id="rackSlotNote">Chọn tối đa '+maxDisplaySlots()+' mẫu ('+state.display.length+'/'+maxDisplaySlots()+'). Chỉ mẫu còn hàng mới treo được.</p>'+
  '<div class="modal-rack" id="rackChoices"></div>'
 );
 $('rackAutoBtn').onclick=()=>{closeModal();autoFillRack()};
 const paintRackChoices=()=>{
  const q=normText($('rackSearch')?.value||'');
  const list=sellableItems.filter(p=>{
   if(rackCat==='trend'&&!isTrendItem(p))return false;
   if(rackCat==='extra'&&!['shoes','bag','accessory','earring','headwear'].includes(p.layer))return false;
   if(['top','bottom','dress','outer'].includes(rackCat)&&p.layer!==rackCat)return false;
   return !q||normText(p.name+' '+p.color+' '+p.style+' '+p.type).includes(q);
  }).sort((a,b)=>{
   const da=state.display.includes(a.id)?0:(hasStock(a.id)?1:2);
   const db=state.display.includes(b.id)?0:(hasStock(b.id)?1:2);
   if(da!==db)return da-db;
   return (isTrendItem(b)?1:0)-(isTrendItem(a)?1:0);
  });
  const note=$('rackSlotNote');
  if(note)note.textContent='Chọn tối đa '+maxDisplaySlots()+' mẫu ('+state.display.length+'/'+maxDisplaySlots()+') · Tìm thấy '+list.length+' mẫu.';
  const box=$('rackChoices');if(!box)return;
  box.innerHTML=list.length?list.map(p=>rackCard(p.id,{select:state.display.includes(p.id)})).join(''):'<p class="muted">Không tìm thấy mẫu phù hợp.</p>';
  box.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{
   let id=b.dataset.item;
   if(state.display.includes(id))state.display=state.display.filter(x=>x!==id);
   else{
    if(state.display.length>=maxDisplaySlots()){toast('Giá đã đầy, bỏ một mẫu trước.');return}
    if(!hasStock(id)){toast('Mẫu chưa có trong kho.');return}
    state.display.push(id);
   }
   save();render();paintRackChoices();
  });
 };
 $('rackCatPills').querySelectorAll('[data-rcat]').forEach(b=>b.onclick=()=>{
  rackCat=b.dataset.rcat;
  $('rackCatPills').querySelectorAll('[data-rcat]').forEach(x=>x.classList.toggle('active',x.dataset.rcat===rackCat));
  paintRackChoices();
 });
 const rs=$('rackSearch');
 if(rs){
  let _rT;rs.oninput=()=>{clearTimeout(_rT);_rT=setTimeout(paintRackChoices,90)};
 }
 paintRackChoices();
}
$('editRack').onclick=()=>editRack('');
if($('autoRack'))$('autoRack').onclick=autoFillRack;
if($('restockRack'))$('restockRack').onclick=restockRackModal;
function priceTier(val,base){
 const r=val/Math.max(1,base);
 if(r<=0.92)return {cls:'tier-low',text:'Giá rẻ (rất dễ chốt)'};
 if(r<=1.15)return {cls:'tier-ok',text:'Hợp lý (tối ưu)'};
 if(r<=1.30)return {cls:'tier-warn',text:'Hơi cao (khách dễ cân nhắc)'};
 return {cls:'tier-high',text:'Rất cao (dễ bị từ chối)'};
}
function priceModal(id){
 let p=byId(id);if(!p)return;
 const minP=Math.max(1,Math.round(p.cost*0.8)),maxP=Math.min(999,Math.max(Math.round(p.price*1.8),p.cost*3,state.prices[id]+40));
 modal('Định giá · '+p.name,
  '<p>Giá nhập '+fmt(itemCost(p))+' · Giá chuẩn '+fmt(p.price)+' · Kho '+state.stock[id]+' món</p>'+
  '<label class="formrow">Giá bán (nghìn đồng)<input id="priceInput" type="number" min="1" max="999" step="1" value="'+state.prices[id]+'"></label>'+
  '<input id="priceSlider" class="price-slider" type="range" min="'+minP+'" max="'+maxP+'" step="1" value="'+Math.min(maxP,Math.max(minP,state.prices[id]))+'">'+
  '<div class="price-presets"><button type="button" class="soft" data-pr="'+Math.max(1,Math.round(p.price*0.85))+'">-15%</button><button type="button" class="soft" data-pr="'+p.price+'">Giá chuẩn</button><button type="button" class="soft" data-pr="'+Math.min(999,Math.round(p.price*1.15))+'">+15%</button><button type="button" class="soft" data-pr="'+Math.min(999,Math.round(p.price*1.25))+'">+25%</button></div>'+
  '<div id="priceMeter" class="price-meter"></div>'+
  '<div class="form-buttons"><button class="primary" id="savePrice">Lưu giá</button></div>'
 );
 const inp=$('priceInput'),sld=$('priceSlider'),meter=$('priceMeter');
 function sync(v){
  const n=Math.max(1,Math.min(999,Math.round(Number(v)||1)));
  inp.value=n;sld.value=Math.min(maxP,Math.max(minP,n));
  const t=priceTier(n,p.price),prof=n-itemCost(p);
  meter.className='price-meter '+t.cls;
  meter.innerHTML='<b>'+t.text+'</b><span>'+(prof>=0?'Lãi '+fmt(prof)+'/món':'Lỗ '+fmt(-prof)+'/món')+'</span>';
 }
 inp.oninput=()=>sync(inp.value);
 sld.oninput=()=>sync(sld.value);
 document.querySelectorAll('[data-pr]').forEach(b=>b.onclick=()=>sync(b.dataset.pr));
 sync(state.prices[id]);
 $('savePrice').onclick=()=>{
  let n=Number(inp.value);
  if(!Number.isInteger(n)||n<1||n>999){toast('Nhập giá từ 1 đến 999 nghìn.');return}
  state.prices[id]=n;save();closeModal();render();toast('Đã cập nhật giá bán.');
 };
}
function bulkPriceModal(){
 modal('Định giá nhanh toàn kho',
  '<p>Áp dụng nhanh mức giá bán theo xu hướng hiện tại hoặc đưa về giá chuẩn.</p>'+
  '<div class="bulk-price-actions">'+
   '<button type="button" class="primary" id="bpTrend">Tăng +15% cho đồ Hot Trend</button>'+
   '<button type="button" class="secondary" id="bpSeason">Tăng +10% cho đồ đúng Mùa '+curSeason().id+'</button>'+
   '<button type="button" class="soft" id="bpReset">Đưa toàn bộ về giá chuẩn</button>'+
  '</div>'
 );
 $('bpTrend').onclick=()=>{
  let c=0;sellableItems.forEach(p=>{if(isTrendItem(p)){state.prices[p.id]=Math.min(999,Math.round(p.price*1.15));c++}});
  save();closeModal();render();toast('Đã tăng +15% cho '+c+' mẫu Hot Trend.');
 };
 $('bpSeason').onclick=()=>{
  let c=0;sellableItems.forEach(p=>{if(isSeasonItem(p)){state.prices[p.id]=Math.min(999,Math.round(p.price*1.10));c++}});
  save();closeModal();render();toast('Đã tăng +10% cho '+c+' mẫu mùa '+curSeason().id+'.');
 };
 $('bpReset').onclick=()=>{
  sellableItems.forEach(p=>{state.prices[p.id]=p.price});
  save();closeModal();render();toast('Đã đưa toàn bộ giá bán về mức chuẩn.');
 };
}
const CLOTHING_TABS=['Tất cả','Áo','Quần & Váy','Áo khoác','Đầm','Trang sức','Việt phục','Lễ hội & Quốc phục','Thể thao & Bơi','Đồ ngủ','Giày','Túi xách'];
function itemGroupOf(p){if(!p)return 'Áo';const t=p.type||'';if(t==='Việt phục')return 'Việt phục';if(t==='Lễ hội'||t==='Quốc phục')return 'Lễ hội & Quốc phục';if(t==='Đồ thể thao'||t==='Đồ tắm')return 'Thể thao & Bơi';if(t==='Đồ ngủ')return 'Đồ ngủ';if(t==='Phụ kiện'||p.layer==='accessory'||p.layer==='earring'||p.layer==='headwear')return 'Trang sức';if(t==='Túi xách'||p.layer==='bag')return 'Túi xách';if(t==='Quần'||t==='Váy'||p.layer==='bottom')return 'Quần & Váy';if(t==='Giày'||p.layer==='shoes')return 'Giày';if(t==='Áo khoác'||p.layer==='outer')return 'Áo khoác';if(t==='Đầm'||t==='Đồ bộ'||t==='Đồ công sở'||p.layer==='dress')return 'Đầm';return 'Áo';}
function filters(el,active,cb){const present=new Set(sellableItems.map(itemGroupOf));const cats=CLOTHING_TABS.filter(c=>c==='Tất cả'||present.has(c));el.innerHTML=cats.map(c=>'<button class="'+(active===c?'active':'')+'" data-filter="'+c+'">'+c+'</button>').join('');el.querySelectorAll('button').forEach(b=>b.onclick=()=>cb(b.dataset.filter))}
function product(p,ward=false){const worn=outfitIds().includes(p.id),hot=!ward&&isTrendItem(p)?'<span class="hot-trend-badge">Hot Trend</span>':'',fest=p.festival?'<span class="festival-badge'+(hot?' with-hot':'')+'">'+p.festival+'</span>':'',_cid=itemChannelId(p),_ch=channelById(_cid),_deal=!ward&&isWholesaleDeal(p.id)?'<span class="sup-deal-badge">Deal -20%</span>':'',_srcTag='<span class="sup-src-tag src-'+_cid+'">'+_ch.short+'</span>';const flashBtn=!ward&&state.stock[p.id]>0?'<button class="btn-flash" data-flash="'+p.id+'">Xả kho -35%</button>':'';return '<div class="product '+(ward&&worn?'chosen':'')+'" data-prod="'+p.id+'" '+(ward?'tabindex="0" role="button"':'')+'><div class="product-art">'+hot+fest+_deal+_srcTag+'<img loading="lazy" decoding="async" src="'+asset(p.id)+'" alt="'+p.name+'">'+(!ward?'<span class="stock-badge">Kho '+state.stock[p.id]+(worn?' · Đang mặc':'')+'</span>':'')+'</div><h3>'+p.name+'</h3><p class="meta">'+p.style+' · '+p.color+(p.season?' · <span class="season-tag">'+p.season+'</span>':'')+'</p>'+(!ward?'<div class="price-row"><span>Nhập '+fmt(itemCost(p))+'</span><b>Bán '+fmt(state.prices[p.id])+'</b></div><span class="profit-pill">Lãi ước tính '+fmt(state.prices[p.id]-itemCost(p))+'</span><div class="product-buttons'+(flashBtn?' has-flash':'')+'"><button class="primary" data-buy="'+p.id+'">Nhập</button><button class="secondary" data-price="'+p.id+'">Định giá</button><button class="try-one" data-try="'+p.id+'">Thay trang phục</button>'+flashBtn+'</div>':'')+'</div>'}
function pageList(list,page,size,el,onpage){if(el)el.innerHTML=list.length?'<span class="strip-count">'+list.length+(el.id==='wardrobePager'?' mẫu · cuộn xuống để xem thêm':' mẫu · kéo ngang để xem thêm →')+'</span>':'';return list}
function recordSaleToLedger(rev,cost,qty){
 state.revenue+=rev;state.costSold+=cost;state.sold+=qty;
 if(state.phase==='closed'&&state.history[0]&&state.history[0].day===state.day){
  state.history[0].revenue+=rev;state.history[0].cost+=cost;state.history[0].sold+=qty;
 }
}
function flashSaleModal(id){
 const p=byId(id);if(!p||state.stock[id]<=0)return;
 const unit=Math.max(1,Math.round(state.prices[id]*0.65));
 modal('Xả kho Flash Sale · '+p.name,'<div style="display:flex;gap:12px;align-items:center"><img src="'+asset(id)+'" alt="'+p.name+'" style="width:92px;height:92px;object-fit:contain;background:#584753;border-radius:8px"><div><b>Giá xả kho: '+fmt(unit)+'/món (-35%)</b><p>Tồn kho hiện tại: '+state.stock[id]+' món · Giá gốc '+fmt(state.prices[id])+'</p></div></div><label class="formrow">Số lượng muốn xả<input id="flashQty" type="number" min="1" max="'+state.stock[id]+'" value="1"></label><p id="flashTotal">Thu hồi ngay: '+fmt(unit)+'</p><div class="form-buttons"><button class="secondary" id="flashCancel">Hủy</button><button class="primary" id="flashConfirm">Xả kho ngay</button></div>');
 $('flashQty').oninput=()=>{$('flashTotal').textContent='Thu hồi ngay: '+fmt(Math.max(0,Number($('flashQty').value)||0)*unit)};
 $('flashCancel').onclick=closeModal;
 $('flashConfirm').onclick=()=>{
  const q=Number($('flashQty').value);
  if(!Number.isInteger(q)||q<1||q>state.stock[id]){toast('Chọn số lượng từ 1 đến '+state.stock[id]+'.');return}
  const total=q*unit;
  state.stock[id]-=q;state.cash+=total;recordSaleToLedger(total,q*itemCost(p),q);syncRacksWithStock();
  if(state.stock[id]===0&&state.display.includes(id)&&!state.customer)state.display=state.display.filter(x=>x!==id);
  save();closeModal();render();sfx('cash');toast('Đã xả kho '+q+' '+p.name+' · Thu về '+fmt(total));
 };
}
const SUPPLY_CHANNELS=[
 {id:'market',sceneImg:'Assets/iso/loc_market.webp',name:'Chợ đầu mối',short:'Sỉ chợ',desc:'Giá sỉ rẻ, mua lô ≥3 giảm 8%, ≥5 giảm 15%. Phù hợp xoay vòng vốn nhanh.',unlockLabel:'Mở từ Ngày 1'},
 {id:'factory',name:'Xưởng may VNXK',short:'Xưởng may',desc:'Đồ 4 mùa & tầm trung chuẩn form. Hàng trái mùa tự giảm 20% giá nhập.',unlockLabel:'Mở ở Cấp 2, DT ≥ 15 hoặc Ngày 3'},
 {id:'showroom',name:'Showroom lớn',short:'Showroom',desc:'Hàng cao cấp biên lãi dày, bán +1 DT. Giới hạn nhập tối đa 3 cái/mẫu/ngày.',unlockLabel:'Mở ở Cấp 3, DT ≥ 35 hoặc Ngày 6'},
 {id:'atelier',name:'Nhà may Lễ hội',short:'Lễ hội',desc:'9 bộ Quốc phục & Lễ hội. Có đặt may trước -12% (giao sáng hôm sau).',unlockLabel:'Mở khi có Lễ hội, Cấp 4 hoặc Ngày 5'}
];
let supplierFilter='all';
function itemChannelId(p){
 if(!p)return 'market';
 if(p.festival)return 'atelier';
 if((p.cost||0)>=225)return 'showroom';
 if(p.season||(p.cost||0)>=165)return 'factory';
 return 'market';
}
function channelById(cid){return SUPPLY_CHANNELS.find(c=>c.id===cid)||SUPPLY_CHANNELS[0];}
function isChannelUnlocked(cid){
 if(cid==='market')return true;
 if(cid==='factory')return state.level>=1||(state.rep||0)>=15||state.day>=3;
 if(cid==='showroom')return state.level>=2||(state.rep||0)>=35||state.day>=6;
 if(cid==='atelier')return state.level>=3||(state.rep||0)>=55||state.day>=5||!!curFestivalDay();
 return true;
}
function ensureSupplierState(s){
 if(!s.supplierXp||typeof s.supplierXp!=='object')s.supplierXp={market:0,factory:0,showroom:0,atelier:0};
 for(const c of SUPPLY_CHANNELS)if(!Number.isFinite(s.supplierXp[c.id])||s.supplierXp[c.id]<0)s.supplierXp[c.id]=0;
 if(!Array.isArray(s.pendingOrders))s.pendingOrders=[];
 if(!s.showroomBoughtToday||typeof s.showroomBoughtToday!=='object')s.showroomBoughtToday={};
 if(!s.dailyWholesaleDeals||s.dailyWholesaleDeals.day!==s.day)rollDailyWholesaleDeals(s);
}
function rollDailyWholesaleDeals(s=state){
 const unlocked=SUPPLY_CHANNELS.filter(c=>isChannelUnlocked(c.id));
 const pickCh=unlocked[Math.floor(Math.random()*unlocked.length)]||SUPPLY_CHANNELS[0];
 const pool=sellableItems.filter(p=>!p.sketchbook&&itemChannelId(p)===pickCh.id);
 const shuffled=pool.slice().sort(()=>Math.random()-0.5).slice(0,4).map(p=>p.id);
 s.dailyWholesaleDeals={day:s.day,channelId:pickCh.id,ids:shuffled,discount:0.20};
}
function supplierLoyalty(cid){
 ensureSupplierState(state);
 const xp=state.supplierXp[cid]||0;
 if(xp>=30)return {tier:'Đối tác VIP',disc:0.10,xp,next:null};
 if(xp>=10)return {tier:'Mối quen',disc:0.05,xp,next:30};
 return {tier:'Khách mới',disc:0,xp,next:10};
}
function isWholesaleDeal(id){
 ensureSupplierState(state);
 return !!(state.dailyWholesaleDeals&&Array.isArray(state.dailyWholesaleDeals.ids)&&state.dailyWholesaleDeals.ids.includes(id));
}
function effectiveImportQuote(p,qty=1,preorder=false){
 ensureSupplierState(state);
 const cid=itemChannelId(p);
 const base=itemCost(p);
 const loy=supplierLoyalty(cid);
 let mult=1-loy.disc;
 const tags=[];
 if(loy.disc>0)tags.push(loy.tier+' -'+Math.round(loy.disc*100)+'%');
 if(isWholesaleDeal(p.id)){mult*=0.80;tags.push('Deal ngày -20%');}
 if(cid==='market'){
  if(state.life&&state.life.wholesaleOutfitBuff){mult*=0.95;tags.push('Đồ năng động -5%');}
  if(qty>=5){mult*=0.85;tags.push('Lô 5+ -15%');}
  else if(qty>=3){mult*=0.92;tags.push('Lô 3+ -8%');}
 }
 if(cid==='factory'&&p.season&&p.season!==curSeason().id){
  mult*=0.80;tags.push('Trái mùa -20%');
 }
 if(cid==='atelier'&&preorder){
  mult*=0.88;tags.push('Đặt trước -12%');
 }
 const unit=Math.max(1,Math.round(base*mult));
 return {cid,base,unit,total:unit*qty,tags,loy};
}
function deliverPendingOrders(){
 ensureSupplierState(state);
 if(!state.pendingOrders.length)return;
 let totalQty=0;
 const namesArr=[];
 for(const ord of state.pendingOrders){
  const p=byId(ord.id);
  if(p&&ord.qty>0){
   state.stock[p.id]=(state.stock[p.id]||0)+ord.qty;
   markUnlocked(p.id);
   totalQty+=ord.qty;
   namesArr.push(ord.qty+' '+p.name);
  }
 }
 state.pendingOrders=[];
 if(totalQty>0){
  toast('Hàng đặt may đã giao về kho: '+namesArr.slice(0,3).join(', ')+(namesArr.length>3?'...':'')+'.');
 }
}
ensureSupplierState(state);

function renderImport(){
 $('importCash').textContent=fmt(state.cash);
 const ib=$('importTrendBanner'),sn=curSeason();
 if(ib){
  const tr=curTrend();
  ib.innerHTML='<div class="trend-banner-main"><div><b>'+sn.name+' · Xu hướng: '+tr.name+'</b><small>'+tr.desc+'</small></div></div><div class="trend-banner-meta"><span class="trend-chip">Đồ '+sn.id+' +10%</span><span class="trend-chip">+'+Math.round(tr.bonus*100)+'% Trend</span><span class="trend-chip">Còn '+trendDaysLeft()+' ngày</span></div>';
 }
 ensureSupplierState(state);
 const sf=$('seasonFilters');
 let stabs=$('supplierTabs');
 if(!stabs&&sf&&sf.parentNode){
  stabs=document.createElement('div');stabs.id='supplierTabs';stabs.className='supplier-tabs';
  sf.parentNode.insertBefore(stabs,sf);
 }
 let sinfo=$('supplierInfoBar');
 if(!sinfo&&stabs&&stabs.parentNode){
  sinfo=document.createElement('div');sinfo.id='supplierInfoBar';sinfo.className='supplier-info-bar';
  stabs.parentNode.insertBefore(sinfo,sf);
 }
 if(stabs){
  const dealCh=state.dailyWholesaleDeals?.channelId||'';
  stabs.innerHTML='<button type="button" class="sup-tab'+(supplierFilter==='all'?' active':'')+'" data-sup="all">Tất cả nguồn</button>'+
   SUPPLY_CHANNELS.map(c=>{
    const open=isChannelUnlocked(c.id);
    const hasDeal=open&&dealCh===c.id;
    return '<button type="button" class="sup-tab'+(supplierFilter===c.id?' active':'')+(open?'':' is-locked')+'" data-sup="'+c.id+'">'+c.name+(hasDeal?' <span class="sup-deal-dot">Deal</span>':'')+(open?'':' ')+'</button>';
   }).join('');
  stabs.querySelectorAll('[data-sup]').forEach(b=>b.onclick=()=>{
   const cid=b.dataset.sup;
   if(cid!=='all'&&!isChannelUnlocked(cid)){
    const ch=channelById(cid);
    toast(ch.name+' chưa mở khóa ('+ch.unlockLabel+').');return;
   }
   supplierFilter=cid;catalogPage=0;renderImport();if($('catalog'))$('catalog').scrollLeft=0;
  });
 }
 if(sinfo){
  const pendCnt=(state.pendingOrders||[]).reduce((a,x)=>a+(x.qty||0),0);
  const pendTxt=pendCnt?' · <b>'+pendCnt+' món đặt may giao sáng mai</b>':'';
  if(supplierFilter==='all'){
   const dc=channelById(state.dailyWholesaleDeals?.channelId||'market');
   sinfo.innerHTML='<span>Hôm nay <b>'+dc.name+'</b> đang có <b>Deal -20%</b> cho 4 mẫu'+pendTxt+'</span>';
  }else{
   const ch=channelById(supplierFilter),loy=supplierLoyalty(ch.id);
   sinfo.innerHTML='<span><b>'+ch.name+'</b> · '+loy.tier+(loy.disc?' (-'+Math.round(loy.disc*100)+'%)':'')+' ('+loy.xp+(loy.next?'/'+loy.next:'')+' món) · '+ch.desc+pendTxt+'</span>';
  }
 }
 if(sf){
  const sOpts=['Tất cả mùa','Xuân','Hạ','Thu','Đông','Lễ hội'];
  sf.innerHTML=sOpts.map(s=>'<button class="'+(seasonFilter===s?'active':'')+'" data-sfilter="'+s+'">'+(s==='Tất cả mùa'?'Tất cả mùa':s==='Lễ hội'?'Lễ hội':'Mùa '+s)+'</button>').join('');
  sf.querySelectorAll('button').forEach(b=>b.onclick=()=>{seasonFilter=b.dataset.sfilter;catalogPage=0;renderImport();if($('catalog'))$('catalog').scrollLeft=0});
 }
 filters($('filters'),filter,f=>{filter=f;catalogPage=0;renderImport();if($('catalog'))$('catalog').scrollLeft=0});
 const isrc=$('importSearch');
 if(isrc&&!isrc.dataset.bound){
  isrc.dataset.bound='1';
  let _isT;isrc.oninput=()=>{importQuery=isrc.value;clearTimeout(_isT);_isT=setTimeout(()=>{renderImport();if($('catalog'))$('catalog').scrollLeft=0},100)};
 }
 if(isrc&&isrc.value!==importQuery)isrc.value=importQuery;
 const iq=$('importQuick');
 if(iq){
  iq.querySelectorAll('[data-q]').forEach(b=>{
   b.classList.toggle('active',importQuick===b.dataset.q);
   b.onclick=()=>{importQuick=importQuick===b.dataset.q?'':b.dataset.q;renderImport();if($('catalog'))$('catalog').scrollLeft=0};
  });
 }
 const isort=$('importSort');
 if(isort&&!isort.dataset.bound){
  isort.dataset.bound='1';
  isort.onchange=()=>{importSort=isort.value;renderImport();if($('catalog'))$('catalog').scrollLeft=0};
 }
 if(isort)isort.value=importSort;
 const bpb=$('bulkPriceBtn');
 if(bpb)bpb.onclick=bulkPriceModal;
 const osb=$('offSeasonBtn');
 if(osb)osb.onclick=offSeasonClearanceModal;
 const qNorm=normText(importQuery);
 let filtered=sellableItems.filter(p=>!p.sketchbook&&
  isChannelUnlocked(itemChannelId(p))&&
  (supplierFilter==='all'||itemChannelId(p)===supplierFilter)&&
  (filter==='Tất cả'||itemGroupOf(p)===filter)&&
  (seasonFilter==='Tất cả mùa'||(seasonFilter==='Lễ hội'?!!p.festival:p.season===seasonFilter))&&
  (!importQuick||(importQuick==='trend'?isTrendItem(p):importQuick==='instock'?(state.stock[p.id]||0)>0:(state.stock[p.id]||0)<=1))&&
  (!qNorm||normText(p.name+' '+p.color+' '+p.style+' '+p.type+' '+(p.festival||'')).includes(qNorm))
 );
 if(importSort==='profit')filtered=filtered.slice().sort((a,b)=>(state.prices[b.id]-itemCost(b))-(state.prices[a.id]-itemCost(a)));
 else if(importSort==='cost')filtered=filtered.slice().sort((a,b)=>itemCost(a)-itemCost(b));
 else if(importSort==='stock')filtered=filtered.slice().sort((a,b)=>(state.stock[b.id]||0)-(state.stock[a.id]||0));
 $('catalog').innerHTML=filtered.length?pageList(filtered,catalogPage,4,$('catalogPager'),n=>{catalogPage=n;renderImport()}).map(p=>product(p)).join(''):'<p class="muted" style="padding:14px">Không tìm thấy mẫu phù hợp với bộ lọc hiện tại.</p>';
 if(!filtered.length&&$('catalogPager'))$('catalogPager').innerHTML='';
 $('catalog').querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>buyModal(b.dataset.buy));
 $('catalog').querySelectorAll('[data-price]').forEach(b=>b.onclick=()=>priceModal(b.dataset.price));
 $('catalog').querySelectorAll('[data-try]').forEach(b=>b.onclick=()=>openItemLooks(b.dataset.try));
 $('catalog').querySelectorAll('[data-flash]').forEach(b=>b.onclick=()=>flashSaleModal(b.dataset.flash));
}
function buyModal(id){
 ensureSupplierState(state);
 const p=byId(id);if(!p)return;
 const cid=itemChannelId(p),ch=channelById(cid);
 if(!isChannelUnlocked(cid)){toast(ch.name+' chưa mở khóa ('+ch.unlockLabel+').');return;}
 const boughtToday=state.showroomBoughtToday[id]||0;
 const dayCap=cid==='showroom'?Math.max(0,3-boughtToday):20;
 if(cid==='showroom'&&dayCap<=0){toast('Showroom chỉ cấp tối đa 3 chiếc/ngày cho mỗi mẫu cao cấp. Quay lại vào ngày mai nhé.');return;}
 const avail=Math.max(0,state.cash-shopRent());
 const q1=effectiveImportQuote(p,1,false);
 const maxQ=Math.max(1,Math.min(dayCap,Math.floor(avail/Math.max(1,q1.unit))));
 const capNote=cid==='showroom'?' · Hôm nay còn nhập được <b>'+dayCap+'/3</b>':'';
 const preOpt=cid==='atelier'?'<label class="preorder-row"><input type="checkbox" id="buyPreorder"><span>Đặt may trước <b>-12%</b> (giao vào kho sáng ngày mai)</span></label>':'';
 modal('Nhập hàng · '+p.name,
  '<div style="display:flex;gap:12px;align-items:center"><img src="'+asset(id)+'" alt="'+p.name+'" style="width:104px;height:104px;object-fit:contain;background:#3a2b24;border-radius:10px;padding:4px"><div><span class="sup-src-tag inline src-'+cid+'">'+ch.name+'</span><div style="margin-top:4px"><b id="buyUnitTxt">Giá sỉ '+fmt(q1.unit)+'/món</b></div><p style="margin:4px 0 0;font-size:12px">Trong kho: '+state.stock[id]+' · Vốn khả dụng: '+fmt(avail)+capNote+'</p><div id="buyDiscountTags" class="buy-disc-tags"></div></div></div>'+
  '<label class="formrow">Số lượng<input id="qty" type="number" min="1" max="'+dayCap+'" value="1"></label>'+
  '<div class="qty-presets"><button type="button" class="soft" data-qadd="1">1</button>'+(dayCap>=3?'<button type="button" class="soft" data-qadd="3">3</button>':'')+(dayCap>=5?'<button type="button" class="soft" data-qadd="5">5</button>':'')+'<button type="button" class="soft" data-qadd="'+maxQ+'">Tối đa ('+maxQ+')</button></div>'+
  preOpt+
  '<p id="buyTotal" style="font-weight:700">Tổng: '+fmt(q1.total)+'</p>'+
  '<div class="form-buttons"><button class="primary" id="buyConfirm">Nhập hàng</button></div>'
 );
 const qEl=$('qty'),preEl=$('buyPreorder');
 const upd=()=>{
  const qv=Math.max(1,Math.min(dayCap,Number(qEl.value)||1));
  const pre=!!(preEl&&preEl.checked);
  const qt=effectiveImportQuote(p,qv,pre);
  if($('buyUnitTxt'))$('buyUnitTxt').textContent='Giá sỉ '+fmt(qt.unit)+'/món'+(qt.unit<qt.base?' (gốc '+fmt(qt.base)+')':'');
  if($('buyDiscountTags'))$('buyDiscountTags').innerHTML=qt.tags.map(t=>'<span>'+t+'</span>').join('');
  $('buyTotal').textContent='Tổng: '+fmt(qt.total)+(pre?' (giao sáng mai)':'');
  if($('buyConfirm'))$('buyConfirm').textContent=pre?'Đặt may trước':'Nhập hàng ngay';
 };
 upd();
 qEl.oninput=upd;
 if(preEl)preEl.onchange=upd;
 document.querySelectorAll('[data-qadd]').forEach(b=>b.onclick=()=>{qEl.value=b.dataset.qadd;upd()});
 $('buyConfirm').onclick=()=>{
  const q=Number(qEl.value);
  if(!Number.isInteger(q)||q<1||q>dayCap){toast('Số lượng phải từ 1 đến '+dayCap+'.');return}
  const pre=!!(preEl&&preEl.checked);
  const qt=effectiveImportQuote(p,q,pre);
  const reserve=shopRent();
  if(qt.total>state.cash-reserve){toast('Không đủ vốn (cần giữ tiền phí mặt bằng).');return}
  state.cash-=qt.total;state.spent+=qt.total;
  state.supplierXp[cid]=(state.supplierXp[cid]||0)+q;
  if(cid==='showroom')state.showroomBoughtToday[id]=(state.showroomBoughtToday[id]||0)+q;
  if(pre){
   state.pendingOrders.push({id,qty:q});
   save();closeModal();render();sfx('buy');toast('Đã đặt may '+q+' '+p.name+' (-12%), sẽ giao về kho sáng mai!');
  }else{
   state.stock[id]+=q;markUnlocked(id);
   save();closeModal();render();sfx('buy');toast('Đã nhập '+q+' '+p.name+' từ '+ch.name);
  }
 };
}
const wardGroups=CLOTHING_TABS.map(c=>[c,c==='Tất cả'?null:c]);
const beautySubTabs=[['Tự trang điểm','makeup'],['Kiểu tóc','hair']];
function outfitIds(){return Fitting.wearing(state.outfit)}
function findInStockForLayer(layer,preferId){
 if(preferId&&byId(preferId)?.layer===layer&&(state.stock[preferId]||0)>0)return preferId;
 const found=items.find(p=>p.layer===layer&&(state.stock[p.id]||0)>0);
 return found?found.id:null;
}
function checkOutfitSwap(targetOutfit){
 const cur=Fitting.wearing(Fitting.normalize(state.outfit)).filter(id=>!isPersonal(byId(id)));
 const next=Fitting.wearing(Fitting.normalize(targetOutfit)).filter(id=>!isPersonal(byId(id)));
 const temp={...state.stock};
 for(const id of cur)temp[id]=(temp[id]||0)+1;
 const missing=[];
 for(const id of next){
  if((temp[id]||0)>0)temp[id]--;
  else missing.push(id);
 }
 return {ok:!missing.length,missing,nextStock:temp};
}
function applyOutfitFromStock(targetOutfit,label){
 const res=checkOutfitSwap(targetOutfit);
 if(!res.ok){sfx('error');toast('Kho thiếu: '+res.missing.map(id=>byId(id)?.name||id).join(', '));return false;}
 state.stock=res.nextStock;
 state.outfit=Fitting.normalize(targetOutfit);
 sfx('try');save();renderTop();renderWardrobe();
 if(label)toast(label);
 return true;
}
function applyItem(id){
 const p=byId(id);if(!p)return;
 const o=Fitting.normalize(state.outfit),layer=p.layer;
 state.outfit=o;
 if(layer==='hair'||layer==='face'){
  o[layer]=o[layer]===id?null:id;
  sfx('try');save();renderTop();renderWardrobe();return;
 }
 const worn=Fitting.wearing(o).includes(id);
 const optLayers=['outer','shoes','bag','accessory','earring','headwear'];
 if(worn){
  if(optLayers.includes(layer)){
   o[layer]=null;state.stock[id]=(state.stock[id]||0)+1;
   sfx('try');save();renderTop();renderWardrobe();toast('Đã cởi '+p.name+' (trả về kho)');return;
  }
  if(layer==='dress'){
   const topId=findInStockForLayer('top',o.top),botId=findInStockForLayer('bottom',o.bottom);
   if(!topId||!botId){sfx('error');toast('Cần có sẵn 1 áo và 1 quần/váy trong kho để thay khỏi đầm.');return;}
   state.stock[id]=(state.stock[id]||0)+1;state.stock[topId]--;state.stock[botId]--;
   o.dress=null;o.top=topId;o.bottom=botId;
   sfx('try');save();renderTop();renderWardrobe();toast('Đã cởi '+p.name+' (trả về kho)');return;
  }
  toast('Chọn một món khác đang có trong kho để thay.');return;
 }
 if((state.stock[id]||0)<=0){
  sfx('error');toast('Hết hàng trong kho — hãy vào Nhập hàng trước nhé!');return;
 }
 if(layer==='dress'){
  if(o.dress){state.stock[o.dress]=(state.stock[o.dress]||0)+1;}
  else{
   if(o.top)state.stock[o.top]=(state.stock[o.top]||0)+1;
   if(o.bottom)state.stock[o.bottom]=(state.stock[o.bottom]||0)+1;
  }
  if(o.outer&&Fitting.builtInOuterDresses&&Fitting.builtInOuterDresses.has(id)){state.stock[o.outer]=(state.stock[o.outer]||0)+1;o.outer=null;}
  state.stock[id]--;o.dress=id;
 }else if(layer==='top'||layer==='bottom'){
  if(o.dress){
   const otherLayer=layer==='top'?'bottom':'top';
   const otherId=findInStockForLayer(otherLayer,o[otherLayer]);
   if(!otherId){sfx('error');toast('Kho cần có sẵn ít nhất 1 '+(otherLayer==='top'?'áo':'quần/váy')+' để thay khỏi đầm.');return;}
   state.stock[o.dress]=(state.stock[o.dress]||0)+1;
   state.stock[id]--;state.stock[otherId]--;
   o.dress=null;o[layer]=id;o[otherLayer]=otherId;
  }else{
   const oldId=o[layer];
   if(oldId)state.stock[oldId]=(state.stock[oldId]||0)+1;
   state.stock[id]--;o[layer]=id;
  }
 }else if(optLayers.includes(layer)){
  if(layer==='outer'&&o.dress&&Fitting.builtInOuterDresses&&Fitting.builtInOuterDresses.has(o.dress)){
   sfx('error');toast('Bộ đang mặc đã có sẵn áo khoác liền bộ, hãy thay đầm khác trước khi khoác thêm áo ngoài.');return;
  }
  const oldId=o[layer];
  if(oldId)state.stock[oldId]=(state.stock[oldId]||0)+1;
  state.stock[id]--;o[layer]=id;
 }
 sfx('try');save();renderTop();renderWardrobe();
}
function openItemLooks(id){
 const p=byId(id);if(!p)return;
 if(isPersonal(p)){
  wardMode='beauty';
  beautySubTab=p.layer==='hair'?'hair':'makeup';
 }else{
  wardMode='clothes';
  wardFilter=itemGroupOf(p)||'Tất cả';
 }
 wardOwnedOnly=false;wardPage=0;
 if(!outfitIds().includes(id)&&(isPersonal(p)||(state.stock[id]||0)>0))applyItem(id);
 setTab('wardrobe');
}
function isFav(id){return Array.isArray(state.favorites)&&state.favorites.includes(id)}
function toggleFav(id){
 if(!Array.isArray(state.favorites))state.favorites=[];
 if(state.favorites.includes(id))state.favorites=state.favorites.filter(x=>x!==id);
 else state.favorites.push(id);
 sfx('tap');save();renderWardrobe();
}
function itemCard(p){
 const active=outfitIds().includes(p.id),isPers=isPersonal(p),qty=state.stock[p.id]||0;
 const closed=active&&p.layer==='top'&&String(state.outfit.outer||'').startsWith('hoodie');
 const out=!isPers&&!active&&qty<=0;
 const badge=isPers?'<span class="stock-pill">Miễn phí</span>':'<span class="stock-pill '+(qty>0?'':'empty')+'">'+(qty>0?'Kho '+qty:'Kho 0')+'</span>';
 const fest=p.festival?'<span class="festival-badge mini">'+p.festival+'</span>':'';
 const fav=isFav(p.id);
 return '<button class="fitting-item '+(active?'chosen':'')+(out?' out-stock':'')+'" data-wear="'+p.id+'" aria-pressed="'+active+'"><div class="fitting-item-art"><img loading="lazy" decoding="async" src="'+asset(p.id)+'" alt="'+p.name+'">'+fest+'<span class="fav-star'+(fav?' active':'')+'" data-fav="'+p.id+'" role="button" tabindex="0" aria-label="'+(fav?'Bỏ yêu thích':'Yêu thích')+'">★</span>'+(active?'<span class="worn-label">'+(closed?'Áo trong':p.layer==='face'?'Đang dùng':'Đang mặc')+'</span>':'')+badge+'</div><div class="fitting-item-text"><b>'+p.name+'</b><small>'+p.style+' · '+p.color+(p.season?' · '+p.season:'')+'</small><span>'+(p.layer==='face'?'Gương mặt':p.layer==='hair'?'Kiểu tóc':out?'Hết trong kho':fmt(state.prices[p.id]))+'</span></div></button>';
}
function renderProfileStrip(){
 const L=ensureLifeState(state),o=Fitting.normalize(state.outfit),ids=Fitting.wearing(o),sellIds=ids.filter(id=>!isPersonal(byId(id)));
 const sn=curSeason(),h=curHome();
 const ph=$('profileHeading');if(ph)ph.textContent='Hồ sơ '+playerName();
 const sub=$('profileSubtitle');
 ensureCompleteState(state);if(sub)sub.textContent=(state.activeTitle?(state.activeTitle+' · '):'Chủ tiệm · ')+lvl().name+' · Ngày '+String(state.day).padStart(2,'0')+' · '+sn.name;
 const totalRev=state.history.reduce((a,x)=>a+x.revenue,0)+(state.phase==='closed'?0:state.revenue);
 const totalSold=state.history.reduce((a,x)=>a+x.sold,0)+(state.phase==='closed'?0:state.sold);
 const totalStockQty=sellableItems.reduce((a,p)=>a+(state.stock[p.id]||0),0);
 const stockSkuCount=sellableItems.filter(p=>(state.stock[p.id]||0)>0).length;
 const outfitVal=sellIds.reduce((a,id)=>a+state.prices[id],0),ob=ownerStyleBonus();
 const strip=$('profileStrip');
 if(strip){
  strip.innerHTML=
   '<div class="profile-card"><small>Cửa hàng</small><b>'+lvl().short+' · '+state.rep+' DT</b><span>Doanh thu '+fmt(totalRev)+' · '+totalSold+' món</span></div>'+
   '<div class="profile-card"><small>Đời sống</small><b>Năng lượng '+L.energy+'% · Tâm trạng '+L.mood+'%</b><span>'+h.name+'</span></div>'+
   '<div class="profile-card"><small>Kho &amp; Tủ đồ</small><b>Đang mặc '+sellIds.length+' món</b><span>Kho còn '+totalStockQty+' món ('+stockSkuCount+' mẫu)</span></div>'+
   '<div class="profile-card"><small>Chủ tiệm làm mẫu · '+outfitStyle(o)+'</small><b>'+(ob.budget>0||ob.visitors>0?('+'+Math.round(ob.budget*100)+'% ngân sách'+(ob.visitors?' · +'+ob.visitors+' khách':'')):'Chưa kích hoạt buff')+'</b><span>'+(ob.tags.length?ob.tags[0]:'Mặc đồ Trend/Mùa để hút khách')+'</span></div>'+
   '<div class="profile-card is-clickable" id="profileSkillCard" role="button" tabindex="0"><small>Kỹ năng chủ tiệm</small><b>Lv.'+state.skillLevel+' · '+(state.skillPoints>0?(state.skillPoints+' điểm chờ cộng'):('XP '+state.skillXp+'/'+skillXpForNext(state.skillLevel)))+'</b><span>Bấm để mở Cây kỹ năng 3 nhánh</span></div>';
  if($('profileSkillCard'))$('profileSkillCard').onclick=openSkillTreeModal;
 }
 const wc=$('wornChips');
 if(wc){
  const removable=['outer','shoes','bag','accessory','earring','headwear','hair','face'].filter(k=>o[k]).map(k=>({layer:k,id:o[k],name:byId(o[k])?.name||o[k]}));
  const mkChips=[];
  if(o.makeup&&Fitting.MAKEUP_PALETTES){
   const P=Fitting.MAKEUP_PALETTES;
   if(o.makeup.lip){const it=P.lip.find(x=>x.id===o.makeup.lip);if(it)mkChips.push({field:'lip',name:'Son: '+it.name});}
   if(o.makeup.blush){const it=P.blush.find(x=>x.id===o.makeup.blush);if(it)mkChips.push({field:'blush',name:'Má: '+it.name});}
   if(o.makeup.eye){const it=P.eye.find(x=>x.id===o.makeup.eye);if(it)mkChips.push({field:'eye',name:'Mắt: '+it.name});}
  }
  const totalWorn=removable.length+mkChips.length;
  const wtBtn=$('wardWornToggleBtn');
  if(wtBtn)wtBtn.textContent=totalWorn?('Đang mặc ('+totalWorn+')'):'Đang mặc';
  wc.innerHTML=totalWorn?(removable.map(x=>'<button type="button" class="worn-chip" data-unequip="'+x.layer+'" title="Bấm để tháo (trả về kho)">'+x.name+' <i>×</i></button>').join('')+mkChips.map(x=>'<button type="button" class="worn-chip" data-unequip-mk="'+x.field+'" title="Bấm để tẩy lớp trang điểm này">'+x.name+' <i>×</i></button>').join('')):'<span class="ward-worn-empty">Đang mặc trang phục cơ bản.</span>';
  wc.querySelectorAll('[data-unequip]').forEach(b=>b.onclick=()=>unequipLayer(b.dataset.unequip));
  wc.querySelectorAll('[data-unequip-mk]').forEach(b=>b.onclick=()=>{const cur=Fitting.normalize(state.outfit);cur.makeup[b.dataset.unequipMk]=null;state.outfit=cur;sfx('try');save();renderTop();renderWardrobe();});
 }
}
function unequipLayer(layer){
 const o=Fitting.normalize(state.outfit),id=o[layer];
 if(!id)return;
 if(layer==='dress'){applyItem(id);return;}
 if(layer==='hair'||layer==='face'){o[layer]=null;state.outfit=o;sfx('try');save();renderTop();renderWardrobe();return;}
 o[layer]=null;state.outfit=o;state.stock[id]=(state.stock[id]||0)+1;
 sfx('try');save();renderTop();renderWardrobe();toast('Đã cởi '+(byId(id)?.name||id)+' (trả về kho)');
}
function setMakeupField(field,val){
 const o=Fitting.normalize(state.outfit);
 if(!o.makeup)o.makeup={lip:null,lipGloss:false,blush:null,eye:null};
 if(field==='lipGloss'){
  o.makeup.lipGloss=!o.makeup.lipGloss;
 }else{
  o.makeup[field]=o.makeup[field]===val?null:val;
  if(field==='lip'&&o.makeup.lip&&Fitting.INCOMPAT_LIP_FACES&&Fitting.INCOMPAT_LIP_FACES.has(o.face)){
   o.face=null;
   toast('Đã về gương mặt tự nhiên để tô son chuẩn khớp môi!');
  }
 }
 state.outfit=o;
 sfx('try');save();renderTop();renderWardrobe();
}
function clearAllMakeup(){
 const o=Fitting.normalize(state.outfit);
 o.face=null;
 o.makeup={lip:null,lipGloss:false,blush:null,eye:null};
 state.outfit=o;
 sfx('try');save();renderTop();renderWardrobe();
 toast('Đã về mặt mộc gốc');
}
function renderBeautyMakeupPanel(o){
 const panel=$('beautyMakeupPanel');
 if(!panel||!Fitting.MAKEUP_PALETTES)return;
 const mk=o.makeup||{lip:null,lipGloss:false,blush:null,eye:null};
 const P=Fitting.MAKEUP_PALETTES;
 const curLip=P.lip.find(x=>x.id===mk.lip);
 const curBlush=P.blush.find(x=>x.id===mk.blush);
 const curEye=P.eye.find(x=>x.id===mk.eye);
 const hasAny=!!(mk.lip||mk.blush||mk.eye);
 const lipHtml=P.lip.map(x=>'<button type="button" class="mk-swatch'+(mk.lip===x.id?' active':'')+'" data-mk-field="lip" data-mk-val="'+x.id+'"><span class="mk-dot" style="background:'+x.hex+'"></span><small>'+x.name+'</small></button>').join('');
 const blushHtml=P.blush.map(x=>'<button type="button" class="mk-swatch'+(mk.blush===x.id?' active':'')+'" data-mk-field="blush" data-mk-val="'+x.id+'"><span class="mk-dot" style="background:'+x.hex+'"></span><small>'+x.name+'</small></button>').join('');
 const eyeHtml=P.eye.map(x=>'<button type="button" class="mk-swatch'+(mk.eye===x.id?' active':'')+'" data-mk-field="eye" data-mk-val="'+x.id+'"><span class="mk-dot'+(x.shimmer?' is-shimmer':'')+'" style="background:'+x.hex+'"></span><small>'+x.name+'</small></button>').join('');
 panel.innerHTML=
  '<div class="mk-section"><div class="mk-sec-head"><div class="mk-sec-title"><b>Son môi</b><span>'+(curLip?curLip.name+(mk.lipGloss?' · Bóng':' · Lì'):'Tự nhiên')+'</span></div><div class="mk-sec-tools"><button type="button" class="mk-mini-btn'+(mk.lipGloss?' active':'')+'" id="mkGlossBtn">'+(mk.lipGloss?'Son bóng':'Son lì')+'</button>'+(curLip?'<button type="button" class="mk-mini-btn" data-mk-clear="lip">Bỏ</button>':'')+'</div></div><div class="mk-swatches">'+lipHtml+'</div></div>'+
  '<div class="mk-section"><div class="mk-sec-head"><div class="mk-sec-title"><b>Má hồng</b><span>'+(curBlush?curBlush.name:'Không dùng')+'</span></div><div class="mk-sec-tools">'+(curBlush?'<button type="button" class="mk-mini-btn" data-mk-clear="blush">Bỏ</button>':'')+'</div></div><div class="mk-swatches cols-3">'+blushHtml+'</div></div>'+
  '<div class="mk-section"><div class="mk-sec-head"><div class="mk-sec-title"><b>Phấn mắt &amp; Nhũ</b><span>'+(curEye?curEye.name:'Không dùng')+'</span></div><div class="mk-sec-tools">'+(curEye?'<button type="button" class="mk-mini-btn" data-mk-clear="eye">Bỏ</button>':'')+'</div></div><div class="mk-swatches cols-3">'+eyeHtml+'</div></div>'+
  '<div class="mk-actions"><button type="button" class="mk-clear-all" id="mkClearAllBtn" '+(hasAny?'':'disabled')+'>Tẩy trang toàn bộ</button></div>';
 panel.querySelectorAll('[data-mk-field]').forEach(b=>b.onclick=()=>setMakeupField(b.dataset.mkField,b.dataset.mkVal));
 panel.querySelectorAll('[data-mk-clear]').forEach(b=>b.onclick=()=>{
  const cur=Fitting.normalize(state.outfit);
  cur.makeup[b.dataset.mkClear]=null;
  state.outfit=cur;sfx('try');save();renderTop();renderWardrobe();
 });
 if($('mkGlossBtn'))$('mkGlossBtn').onclick=()=>setMakeupField('lipGloss',true);
 if($('mkClearAllBtn'))$('mkClearAllBtn').onclick=clearAllMakeup;
}
function renderProfile(){
 renderProfileStrip();
 const lc=$('lookbookCount');if(lc)lc.textContent=state.lookbook.length;
 const cp=$('collectionPct');if(cp)cp.textContent=Math.round((state.unlocked.length/Math.max(1,sellableItems.length))*100)+'%';
 renderAvatar(true);
}
const WARD_RAIL_ITEMS=[
 {mode:'clothes',key:'Tất cả',label:'Tất cả',title:'Tất cả trang phục',icon:'Assets/ui/ico_w_all.webp'},
 {mode:'clothes',key:'Áo',label:'Áo',title:'Áo',icon:'Assets/ui/ico_w_top.webp'},
 {mode:'clothes',key:'Quần & Váy',label:'Quần/Váy',title:'Quần & Váy',icon:'Assets/ui/ico_w_bottom.webp'},
 {mode:'clothes',key:'Áo khoác',label:'Áo khoác',title:'Áo khoác',icon:'Assets/ui/ico_w_outer.webp'},
 {mode:'clothes',key:'Đầm',label:'Đầm',title:'Đầm',icon:'Assets/ui/ico_w_dress.webp'},
 {mode:'clothes',key:'Trang sức',label:'Trang sức',title:'Trang sức',icon:'Assets/ui/ico_w_jewelry.webp'},
 {mode:'clothes',key:'Việt phục',label:'Việt phục',title:'Việt phục',icon:'Assets/ui/ico_w_viet.webp'},
 {mode:'clothes',key:'Lễ hội & Quốc phục',label:'Lễ hội',title:'Lễ hội & Quốc phục',icon:'Assets/ui/ico_w_fest.webp'},
 {mode:'clothes',key:'Thể thao & Bơi',label:'Thể thao',title:'Thể thao & Bơi',icon:'Assets/ui/ico_w_sport.webp'},
 {mode:'clothes',key:'Đồ ngủ',label:'Đồ ngủ',title:'Đồ ngủ',icon:'Assets/ui/ico_w_sleep.webp'},
 {mode:'clothes',key:'Giày',label:'Giày',title:'Giày',icon:'Assets/ui/ico_w_shoes.webp'},
 {mode:'clothes',key:'Túi xách',label:'Túi',title:'Túi xách',icon:'Assets/ui/ico_w_bag.webp'},
 {divider:true},
 {mode:'beauty',key:'makeup',label:'Trang điểm',title:'Tự trang điểm',icon:'Assets/ui/ico_w_makeup.webp'},
 {mode:'beauty',key:'hair',label:'Kiểu tóc',title:'Kiểu tóc',icon:'Assets/ui/ico_w_hair.webp'}
];
function syncWardrobeDrawerUI(){
 const sec=$('wardrobe');
 if(sec){
  sec.classList.toggle('is-drawer-open',!!wardDrawerOpen);
  if(!wardDrawerOpen&&window.WardrobeRail)window.WardrobeRail.destroy();
  sec.classList.toggle('is-worn-open',!!wardWornOpen);
 }
 const activeItem=WARD_RAIL_ITEMS.find(it=>!it.divider&&(wardMode==='beauty'?(it.mode==='beauty'&&it.key===beautySubTab):(it.mode==='clothes'&&it.key===wardFilter)))||WARD_RAIL_ITEMS[0];
 const dt=$('wardDrawerTitle'),di=$('wardDrawerIcon');
 if(dt&&activeItem)dt.textContent=activeItem.title;
 if(di&&activeItem)di.src=activeItem.icon;
 const zoomKey=(wardMode==='beauty'&&wardDrawerOpen)?'beauty-open':'full';
 if(_lastWardZoomMode!==zoomKey){
  _lastWardZoomMode=zoomKey;
  if(typeof window.setMirrorFaceZoom==='function')window.setMirrorFaceZoom(wardMode==='beauty'&&wardDrawerOpen);
 }
 const rail=$('wardrobeRail');
 if(rail){
  rail.innerHTML=WARD_RAIL_ITEMS.map(it=>{
   if(it.divider)return '<span class="ward-rail-divider" aria-hidden="true"></span>';
   const isMatch=wardMode==='beauty'?(it.mode==='beauty'&&it.key===beautySubTab):(it.mode==='clothes'&&it.key===wardFilter);
   const isOn=wardDrawerOpen&&isMatch;
   return '<button type="button" class="ward-rail-btn'+(isOn?' active':'')+(isMatch&&!wardDrawerOpen?' is-last':'')+'" data-rmode="'+it.mode+'" data-rkey="'+it.key+'" title="'+it.title+'"><span class="ward-rail-ico-wrap"><img src="'+it.icon+'" alt="" loading="lazy"></span><span class="ward-rail-lbl">'+it.label+'</span></button>';
  }).join('');
  rail.querySelectorAll('.ward-rail-btn').forEach(btn=>{
   btn.onclick=()=>{
    const rm=btn.dataset.rmode,rk=btn.dataset.rkey;
    const same=wardMode===rm&&(rm==='beauty'?beautySubTab===rk:wardFilter===rk);
    sfx('tap');
    if(same&&wardDrawerOpen){
     wardDrawerOpen=false;
     syncWardrobeDrawerUI();
     return;
    }
    wardMode=rm;
    if(rm==='beauty')beautySubTab=rk;
    else wardFilter=rk;
    wardPage=0;
    wardDrawerOpen=true;
    wardWornOpen=false;
    renderWardrobe();
    if($('outfitItems'))$('outfitItems').scrollTop=0;
   };
  });
 }
 const closeBtn=$('wardDrawerCloseBtn');
 if(closeBtn&&!closeBtn.dataset.bound){
  closeBtn.dataset.bound='1';
  closeBtn.onclick=()=>{sfx('tap');wardDrawerOpen=false;syncWardrobeDrawerUI();};
 }
 const wornBtn=$('wardWornToggleBtn');
 if(wornBtn&&!wornBtn.dataset.bound){
  wornBtn.dataset.bound='1';
  wornBtn.onclick=()=>{sfx('tap');wardWornOpen=!wardWornOpen;if(wardWornOpen&&window.innerWidth<860)wardDrawerOpen=false;syncWardrobeDrawerUI();};
 }
 const wornClose=$('wardWornCloseBtn');
 if(wornClose&&!wornClose.dataset.bound){
  wornClose.dataset.bound='1';
  wornClose.onclick=()=>{sfx('tap');wardWornOpen=false;syncWardrobeDrawerUI();};
 }
 if(window.LiveRig){
  window.LiveRig.setPausedByMode(wardMode==='beauty'&&wardDrawerOpen);
  const rigBtn=$('wardLiveRigBtn');
  if(rigBtn){
   rigBtn.textContent=window.LiveRig.enabled?'Cử động: Bật':'Cử động: Tắt';
   rigBtn.classList.toggle('is-on',!!window.LiveRig.enabled);
   if(!rigBtn.dataset.bound){
    rigBtn.dataset.bound='1';
    rigBtn.onclick=()=>{
     sfx('tap');
     window.LiveRig.setEnabled(!window.LiveRig.enabled);
     rigBtn.textContent=window.LiveRig.enabled?'Cử động: Bật':'Cử động: Tắt';
     rigBtn.classList.toggle('is-on',!!window.LiveRig.enabled);
     if(window.LiveRig.enabled)window.LiveRig.triggerShowcase();
    };
   }
  }
 }
}
function renderWardrobe(){
 const o=Fitting.normalize(state.outfit),ids=Fitting.wearing(o);state.outfit=o;
 renderProfileStrip();
 const modeTabs=$('wardModeTabs');
 if(modeTabs){
  modeTabs.querySelectorAll('[data-wmode]').forEach(b=>{
   const on=b.dataset.wmode===wardMode;
   b.classList.toggle('active',on);
   b.setAttribute('aria-selected',on?'true':'false');
   b.onclick=()=>{
    if(wardMode===b.dataset.wmode)return;
    wardMode=b.dataset.wmode;wardPage=0;
    sfx('tap');renderWardrobe();
    if($('outfitItems'))$('outfitItems').scrollLeft=0;
   };
  });
 }
 const wp=document.querySelector('#wardrobe .wardrobe-products');
 if(wp)wp.classList.toggle('is-beauty-mode',wardMode==='beauty');
 const subH3=document.querySelector('#wardrobe .wardrobe-subhead h3');
 if(subH3)subH3.textContent=wardMode==='beauty'?'Phòng làm đẹp & Tóc':'Thay trang phục';
 syncWardrobeDrawerUI();
 const bResetBar=$('wardBeautyResetBar');
 if(bResetBar){bResetBar.hidden=true;bResetBar.innerHTML='';}
 const mkPanel=$('beautyMakeupPanel');
 const outfitEl=$('outfitItems');
 const pagerEl=$('wardrobePager');
 const viewTog=$('wardViewToggle');
 if(wardMode==='beauty'){
  if(viewTog)viewTog.hidden=true;
  if(window.WardrobeRail)window.WardrobeRail.destroy();
  if(outfitEl)outfitEl.classList.remove('is-rail-mode');
  if(beautySubTab==='face')beautySubTab='makeup';
  const mk=o.makeup||{lip:null,lipGloss:false,blush:null,eye:null};
  const hasFaceOrMk=!!(o.face||mk.lip||mk.blush||mk.eye);
  let resetPill='';
  if(beautySubTab==='makeup'&&hasFaceOrMk)resetPill='<button type="button" class="beauty-reset-pill" id="beautyResetFace">Mặt mộc gốc</button>';
  else if(beautySubTab==='hair'&&o.hair)resetPill='<button type="button" class="beauty-reset-pill" id="beautyResetHair">Tóc bob gốc</button>';
  $('wardrobeFilters').innerHTML=beautySubTabs.map(g=>'<button class="'+(beautySubTab===g[1]?'active':'')+'" data-bsub="'+g[1]+'">'+g[0]+'</button>').join('')+resetPill;
  $('wardrobeFilters').querySelectorAll('[data-bsub]').forEach(b=>b.onclick=()=>{beautySubTab=b.dataset.bsub;wardPage=0;sfx('tap');renderWardrobe();if(outfitEl)outfitEl.scrollLeft=0});
  if(bResetBar&&resetPill){bResetBar.hidden=false;bResetBar.innerHTML=resetPill;}
  document.querySelectorAll('#wardrobe #beautyResetFace').forEach(el=>el.onclick=()=>clearAllMakeup());
  document.querySelectorAll('#wardrobe #beautyResetHair').forEach(el=>el.onclick=()=>unequipLayer('hair'));
  if(beautySubTab==='makeup'){
   if(mkPanel){mkPanel.hidden=false;renderBeautyMakeupPanel(o);}
   if(outfitEl)outfitEl.hidden=true;
   if(pagerEl){pagerEl.hidden=true;pagerEl.innerHTML='';}
   $('wardrobeHint').textContent='Tự phối son môi, má hồng & phấn mắt miễn phí — tự lưu vào Lookbook.';
  }else{
   if(mkPanel)mkPanel.hidden=true;
   if(outfitEl)outfitEl.hidden=false;
   if(pagerEl)pagerEl.hidden=false;
   let list=items.filter(p=>p.layer===beautySubTab);
   list=list.slice().sort((a,b)=>{
    const sa=ids.includes(a.id)?0:isFav(a.id)?1:2;
    const sb=ids.includes(b.id)?0:isFav(b.id)?1:2;
    return sa-sb;
   });
   const hPerPage=window.innerWidth>=860?9:8;
   wardPage=Math.min(wardPage,Math.max(0,Math.ceil(list.length/hPerPage)-1));
   outfitEl.innerHTML=pageList(list,wardPage,hPerPage,pagerEl,n=>{wardPage=n;renderWardrobe()}).map(itemCard).join('');
   outfitEl.querySelectorAll('[data-fav]').forEach(el=>{
    el.onclick=e=>{e.stopPropagation();toggleFav(el.dataset.fav)};
    el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();toggleFav(el.dataset.fav)}};
   });
   outfitEl.querySelectorAll('[data-wear]').forEach(b=>b.onclick=()=>applyItem(b.dataset.wear));
   $('wardrobeHint').textContent=beautySubTab==='face'?'Chọn layout trang điểm & biểu cảm có sẵn (miễn phí). Bấm lại để về mặt mộc gốc.':'Chọn kiểu tóc & màu nhuộm miễn phí. Bấm lại để về tóc bob mặc định.';
  }
 }else{
  if(mkPanel)mkPanel.hidden=true;
  if(outfitEl)outfitEl.hidden=false;
  if(pagerEl)pagerEl.hidden=false;
  const ws=$('wardSearch');
  if(ws&&!ws.dataset.bound){
   ws.dataset.bound='1';
   let _wsT;ws.oninput=()=>{wardQuery=ws.value;clearTimeout(_wsT);_wsT=setTimeout(()=>{renderWardrobe();if($('outfitItems'))$('outfitItems').scrollLeft=0},100)};
  }
  if(ws&&ws.value!==wardQuery)ws.value=wardQuery;
  const tog=$('toggleOwnedOnly');
  if(tog){
   tog.classList.toggle('active',wardOwnedOnly);
   tog.textContent=wardOwnedOnly?'Có trong kho':'Chỉ trong kho';
   tog.onclick=()=>{wardOwnedOnly=!wardOwnedOnly;wardPage=0;renderWardrobe();if($('outfitItems'))$('outfitItems').scrollLeft=0};
  }
  const tTrend=$('toggleWardTrend');
  if(tTrend){
   tTrend.classList.toggle('active',wardTrendOnly);
   tTrend.onclick=()=>{wardTrendOnly=!wardTrendOnly;wardPage=0;renderWardrobe();if($('outfitItems'))$('outfitItems').scrollLeft=0};
  }
  const tFav=$('toggleWardFav');
  if(tFav){
   tFav.classList.toggle('active',wardFavOnly);
   tFav.onclick=()=>{wardFavOnly=!wardFavOnly;wardPage=0;renderWardrobe();if($('outfitItems'))$('outfitItems').scrollLeft=0};
  }
  $('wardrobeFilters').innerHTML=wardGroups.map(g=>'<button class="'+(wardFilter===g[0]?'active':'')+'" data-ward="'+g[0]+'">'+g[0]+'</button>').join('');
  $('wardrobeFilters').querySelectorAll('[data-ward]').forEach(b=>b.onclick=()=>{wardFilter=b.dataset.ward;wardPage=0;renderWardrobe();if($('outfitItems'))$('outfitItems').scrollLeft=0});
  const kind=wardGroups.find(g=>g[0]===wardFilter)?.[1];
  let list=items.filter(p=>!isPersonal(p)&&(!kind||itemGroupOf(p)===kind));
  if(wardOwnedOnly)list=list.filter(p=>ids.includes(p.id)||(state.stock[p.id]||0)>0);
  if(wardTrendOnly)list=list.filter(p=>isTrendItem(p));
  if(wardFavOnly)list=list.filter(p=>isFav(p.id));
  const wq=normText(wardQuery);
  if(wq)list=list.filter(p=>normText(p.name+' '+p.color+' '+p.style+' '+p.type+' '+(p.festival||'')).includes(wq));
  const wcEl=$('wardResultCount');
  if(wcEl)wcEl.textContent=list.length+' mẫu';
  list=list.slice().sort((a,b)=>{
   const sa=ids.includes(a.id)?0:isFav(a.id)?1:((state.stock[a.id]||0)>0?2:3);
   const sb=ids.includes(b.id)?0:isFav(b.id)?1:((state.stock[b.id]||0)>0?2:3);
   return sa-sb;
  });
  const canRail=!!(window.WardrobeRail&&window.WardrobeRail.supportsRail(wardMode,wardFilter));
  if(viewTog){
   viewTog.hidden=!canRail;
   if(canRail){
    const curV=window.WardrobeRail.getMode();
    viewTog.querySelectorAll('[data-wview]').forEach(btn=>{
     const isOn=btn.dataset.wview===curV;
     btn.classList.toggle('active',isOn);
     btn.setAttribute('aria-pressed',isOn?'true':'false');
     btn.onclick=()=>{
      if(window.WardrobeRail.getMode()===btn.dataset.wview)return;
      sfx('tap');
      window.WardrobeRail.setMode(btn.dataset.wview);
      renderWardrobe();
     };
    });
   }
  }
  const useRail=canRail&&window.WardrobeRail.getMode()==='rail';
  if(useRail){
   if(pagerEl){pagerEl.hidden=true;pagerEl.innerHTML='';}
   window.WardrobeRail.render(outfitEl,list,{
    wornIds:ids,
    filterKey:wardFilter+'|'+(wardOwnedOnly?1:0)+'|'+(wardTrendOnly?1:0)+'|'+(wardFavOnly?1:0)+'|'+wq,
    getStock:id=>state.stock[id]||0,
    isFav:isFav,
    getAsset:asset,
    fmtPrice:id=>fmt(state.prices[id]),
    fmtShortPrice:id=>Math.round(state.prices[id]||0)+'k',
    onWear:applyItem,
    onToggleFav:toggleFav,
    onTapSfx:()=>sfx('tap')
   });
  }else{
   if(window.WardrobeRail)window.WardrobeRail.destroy();
   outfitEl.classList.remove('is-rail-mode');
   const cPerPage=window.innerWidth>=860?9:8;
   wardPage=Math.min(wardPage,Math.max(0,Math.ceil(list.length/cPerPage)-1));
   outfitEl.innerHTML=list.length?pageList(list,wardPage,cPerPage,pagerEl,n=>{wardPage=n;renderWardrobe()}).map(itemCard).join(''):'<p class="muted" style="grid-column:1/-1;padding:12px">Không có mẫu nào khớp bộ lọc hiện tại.</p>';
   if(!list.length)pagerEl.innerHTML='';
   outfitEl.querySelectorAll('[data-fav]').forEach(el=>{
    el.onclick=e=>{e.stopPropagation();toggleFav(el.dataset.fav)};
    el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();toggleFav(el.dataset.fav)}};
   });
   outfitEl.querySelectorAll('[data-wear]').forEach(b=>b.onclick=()=>applyItem(b.dataset.wear));
  }
  $('wardrobeHint').textContent=o.dress?'Đồ đang mặc được lấy từ kho — thay món khác thì món cũ tự quay về kho.':String(o.outer||'').startsWith('hoodie')?'Hoodie che áo trong. Chọn lại áo khoác để cởi và trả về kho.':'Mặc món nào sẽ trừ 1 trong kho; đổi hoặc cởi ra thì món cũ tự quay về kho.';
 }
 const sellIds=ids.filter(id=>!isPersonal(byId(id)));$('lookPrice').textContent='Bộ đang mặc: '+fmt(sellIds.reduce((a,id)=>a+state.prices[id],0));const lc=$('lookbookCount');if(lc)lc.textContent=state.lookbook.length;const cp=$('collectionPct');if(cp)cp.textContent=Math.round((state.unlocked.length/Math.max(1,sellableItems.length))*100)+'%';
 $('lookPieces').innerHTML=ids.map(id=>{const isHair=isPersonal(byId(id));return '<div class="look-piece '+(isHair||hasStock(id)?'':'out')+'"><img src="'+asset(id)+'" alt=""><div><b>'+byId(id).name+'</b><small>'+(isHair?(byId(id).layer==='face'?'Gương mặt · Miễn phí':'Kiểu tóc · Miễn phí'):'Đang mặc · Kho '+state.stock[id])+'</small></div></div>'}).join('');
 $('removeOuter').hidden=!o.outer;$('removeDress').hidden=!o.dress;$('removeShoes').hidden=!o.shoes;$('removeBag').hidden=!o.bag;$('removeAccessory').hidden=!o.accessory;if($('removeEarring'))$('removeEarring').hidden=!o.earring;if($('removeHeadwear'))$('removeHeadwear').hidden=!o.headwear;$('removeHair').hidden=!o.hair;
 $('model').setAttribute('aria-label',playerName()+' đang mặc '+ids.map(id=>byId(id).name).join(', '));
 const missing=sellIds.filter(id=>!hasStock(id)),already=sellIds.length>0&&sellIds.every(id=>state.display.includes(id)),over=sellIds.length>maxDisplaySlots();
 $('rackLook').disabled=over||!!missing.length||!!state.customer||state.phase==='closed'||already;
 $('rackLook').textContent=already?'Đang có trên giá':'Trưng bày bộ này';
 $('rackHint').textContent=over?'Bộ có '+ids.length+' món nhưng giá chỉ có '+maxDisplaySlots()+' chỗ. Bớt món hoặc nâng cấp.':missing.length?'Cần còn hàng trong kho: '+missing.map(id=>byId(id).name).join(', '):state.customer?'Phục vụ khách trước khi đổi giá treo.':state.phase==='closed'?'Mở ngày mới để sắp xếp giá.':already?'Các món đang có trên giá.':'Đưa các món của bộ này lên giá bán.';
 $('fittingError').hidden=true;Fitting.draw($('model'),o).catch(()=>{$('fittingError').hidden=false});
 renderAvatar();
}
function renderVip(){
 ensureExtraState(state);
 const o=Fitting.normalize(state.outfit),ids=Fitting.wearing(o),sellIds=ids.filter(id=>!isPersonal(byId(id)));
 const totalPrice=sellIds.reduce((a,id)=>a+state.prices[id],0);
 const cv=$('vipPreviewCanvas');
 if(cv)Fitting.draw(cv,o).catch(()=>{});
 if($('vipPreviewMeta'))$('vipPreviewMeta').textContent='Bộ đang mặc: '+sellIds.length+' món · Tổng '+fmt(totalPrice);
 if($('vipGoWardrobe'))$('vipGoWardrobe').onclick=()=>{sfx('tap');setTab('wardrobe')};
 const card=$('vipMainCard');
 if(card){
  const v=state.vipOrder;
  if(!v||v.done){
   card.innerHTML='<div class="vip-order-head"><b>Đơn hẹn VIP hiện tại</b><span class="vip-due">Đã hoàn thành</span></div><p class="vip-order-meta">Bạn đã hoàn thành đơn hẹn VIP đợt này! Sang ngày mới sẽ có khách VIP tiếp theo đặt lịch.</p>';
  }else if(state.day>v.dueDay){
   card.innerHTML='<div class="vip-order-head"><b>Đơn hẹn VIP đã quá hạn</b><span class="vip-due">Hết hạn</span></div><p class="vip-order-meta">Đơn của <strong>'+v.clientName+'</strong> đã quá hạn. Sang ngày mới sẽ có đơn VIP mới.</p>';
  }else{
   const left=v.dueDay-state.day;
   const styleCount=sellIds.filter(id=>byId(id)?.style===v.style).length;
   const cItems=sellIds.length>=v.minItems;
   const cStyle=v.festivalItemId?sellIds.includes(v.festivalItemId):styleCount>=2;
   const cStock=sellIds.length>0;
   const cBudget=totalPrice>0&&totalPrice<=v.budget;
   const ready=cItems&&cStyle&&cStock&&cBudget;
   const festRow=v.festivalItemId
    ?'<div class="vip-check '+(cStyle?'ok':'')+'">'+(cStyle?'✓':'○')+' Có trang phục lễ hội: '+v.festivalItemName+'</div>'
    :'<div class="vip-check '+(cStyle?'ok':'')+'">'+(cStyle?'✓':'○')+' Ít nhất 2 món '+v.style+' ('+styleCount+'/2)</div>';
   card.innerHTML='<div class="vip-order-head"><b>'+(v.festivalName?'Đơn VIP Lễ hội: ':'Khách VIP: ')+v.clientName+'</b><span class="vip-due">'+(left===0?'Hạn hôm nay (Ngày '+v.dueDay+')':'Còn '+left+' ngày · Hạn Ngày '+v.dueDay)+'</span></div><p class="vip-order-meta">Dịp mặc: <strong>'+v.occasionName+'</strong>'+(v.festivalItemName?' · Trang phục chính: <strong>'+v.festivalItemName+'</strong>':' · Yêu cầu phong cách: <strong>'+v.style+'</strong>')+'<br>Thưởng hoàn thành: <strong>+'+fmt(v.bonusCash)+'</strong> & <strong>+'+v.bonusRep+' danh tiếng</strong></p><div class="vip-checklist"><div class="vip-check '+(cItems?'ok':'')+'">'+(cItems?'✓':'○')+' Ít nhất '+v.minItems+' món ('+sellIds.length+'/'+v.minItems+')</div>'+festRow+'<div class="vip-check '+(cStock?'ok':'')+'">'+(cStock?'✓':'○')+' Đã sở hữu đủ các món đang phối</div><div class="vip-check '+(cBudget?'ok':'')+'">'+(cBudget?'✓':'○')+' Tổng giá ≤ '+fmt(v.budget)+' ('+fmt(totalPrice)+')</div></div><div class="vip-order-actions"><button class="primary" id="deliverVipBtn" '+(!ready?'disabled':'')+'>'+(ready?'Giao đơn VIP · Nhận '+fmt(totalPrice+v.bonusCash):'Phối đủ yêu cầu để giao đơn VIP')+'</button><button class="secondary" id="vipGoImport">Nhập thêm hàng</button></div>';
   if($('deliverVipBtn'))$('deliverVipBtn').onclick=deliverVipOrder;
   if($('vipGoImport'))$('vipGoImport').onclick=()=>{sfx('tap');setTab('import')};
  }
 }
 const tc=$('vipTrendCard');
 if(tc){
  const tr=curTrend();
  tc.innerHTML='<div class="trend-banner-main"><div><b>Xu hướng tuần này: '+tr.name+'</b><small>'+tr.desc+'</small></div></div><div class="trend-banner-meta"><span class="trend-chip">+'+Math.round(tr.bonus*100)+'% ngân sách</span><span class="trend-chip">Còn '+trendDaysLeft()+' ngày</span></div>';
 }
}
function deliverVipOrder(){
 ensureExtraState(state);
 const v=state.vipOrder;
 if(!v||v.done||state.day>v.dueDay)return;
 const sellIds=outfitIds().filter(id=>!isPersonal(byId(id)));
 const totalPrice=sellIds.reduce((a,id)=>a+state.prices[id],0);
 const styleCount=sellIds.filter(id=>byId(id)?.style===v.style).length;
 const styleOk=v.festivalItemId?sellIds.includes(v.festivalItemId):styleCount>=2;
 if(sellIds.length<v.minItems||!styleOk||totalPrice>v.budget){toast('Bộ phối chưa đủ điều kiện giao đơn VIP.');return}
 const o=Fitting.normalize(state.outfit);
 let vipCost=0;
 for(const id of sellIds){
  const item=byId(id);
  vipCost+=itemCost(item);
  logItemSold(id,1);
  if((state.stock[id]||0)>0){
   state.stock[id]--;
  }else if(item){
   if(item.layer==='dress')o.dress=null;
   else if(['outer','shoes','bag','accessory','earring','headwear'].includes(item.layer)&&o[item.layer]===id)o[item.layer]=null;
   else if((item.layer==='top'||item.layer==='bottom')&&o[item.layer]===id){
    const alt=findInStockForLayer(item.layer);
    if(alt){state.stock[alt]--;o[item.layer]=alt;}
   }
  }
 }
 state.outfit=Fitting.normalize(o);syncRacksWithStock();
 const earned=Math.round(totalPrice*1.15)+v.bonusCash;
 state.cash+=earned;recordSaleToLedger(earned,vipCost,sellIds.length);state.rep+=v.bonusRep;ensureCompleteState(state);state.stats.vipDone=(state.stats.vipDone||0)+1;addSkillXp(20);
 v.done=true;
 const L=ensureLifeState(state);L.mood=Math.min(100,L.mood+10);
 bumpQuest('sell',sellIds.length);bumpQuest('style',1);
 sfx('tip');popCash('+'+fmt(earned)+' VIP');
 save();render();
 toast('Đã giao đơn VIP cho '+v.clientName+'! +'+fmt(earned)+' & +'+v.bonusRep+' danh tiếng');
}
$('removeOuter').onclick=()=>unequipLayer('outer');
$('removeDress').onclick=()=>unequipLayer('dress');$('removeShoes').onclick=()=>unequipLayer('shoes');$('removeBag').onclick=()=>unequipLayer('bag');$('removeAccessory').onclick=()=>unequipLayer('accessory');if($('removeEarring'))$('removeEarring').onclick=()=>unequipLayer('earring');if($('removeHeadwear'))$('removeHeadwear').onclick=()=>unequipLayer('headwear');$('removeHair').onclick=()=>unequipLayer('hair');
$('clearOutfit').onclick=()=>{
 wardFilter='Tất cả';wardPage=0;
 const cur=Fitting.normalize(state.outfit);
 const basic={top:'tee',bottom:'jeans',outer:null,dress:null,shoes:null,bag:null,accessory:null,earring:null,headwear:null,hair:cur.hair,face:cur.face,makeup:cur.makeup};
 if(checkOutfitSwap(basic).ok){applyOutfitFromStock(basic,'Đã về bộ cơ bản (giữ nguyên tóc & trang điểm)');return;}
 // Fallback: return all optional layers to stock while keeping current base outfit & beauty
 for(const k of ['outer','shoes','bag','accessory','earring','headwear']){if(cur[k]){state.stock[cur[k]]=(state.stock[cur[k]]||0)+1;cur[k]=null;}}
 state.outfit=cur;sfx('try');save();renderTop();renderWardrobe();toast('Đã cởi các món phụ kiện về kho');
};
if($('saveLookbook'))$('saveLookbook').onclick=()=>{
 ensureExtraState(state);
 if(state.lookbook.length>=12){toast('Album Lookbook đã đầy (tối đa 12 bộ). Hãy xóa bớt 1 bộ cũ.');return}
 const o=Fitting.normalize(state.outfit);
 const st=outfitStyle(o);
 const defName='Bộ #'+(state.lookbook.length+1)+' · '+st;
 modal('Lưu bộ phối yêu thích','<label class="formrow">Tên bộ phối<input id="lbNameInput" type="text" maxlength="32" value="'+defName+'"></label><div class="form-buttons"><button class="secondary" id="lbCancel">Hủy</button><button class="primary" id="lbSaveConfirm">Lưu vào Lookbook</button></div>');
 $('lbCancel').onclick=closeModal;
 $('lbSaveConfirm').onclick=()=>{
  const nm=($('lbNameInput').value||'').trim()||defName;
  state.lookbook.unshift({id:'lb_'+Date.now(),name:nm,day:state.day,outfit:o});
  sfx('heart');save();closeModal();if(tab==='profile')renderProfile();else renderWardrobe();toast('Đã lưu "'+nm+'" vào Lookbook!');
 };
};
function openLookbookModal(){
 ensureExtraState(state);
 if(!state.lookbook.length){modal('Album Lookbook','<p>Chưa có bộ phối nào được lưu. Hãy phối đồ trong mục Thay trang phục rồi bấm <b>Lưu Lookbook</b>.</p>');return}
 const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 modal('Album Lookbook ('+state.lookbook.length+'/12)','<div class="lookbook-grid">'+state.lookbook.map((lb,i)=>{
  const sellIds=Fitting.wearing(lb.outfit).filter(id=>!isPersonal(byId(id)));
  const swap=checkOutfitSwap(lb.outfit),miss=swap.missing.length;
  const tag=miss?'<span class="lb-stock-tag miss">Thiếu '+miss+' món</span>':'<span class="lb-stock-tag ok">Đủ đồ ('+sellIds.length+' món)</span>';
  return '<div class="lookbook-card"><div class="lookbook-stage"><canvas id="lbCv'+i+'" width="768" height="2048"></canvas></div><b>'+esc(lb.name)+'</b><small>Lưu ngày '+lb.day+' · '+Fitting.wearing(lb.outfit).length+' món</small>'+tag+'<div class="lookbook-btns"><button class="primary" data-lb-wear="'+i+'">Mặc lại</button><button class="soft" data-lb-rack="'+i+'">Lên giá treo</button><button class="soft" data-lb-png="'+i+'">Tải PNG</button><button class="secondary" data-lb-del="'+i+'">Xóa</button></div></div>';
 }).join('')+'</div>');
 state.lookbook.forEach((lb,i)=>{const cv=$('lbCv'+i);if(cv)Fitting.draw(cv,lb.outfit).catch(()=>{})});
 document.querySelectorAll('[data-lb-wear]').forEach(b=>b.onclick=()=>{const lb=state.lookbook[Number(b.dataset.lbWear)];if(!lb)return;if(applyOutfitFromStock(lb.outfit,'Đã mặc '+lb.name))closeModal()});
 document.querySelectorAll('[data-lb-rack]').forEach(b=>b.onclick=()=>{
  const lb=state.lookbook[Number(b.dataset.lbRack)];if(!lb)return;
  const ids=Fitting.wearing(lb.outfit).filter(id=>!isPersonal(byId(id)));
  if(state.customer){toast('Phục vụ khách hiện tại trước khi đổi giá treo.');return}
  if(state.phase==='closed'){toast('Mở ngày mới để sắp xếp giá treo.');return}
  if(!ids.length||ids.some(id=>!hasStock(id))){toast('Kho chưa đủ các món trong bộ này.');return}
  if(ids.length>maxDisplaySlots()){toast('Giá treo chỉ có '+maxDisplaySlots()+' chỗ, hãy nâng cấp thêm.');return}
  state.display=[...ids,...state.display.filter(id=>!ids.includes(id))].slice(0,maxDisplaySlots());
  picked=null;save();closeModal();setTab('shop');toast('Đã trưng bày "'+lb.name+'" lên giá!');
 });
 document.querySelectorAll('[data-lb-png]').forEach(b=>b.onclick=()=>{const lb=state.lookbook[Number(b.dataset.lbPng)];if(lb)downloadOutfitPng(lb.outfit,lb.name);});
 document.querySelectorAll('[data-lb-del]').forEach(b=>b.onclick=()=>{state.lookbook.splice(Number(b.dataset.lbDel),1);save();if(tab==='profile')renderProfile();else renderWardrobe();openLookbookModal()});
}
const WARDROBE_BG_KEY='an-nhien-wardrobe-bg';
const WARDROBE_BACKGROUNDS=[
 {id:'studio',name:'Studio kem',src:''},
 {id:'boutique',name:'Phòng Boutique',src:'Assets/fitting/bg_boutique.webp'},
 {id:'cafe',name:'Phố Café sáng',src:'Assets/fitting/bg_cafe.webp'},
 {id:'garden',name:'Vườn hoa Xuân',src:'Assets/fitting/bg_garden.webp'},
 {id:'beach',name:'Bãi biển Hè',src:'Assets/fitting/bg_beach.webp'},
 {id:'heritage',name:'Phố cổ Á Đông',src:'Assets/fitting/bg_heritage.webp'},
 {id:'gala',name:'Sảnh tiệc Gala',src:'Assets/fitting/bg_gala.webp'},
 {id:'bedroom',name:'Căn hộ ấm cúng',src:'Assets/fitting/bg_bedroom.webp'}
];
let wardBgOpen=false;
let currentWardBgId=(()=>{try{const s=localStorage.getItem(WARDROBE_BG_KEY);return WARDROBE_BACKGROUNDS.some(b=>b.id===s)?s:'boutique';}catch{return 'boutique';}})();
function getCurrentWardBg(){return WARDROBE_BACKGROUNDS.find(b=>b.id===currentWardBgId)||WARDROBE_BACKGROUNDS[0];}
function applyWardrobeBg(){
 const bg=getCurrentWardBg();
 const el=$('wardBgBackdrop');
 if(el){
  if(bg.src){
   el.style.backgroundImage='url("'+bg.src+'?v='+(window.APP_VERSION||'6.8.0')+'")';
   el.classList.add('is-active');
  }else{
   el.style.backgroundImage='';
   el.classList.remove('is-active');
  }
 }
 const sec=$('wardrobe');
 if(sec)sec.classList.toggle('is-bg-open',wardBgOpen);
 const btn=$('wardBgToggleBtn');
 if(btn)btn.classList.toggle('is-on',wardBgOpen);
 renderWardBgGrid();
}
function renderWardBgGrid(){
 const grid=$('wardBgGrid');
 if(!grid)return;
 const v='?v='+(window.APP_VERSION||'6.8.0');
 grid.innerHTML=WARDROBE_BACKGROUNDS.map(b=>
  '<button type="button" class="ward-bg-item'+(b.id===currentWardBgId?' active':'')+'" data-wbg="'+b.id+'">'+
   '<div class="ward-bg-thumb'+(b.src?'':' is-studio')+'"'+(b.src?' style="background-image:url('+b.src+v+')"':'')+'></div>'+
   '<span>'+b.name+'</span>'+
  '</button>'
 ).join('');
 grid.querySelectorAll('[data-wbg]').forEach(btn=>btn.onclick=()=>{
  currentWardBgId=btn.dataset.wbg;
  try{localStorage.setItem(WARDROBE_BG_KEY,currentWardBgId);}catch{}
  sfx('tap');
  applyWardrobeBg();
 });
}
if($('wardBgToggleBtn'))$('wardBgToggleBtn').onclick=()=>{
 wardBgOpen=!wardBgOpen;
 if(wardBgOpen&&wardWornOpen){wardWornOpen=false;if($('wardrobe'))$('wardrobe').classList.remove('is-worn-open');}
 sfx('tap');
 applyWardrobeBg();
};
if($('wardBgCloseBtn'))$('wardBgCloseBtn').onclick=()=>{wardBgOpen=false;sfx('tap');applyWardrobeBg();};
async function downloadOutfitPng(outfit,label='an-nhien-look'){
 try{
  const tmp=document.createElement('canvas');tmp.width=768;tmp.height=2048;
  await Fitting.draw(tmp,Fitting.normalize(outfit));
  const out=document.createElement('canvas');out.width=1080;out.height=2160;
  const ctx=out.getContext('2d');
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  const bg=getCurrentWardBg();
  let drewBg=false;
  if(bg&&bg.src){
   try{
    const bi=await new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=bg.src+'?v='+(window.APP_VERSION||'6.8.0');});
    const sc=Math.max(out.width/bi.naturalWidth,out.height/bi.naturalHeight);
    const dw=bi.naturalWidth*sc,dh=bi.naturalHeight*sc;
    ctx.drawImage(bi,(out.width-dw)/2,out.height-dh,dw,dh);
    drewBg=true;
   }catch{}
  }
  if(!drewBg){
   const g=ctx.createLinearGradient(0,0,0,out.height);
   g.addColorStop(0,'#fffaf1');g.addColorStop(0.65,'#f4e5cc');g.addColorStop(1,'#e8d4b4');
   ctx.fillStyle=g;ctx.fillRect(0,0,out.width,out.height);
  }
  ctx.drawImage(tmp,Math.round((out.width-tmp.width)/2),48);
  ctx.fillStyle='rgba(255,244,225,0.72)';
  ctx.font='600 34px system-ui,sans-serif';
  ctx.textAlign='right';
  ctx.fillText(playerName()+' Boutique',out.width-48,out.height-44);
  const slug=normText(label).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'bo-phoi';
  const a=document.createElement('a');
  a.href=out.toDataURL('image/png');
  a.download='an-nhien-'+slug+'.png';
  a.click();
  sfx('buy');
  toast('Đã tải xuống ảnh PNG trang phục.');
 }catch{
  sfx('error');
  toast('Không thể xuất ảnh PNG lúc này.');
 }
}
function getCollections(){
 ensureExtraState(state);
 const u=new Set(state.unlocked);
 const mk=(id,title,list,tiers)=>({id,title,total:list.length,owned:list.filter(p=>u.has(p.id)).length,tiers});
 return [
  mk('col_fest','Trang phục Lễ hội',sellableItems.filter(p=>p.festival),[{id:'col_fest_3',need:3,cash:250,rep:3},{id:'col_fest_6',need:6,cash:600,rep:8}]),
  mk('col_xuan','Bộ sưu tập Mùa Xuân',sellableItems.filter(p=>p.season==='Xuân'),[{id:'col_xuan_15',need:15,cash:220,rep:3},{id:'col_xuan_35',need:35,cash:500,rep:6}]),
  mk('col_ha','Bộ sưu tập Mùa Hạ',sellableItems.filter(p=>p.season==='Hạ'),[{id:'col_ha_15',need:15,cash:220,rep:3},{id:'col_ha_35',need:35,cash:500,rep:6}]),
  mk('col_thu','Bộ sưu tập Mùa Thu',sellableItems.filter(p=>p.season==='Thu'),[{id:'col_thu_15',need:15,cash:220,rep:3},{id:'col_thu_35',need:35,cash:500,rep:6}]),
  mk('col_dong','Bộ sưu tập Mùa Đông',sellableItems.filter(p=>p.season==='Đông'),[{id:'col_dong_15',need:15,cash:220,rep:3},{id:'col_dong_35',need:35,cash:500,rep:6}]),
  mk('col_all','Toàn bộ tủ đồ Boutique',sellableItems,[{id:'col_all_50',need:50,cash:400,rep:5},{id:'col_all_120',need:120,cash:900,rep:12},{id:'col_all_200',need:200,cash:1800,rep:25}])
 ];
}
function openCollectionModal(){
 const cols=getCollections(),claimed=new Set(state.claimedCollections||[]);
 const totalPct=Math.round((state.unlocked.length/Math.max(1,sellableItems.length))*100);
 modal('Bộ sưu tập ('+state.unlocked.length+'/'+sellableItems.length+' mẫu · '+totalPct+'%)',
  '<p class="muted">Mỗi mẫu bạn từng nhập kho hoặc sở hữu đều được ghi nhận vào Bộ sưu tập.</p>'+
  '<div class="collection-list">'+cols.map(c=>{
   const pct=Math.min(100,Math.round((c.owned/Math.max(1,c.total))*100));
   const tierBtns=c.tiers.map(t=>{
    const done=claimed.has(t.id),can=!done&&c.owned>=t.need;
    return '<button type="button" class="'+(can?'primary':'soft')+' col-tier-btn" data-claim-col="'+t.id+'" data-cash="'+t.cash+'" data-rep="'+t.rep+'" '+(!can?'disabled':'')+'>'+(done?'Đã nhận ('+t.need+')':can?'Nhận '+fmt(t.cash)+' + '+t.rep+' DT':'Mốc '+t.need+' ('+fmt(t.cash)+')')+'</button>';
   }).join('');
   return '<div class="col-card"><div class="col-head"><b>'+c.title+'</b><span>'+c.owned+'/'+c.total+' ('+pct+'%)</span></div><div class="col-bar"><i style="width:'+pct+'%"></i></div><div class="col-tiers">'+tierBtns+'</div></div>';
  }).join('')+'</div>'
 );
 document.querySelectorAll('[data-claim-col]').forEach(b=>b.onclick=()=>{
  const cid=b.dataset.claimCol,cash=Number(b.dataset.cash),rep=Number(b.dataset.rep);
  if(state.claimedCollections.includes(cid))return;
  state.claimedCollections.push(cid);
  state.cash+=cash;state.rep+=rep;
  save();render();openCollectionModal();
  sfx('levelUp');popCash('+'+fmt(cash));
  toast('Đã nhận thưởng Bộ sưu tập: +'+fmt(cash)+' và +'+rep+' danh tiếng.');
 });
}
function offSeasonClearanceModal(){
 const curS=curSeason().id;
 const wornSet=new Set(outfitIds());
 const list=sellableItems.filter(p=>p.season&&p.season!==curS&&!p.festival&&(state.stock[p.id]||0)>0&&!wornSet.has(p.id));
 if(!list.length){toast('Không có hàng tồn trái mùa '+curS+' để xả kho.');return}
 const totalQty=list.reduce((a,p)=>a+(state.stock[p.id]||0),0);
 const totalVal=list.reduce((a,p)=>a+Math.max(1,Math.round(state.prices[p.id]*0.65))*(state.stock[p.id]||0),0);
 modal('Xả kho đồ trái mùa ('+curS+')',
  '<p>Thanh lý nhanh toàn bộ hàng tồn không thuộc <b>Mùa '+curS+'</b> (giữ lại đồ lễ hội và đồ đang mặc) với giá xả kho -35%.</p>'+
  '<div class="restock-list">'+list.slice(0,12).map(p=>'<div class="restock-row"><img loading="lazy" decoding="async" src="'+asset(p.id)+'" alt=""><div><b>'+p.name+'</b><small>Mùa '+p.season+' · Tồn '+state.stock[p.id]+' món · Thu '+fmt(Math.max(1,Math.round(state.prices[p.id]*0.65))*state.stock[p.id])+'</small></div></div>').join('')+(list.length>12?'<p class="muted">...và '+(list.length-12)+' mẫu trái mùa khác.</p>':'')+'</div>'+
  '<p class="restock-total">Tổng thanh lý: <b>'+totalQty+' món</b> ('+list.length+' mẫu) · Thu về: <b>'+fmt(totalVal)+'</b></p>'+
  '<div class="form-buttons"><button class="secondary" id="cancelOffSeason">Hủy</button><button class="primary" id="confirmOffSeason">Xả kho ngay</button></div>'
 );
 $('cancelOffSeason').onclick=closeModal;
 $('confirmOffSeason').onclick=()=>{
  let costSum=0;
  list.forEach(p=>{
   const q=state.stock[p.id]||0;
   costSum+=itemCost(p)*q;
   state.stock[p.id]=0;
   state.display=state.display.filter(id=>id!==p.id);
  });
  state.cash+=totalVal;
  recordSaleToLedger(totalVal,costSum,totalQty);
  save();closeModal();render();sfx('cash');popCash('+'+fmt(totalVal));
  toast('Đã xả kho '+totalQty+' món trái mùa, thu về '+fmt(totalVal)+'.');
 };
}
if($('openLookbook'))$('openLookbook').onclick=openLookbookModal;
if($('openCollection'))$('openCollection').onclick=openCollectionModal;
if($('downloadOutfitBtn'))$('downloadOutfitBtn').onclick=()=>downloadOutfitPng(state.outfit,'ngay-'+state.day);

$('zoomLook').onclick=()=>{modal('Xem trang phục','<div class="zoom-stage"><canvas id="zoomCanvas" width="768" height="2048" aria-label="Trang phục đang mặc"></canvas></div><div class="form-buttons" style="margin-top:10px"><button class="primary" id="zoomDownloadPng">Tải ảnh PNG</button></div>');Fitting.draw($('zoomCanvas'),state.outfit).catch(()=>toast('Không tải được ảnh thử đồ'));if($('zoomDownloadPng'))$('zoomDownloadPng').onclick=()=>downloadOutfitPng(state.outfit,'ngay-'+state.day)};
$('rackLook').onclick=()=>{
 const ids=outfitIds().filter(id=>!isPersonal(byId(id)));if(!ids.length||ids.length>maxDisplaySlots()||state.phase==='closed'||state.customer||ids.some(id=>!hasStock(id)))return;
 const next=[...ids,...state.display.filter(id=>!ids.includes(id))].slice(0,maxDisplaySlots());
 const removed=state.display.filter(id=>!next.includes(id));
 modal('Trưng bày bộ đang mặc?', '<p>Đưa '+ids.map(id=>byId(id).name).join(', ')+' lên giá bán.</p>'+(removed.length?'<p>Chuyển khỏi giá: '+removed.map(id=>byId(id).name).join(', ')+'. Hàng vẫn nằm trong kho.</p>':'')+'<div class="form-buttons"><button id="cancelLook" class="secondary">Hủy</button><button id="confirmLook" class="primary">Trưng bày</button></div>');
 $('cancelLook').onclick=closeModal;$('confirmLook').onclick=()=>{if(ids.length>maxDisplaySlots()||state.customer||state.phase==='closed'||ids.some(id=>!hasStock(id))){closeModal();return}if(window.IsoShop&&window.IsoShop.addItemToAnyRack){for(const id of ids){if(!state.display.includes(id))window.IsoShop.addItemToAnyRack(id);}window.IsoShop.ensureRackStorage(true);}else{state.display=next;}picked=null;save();closeModal();setTab('shop');toast('Đã đưa bộ đồ lên giá')};
};
function renderDecor(){
 ensureDecorState(state);
 const db=decorBonus();
 $('decorCash').textContent=fmt(state.cash);
 const bg=lvl().bg||'Assets/shop.webp';
 if(!$('decorSceneImg').getAttribute('src').endsWith(bg))$('decorSceneImg').src=bg;
 $('decorLayoutLabel').textContent=decorById(state.decor.layout)?.name||'Khu trưng bày';
 renderDecorLayer($('decorSceneLayer'));
 renderOwnerInScene($('decorSceneOwner'),false);
 const coords=getRackPos(state.display.length);
 $('decorSceneRack').innerHTML=state.display.map((id,i)=>{const p=byId(id),pos=coords[i]||[45+i*5,38];return hasStock(id)?'<div class="hanging" style="left:'+pos[0]+'%;top:'+pos[1]+'%"><img src="'+asset(id)+'" alt="'+(p?.name||'')+'"></div>':''}).join('');
 if(decorTab==='mannequin')decorTab='sign';
 const ob=ownerStyleBonus();
 $('decorBonuses').innerHTML='<div class="decor-bonus-card"><small>Ngân sách khách</small><b>+'+Math.round((db.budget+ob.budget)*100)+'%</b></div><div class="decor-bonus-card"><small>Khách thêm/ca</small><b>+'+(db.visitors+ob.visitors)+' khách</b></div><div class="decor-bonus-card"><small>Chủ tiệm làm mẫu</small><b>'+ob.style+(ob.budget>0?' · +'+Math.round(ob.budget*100)+'%':'')+'</b></div>';
 const subTabs=[['sign','Biển hiệu & Neon'],['decor','Vật liệu trang trí'],['layout','Khu trưng bày'],['upgrade','Nâng cấp tiệm']];
 $('decorSubTabs').innerHTML=subTabs.map(([k,label])=>'<button class="'+(decorTab===k?'active':'')+'" data-dtab="'+k+'">'+label+'</button>').join('');
 $('decorSubTabs').querySelectorAll('[data-dtab]').forEach(b=>b.onclick=()=>{decorTab=b.dataset.dtab;renderDecor()});
 const panel=$('decorPanel');
 if(decorTab==='sign'){
  const escAttr=t=>String(t||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const signs=decorCatalog.filter(d=>d.slot==='sign');
  const curSignName=sanitizeName(state.signText)||playerName();
  panel.innerHTML='<div class="sign-customizer"><div class="sign-custom-fields"><label><small>Tên biển hiệu (tối đa '+MAX_PLAYER_NAME+' ký tự · để trống sẽ theo tên nhân vật)</small><input id="signTextIn" type="text" maxlength="'+MAX_PLAYER_NAME+'" placeholder="'+escAttr(playerName())+'" value="'+escAttr(state.signText)+'"></label><label><small>Dòng phụ (để trống sẽ tự đổi theo cấp shop)</small><input id="signSubIn" type="text" maxlength="28" placeholder="THỜI TRANG • '+escAttr(lvl().name.toUpperCase())+'" value="'+escAttr(state.signSub)+'"></label></div><div class="sign-custom-actions"><button class="soft" id="saveSignText">Lưu chữ biển</button><button class="textbtn" id="resetSignText">Theo tên nhân vật</button></div></div><div class="decor-grid">'+signs.map(d=>{
   const owned=state.decorOwned.includes(d.id),active=state.decor.sign===d.id;
   const swCls=d.id.replace(/_/g,'-');
   return '<article class="decor-card '+(active?'active':'')+'"><div class="decor-card-head"><small>Biển hiệu</small><span class="decor-tag '+(active?'on':'')+'">'+(active?'Đang dùng':owned?'Đã sở hữu':fmt(d.price))+'</span></div><div class="sign-swatch '+swCls+'">✦ '+escAttr(curSignName)+' ✦</div><h3>'+d.name+'</h3><p>'+d.desc+'</p><button class="'+(active?'secondary':owned?'soft':'primary')+'" data-dec="'+d.id+'" '+(active?'disabled':'')+'>'+(active?'Đang áp dụng':owned?'Áp dụng':'Mua · '+fmt(d.price))+'</button></article>';
  }).join('')+'</div>';
  $('saveSignText').onclick=()=>{state.signText=sanitizeName($('signTextIn').value);state.signSub=$('signSubIn').value.trim().slice(0,28);save();render();toast('Đã cập nhật chữ trên biển hiệu!')};
  $('resetSignText').onclick=()=>{state.signText='';state.signSub='';save();render();toast('Đã đặt lại chữ biển mặc định theo cấp shop')};
  panel.querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>buyOrApplyDecor(b.dataset.dec));
  return;
 }
 if(decorTab==='decor'){
  const slotNames={lighting:'Ánh sáng',backdrop:'Phông nền',prop:'Tiểu cảnh'};
  const matFilters=[['all','Tất cả'],['lighting','Ánh sáng'],['backdrop','Phông nền'],['prop','Tiểu cảnh']];
  const list=decorCatalog.filter(d=>d.slot!=='layout'&&d.slot!=='sign'&&(decorMatFilter==='all'||d.slot===decorMatFilter));
  panel.innerHTML='<div class="decor-filter-bar">'+matFilters.map(([k,lb])=>'<button class="soft '+(decorMatFilter===k?'active':'')+'" data-mf="'+k+'">'+lb+'</button>').join('')+'</div><div class="decor-grid">'+list.map(d=>{
   const owned=state.decorOwned.includes(d.id),active=state.decor[d.slot]===d.id;
   return '<article class="decor-card '+(active?'active':'')+'"><div class="decor-card-head"><small>'+slotNames[d.slot]+'</small><span class="decor-tag '+(active?'on':'')+'">'+(active?'Đang dùng':owned?'Đã sở hữu':fmt(d.price))+'</span></div><h3>'+d.name+'</h3><p>'+d.desc+'</p><button class="'+(active?'secondary':owned?'soft':'primary')+'" data-dec="'+d.id+'" '+(active?'disabled':'')+'>'+(active?'Đang áp dụng':owned?'Áp dụng':'Mua · '+fmt(d.price))+'</button></article>';
  }).join('')+'</div>';
  panel.querySelectorAll('[data-mf]').forEach(b=>b.onclick=()=>{decorMatFilter=b.dataset.mf;renderDecor()});
  panel.querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>buyOrApplyDecor(b.dataset.dec));
  return;
 }
 if(decorTab==='upgrade'){
  panel.innerHTML='<div id="decorUpgradesWrap" class="upgrades"></div>';
  renderUpgrade($('decorUpgradesWrap'));
  return;
 }
 // layout tab: Khu trưng bày
 const layouts=decorCatalog.filter(d=>d.slot==='layout');
 panel.innerHTML='<div class="decor-grid">'+layouts.map(d=>{
  const owned=state.decorOwned.includes(d.id),active=state.decor.layout===d.id;
  return '<article class="decor-card '+(active?'active':'')+'"><div class="decor-card-head"><small>Bố cục trưng bày</small><span class="decor-tag '+(active?'on':'')+'">'+(active?'Đang dùng':owned?'Đã sở hữu':fmt(d.price))+'</span></div><h3>'+d.name+'</h3><p>'+d.desc+'</p><button class="'+(active?'secondary':owned?'soft':'primary')+'" data-dec="'+d.id+'" '+(active?'disabled':'')+'>'+(active?'Đang áp dụng':owned?'Chọn bố cục':'Mua · '+fmt(d.price))+'</button></article>';
 }).join('')+'</div><div class="display-designer-list"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:13px">Thứ tự vị trí trên giá ('+state.display.length+'/'+maxDisplaySlots()+')</b><button class="textbtn" id="openRackFromDecor">Đổi mẫu treo</button></div>'+state.display.map((id,i)=>{
  const p=byId(id);
  return '<div class="slot-row"><span class="slot-idx">'+(i+1)+'</span><img class="slot-thumb" src="'+asset(id)+'" alt=""><div class="slot-info"><b>'+p.name+'</b><small>'+p.style+' · '+fmt(state.prices[id])+' · Kho '+state.stock[id]+'</small></div><div class="slot-btns"><button class="soft" data-mv-l="'+i+'" '+(i===0?'disabled':'')+'>←</button><button class="soft" data-mv-r="'+i+'" '+(i===state.display.length-1?'disabled':'')+'>→</button></div></div>';
 }).join('')+'</div>';
 panel.querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>buyOrApplyDecor(b.dataset.dec));
 if($('openRackFromDecor'))$('openRackFromDecor').onclick=editRack;
 panel.querySelectorAll('[data-mv-l]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.mvL);if(i>0){[state.display[i-1],state.display[i]]=[state.display[i],state.display[i-1]];save();renderDecor()}});
 panel.querySelectorAll('[data-mv-r]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.mvR);if(i<state.display.length-1){[state.display[i],state.display[i+1]]=[state.display[i+1],state.display[i]];save();renderDecor()}});
}
function buyOrApplyDecor(id){
 const d=decorById(id);if(!d)return;
 ensureDecorState(state);
 if(!state.decorOwned.includes(id)){
  const reserve=shopRent();
  if(d.price>state.cash-reserve){toast('Không đủ vốn (cần giữ '+fmt(reserve)+' tiền phí mặt bằng).');return}
  state.cash-=d.price;state.spent+=d.price;state.decorOwned.push(id);
  sfx('buy');toast('Đã mua và áp dụng '+d.name+'!');
 }else{
  toast('Đã áp dụng '+d.name);
 }
 state.decor[d.slot]=id;
 save();render();
}



// ===== v4.0.0 (PHA 4): STUDIO LOOKBOOK, CUỘC THI PHỐI ĐỒ & TIỆM TÓC LÀM ĐẸP =====
const STUDIO_BACKDROPS=[
 {id:'sunset',name:'Ánh nắng Hoàng hôn',style:'Nữ tính',season:'Hạ',bg:'linear-gradient(160deg,#5b2c2a 0%,#c46c44 52%,#f4c784 100%)'},
 {id:'paris',name:'Phố cổ Paris',style:'Thanh lịch',season:'Thu',bg:'linear-gradient(160deg,#2a1e24 0%,#634740 50%,#d9bfa3 100%)'},
 {id:'neon',name:'Neon Streetstyle',style:'Đường phố',season:'Đông',bg:'linear-gradient(160deg,#16132b 0%,#4e2466 52%,#2a7886 100%)'},
 {id:'garden',name:'Vườn hoa Ban mai',style:'Cơ bản',season:'Xuân',bg:'linear-gradient(160deg,#23382c 0%,#588267 52%,#e9d8be 100%)'}
];
const STUDIO_FRAMES=[
 {id:'editorial',name:'Bìa Tạp chí Editorial',tag:'AN NHIÊN MAGAZINE'},
 {id:'lookbook',name:'Lookbook Toàn thân',tag:'NEW COLLECTION'},
 {id:'vip',name:'Chiến dịch VIP',tag:'LIMITED EDITION'}
];
const CONTEST_THEMES=[
 {id:'gala_gold',name:'Đêm Dạ Hội Hoàng Kim',want:'Đầm sang trọng / phong cách Thanh lịch / hàng cao cấp',styles:['Thanh lịch','Nữ tính'],types:['Đầm','Túi xách'],lux:true},
 {id:'summer_muse',name:'Nàng Thơ Mùa Hè',want:'Phong cách Nữ tính / Váy hoặc Đầm / đồ mùa Hạ',styles:['Nữ tính'],types:['Váy','Đầm'],season:'Hạ'},
 {id:'boss_lady',name:'Phong Thái Nữ Doanh Nhân',want:'Phong cách Thanh lịch / Áo khoác / Túi xách',styles:['Thanh lịch'],types:['Áo khoác','Túi xách','Quần','Đồ công sở']},
 {id:'street_color',name:'Sắc Màu Đường Phố',want:'Phong cách Đường phố / Quần hoặc Áo năng động / Giày',styles:['Đường phố'],types:['Quần','Giày','Áo']},
 {id:'heritage_fest',name:'Tinh Hoa Lễ Hội Việt',want:'Trang phục Lễ hội hoặc Đầm cao cấp Nữ tính',styles:['Nữ tính','Thanh lịch'],types:['Việt phục','Lễ hội','Quốc phục','Đầm'],fest:true}
];
function ensurePhase4State(s=state){
 if(!Array.isArray(s.lookbookAlbum))s.lookbookAlbum=[];
 if(!Number.isFinite(s.contestWins))s.contestWins=0;
}
function scoreStudioLook(backdropId){
 const o=Fitting.normalize(state.outfit);
 const ids=Fitting.wearing(o).filter(id=>!isPersonal(byId(id)));
 const worn=ids.map(byId).filter(Boolean);
 const bd=STUDIO_BACKDROPS.find(x=>x.id===backdropId)||STUDIO_BACKDROPS[0];
 const st=outfitStyle(o)||'Cơ bản';
 let sc=52;
 if(ids.length>=3)sc+=12;
 if(ids.length>=4)sc+=6;
 if(st===bd.style||worn.some(x=>x.style===bd.style))sc+=14;
 if(worn.some(x=>x.season===bd.season||isSeasonItem(x)))sc+=8;
 if(worn.some(x=>isTrendItem(x)))sc+=8;
 if(worn.some(x=>(x.cost||0)>=225||x.festival))sc+=6;
 return Math.min(100,sc);
}
function openStudioModal(initialTab='shoot'){
 ensurePhase4State(state);
 const L=ensureCityNpcState(state);
 let selBg=STUDIO_BACKDROPS[0].id,selFr=STUDIO_FRAMES[0].id,studioTab=initialTab==='album'?'album':'shoot';
 function drawStudio(){
  const bd=STUDIO_BACKDROPS.find(x=>x.id===selBg)||STUDIO_BACKDROPS[0];
  const fr=STUDIO_FRAMES.find(x=>x.id===selFr)||STUDIO_FRAMES[0];
  const estScore=scoreStudioLook(selBg);
  const used=!!L.cityUsedToday.studio;
  const canDo=state.phase!=='open'&&!(state.phase==='closed'&&(state.shopMinutes||0)>=DAY_END_MIN);
  const body=
   '<div class="p4-tabs"><button type="button" class="'+(studioTab==='shoot'?'active':'')+'" data-stab="shoot">Chụp Lookbook mới</button><button type="button" class="'+(studioTab==='album'?'active':'')+'" data-stab="album">Album đã chụp ('+state.lookbookAlbum.length+'/12)</button></div>'+
   (studioTab==='shoot'
    ?'<div class="p4-studio-grid">'+
      '<div class="p4-stage" style="background:'+bd.bg+'">'+
       '<span class="p4-frame-tag">'+fr.tag+'</span>'+
       '<canvas id="p4StudioCanvas" width="360" height="520"></canvas>'+
       '<div class="p4-stage-foot"><b>'+bd.name+'</b><span>Dự kiến: '+estScore+'/100đ</span></div>'+
      '</div>'+
      '<div class="p4-controls">'+
       '<label>1. Chọn phông nền (hợp gu sẽ cộng điểm):</label>'+
       '<div class="p4-chips">'+STUDIO_BACKDROPS.map(b=>'<button type="button" class="'+(selBg===b.id?'active':'')+'" data-sbg="'+b.id+'">'+b.name+' <small>('+b.style+')</small></button>').join('')+'</div>'+
       '<label>2. Chọn khung ấn phẩm:</label>'+
       '<div class="p4-chips">'+STUDIO_FRAMES.map(f=>'<button type="button" class="'+(selFr===f.id?'active':'')+'" data-sfr="'+f.id+'">'+f.name+'</button>').join('')+'</div>'+
       '<div class="world-tip-banner">Điểm ≥ 85: thưởng thêm hợp đồng quảng cáo +180.000đ & +4 khách ngày mai!</div>'+
       '<div class="p4-btns">'+
        '<button type="button" class="primary" id="p4ShootBtn" '+(used||!canDo?'disabled':'')+'>'+(used?'Đã chụp Lookbook hôm nay':!canDo?'Đóng tiệm trước khi vào Studio':'Chụp & Quảng bá (120.000đ · 20 NL)')+'</button>'+
        '<button type="button" class="soft" id="p4GoWard">Đổi trang phục</button>'+
       '</div>'+
      '</div>'+
     '</div>'
    :'<div class="p4-album-grid">'+(state.lookbookAlbum.length
      ?state.lookbookAlbum.map((ab,idx)=>{
        const bObj=STUDIO_BACKDROPS.find(x=>x.id===ab.bg)||STUDIO_BACKDROPS[0];
        return '<div class="p4-album-card"><div class="p4-album-stage" style="background:'+bObj.bg+'"><span class="p4-frame-tag">'+ab.tag+'</span><canvas data-abcv="'+idx+'" width="220" height="320"></canvas></div><div class="p4-album-meta"><b>'+ab.title+'</b><small>Ngày '+ab.day+' · '+ab.score+'/100đ · '+bObj.name+'</small></div></div>';
       }).join('')
      :'<div class="world-locked-note">Album chưa có tấm nào. Hãy chụp bộ ảnh Lookbook đầu tiên để quảng bá An Nhiên Boutique!</div>')+'</div>'
   );
  modal('Studio Chụp Ảnh Lookbook',body);
  if(studioTab==='shoot'){
   const cv=$('p4StudioCanvas');
   if(cv)Fitting.draw(cv,Fitting.normalize(state.outfit)).catch(()=>{});
  }else{
   document.querySelectorAll('[data-abcv]').forEach(cv=>{
    const ab=state.lookbookAlbum[Number(cv.dataset.abcv)];
    if(ab&&ab.outfit)Fitting.draw(cv,Fitting.normalize(ab.outfit)).catch(()=>{});
   });
  }
  document.querySelectorAll('[data-stab]').forEach(b=>b.onclick=()=>{studioTab=b.dataset.stab;sfx('tap');drawStudio();});
  document.querySelectorAll('[data-sbg]').forEach(b=>b.onclick=()=>{selBg=b.dataset.sbg;sfx('tap');drawStudio();});
  document.querySelectorAll('[data-sfr]').forEach(b=>b.onclick=()=>{selFr=b.dataset.sfr;sfx('tap');drawStudio();});
  if($('p4GoWard'))$('p4GoWard').onclick=()=>{closeModal();setTab('wardrobe');};
  if($('p4ShootBtn'))$('p4ShootBtn').onclick=()=>{
   if(L.cityUsedToday.studio||!canDo)return;
   const reserve=shopRent();
   if(120>state.cash-reserve){sfx('error');toast('Không đủ tiền chụp (cần giữ '+fmt(reserve)+' phí mặt bằng).');return;}
   if(L.energy<20){sfx('error');toast('Cần ít nhất 20 NL để chụp Lookbook.');return;}
   state.cash-=120;state.spent+=120;L.energy=Math.max(0,L.energy-20);L.cityUsedToday.studio=true;
   const sc=scoreStudioLook(selBg);
   const visAdd=sc>=85?4:sc>=70?3:2;
   const repAdd=sc>=85?6:sc>=70?4:3;
   const xpAdd=sc>=85?32:22;
   const adPay=sc>=85?180:0;
   if(adPay){state.cash+=adPay;state.revenue+=adPay;}
   state.rep+=repAdd;addSkillXp(xpAdd);
   state.nextDayBonusVisitors=(state.nextDayBonusVisitors||0)+visAdd;
   state.lookbookAlbum.unshift({day:state.day,bg:selBg,tag:fr.tag,score:sc,title:fr.name+' #Ngày '+state.day,outfit:Fitting.normalize(state.outfit)});
   state.lookbookAlbum=state.lookbookAlbum.slice(0,12);
   advanceCityClock(60);sfx('levelUp');save();
   studioTab='album';drawStudio();render();
   toast('Chụp Lookbook đạt '+sc+'/100đ! +'+visAdd+' khách mai, +'+repAdd+' DT'+(adPay?' & +180.000đ hợp đồng QC':'')+'!');
  };
 }
 drawStudio();
}

function openFashionContestModal(){
 ensurePhase4State(state);
 const L=ensureCityNpcState(state);
 const theme=CONTEST_THEMES[(state.day||1)%CONTEST_THEMES.length];
 const o=Fitting.normalize(state.outfit);
 const ids=Fitting.wearing(o).filter(id=>!isPersonal(byId(id)));
 const worn=ids.map(byId).filter(Boolean);
 const st=outfitStyle(o)||'Cơ bản';
 const done=!!L.contestDoneToday;
 const canDo=state.phase!=='open'&&!(state.phase==='closed'&&(state.shopMinutes||0)>=DAY_END_MIN);

 const body='<div class="p4-studio-grid">'+
  '<div class="p4-stage p4-runway">'+
   '<span class="p4-frame-tag">TUẦN LỄ THỜI TRANG · CÚP: '+state.contestWins+'</span>'+
   '<canvas id="p4ContestCanvas" width="360" height="520"></canvas>'+
   '<div class="p4-stage-foot"><b>'+theme.name+'</b><span>Phong cách: '+st+'</span></div>'+
  '</div>'+
  '<div class="p4-controls">'+
   '<div class="world-tip-banner"><b>Chủ đề hôm nay: '+theme.name+'</b><br>Tiêu chí: '+theme.want+'</div>'+
   '<p style="font-size:12.5px;color:#dfd0c2;margin:0">Ban giám khảo gồm <b>Minh Anh</b> (Thần thái), <b>Tú Linh</b> (Phối đồ & Chất liệu) và <b>Hoàng Nam</b> (Độ sang trọng) sẽ chấm trực tiếp bộ đồ bạn đang mặc.</p>'+
   '<div id="p4ContestResult"></div>'+
   '<div class="p4-btns">'+
    '<button type="button" class="primary" id="p4RunwayBtn" '+(done||!canDo?'disabled':'')+'>'+(done?'Đã dự thi hôm nay':!canDo?'Đóng tiệm trước khi dự thi':'Bước lên sàn diễn (150.000đ · 20 NL)')+'</button>'+
    '<button type="button" class="soft" id="p4ContestWard">Đổi đồ trước khi thi</button>'+
   '</div>'+
  '</div>'+
 '</div>';
 modal('Hội Trường Thời Trang · Cuộc Thi Phối Đồ',body);
 const cv=$('p4ContestCanvas');
 if(cv)Fitting.draw(cv,o).catch(()=>{});
 if($('p4ContestWard'))$('p4ContestWard').onclick=()=>{closeModal();setTab('wardrobe');};
 if($('p4RunwayBtn'))$('p4RunwayBtn').onclick=()=>{
  if(L.contestDoneToday||!canDo)return;
  const reserve=shopRent();
  if(150>state.cash-reserve){sfx('error');toast('Không đủ lệ phí dự thi (cần giữ '+fmt(reserve)+' phí mặt bằng).');return;}
  if(L.energy<20){sfx('error');toast('Cần ít nhất 20 NL để lên sàn diễn.');return;}
  state.cash-=150;state.spent+=150;L.energy=Math.max(0,L.energy-20);L.contestDoneToday=true;
  // 3-Judge scoring (each 5..10)
  const j1=Math.min(10,6+(ids.length>=3?2:0)+(L.salonGlowToday?1:0)+(L.mood>=75?1:0));
  const styleHit=theme.styles.includes(st)||worn.some(x=>theme.styles.includes(x.style));
  const typeHit=worn.some(x=>theme.types.includes(x.type));
  const j2=Math.min(10,5+(styleHit?3:1)+(typeHit?2:0));
  const luxHit=worn.some(x=>(x.cost||0)>=225||(theme.fest&&x.festival)||(theme.season&&x.season===theme.season));
  const j3=Math.min(10,5+(luxHit?3:1)+(worn.some(x=>isTrendItem(x))?2:1));
  const total=j1+j2+j3;
  let rank='Giải Khuyến Khích',prize=120,repAdd=3,visAdd=1;
  if(total>=26){rank='QUÁN QUÂN SÀN DIỄN';prize=550;repAdd=10;visAdd=3;state.contestWins=(state.contestWins||0)+1;}
  else if(total>=20){rank='Á QUÂN THỜI TRANG';prize=280;repAdd=6;visAdd=2;}
  state.cash+=prize;state.revenue+=prize;state.rep+=repAdd;addSkillXp(30);
  state.nextDayBonusVisitors=(state.nextDayBonusVisitors||0)+visAdd;
  advanceCityClock(90);sfx('levelUp');save();render();
  const resEl=$('p4ContestResult');
  if(resEl){
   resEl.innerHTML='<div class="p4-judge-box">'+
    '<div class="p4-rank-title">'+rank+' · '+total+'/30 điểm</div>'+
    '<div class="p4-judge-row"><span>Minh Anh (Thần thái)</span><b>'+j1+'/10</b></div>'+
    '<div class="p4-judge-row"><span>Tú Linh (Phối đồ & Chủ đề)</span><b>'+j2+'/10</b></div>'+
    '<div class="p4-judge-row"><span>Hoàng Nam (Độ sang trọng)</span><b>'+j3+'/10</b></div>'+
    '<small>Phần thưởng: +'+fmt(prize)+' · +'+repAdd+' Danh tiếng · +'+visAdd+' khách ngày mai!</small>'+
   '</div>';
  }
  const btn=$('p4RunwayBtn');if(btn){btn.disabled=true;btn.textContent='Đã hoàn thành phần thi hôm nay';}
  toast(rank+' ('+total+'/30đ)! Nhận +'+fmt(prize)+' & +'+repAdd+' Danh tiếng!');
 };
}

function openBeautySalonModal(){
 const L=ensureCityNpcState(state);
 const hairs=items.filter(x=>x.layer==='hair');
 const faces=items.filter(x=>x.layer==='face');
 const curO=Fitting.normalize(state.outfit);
 let pickHair=curO.hair||null;
 let pickFace=null;
 let salonTab='hair';

 function drawSalon(){
  const previewO=Object.assign({},Fitting.normalize(state.outfit),{hair:pickHair,face:pickFace});
  const list=salonTab==='hair'?hairs:faces;
  const activeId=salonTab==='hair'?pickHair:pickFace;
  const body='<div class="p4-studio-grid">'+
   '<div class="p4-stage p4-salon-mirror">'+
    '<span class="p4-frame-tag">GƯƠNG TIỆM LÀM ĐẸP</span>'+
    '<canvas id="p4SalonCanvas" width="360" height="520"></canvas>'+
    '<div class="p4-stage-foot"><b>'+(pickHair?(byId(pickHair)?.name||'Kiểu tóc'):'Tóc bob mặc định')+'</b><span>'+(pickFace?(byId(pickFace)?.name||'Trang điểm'):'Mặt mộc gốc')+'</span></div>'+
   '</div>'+
   '<div class="p4-controls">'+
    '<div class="p4-tabs"><button type="button" class="active" data-sltab="hair">Kiểu & Màu tóc ('+hairs.length+')</button></div>'+
    '<div class="p4-salon-list"><button type="button" class="p4-salon-item '+(!activeId?'active':'')+'" data-slpick=""><b>'+(salonTab==='hair'?'Tóc bob mặc định':'Mặt mộc gốc')+'</b><small>Mặc định</small></button>'+list.map(it=>'<button type="button" class="p4-salon-item '+(activeId===it.id?'active':'')+'" data-slpick="'+it.id+'"><b>'+it.name+'</b><small>'+(it.color||it.style||'')+'</small></button>').join('')+'</div>'+
    '<div class="world-tip-banner">'+(L.salonGlowToday?'Đang kích hoạt hiệu ứng Diện mạo rạng rỡ (+8% ngân sách khách hôm nay). Bạn vẫn có thể đổi tóc/makeup miễn phí trong hôm nay!':'Chốt diện mạo mới (60.000đ · 30 phút): +15 Tâm trạng, +2 DT & +8% ngân sách khách hôm nay.')+'</div>'+
    '<div class="p4-btns">'+
     '<button type="button" class="primary" id="p4SalonApply" '+(!L.salonGlowToday&&(state.phase==='open'||(state.phase==='closed'&&(state.shopMinutes||0)>=DAY_END_MIN))?'disabled':'')+'>'+(L.salonGlowToday?'Áp dụng diện mạo mới (Miễn phí hôm nay)':state.phase==='open'?'Đóng tiệm trước khi làm đẹp':(state.phase==='closed'&&(state.shopMinutes||0)>=DAY_END_MIN)?'Đã 24:00 · Về nhà nghỉ':'Làm đẹp & Chốt diện mạo (60.000đ · 30 phút)')+'</button>'+
    '</div>'+
   '</div>'+
  '</div>';
  modal('Tiệm Tóc & Làm Đẹp An Nhiên',body);
  const cv=$('p4SalonCanvas');
  if(cv)Fitting.draw(cv,previewO).catch(()=>{});
  document.querySelectorAll('[data-sltab]').forEach(b=>b.onclick=()=>{salonTab=b.dataset.sltab;sfx('tap');drawSalon();});
  document.querySelectorAll('[data-slpick]').forEach(b=>b.onclick=()=>{
   if(salonTab==='hair')pickHair=b.dataset.slpick||null;
   else pickFace=b.dataset.slpick||null;
   sfx('tap');drawSalon();
  });
  if($('p4SalonApply'))$('p4SalonApply').onclick=()=>{
   const canBook=state.phase!=='open'&&!(state.phase==='closed'&&(state.shopMinutes||0)>=DAY_END_MIN);
   if(!L.salonGlowToday&&!canBook)return;
   const fee=L.salonGlowToday?0:60;
   const reserve=shopRent();
   if(fee>0&&fee>state.cash-reserve){sfx('error');toast('Không đủ tiền làm đẹp (cần giữ '+fmt(reserve)+' phí mặt bằng).');return;}
   if(fee>0){state.cash-=fee;state.spent+=fee;L.mood=Math.min(100,L.mood+15);state.rep+=2;advanceCityClock(30);}
   L.salonGlowToday=true;
   state.outfit=Object.assign({},Fitting.normalize(state.outfit),{hair:pickHair,face:pickFace});
   sfx('heart');save();closeModal();render();
   toast(fee>0?'Diện mạo mới quá rạng rỡ! +15 TT, +2 DT & +8% ngân sách khách hôm nay.':'Đã cập nhật kiểu tóc và trang điểm mới!');
  };
 }
 drawSalon();
}

// ===== v6.4.0: 8 NHÂN VẬT THÀNH PHỐ (4 NỮ + 4 NAM) VỚI HỒ SƠ CÁ NHÂN & ẢNH BÁN THÂN TẢ THẬT =====
const CITY_NPCS=[
 {
  id:'minh_anh',name:'Minh Anh',gender:'female',age:24,job:'Người mẫu',favStyle:'Nữ tính',romanceable:false,
  portrait:'Assets/iso/chibi_cust1.webp',portraitReal:'Assets/portraits/minh_anh.webp',accent:'#e08aa4',
  personality:'Dịu dàng, tự tin, yêu cái đẹp',
  hobbies:['Chụp ảnh Lookbook','Chạy bộ sáng sớm','Sưu tầm đầm lụa'],
  favGifts:['Hoa tươi thiết kế','Nước hoa hương hoa nhài'],
  favPlace:'Studio chụp ảnh',
  bio:'Người mẫu lookbook chuyên nghiệp, gu thời trang ngọt ngào và luôn săn những mẫu đầm mới lạ.',
  schedule:{morning:'park',noon:'studio',afternoon:'studio',evening:'cafe',night:'resort'},
  perk:'Thân thiết ≥ 40: Thỉnh thoảng giới thiệu khách VIP ghé tiệm.',
  lines:{
   morning:'Sáng sớm mình hay chạy bộ ở công viên giữ dáng. Gặp bạn ở đây thật trùng hợp!',
   noon:'Buổi trưa ở Studio đèn sáng trưng, đang chuẩn bị chụp bộ sưu tập mới đó.',
   afternoon:'Chụp xong ca chiều là mình chỉ muốn kiếm một tiệm có đồ thật tinh tế để tự thưởng.',
   evening:'Tối ngồi quán cà phê góc phố thư giãn thích thật. Hôm nay tiệm bạn bán đắt không?',
   night:'Cuối ngày ra khu nghỉ dưỡng ven sông hóng gió là nạp pin nhanh nhất luôn.'
  },
  choices:[
   {label:'Khen thần thái và hỏi bí quyết tạo dáng Lookbook',rel:9,mood:6,xp:8,rep:1,reply:'Cảm ơn bạn! Bí quyết là cứ tự tin vào bộ đồ mình mặc thôi, hôm nào rảnh mình qua tiệm bạn chụp thử vài tấm nha.'},
   {label:'Mời Minh Anh hôm sau ghé An Nhiên Boutique xem mẫu mới',rel:7,mood:4,visitors:1,reply:'Chốt luôn! Ngày mai mình sẽ rủ thêm một bạn đồng nghiệp ghé tiệm bạn chọn đồ.'}
  ]
 },
 {
  id:'khanh_vy',name:'Khánh Vy',gender:'female',age:26,job:'Nhân viên văn phòng',favStyle:'Thanh lịch',romanceable:false,
  portrait:'Assets/iso/chibi_cust2.webp',portraitReal:'Assets/portraits/khanh_vy.webp',accent:'#7ba3cf',
  personality:'Chỉn chu, sắc sảo, thân thiện',
  hobbies:['Cà phê sáng','Đọc tạp chí kinh doanh','Đi dạo công viên'],
  favGifts:['Cà phê rang xay','Sổ tay da cao cấp'],
  favPlace:'Trung tâm thương mại',
  bio:'Nhân viên truyền thông bận rộn, chuộng đồ công sở thanh lịch dễ phối đi làm lẫn đi gặp khách.',
  schedule:{morning:'cafe',noon:'mall',afternoon:'mall',evening:'park',night:'home'},
  perk:'Thân thiết ≥ 40: Lan truyền đánh giá tốt giúp tăng Danh tiếng đều đặn.',
  lines:{
   morning:'Trước giờ vào công ty mình luôn ghé làm ly cà phê sữa đá cho tỉnh táo.',
   noon:'Giờ nghỉ trưa mình hay lượn TTTM xem có mẫu áo khoác hay túi nào hợp đi họp không.',
   afternoon:'Chiều họp xong mệt rã rời, chỉ muốn mua một bộ đồ thật đẹp cho bớt áp lực.',
   evening:'Tan làm ra công viên đi bộ vài vòng thấy nhẹ đầu hẳn ra.',
   night:'Tối muộn mình về nhà nghỉ sớm để mai đi làm.'
  },
  choices:[
   {label:'Tư vấn nhanh cách phối đồ công sở gọn mà sang',rel:9,mood:5,rep:2,xp:6,reply:'Hay quá! Nghe bạn tư vấn xong mình muốn sang tiệm bạn rinh luôn nguyên set đi làm tuần tới.'},
   {label:'Ngồi tán gẫu chuyện công sở cho Vy xả stress',rel:8,mood:10,reply:'Nói chuyện với bạn dễ chịu thật sự. Mình sẽ giới thiệu tiệm bạn vào nhóm chị em công ty!'}
  ]
 },
 {
  id:'bao_ngoc',name:'Bảo Ngọc',gender:'female',age:27,job:'Chủ quán cà phê',favStyle:'Cơ bản',romanceable:false,
  portrait:'Assets/iso/chibi_cust3.webp',portraitReal:'Assets/portraits/bao_ngoc.webp',accent:'#c99562',
  personality:'Ấm áp, tinh tế, chu đáo',
  hobbies:['Pha chế pour-over','Cắm hoa tươi','Nghe nhạc acoustic'],
  favGifts:['Trà thảo mộc cao cấp','Nến thơm gỗ ấm'],
  favPlace:'Quán cà phê góc phố',
  bio:'Chủ quán cà phê góc phố ấm cúng, quen rất nhiều khách trong khu và nắm tin thị trường rất nhanh.',
  schedule:{morning:'market',noon:'cafe',afternoon:'cafe',evening:'cafe',night:'cafe'},
  perk:'Thân thiết ≥ 40: Chia sẻ tin xu hướng và tặng thêm năng lượng khi ghé quán.',
  lines:{
   morning:'Sáng sớm mình ra khu chợ nhập hạt và hoa tươi cho quán, tiện thể xem phố xá nhộn nhịp.',
   noon:'Trưa nắng mà vào quán ngồi điều hòa nghe nhạc nhẹ là hết ý nha bạn.',
   afternoon:'Chiều nay khách bàn chuyện thời trang rôm rả lắm, toàn nhắc tên tiệm bạn đó.',
   evening:'Buổi tối quán lên đèn vàng ấm cúng nhất. Ngồi xuống mình pha cho ly đặc biệt!',
   night:'Quán sắp dọn dẹp đóng cửa rồi, hai đứa chủ tiệm ngồi tổng kết ngày chút không?'
  },
  choices:[
   {label:'Trao đổi kinh nghiệm giữ chân khách quen',rel:9,mood:6,energy:10,xp:8,reply:'Chuẩn luôn, khách nhớ nhất là sự tinh tế và thái độ chân thành. Tặng bạn ly trà mật ong lấy sức nè!'},
   {label:'Nhờ Bảo Ngọc đặt giúp tờ rơi An Nhiên Boutique tại quầy',rel:7,mood:4,rep:1,visitors:1,reply:'Chuyện nhỏ! Để mình đặt ngay góc quầy thu ngân, khách uống cà phê xong thế nào cũng tạt qua tiệm bạn.'}
  ]
 },
 {
  id:'tu_linh',name:'Tú Linh',gender:'female',age:25,job:'Nhà thiết kế',favStyle:'Nữ tính',romanceable:false,
  portrait:'Assets/iso/chibi_cust6.webp',portraitReal:'Assets/portraits/tu_linh.webp',accent:'#b98ad9',
  personality:'Sáng tạo, mộng mơ, cầu toàn',
  hobbies:['Phác thảo rập váy','Săn vải lụa và linen','Xem trình diễn thời trang'],
  favGifts:['Cuộn lụa tơ tằm','Bộ bút màu thiết kế'],
  favPlace:'Hội trường thời trang',
  bio:'Nhà thiết kế độc lập giàu cảm hứng, am hiểu chất liệu vải và thường xuyên xuất hiện ở xưởng may & hội trường.',
  schedule:{morning:'market',noon:'gala',afternoon:'gala',evening:'studio',night:'cafe'},
  perk:'Thân thiết ≥ 40: Tặng mẹo chọn vải & tăng XP tay nghề khi trò chuyện.',
  lines:{
   morning:'Mình hay đi chợ sớm chọn mấy cuộn vải lụa và linen mới về trước khi hết hàng đẹp.',
   noon:'Hội trường thời trang đang dựng sàn diễn, nhìn không khí mà rạo rực cảm hứng thiết kế.',
   afternoon:'Chiều nay mình vừa duyệt xong mẫu váy dạ hội mới, mệt nhưng cực kỳ đã!',
   evening:'Ghé qua Studio xem ánh đèn lên chất liệu vải có bị lóa không.',
   night:'Đêm ra quán cà phê phác thảo vài nét mới, đầu óc lúc này bay bổng nhất.'
  },
  choices:[
   {label:'Hỏi Tú Linh bí quyết nhận biết phom dáng và chất liệu đẹp',rel:9,mood:6,xp:14,reply:'Nhìn đường may vai và độ rủ của vải là biết ngay hàng xưởng kỹ hay hàng đại trà đó bạn.'},
   {label:'Mời Tú Linh hợp tác giới thiệu bộ sưu tập nhỏ tại tiệm',rel:8,mood:6,rep:2,visitors:1,reply:'Ý tưởng tuyệt vời! Mình sẽ ghé tiệm bạn xem không gian trưng bày sớm nhất.'}
  ]
 },
 {
  id:'thanh_phong',name:'Thanh Phong',gender:'male',age:27,job:'Nhiếp ảnh gia',favStyle:'Đường phố',romanceable:true,
  portrait:'Assets/iso/chibi_male_thanh_phong.webp',portraitReal:'Assets/portraits/thanh_phong.webp',accent:'#86b89a',
  personality:'Phóng khoáng, nghệ sĩ, chân thành',
  hobbies:['Chụp ảnh phim đường phố','Du lịch bụi','Uống cà phê đen'],
  favGifts:['Cuộn phim 35mm cổ điển','Cà phê cold brew'],
  favPlace:'Studio chụp ảnh',
  bio:'Nhiếp ảnh gia đường phố cá tính, chuyên chụp lookbook và luôn tìm những concept trang phục mới mẻ.',
  schedule:{morning:'park',noon:'studio',afternoon:'studio',evening:'park',night:'cafe'},
  perk:'Thân thiết ≥ 40: Chụp ảnh quảng bá giúp tăng mạnh lượt khách ghé tiệm.',
  lines:{
   morning:'Nắng sáng ở công viên xiên qua tán lá đẹp cực kỳ, đúng ánh sáng vàng để chụp phố!',
   noon:'Trong Studio đang chỉnh ánh sáng cho bộ ảnh streetstyle, bạn qua đúng lúc ghê.',
   afternoon:'Mình đang tìm một thương hiệu trẻ có gu để kết hợp chụp bộ lookbook miễn phí một góc.',
   evening:'Chiều muộn ánh đèn phố lên màu điện ảnh lắm, mình hay lang thang săn góc chụp.',
   night:'Tối ra quán cà phê ngồi chọn ảnh. Gặp bạn ở đây là có thêm ý tưởng rồi.'
  },
  choices:[
   {label:'Rủ Thanh Phong chụp vài tấm streetstyle cho bộ đồ bạn đang mặc',rel:9,mood:8,rep:2,visitors:1,reply:'Góc máy này ăn ảnh quá! Mình đăng lên trang cá nhân gắn thẻ An Nhiên Boutique luôn nha.'},
   {label:'Bàn về màu sắc và ánh sáng trưng bày cửa hàng',rel:8,mood:4,xp:10,reply:'Ánh sáng ấm kết hợp điểm nhấn vàng đồng sẽ làm vải lên màu sang hơn nhiều đó.'}
  ]
 },
 {
  id:'hoang_nam',name:'Hoàng Nam',gender:'male',age:30,job:'Chủ doanh nghiệp',favStyle:'Thanh lịch',romanceable:true,
  portrait:'Assets/iso/chibi_male_hoang_nam.webp',portraitReal:'Assets/portraits/hoang_nam.webp',accent:'#b58d58',
  personality:'Điềm đạm, bản lĩnh, lịch thiệp',
  hobbies:['Thưởng trà chiều','Đọc sách đầu tư','Ngắm sông về đêm'],
  favGifts:['Trà ô long thượng hạng','Khăn cài túi vest lụa'],
  favPlace:'Hội trường thời trang',
  bio:'Doanh nhân trẻ lịch thiệp, thường xuyên dự tiệc đối tác và sẵn sàng đầu tư nếu thấy tiềm năng.',
  schedule:{morning:'cafe',noon:'mall',afternoon:'mall',evening:'gala',night:'resort'},
  perk:'Thân thiết ≥ 40: Thỉnh thoảng tài trợ hoặc giới thiệu khách thượng lưu.',
  lines:{
   morning:'Buổi sáng uống cà phê đen đọc tin thị trường là thói quen khó bỏ của mình.',
   noon:'Mình đang khảo sát mặt bằng và các thương hiệu bán lẻ nổi bật ở trung tâm.',
   afternoon:'Một thương hiệu thời trang đi xa được nhờ bản sắc rõ ràng, tiệm bạn đang làm rất tốt.',
   evening:'Tối nay ở Hội trường thời trang có nhiều đối tác lớn, rất vui được gặp bạn ở đây.',
   night:'Sau một ngày dài gặp gỡ, ra khu nghỉ dưỡng ven sông yên tĩnh thế này mới thực sự thư giãn.'
  },
  choices:[
   {label:'Chia sẻ tầm nhìn mở rộng An Nhiên Boutique',rel:9,mood:5,rep:2,cash:90,reply:'Ấn tượng đấy! Mình đặt trước một phiếu quà tặng cho đối tác bên mình ủng hộ tiệm bạn.'},
   {label:'Hỏi góc nhìn kinh doanh và cách định giá hàng cao cấp',rel:8,mood:4,xp:12,reply:'Khách cao cấp không mua vì rẻ, họ mua vì cảm giác được thấu hiểu và sự chỉn chu từng chi tiết.'}
  ]
 },
 {
  id:'gia_huy',name:'Gia Huy',gender:'male',age:28,job:'Kiến trúc sư nội thất',favStyle:'Thanh lịch',romanceable:true,
  portrait:'Assets/iso/chibi_male_gia_huy.webp',portraitReal:'Assets/portraits/gia_huy.webp',accent:'#c49a6c',
  personality:'Tinh tế, trầm ấm, giàu thẩm mỹ',
  hobbies:['Vẽ phác thảo không gian','Sưu tầm đồ gốm thủ công','Nghe nhạc jazz'],
  favGifts:['Bình gốm men mộc','Đĩa than nhạc jazz'],
  favPlace:'Trung tâm thương mại',
  bio:'Kiến trúc sư nội thất trẻ theo đuổi phong cách ấm cúng tinh giản, thích ánh sáng tự nhiên và vật liệu gỗ mộc.',
  schedule:{morning:'cafe',noon:'mall',afternoon:'salon',evening:'park',night:'resort'},
  perk:'Thân thiết ≥ 40: Gợi ý bài trí cửa hàng giúp tăng ấn tượng khách VIP.',
  lines:{
   morning:'Sáng sớm ngồi bên cửa kính quán cà phê vẽ vài đường phối cảnh là khởi đầu lý tưởng nhất.',
   noon:'Mình đang ghé TTTM xem vài mẫu đèn và chất liệu gỗ mới cho dự án boutique tuần tới.',
   afternoon:'Không gian đẹp giống như một bộ trang phục vừa vặn vậy, khiến người bước vào thấy dễ chịu ngay.',
   evening:'Chiều mát dạo công viên ngắm nhịp sống chậm lại cũng cho mình nhiều cảm hứng thiết kế.',
   night:'Ánh đèn ven sông buổi tối rất dịu, hợp để thư giãn sau cả ngày chạy công trình.'
  },
  choices:[
   {label:'Nhờ Gia Huy góp ý cách phối ánh sáng và trưng bày cho tiệm',rel:9,mood:6,xp:10,rep:2,reply:'Tiệm bạn có gu rất ấm áp. Chỉ cần thêm điểm nhấn ánh sáng vàng ở kệ chính là nổi bật ngay!'},
   {label:'Trò chuyện về phong cách nội thất tối giản và sở thích gốm mộc',rel:8,mood:8,reply:'Hiếm khi gặp người cùng tần số thẩm mỹ như bạn. Hôm nào rảnh mình mời bạn đi xem triển lãm gốm nhé.'}
  ]
 },
 {
  id:'minh_khoi',name:'Minh Khôi',gender:'male',age:29,job:'Đầu bếp & Chủ nhà hàng',favStyle:'Cơ bản',romanceable:true,
  portrait:'Assets/iso/chibi_male_minh_khoi.webp',portraitReal:'Assets/portraits/minh_khoi.webp',accent:'#b87a56',
  personality:'Chân thành, ấm áp, hài hước',
  hobbies:['Sáng tạo thực đơn theo mùa','Đi chợ sớm chọn nguyên liệu','Chăm vườn thảo mộc'],
  favGifts:['Gia vị thảo mộc hiếm','Tạp dề vải linen'],
  favPlace:'Khu nghỉ dưỡng ven sông',
  bio:'Đầu bếp kiêm chủ nhà hàng ven sông nổi tiếng với các món ăn ấm vị nhà làm, tính tình cởi mở và luôn quan tâm người đối diện.',
  schedule:{morning:'market',noon:'cafe',afternoon:'park',evening:'resort',night:'resort'},
  perk:'Thân thiết ≥ 40: Tặng món ngon hồi phục năng lượng và tâm trạng mỗi khi gặp.',
  lines:{
   morning:'Đi chợ sớm chọn rau củ tươi nhất là niềm vui mỗi ngày của mình. Bạn cũng dậy sớm thế à?',
   noon:'Trưa nay mình tạt qua quán cà phê học thêm cách kết hợp hương vị cho món tráng miệng mới.',
   afternoon:'Chiều rảnh một chút ra công viên hít thở khí trời trước khi chuẩn bị bữa tối cho khách.',
   evening:'Nhà hàng ven sông buổi tối gió mát lắm, hôm nào làm việc mệt cứ ghé mình nấu món ngon đãi nha.',
   night:'Xong ca bếp đêm ngồi ngắm sông thật bình yên. Hôm nay tiệm bạn có chuyện gì vui không?'
  },
  choices:[
   {label:'Khen món ăn của Minh Khôi và hỏi bí quyết chọn nguyên liệu tươi',rel:9,mood:8,energy:12,reply:'Nghe bạn khen là hết mệt liền! Cầm tạm hộp bánh quy bơ mình mới nướng ăn lấy sức nha.'},
   {label:'Chia sẻ câu chuyện kinh doanh tiệm nhỏ với Minh Khôi',rel:8,mood:6,rep:1,visitors:1,reply:'Làm chủ tiệm vất vả thật nhưng nhìn khách vui là xứng đáng. Mình sẽ giới thiệu khách quen nhà hàng ghé tiệm bạn!'}
  ]
 }
];

function ensureCityNpcState(s=state){
 if(!s.cityNpcRel||typeof s.cityNpcRel!=='object')s.cityNpcRel={};
 if(!s.npcMemory||typeof s.npcMemory!=='object')s.npcMemory={};
 if(!Array.isArray(s.npcMet)){
  s.npcMet=['bao_ngoc','khanh_vy'];
  Object.keys(s.cityNpcRel).forEach(k=>{if((s.cityNpcRel[k]||0)>0&&!s.npcMet.includes(k))s.npcMet.push(k);});
 }
 const L=ensureCityLifeState(ensureLifeState(s));
 if(!Array.isArray(L.cityNpcTalked))L.cityNpcTalked=[];
 if(!Array.isArray(L.npcTextedToday))L.npcTextedToday=[];
 if(!Number.isFinite(L.cityEventsToday))L.cityEventsToday=0;
 if(!Array.isArray(L.cityEventsSeenToday))L.cityEventsSeenToday=[];
 return L;
}
function markNpcMet(npcId){
 if(!npcId)return;
 ensureCityNpcState(state);
 if(!state.npcMet.includes(npcId))state.npcMet.push(npcId);
}
function rememberNpcPurchase(npcName,itemId){
 if(!npcName||!itemId)return;
 ensureCityNpcState(state);
 const p=byId(itemId);
 if(!p)return;
 const mem=state.npcMemory[npcName]||{count:0,items:[]};
 mem.count=(mem.count||0)+1;
 mem.lastItemName=p.name;
 mem.lastDay=state.day;
 if(!Array.isArray(mem.items))mem.items=[];
 if(!mem.items.includes(p.name))mem.items.unshift(p.name);
 mem.items=mem.items.slice(0,5);
 state.npcMemory[npcName]=mem;
 const foundNpc=CITY_NPCS.find(x=>x.name===npcName);
 if(foundNpc)markNpcMet(foundNpc.id);
}
function getNpcCurrentLocation(npc,mins){
 const lp=getLifePeriod(mins);
 return (npc.schedule&&npc.schedule[lp.id])||'cafe';
}
function getNpcsAtLocation(locId,mins){
 return CITY_NPCS.filter(n=>getNpcCurrentLocation(n,mins)===locId);
}

// ===== v6.6.0 (GIAI ĐOẠN 3): TÌNH CẢM 6 CẤP, TẶNG QUÀ, HẸN HÒ & TỎ TÌNH =====
const ROMANCE_GIFTS=[
 {id:'gift_flower',name:'Bó hoa tươi thiết kế',cost:140,tags:['minh_anh','bao_ngoc'],desc:'Bó hoa tông kem hồng tinh tế, rất hợp người yêu cái đẹp.'},
 {id:'gift_coffee',name:'Cà phê rang xay & Cold Brew',cost:160,tags:['khanh_vy','thanh_phong','bao_ngoc'],desc:'Hạt rang thủ công hương đậm đà, tiếp năng lượng cả ngày.'},
 {id:'gift_oolong',name:'Trà ô long thượng hạng',cost:220,tags:['hoang_nam','bao_ngoc'],desc:'Hộp trà lá nguyên búp hương thanh tao, hợp thưởng trà chiều.'},
 {id:'gift_film35',name:'Cuộn phim 35mm cổ điển',cost:190,tags:['thanh_phong'],desc:'Phim màu tông điện ảnh mà nhiếp ảnh gia đường phố nào cũng mê.'},
 {id:'gift_ceramic',name:'Bình gốm men mộc thủ công',cost:260,tags:['gia_huy','tu_linh'],desc:'Tác phẩm gốm mộc tinh giản, làm sáng bừng góc làm việc.'},
 {id:'gift_vinyl',name:'Đĩa than nhạc Jazz cổ điển',cost:280,tags:['gia_huy','hoang_nam'],desc:'Giai điệu jazz trầm ấm cho những buổi tối thư giãn.'},
 {id:'gift_silk',name:'Cuộn lụa tơ tằm thượng hạng',cost:250,tags:['tu_linh','minh_anh'],desc:'Chất lụa mềm rủ tự nhiên, truyền cảm hứng cho mọi nhà thiết kế.'},
 {id:'gift_herbs',name:'Hộp gia vị thảo mộc & bánh bơ',cost:180,tags:['minh_khoi','khanh_vy'],desc:'Thảo mộc tuyển chọn kèm bánh quy bơ thơm lừng.'}
];
const ROMANCE_DATE_VENUES=[
 {id:'cafe',name:'Quán cà phê góc phố',cost:150,favIds:['gia_huy','hoang_nam'],desc:'Góc bàn cạnh cửa kính ngập nắng, nhâm nhi cà phê và chuyện trò riêng tư.',
  scene:'Ánh nắng chiều dịu dàng xuyên qua khung cửa kính quán cà phê, mùi hạt rang thơm nhẹ thoang thoảng giữa tiếng nhạc acoustic êm ái.',
  choices:[
   {label:'Chia sẻ ước mơ tương lai và lắng nghe câu chuyện của anh ấy',rel:14,mood:15,reply:'Lâu lắm rồi mình mới có thể nói chuyện thoải mái và chân thành đến vậy. Ở bên bạn luôn thấy bình yên lạ thường.'},
   {label:'Khen gu ăn mặc hôm nay và chụp chung một tấm ảnh kỷ niệm',rel:12,mood:17,reply:'Bạn tinh ý thật đấy! Gửi mình tấm ảnh đó nha, mình sẽ giữ làm kỷ niệm buổi hẹn hôm nay.'}
  ]
 },
 {id:'park',name:'Công viên hoàng hôn',cost:80,favIds:['thanh_phong','minh_khoi'],desc:'Tản bộ dưới hàng cây rợp bóng và đón làn gió mát cuối chiều.',
  scene:'Gió công viên thổi nhẹ qua những tán lá, ánh nắng cuối ngày nhuộm vàng cả lối đi dạo yên bình.',
  choices:[
   {label:'Đi chậm lại tận hưởng làn gió chiều và trêu đùa nhẹ nhàng',rel:13,mood:16,reply:'Nụ cười của bạn làm buổi chiều hôm nay đẹp hơn hẳn. Giá mà thời gian trôi chậm thêm một chút.'},
   {label:'Mua hai ly trà mát và ngồi ghế đá ngắm hoàng hôn',rel:14,mood:14,reply:'Chẳng cần nơi cầu kỳ, chỉ cần ngồi cạnh bạn thế này là đủ thấy trọn vẹn rồi.'}
  ]
 },
 {id:'studio',name:'Studio chụp ảnh đôi',cost:220,favIds:['thanh_phong','gia_huy'],desc:'Cùng lưu lại bộ ảnh nghệ thuật dưới ánh đèn studio ấm áp.',
  scene:'Không gian Studio lên ánh đèn vàng ấm, phông nền tối giản tôn lên vẻ rạng rỡ của cả hai trong từng khung hình.',
  choices:[
   {label:'Tự tin phối dáng ăn ý và nhìn thẳng vào ống kính cùng anh ấy',rel:15,mood:16,reply:'Khung hình này đẹp ngoài sức tưởng tượng luôn! Nhìn hai đứa đứng cạnh nhau hợp đến lạ.'},
   {label:'Ngại ngùng mỉm cười để anh ấy chủ động dẫn nhịp tạo dáng',rel:13,mood:18,reply:'Khoảnh khắc tự nhiên như vậy mới là đẹp nhất. Mình sẽ rửa tấm này lồng khung ngay.'}
  ]
 },
 {id:'resort',name:'Nhà hàng ven sông',cost:320,favIds:['hoang_nam','minh_khoi'],desc:'Bữa tối lãng mạn bên bờ sông lộng gió dưới ánh đèn vàng.',
  scene:'Mặt sông lấp lánh ánh đèn đêm, tiếng sóng vỗ khẽ bên bàn ăn bày trí tinh tế với ánh nến ấm áp.',
  choices:[
   {label:'Nâng ly chúc mừng những cột mốc mới và nhìn sâu vào mắt anh ấy',rel:16,mood:18,reply:'Gặp được bạn là điều tuyệt vời nhất với mình thời gian qua. Cảm ơn bạn vì buổi tối thật đáng nhớ.'},
   {label:'Tận hưởng món ngon và trò chuyện về những dự định sắp tới',rel:14,mood:16,reply:'Chỉ cần bạn thích, lần sau mình sẽ lại đặt đúng góc bàn đẹp nhất bên sông này cho hai đứa.'}
  ]
 }
];
const CONFESSION_SCENES={
 thanh_phong:{
  setup:'Dưới ánh đèn vàng ấm áp cuối chiều, Thanh Phong khẽ đặt chiếc máy ảnh xuống, ánh mắt chân thành nhìn thẳng về phía bạn.',
  speech:'Mình đã chụp hàng nghìn khung hình đẹp nhất thành phố này, nhưng từ ngày gặp bạn, ống kính của mình chỉ muốn giữ lại nụ cười của bạn thôi. Làm người yêu của mình nhé?',
  acceptReply:'Từ hôm nay, bạn chính là nàng thơ duy nhất của mình. Mình sẽ luôn ở bên ủng hộ bạn và An Nhiên Boutique!'
 },
 hoang_nam:{
  setup:'Bên lan can nhìn ra dòng sông lấp lánh ánh đèn, Hoàng Nam bước lại gần, giọng trầm ấm nhưng rõ sự chân thành hiếm thấy.',
  speech:'Trong công việc mình quen tính toán mọi thứ thật lý trí, chỉ riêng với bạn là trái tim mình luôn lên tiếng trước. Hãy cho mình cơ hội được chính thức chăm sóc và đồng hành cùng bạn nhé?',
  acceptReply:'Cảm ơn bạn đã tin tưởng mình. Từ giờ, mọi niềm vui hay áp lực của bạn đều có mình cùng san sẻ.'
 },
 gia_huy:{
  setup:'Trong không gian ấm cúng thoảng hương gỗ mộc và tiếng nhạc jazz dịu nhẹ, Gia Huy mỉm cười thật khẽ, đưa tay nắm lấy bàn tay bạn.',
  speech:'Mình từng nghĩ một không gian đẹp đến từ ánh sáng và kiến trúc, nhưng từ khi quen bạn mình mới hiểu nơi đẹp nhất chính là nơi có bạn ở bên. Bạn đồng ý làm người yêu mình nhé?',
  acceptReply:'Thật hạnh phúc khi nghe câu trả lời này. Từ nay hai đứa mình sẽ cùng vẽ nên thật nhiều kỷ niệm đẹp nhé!'
 },
 minh_khoi:{
  setup:'Giữa làn gió mát ven sông sau giờ tan ca, Minh Khôi cười ấm áp, ánh mắt ánh lên niềm vui dịu dàng nhìn bạn.',
  speech:'Mỗi ngày vào bếp mình chỉ mong được nấu những món ngon nhất cho người mình thương. Và người mình nghĩ tới đầu tiên luôn là bạn. Làm người yêu của mình nhé?',
  acceptReply:'Tuyệt vời quá! Từ hôm nay bạn không bao giờ phải lo ăn muộn nữa rồi, để mình chăm sóc bạn thật chu đáo nhé!'
 }
};
const PARTNER_DAILY_REPLIES={
 thanh_phong:'Nhớ bạn quá! Xong buổi chụp chiều nay mình ghé tiệm đón bạn đi dạo một vòng nha.',
 hoang_nam:'Hôm nay có mệt không người yêu của anh? Tối rảnh anh qua đón đi uống trà thư giãn nhé.',
 gia_huy:'Vừa nhìn thấy ánh nắng đẹp là nghĩ ngay tới bạn. Giữ gìn sức khỏe nhé, tối mình gặp nhau.',
 minh_khoi:'Đừng mải bán hàng mà quên ăn trưa nha! Anh có để dành phần bánh nóng thơm phức cho bạn đó.'
};


const SPOUSE_DAILY_REPLIES={
 thanh_phong:'Vợ ơi, anh mới pha sẵn trà ấm ở nhà rồi. Xong việc ở tiệm về sớm hai đứa mình cùng ăn tối nhé!',
 hoang_nam:'Bà xã của anh hôm nay vất vả rồi. Anh đã sắp xếp xong công việc sớm để về nhà cùng em tối nay.',
 gia_huy:'Anh vừa cắm thêm bình hoa mới ở phòng khách đó. Về nhà sớm nghỉ ngơi cùng anh nhé vợ yêu!',
 minh_khoi:'Hôm nay anh nấu món em thích nhất ở nhà rồi đó! Tan ca về liền cho nóng nha vợ ơi.'
};
const WEDDING_VENUES=[
 {id:'garden',name:'Tiệc cưới Vườn Hoa Ấm Cúng',cost:800,rep:6,desc:'Không gian sân vườn ngập tràn hoa tươi tông kem trắng, ấm cúng và thân mật.'},
 {id:'riverside',name:'Tiệc cưới Ven Sông Hoàng Hôn',cost:1200,rep:10,desc:'Lễ đường bên dòng sông lấp lánh ánh chiều tà cùng nhạc dây lãng mạn.'},
 {id:'gala_hall',name:'Lễ Cưới Hội Trường Thượng Lưu',cost:1800,rep:15,desc:'Sảnh tiệc thời trang tráng lệ với đèn chùm pha lê và đông đảo khách mời danh giá.'}
];
const WEDDING_VOWS={
 thanh_phong:'Anh hứa sẽ dùng cả cuộc đời này để lưu giữ từng khoảnh khắc hạnh phúc của em. Dù ngoài kia có bao nhiêu khung hình đẹp, nhà mình bên em vẫn là điều tuyệt vời nhất.',
 hoang_nam:'Trước mặt tất cả mọi người hôm nay, anh xin hứa sẽ luôn là điểm tựa vững vàng nhất của em. Từ nay mọi chặng đường sự nghiệp và cuộc sống của chúng ta sẽ chung một mái nhà.',
 gia_huy:'Anh đã thiết kế biết bao ngôi nhà, nhưng tổ ấm đẹp nhất chính là ngôi nhà anh được xây dựng cùng em. Cảm ơn em đã đồng ý bước vào đời anh.',
 minh_khoi:'Anh không hứa những lời hoa mỹ, chỉ hứa mỗi sáng thức dậy đều có bữa ăn ấm nóng và mỗi tối đều có anh chờ em trở về. Cảm ơn vợ đã chọn anh!'
};

function ensureRomanceState(s=state){
 if(!s.romance||typeof s.romance!=='object'){
  s.romance={partnerId:null,spouseId:null,weddingDay:null,weddingStyle:'',spouseHelpDay:0,statusByNpc:{},datesCount:{},datedToday:false,giftedToday:[],confessedDay:null};
 }
 if(!('spouseId' in s.romance))s.romance.spouseId=null;
 if(!('weddingDay' in s.romance))s.romance.weddingDay=null;
 if(!('weddingStyle' in s.romance))s.romance.weddingStyle='';
 if(!Number.isFinite(s.romance.spouseHelpDay))s.romance.spouseHelpDay=0;
 if(!s.romance.statusByNpc||typeof s.romance.statusByNpc!=='object')s.romance.statusByNpc={};
 if(!s.romance.datesCount||typeof s.romance.datesCount!=='object')s.romance.datesCount={};
 if(!Array.isArray(s.romance.giftedToday))s.romance.giftedToday=[];
 return s.romance;
}

function getRomanceStage(npcId){
 const npc=CITY_NPCS.find(x=>x.id===npcId);
 ensureCityNpcState(state);
 const R=ensureRomanceState(state);
 const pts=state.cityNpcRel[npcId]||0;
 const st=R.statusByNpc[npcId]||'none';
 if(npc&&npc.romanceable){
  if(st==='married')return {tier:6,code:'married',label:'Bạn đời',color:'#d49a3a',pts};
  if(st==='dating'||R.partnerId===npcId)return {tier:5,code:'dating',label:'Người yêu',color:'#c94b74',pts};
  if(pts>=60)return {tier:4,code:'crush',label:'Cảm mến',color:'#d66588',pts};
  if(pts>=40)return {tier:3,code:'close',label:'Thân thiết',color:'#c98b49',pts};
  if(pts>=20)return {tier:2,code:'friend',label:'Bạn bè',color:'#6b9c7c',pts};
  return {tier:1,code:'new',label:'Mới quen',color:'#8d7b6c',pts};
 }
 if(pts>=70)return {tier:4,code:'bestie',label:'Tri kỷ',color:'#b678c9',pts};
 if(pts>=40)return {tier:3,code:'close',label:'Bạn thân',color:'#c98b49',pts};
 if(pts>=20)return {tier:2,code:'friend',label:'Bạn bè',color:'#6b9c7c',pts};
 return {tier:1,code:'new',label:'Mới quen',color:'#8d7b6c',pts};
}

function canDateNpc(npcId){
 const npc=CITY_NPCS.find(x=>x.id===npcId);
 if(!npc||!npc.romanceable)return false;
 ensureCityNpcState(state);
 const R=ensureRomanceState(state);
 if(R.spouseId)return R.spouseId===npcId;
 if(R.partnerId)return R.partnerId===npcId;
 const pts=state.cityNpcRel[npcId]||0;
 return pts>=40;
}

function canConfessNpc(npcId){
 const npc=CITY_NPCS.find(x=>x.id===npcId);
 if(!npc||!npc.romanceable)return false;
 ensureCityNpcState(state);
 const R=ensureRomanceState(state);
 if(R.partnerId)return false;
 const pts=state.cityNpcRel[npcId]||0;
 const dCnt=R.datesCount[npcId]||0;
 return pts>=60&&(dCnt>=1||pts>=70);
}

function openNpcGiftModal(npcId){
 const npc=CITY_NPCS.find(x=>x.id===npcId);
 if(!npc)return;
 const L=ensureCityNpcState(state);
 const R=ensureRomanceState(state);
 const alreadyGifted=R.giftedToday.includes(npc.id);
 const realImg=(npc.portraitReal||npc.portrait)+V_IMG;
 const st=getRomanceStage(npc.id);
 const bodyHtml='<div class="rom-modal">'+
  '<div class="rom-mini-hero">'+
   '<div class="rom-mini-photo" style="border-color:'+npc.accent+'"><img src="'+realImg+'" alt="'+npc.name+'"></div>'+
   '<div><h3>Tặng quà cho '+npc.name+'</h3><small>'+st.label+' · ♥ '+(state.cityNpcRel[npc.id]||0)+'/100</small><div class="rom-hint">Gợi ý gu: <b>'+(npc.favGifts||[]).join(', ')+'</b></div></div>'+
  '</div>'+
  (alreadyGifted
   ?'<div class="world-tip-banner">Hôm nay bạn đã tặng quà cho '+npc.name+' rồi. Hãy đợi sang ngày mới nhé!</div>'
   :'<div class="rom-gift-grid">'+ROMANCE_GIFTS.map(gf=>{
     const isFav=gf.tags.includes(npc.id);
     return '<button type="button" class="rom-gift-card '+(isFav?'is-fav':'')+'" data-rgift="'+gf.id+'">'+
      '<div class="rg-top"><b>'+gf.name+'</b><span>'+fmt(gf.cost)+'</span></div>'+
      '<small>'+gf.desc+'</small>'+
      '<div class="rg-foot">'+(isFav?'<em>Đúng gu (+14 thân thiết)</em>':'<em>Quà tinh tế (+7 thân thiết)</em>')+'</div>'+
     '</button>';
    }).join('')+'</div>'
  )+
 '</div>';
 modal('Tặng quà · '+npc.name,bodyHtml);
 document.querySelectorAll('[data-rgift]').forEach(btn=>btn.onclick=()=>{
  const gf=ROMANCE_GIFTS.find(x=>x.id===btn.dataset.rgift);
  if(!gf||R.giftedToday.includes(npc.id))return;
  const reserve=shopRent();
  if(gf.cost>state.cash-reserve){sfx('error');toast('Không đủ tiền (cần giữ '+fmt(reserve)+' phí mặt bằng).');return;}
  state.cash-=gf.cost;state.spent+=gf.cost;
  R.giftedToday.push(npc.id);
  markNpcMet(npc.id);
  const isFav=gf.tags.includes(npc.id);
  const relGain=isFav?14:7;
  const moodGain=isFav?8:4;
  state.cityNpcRel[npc.id]=Math.min(100,(state.cityNpcRel[npc.id]||0)+relGain);
  L.mood=Math.min(100,(L.mood||75)+moodGain);
  bumpQuest('social',1);
  sfx('heart');save();render();
  const reply=isFav
   ?'"Sao bạn biết mình cực kỳ thích '+gf.name+' thế! Món quà tinh tế quá, cảm ơn bạn nhiều lắm!"'
   :'"Cảm ơn bạn đã tặng '+gf.name+' nhé, mình rất trân trọng tấm lòng của bạn."';
  modal(npc.name+' nhận quà','<div class="rom-modal"><div class="rom-mini-hero"><div class="rom-mini-photo" style="border-color:'+npc.accent+'"><img src="'+realImg+'" alt="'+npc.name+'"></div><div><h3>'+npc.name+'</h3><small>+'+relGain+' thân thiết · +'+moodGain+' tâm trạng</small></div></div><div class="npc-story-quote">'+reply+'</div><button type="button" class="primary" id="romGiftDone">Đóng</button></div>');
  if($('romGiftDone'))$('romGiftDone').onclick=()=>closeModal();
 });
}

function openRomanceDateModal(npcId){
 const npc=CITY_NPCS.find(x=>x.id===npcId);
 if(!npc||!npc.romanceable)return;
 const L=ensureCityNpcState(state);
 const R=ensureRomanceState(state);
 const realImg=(npc.portraitReal||npc.portrait)+V_IMG;
 const st=getRomanceStage(npc.id);
 if(!canDateNpc(npc.id)){
  if(R.spouseId&&R.spouseId!==npc.id)toast('Bạn đã kết hôn rồi, chỉ có thể hẹn hò cùng Bạn đời của mình!');
  else if(R.partnerId&&R.partnerId!==npc.id)toast('Bạn hiện đang hẹn hò chính thức cùng người yêu của mình rồi!');
  else toast('Cần đạt mốc Thân thiết (40 điểm) với '+npc.name+' để rủ hẹn hò!');
  return;
 }
 if(R.datedToday){
  toast('Hôm nay bạn đã có một buổi hẹn hò rồi. Hãy để dành cho ngày mai nhé!');
  return;
 }
 if((L.energy||0)<15){
  sfx('error');toast('Cần ít nhất 15 Năng lượng để đi hẹn hò. Hãy nghỉ ngơi hoặc uống cà phê trước nhé!');
  return;
 }
 const bodyHtml='<div class="rom-modal">'+
  '<div class="rom-mini-hero">'+
   '<div class="rom-mini-photo" style="border-color:'+npc.accent+'"><img src="'+realImg+'" alt="'+npc.name+'"></div>'+
   '<div><h3>Rủ '+npc.name+' đi hẹn hò</h3><small>'+st.label+' · Đã hẹn '+(R.datesCount[npc.id]||0)+' lần · Tốn 15 NL</small><div class="rom-hint">Chọn địa điểm hẹn hò lý tưởng cho hai người hôm nay:</div></div>'+
  '</div>'+
  '<div class="rom-venue-list">'+ROMANCE_DATE_VENUES.map(v=>{
   const isFav=v.favIds.includes(npc.id);
   return '<button type="button" class="rom-venue-card '+(isFav?'is-fav':'')+'" data-rvenue="'+v.id+'">'+
    '<div class="rg-top"><b>'+v.name+(isFav?' · Hợp gu':'')+'</b><span>'+fmt(v.cost)+'</span></div>'+
    '<small>'+v.desc+'</small>'+
   '</button>';
  }).join('')+'</div>'+
 '</div>';
 modal('Hẹn hò cùng '+npc.name,bodyHtml);
 document.querySelectorAll('[data-rvenue]').forEach(btn=>btn.onclick=()=>{
  const v=ROMANCE_DATE_VENUES.find(x=>x.id===btn.dataset.rvenue);
  if(!v)return;
  const reserve=shopRent();
  if(v.cost>state.cash-reserve){sfx('error');toast('Không đủ tiền (cần giữ '+fmt(reserve)+' phí mặt bằng).');return;}
  state.cash-=v.cost;state.spent+=v.cost;
  L.energy=Math.max(0,(L.energy||0)-15);
  R.datedToday=true;
  R.datesCount[npc.id]=(R.datesCount[npc.id]||0)+1;
  markNpcMet(npc.id);
  const favBonus=v.favIds.includes(npc.id)?4:0;
  const sceneHtml='<div class="rom-modal">'+
   '<div class="rom-date-stage">'+
    '<div class="rom-date-photo" style="border-color:'+npc.accent+'"><img src="'+realImg+'" alt="'+npc.name+'"></div>'+
    '<div class="rom-date-copy"><h4>'+v.name+'</h4><p>'+v.scene+'</p></div>'+
   '</div>'+
   '<div class="city-npc-choices">'+v.choices.map((ch,idx)=>
    '<button type="button" class="secondary npc-reply-btn" data-dch="'+idx+'">▸ '+ch.label+' <small>(+'+(ch.rel+favBonus)+' thân thiết · +'+ch.mood+' TT)</small></button>'
   ).join('')+'</div>'+
  '</div>';
  modal('Buổi hẹn cùng '+npc.name,sceneHtml);
  document.querySelectorAll('[data-dch]').forEach(cb=>cb.onclick=()=>{
   const ch=v.choices[Number(cb.dataset.dch)];
   const relGain=ch.rel+favBonus+(R.partnerId===npc.id?2:0);
   state.cityNpcRel[npc.id]=Math.min(100,(state.cityNpcRel[npc.id]||0)+relGain);
   L.mood=Math.min(100,(L.mood||75)+ch.mood);
   addSkillXp(10);
   bumpQuest('social',1);
   sfx('heart');save();render();
   const canConfNow=canConfessNpc(npc.id);
   modal('Kỷ niệm hẹn hò · '+npc.name,'<div class="rom-modal"><div class="rom-mini-hero"><div class="rom-mini-photo" style="border-color:'+npc.accent+'"><img src="'+realImg+'" alt="'+npc.name+'"></div><div><h3>'+npc.name+'</h3><small>+'+relGain+' thân thiết · +'+ch.mood+' tâm trạng · +10 XP</small></div></div><div class="npc-story-quote">"'+ch.reply+'"</div>'+(canConfNow?'<div class="rom-confess-tip">Tình cảm giữa bạn và '+npc.name+' đã chín muồi! Bạn đã có thể mở sự kiện <b>Tỏ tình</b>.</div>':'')+'<button type="button" class="primary" id="romDateDone">Hoàn tất buổi hẹn</button></div>');
   if($('romDateDone'))$('romDateDone').onclick=()=>closeModal();
  });
 });
}

function openConfessionModal(npcId){
 const npc=CITY_NPCS.find(x=>x.id===npcId);
 if(!npc||!npc.romanceable)return;
 ensureCityNpcState(state);
 const R=ensureRomanceState(state);
 if(R.partnerId===npc.id){toast('Bạn và '+npc.name+' đã là Người yêu rồi!');return;}
 if(R.partnerId){toast('Bạn hiện đang hẹn hò chính thức cùng một nhân vật khác.');return;}
 if(!canConfessNpc(npc.id)){
  toast('Cần đạt mốc Cảm mến (60 điểm thân thiết) và ít nhất 1 buổi hẹn hò để tỏ tình với '+npc.name+'!');
  return;
 }
 const sc=CONFESSION_SCENES[npc.id]||{
  setup:'Giữa ánh đèn chiều dịu nhẹ, '+npc.name+' nhìn bạn bằng ánh mắt chân thành.',
  speech:'Từ ngày quen bạn, mọi khoảnh khắc của mình đều trở nên đặc biệt hơn. Làm người yêu của mình nhé?',
  acceptReply:'Cảm ơn bạn đã đồng ý. Mình sẽ luôn trân trọng và ở bên cạnh bạn!'
 };
 const realImg=(npc.portraitReal||npc.portrait)+V_IMG;
 const bodyHtml='<div class="rom-modal">'+
  '<div class="rom-date-stage confess">'+
   '<div class="rom-date-photo" style="border-color:#d66588"><img src="'+realImg+'" alt="'+npc.name+'"></div>'+
   '<div class="rom-date-copy"><span class="rom-eyebrow">SỰ KIỆN TỎ TÌNH</span><h4>Khoảnh khắc đặc biệt cùng '+npc.name+'</h4><p>'+sc.setup+'</p></div>'+
  '</div>'+
  '<div class="npc-story-quote">"'+sc.speech+'"</div>'+
  '<div class="city-npc-choices">'+
   '<button type="button" class="primary" id="romAcceptConfess">Đồng ý làm người yêu của '+npc.name+'</button>'+
   '<button type="button" class="soft" id="romDelayConfess">Mỉm cười bảo muốn thêm thời gian suy nghĩ</button>'+
  '</div>'+
 '</div>';
 modal('Tỏ tình · '+npc.name,bodyHtml);
 if($('romDelayConfess'))$('romDelayConfess').onclick=()=>{sfx('tap');closeModal();toast('Bạn có thể mở lại sự kiện Tỏ tình bất cứ lúc nào trong Hồ sơ hoặc Danh bạ.');};
 if($('romAcceptConfess'))$('romAcceptConfess').onclick=()=>{
  if(R.partnerId||R.spouseId)return;
  const L=ensureLifeState(state);
  R.partnerId=npc.id;
  R.statusByNpc[npc.id]='dating';
  R.confessedDay=state.day;
  markNpcMet(npc.id);
  state.cityNpcRel[npc.id]=Math.min(100,(state.cityNpcRel[npc.id]||0)+10);
  L.mood=Math.min(100,(L.mood||75)+25);
  sfx('levelUp');save();render();
  modal('Chính thức hẹn hò · '+npc.name,'<div class="rom-modal"><div class="rom-mini-hero"><div class="rom-mini-photo" style="border-color:#d66588"><img src="'+realImg+'" alt="'+npc.name+'"></div><div><h3>'+npc.name+' <em class="npc-romance-badge is-partner">Người yêu</em></h3><small>Ngày kỷ niệm bắt đầu: Ngày '+state.day+' · +10 thân thiết · +25 TT</small></div></div><div class="npc-story-quote">"'+sc.acceptReply+'"</div><button type="button" class="primary" id="romConfDone">Tuyệt vời</button></div>');
  if($('romConfDone'))$('romConfDone').onclick=()=>closeModal();
 };
}


function canProposeNpc(npcId){
 const npc=CITY_NPCS.find(x=>x.id===npcId);
 if(!npc||!npc.romanceable)return false;
 ensureCityNpcState(state);
 const R=ensureRomanceState(state);
 if(R.spouseId)return false;
 if(R.partnerId!==npc.id)return false;
 const pts=state.cityNpcRel[npc.id]||0;
 const dCnt=R.datesCount[npc.id]||0;
 return pts>=85&&(dCnt>=2||pts>=90);
}

function openProposalModal(npcId){
 const npc=CITY_NPCS.find(x=>x.id===npcId);
 if(!npc||!npc.romanceable)return;
 ensureCityNpcState(state);
 const R=ensureRomanceState(state);
 if(R.spouseId===npc.id){toast('Bạn và '+npc.name+' đã là Bạn đời của nhau rồi!');return;}
 if(R.spouseId){toast('Bạn đã kết hôn rồi.');return;}
 if(!canProposeNpc(npc.id)){
  toast('Cần là Người yêu của '+npc.name+', đạt ít nhất 85 điểm thân thiết (và 2 buổi hẹn) để cầu hôn!');
  return;
 }
 const realImg=(npc.portraitReal||npc.portrait)+V_IMG;
 const bodyHtml='<div class="rom-modal">'+
  '<div class="rom-date-stage wedding">'+
   '<div class="rom-date-photo" style="border-color:#d49a3a"><img src="'+realImg+'" alt="'+npc.name+'"></div>'+
   '<div class="rom-date-copy"><span class="rom-eyebrow wedding">CẦU HÔN &amp; ĐÁM CƯỚI</span><h4>Về chung một nhà cùng '+npc.name+'</h4><p>Tình cảm giữa hai bạn đã trọn vẹn. Hãy chọn phong cách lễ cưới để chính thức nên duyên vợ chồng — sau lễ cưới, '+npc.name+' sẽ dọn về sống chung trong Nhà riêng 2.5D của bạn!</p></div>'+
  '</div>'+
  '<div class="rom-venue-list">'+WEDDING_VENUES.map(w=>
   '<button type="button" class="rom-venue-card is-wedding" data-wvenue="'+w.id+'">'+
    '<div class="rg-top"><b>'+w.name+'</b><span>'+fmt(w.cost)+'</span></div>'+
    '<small>'+w.desc+'</small>'+
    '<div class="rg-foot"><em>+'+w.rep+' Danh tiếng · Kỷ niệm ngày cưới trên Lịch</em></div>'+
   '</button>'
  ).join('')+'</div>'+
 '</div>';
 modal('Cầu hôn · '+npc.name,bodyHtml);
 document.querySelectorAll('[data-wvenue]').forEach(btn=>btn.onclick=()=>{
  const wv=WEDDING_VENUES.find(x=>x.id===btn.dataset.wvenue);
  if(!wv)return;
  const reserve=shopRent();
  if(wv.cost>state.cash-reserve){sfx('error');toast('Không đủ tiền tổ chức lễ cưới (cần giữ '+fmt(reserve)+' phí mặt bằng).');return;}
  const vow=WEDDING_VOWS[npc.id]||'Anh hứa sẽ luôn trân trọng, yêu thương và đồng hành cùng em suốt chặng đường phía trước.';
  const cerHtml='<div class="rom-modal">'+
   '<div class="rom-date-stage wedding">'+
    '<div class="rom-date-photo" style="border-color:#d49a3a"><img src="'+realImg+'" alt="'+npc.name+'"></div>'+
    '<div class="rom-date-copy"><span class="rom-eyebrow wedding">NGHI THỨC THÀNH HÔN</span><h4>'+wv.name+'</h4><p>Giữa tiếng vỗ tay chúc phúc của bạn bè và khách mời, '+npc.name+' khẽ đeo chiếc nhẫn cưới lấp lánh vào tay bạn.</p></div>'+
   '</div>'+
   '<div class="npc-story-quote">"'+vow+'"</div>'+
   '<div class="city-npc-choices">'+
    '<button type="button" class="primary rom-wedding-btn" id="romConfirmWedding">Đồng ý kết hôn cùng '+npc.name+' ('+fmt(wv.cost)+')</button>'+
    '<button type="button" class="soft" id="romCancelWedding">Quay lại chọn lễ cưới</button>'+
   '</div>'+
  '</div>';
  modal('Lễ cưới · '+npc.name,cerHtml);
  if($('romCancelWedding'))$('romCancelWedding').onclick=()=>{sfx('tap');openProposalModal(npc.id);};
  if($('romConfirmWedding'))$('romConfirmWedding').onclick=()=>{
   if(R.spouseId)return;
   const rev=shopRent();
   if(wv.cost>state.cash-rev){sfx('error');toast('Không đủ tiền tổ chức lễ cưới (cần giữ '+fmt(rev)+' phí mặt bằng).');return;}
   const L=ensureLifeState(state);
   state.cash-=wv.cost;state.spent+=wv.cost;
   R.spouseId=npc.id;
   R.partnerId=npc.id;
   R.statusByNpc[npc.id]='married';
   R.weddingDay=state.day;
   R.weddingStyle=wv.name;
   state.cityNpcRel[npc.id]=100;
   state.rep=(state.rep||0)+wv.rep;
   L.mood=100;
   L.energy=Math.min(100,(L.energy||80)+20);
   sfx('levelUp');save();render();
   modal('Chúc mừng Tân hôn!',
    '<div class="rom-modal">'+
     '<div class="rom-mini-hero">'+
      '<div class="rom-mini-photo" style="border-color:#d49a3a"><img src="'+realImg+'" alt="'+npc.name+'"></div>'+
      '<div><h3>'+npc.name+' <em class="npc-romance-badge is-spouse">Bạn đời</em></h3><small>Ngày cưới: Ngày '+state.day+' · +'+wv.rep+' Danh tiếng · Tâm trạng 100%</small></div>'+
     '</div>'+
     '<div class="rom-confess-tip wedding">'+npc.name+' đã chính thức dọn về sống chung trong <b>Nhà riêng 2.5D</b> cùng bạn, và <b>Kỷ niệm ngày cưới</b> đã được ghi chú trên Lịch sự kiện (chu kỳ mỗi 28 ngày)!</div>'+
     '<div class="city-npc-choices">'+
      '<button type="button" class="primary" id="romGoHomeSpouse">Về Nhà riêng 2.5D gặp '+npc.name+'</button>'+
      '<button type="button" class="soft" id="romWedClose">Đóng</button>'+
     '</div>'+
    '</div>'
   );
   if($('romWedClose'))$('romWedClose').onclick=()=>closeModal();
   if($('romGoHomeSpouse'))$('romGoHomeSpouse').onclick=()=>{closeModal();setTab('home');};
  };
 });
}

function openNpcProfileModal(npcId){
 const npc=CITY_NPCS.find(x=>x.id===npcId);
 if(!npc)return;
 ensureCityNpcState(state);
 const pts=state.cityNpcRel[npc.id]||0;
 const hearts=Math.min(5,Math.floor(pts/20));
 const hStr='♥'.repeat(hearts)+'♡'.repeat(5-hearts);
 const mem=state.npcMemory[npc.name];
 const curLocId=getNpcCurrentLocation(npc,state.shopMinutes);
 const locNames={park:'Công viên',cafe:'Quán cà phê',salon:'Salon',market:'Chợ đầu mối',mall:'Trung tâm thương mại',studio:'Studio',gala:'Hội trường thời trang',resort:'Khu nghỉ dưỡng ven sông',home:'Nhà riêng'};
 const realImg=(npc.portraitReal||npc.portrait)+V_IMG;
 const schedRows=[['Sáng','morning'],['Trưa','noon'],['Chiều','afternoon'],['Tối','evening'],['Đêm','night']]
  .map(([lbl,k])=>'<span><b>'+lbl+':</b> '+(locNames[npc.schedule&&npc.schedule[k]]||'Thành phố')+'</span>').join('');
 const bodyHtml='<div class="npc-profile-modal">'+
  '<div class="npc-profile-hero">'+
   '<div class="npc-profile-photo" style="border-color:'+npc.accent+'"><img src="'+realImg+'" alt="'+npc.name+'"></div>'+
   '<div class="npc-profile-summary">'+
    '<h3>'+npc.name+(npc.romanceable?' <em class="npc-romance-badge">Có thể hẹn hò</em>':'')+'</h3>'+
    '<div class="npc-profile-sub">'+(npc.gender==='male'?'Nam':'Nữ')+' · '+(npc.age||26)+' tuổi · '+npc.job+'</div>'+
    '<div class="npc-hearts">'+hStr+' <small>('+pts+'/100 thân thiết)</small></div>'+
    '<p class="npc-profile-bio">'+npc.bio+'</p>'+
   '</div>'+
  '</div>'+
  '<div class="npc-profile-grid">'+
   '<div class="npc-pf-box"><small>Tính cách</small><b>'+(npc.personality||'Thân thiện')+'</b></div>'+
   '<div class="npc-pf-box"><small>Gu thời trang</small><b>'+npc.favStyle+'</b></div>'+
   '<div class="npc-pf-box"><small>Địa điểm yêu thích</small><b>'+(npc.favPlace||locNames[curLocId]||'Thành phố')+'</b></div>'+
   '<div class="npc-pf-box"><small>Hiện đang ở</small><b>'+(locNames[curLocId]||'Thành phố')+'</b></div>'+
  '</div>'+
  '<div class="npc-profile-row"><small>Sở thích</small><div class="npc-profile-tags">'+(npc.hobbies||[]).map(h=>'<span class="npc-ptag">'+h+'</span>').join('')+'</div></div>'+
  '<div class="npc-profile-row"><small>Quà tặng yêu thích</small><div class="npc-profile-tags">'+(npc.favGifts||[]).map(gf=>'<span class="npc-ptag gift">'+gf+'</span>').join('')+'</div></div>'+
  '<div class="npc-profile-row"><small>Lịch trình thường ngày</small><div class="npc-sched-strip">'+schedRows+'</div></div>'+
  '<div class="npc-profile-perk '+(pts>=40?'unlocked':'')+'"><b>Đặc quyền (40đ):</b> '+npc.perk+'</div>'+
  (mem&&mem.lastItemName?'<div class="city-npc-mem"><b>Ký ức mua sắm:</b> Từng mua <b>'+mem.lastItemName+'</b> (Ngày '+mem.lastDay+').</div>':'')+
  (function(){
   const st=getRomanceStage(npc.id);
   const R=ensureRomanceState(state);
   const canD=canDateNpc(npc.id),canC=canConfessNpc(npc.id),gDone=R.giftedToday.includes(npc.id);
   return '<div class="rom-stage-strip"><span>Quan hệ hiện tại: <b style="color:'+st.color+'">'+st.label+'</b>'+(npc.romanceable?' (Cấp '+st.tier+'/6)':'')+'</span>'+(npc.romanceable?'<small>Đã hẹn hò: '+(R.datesCount[npc.id]||0)+' lần</small>':'')+'</div>'+
    '<div class="rom-action-bar">'+
     '<button type="button" class="soft" data-pf-gift="'+npc.id+'" '+(gDone?'disabled':'')+'>'+(gDone?'Đã tặng quà hôm nay':'Tặng quà')+'</button>'+
     (npc.romanceable?'<button type="button" class="primary" data-pf-date="'+npc.id+'" '+(canD&&!R.datedToday?'':'disabled')+'>'+(R.datedToday?'Đã hẹn hôm nay':canD?'Rủ hẹn hò':'Hẹn hò (cần 40đ)')+'</button>':'')+
     (canC?'<button type="button" class="primary rom-confess-btn" data-pf-confess="'+npc.id+'">Tỏ tình</button>':'')+
     (canProposeNpc(npc.id)?'<button type="button" class="primary rom-wedding-btn" data-pf-propose="'+npc.id+'">Cầu hôn</button>':'')+
    '</div>';
  })()+
 '</div>';
 modal('Hồ sơ cá nhân · '+npc.name,bodyHtml);
 const gb=document.querySelector('[data-pf-gift]');
 if(gb)gb.onclick=()=>{sfx('tap');openNpcGiftModal(npc.id);};
 const db=document.querySelector('[data-pf-date]');
 if(db)db.onclick=()=>{sfx('tap');openRomanceDateModal(npc.id);};
 const cb=document.querySelector('[data-pf-confess]');
 if(cb)cb.onclick=()=>{sfx('tap');openConfessionModal(npc.id);};
 const pb=document.querySelector('[data-pf-propose]');
 if(pb)pb.onclick=()=>{sfx('tap');openProposalModal(npc.id);};
}
function openCityNpcDialogue(npcId){
 const npc=CITY_NPCS.find(x=>x.id===npcId);
 if(!npc)return;
 const L=ensureCityNpcState(state);
 const talked=L.cityNpcTalked.includes(npc.id);
 const pts=state.cityNpcRel[npc.id]||0;
 const hearts=Math.min(5,Math.floor(pts/20));
 const hStr='♥'.repeat(hearts)+'♡'.repeat(5-hearts);
 const lp=getLifePeriod(state.shopMinutes);
 const mem=state.npcMemory[npc.name];
 const o=Fitting.normalize(state.outfit);
 const wornStyle=outfitStyle(o)||'Cơ bản';
 const outfitLiked=(wornStyle===npc.favStyle);

 let memHtml='';
 if(mem&&mem.lastItemName){
  memHtml='<div class="city-npc-mem"><b>Ký ức mua sắm:</b> "Hôm ngày '+mem.lastDay+' mình mua <b>'+mem.lastItemName+'</b> ở tiệm bạn mặc ai cũng khen! Mình có nhắc tên An Nhiên Boutique với bạn bè rồi đó."</div>';
 }
 let outfitHtml='';
 if(outfitLiked){
  outfitHtml='<div class="city-npc-outfit"><b>Khen trang phục:</b> "Hôm nay bạn mặc phong cách <b>'+wornStyle+'</b> hợp gu mình cực kỳ! (+3 thân thiết)"</div>';
 }

 const realImg=(npc.portraitReal||npc.portrait)+V_IMG;
 const bodyHtml='<div class="city-npc-modal">'+
  '<div class="city-npc-hero">'+
   '<div class="city-npc-portrait" style="border-color:'+npc.accent+'"><img src="'+realImg+'" alt="'+npc.name+'"></div>'+
   '<div class="city-npc-meta">'+
    '<h3>'+npc.name+' <span>'+npc.job+'</span>'+(npc.romanceable?'<em class="npc-romance-badge">Có thể hẹn hò</em>':'')+'</h3>'+
    '<div class="npc-hearts">'+hStr+' <small>('+pts+'/100 thân thiết)</small></div>'+
    '<small>'+(npc.age?npc.age+' tuổi · ':'')+'Gu thích: <b>'+npc.favStyle+'</b> · '+lp.label+'</small>'+
    (npc.personality?'<small class="city-npc-trait">Tính cách: '+npc.personality+'</small>':'')+
    '<small class="city-npc-perk">'+(pts>=40?'[Đã kích hoạt] ':'')+npc.perk+'</small>'+
    '<div class="npc-dlg-quick-acts"><button type="button" class="soft npc-open-profile-btn" data-open-npc-profile="'+npc.id+'">Hồ sơ</button><button type="button" class="soft npc-open-profile-btn" data-open-npc-gift="'+npc.id+'">Tặng quà</button>'+(canDateNpc(npc.id)?'<button type="button" class="soft npc-open-profile-btn" data-open-npc-date="'+npc.id+'">Hẹn hò</button>':'')+(canConfessNpc(npc.id)?'<button type="button" class="primary npc-open-profile-btn rom-confess-btn" data-open-npc-confess="'+npc.id+'">Tỏ tình</button>':'')+(canProposeNpc(npc.id)?'<button type="button" class="primary npc-open-profile-btn rom-wedding-btn" data-open-npc-propose="'+npc.id+'">Cầu hôn</button>':'')+'</div>'+
   '</div>'+
  '</div>'+
  '<div class="npc-story-quote">"'+((npc.lines&&npc.lines[lp.id])||npc.bio)+'"</div>'+
  memHtml+outfitHtml+
  (talked
   ?'<div class="world-tip-banner">Bạn đã trò chuyện thân mật cùng '+npc.name+' hôm nay rồi. Hẹn gặp lại vào ngày mai nhé!</div>'
   :'<div class="city-npc-choices">'+npc.choices.map((ch,idx)=>{
     const tags=[];
     if(ch.rel)tags.push('+'+(ch.rel+(outfitLiked?3:0))+' thân thiết');
     if(ch.mood)tags.push('+'+ch.mood+' TT');
     if(ch.energy)tags.push('+'+ch.energy+' NL');
     if(ch.rep)tags.push('+'+ch.rep+' DT');
     if(ch.xp)tags.push('+'+ch.xp+' XP');
     if(ch.cash)tags.push('+'+fmt(ch.cash));
     if(ch.visitors)tags.push('+'+ch.visitors+' khách mai');
     return '<button class="secondary npc-reply-btn" data-cnpc-ch="'+idx+'">▸ '+ch.label+' <small style="color:#f2c99d">('+tags.join(' · ')+')</small></button>';
    }).join('')+'</div>'
  )+
 '</div>';

 modal('Gặp gỡ '+npc.name,bodyHtml);
 const profBtn=document.querySelector('[data-open-npc-profile]');
 if(profBtn)profBtn.onclick=()=>{sfx('tap');openNpcProfileModal(npc.id);};
 const giftBtn=document.querySelector('[data-open-npc-gift]');
 if(giftBtn)giftBtn.onclick=()=>{sfx('tap');openNpcGiftModal(npc.id);};
 const dateBtn=document.querySelector('[data-open-npc-date]');
 if(dateBtn)dateBtn.onclick=()=>{sfx('tap');openRomanceDateModal(npc.id);};
 const confBtn=document.querySelector('[data-open-npc-confess]');
 if(confBtn)confBtn.onclick=()=>{sfx('tap');openConfessionModal(npc.id);};
 const propBtn=document.querySelector('[data-open-npc-propose]');
 if(propBtn)propBtn.onclick=()=>{sfx('tap');openProposalModal(npc.id);};
 document.querySelectorAll('[data-cnpc-ch]').forEach(btn=>btn.onclick=()=>{
  const ch=npc.choices[Number(btn.dataset.cnpcCh)];
  if(!ch||L.cityNpcTalked.includes(npc.id))return;
  const relGain=(ch.rel||0)+(outfitLiked?3:0)+(mem&&mem.lastItemName?2:0);
  state.cityNpcRel[npc.id]=Math.min(100,(state.cityNpcRel[npc.id]||0)+relGain);
  L.cityNpcTalked.push(npc.id);
 markNpcMet(npc.id);
  if(ch.mood)L.mood=Math.min(100,L.mood+ch.mood);
  if(ch.energy)L.energy=Math.min(100,L.energy+ch.energy);
  if(ch.rep)state.rep+=ch.rep;
  if(ch.xp)addSkillXp(ch.xp);
  if(ch.cash){state.cash+=ch.cash;state.revenue+=ch.cash;}
  if(ch.visitors)state.nextDayBonusVisitors=(state.nextDayBonusVisitors||0)+ch.visitors;
  if(mem&&mem.lastItemName&&(state.nextDayBonusVisitors||0)<3){
   state.nextDayBonusVisitors=(state.nextDayBonusVisitors||0)+1;
  }
  bumpQuest('social',1);
  advanceCityClock(25);
  sfx('heart');save();closeModal();render();
  toast(npc.name+': "'+ch.reply+'" (+'+relGain+' thân thiết)');
 });
}

const CITY_RANDOM_EVENTS=[
 {
  id:'ev_regular_street',title:'Tình cờ gặp khách quen trên phố',npcId:'khanh_vy',
  text:'Đang đi dạo, Khánh Vy vẫy tay gọi bạn từ bên kia đường. Cô ấy đang đi cùng một người bạn đồng nghiệp và hào hứng khen chiếc áo mua ở An Nhiên Boutique tuần trước.',
  choices:[
   {label:'Gửi tặng voucher giảm nhẹ & mời bạn cô ấy ghé tiệm',cost:30,rep:2,visitors:2,rel:6,msg:'Cả hai rất vui vẻ! Ngày mai có thêm +2 khách ghé tiệm & +2 Danh tiếng.'},
   {label:'Trò chuyện vui vẻ và hẹn hôm nào qua tiệm thử đồ mới',mood:10,rep:1,rel:5,msg:'Cuộc gặp tình cờ thật ấm áp (+10 TT, +1 DT, +5 thân thiết Khánh Vy).'}
  ]
 },
 {
  id:'ev_photographer_model',title:'Nhiếp ảnh gia mời làm người mẫu',npcId:'thanh_phong',
  text:'Thanh Phong đang chụp thử ống kính mới ở góc phố, thấy bộ đồ bạn đang mặc lên dáng quá đẹp nên ngỏ lời mời làm mẫu chụp nhanh vài tấm streetstyle.',
  choices:[
   {label:'Nhận lời chụp ngay để quảng bá phong cách An Nhiên (15 NL)',energyCost:15,rep:3,visitors:2,rel:8,xp:12,msg:'Bộ ảnh cực kỳ ấn tượng! +3 DT, +2 khách ngày mai & +12 XP.'},
   {label:'Xin hẹn sang hôm khác chụp hẳn bộ Lookbook cho tiệm',mood:6,rel:5,xp:6,msg:'Thanh Phong gật đầu hẹn lịch sớm (+6 TT, +6 XP, +5 thân thiết).'}
  ]
 },
 {
  id:'ev_birthday_party',title:'Nhận lời mời dự tiệc sinh nhật',npcId:'minh_anh',
  text:'Minh Anh nhắn tin mời bạn ghé buổi tiệc sinh nhật nhỏ ấm cúng cùng hội bạn thời trang tối nay. Ai cũng ăn mặc rất chỉn chu.',
  choices:[
   {label:'Mua bó hoa nhỏ đến dự tiệc giao lưu (80.000đ)',cost:80,rep:3,mood:14,rel:10,visitors:1,msg:'Buổi tiệc vui hết nấc, bạn quen thêm nhiều khách mới (+3 DT, +14 TT, +1 khách mai).'},
   {label:'Gửi lời chúc ngọt ngào và dành thời gian nghỉ ngơi',energy:12,mood:6,rel:3,msg:'Minh Anh rất trân trọng lời chúc của bạn (+12 NL, +6 TT).'}
  ]
 },
 {
  id:'ev_exclusive_source',title:'Phát hiện nguồn hàng độc quyền',npcId:'tu_linh',
  text:'Tú Linh tình cờ giới thiệu bạn với một thợ may lành nghề đang dư lô vải lụa cao cấp với giá cực mềm — cơ hội hiếm để tối ưu vốn.',
  choices:[
   {label:'Ghi lại mối sỉ và kích hoạt ưu đãi -5% Chợ đầu mối hôm nay',wholesaleBuff:true,xp:10,rel:6,msg:'Đã lưu mối sỉ quý! Toàn bộ hàng Chợ đầu mối hôm nay được giảm thêm 5%.'},
   {label:'Trò chuyện sâu về xu hướng chất liệu mùa tới',xp:18,rep:2,rel:7,msg:'Bạn học thêm nhiều bí quyết chọn vải (+18 XP, +2 DT).'}
  ]
 },
 {
  id:'ev_brand_collab',title:'Thương hiệu lớn ngỏ lời hợp tác',npcId:'hoang_nam',
  text:'Hoàng Nam giới thiệu đại diện một chuỗi cửa hàng phụ kiện muốn đặt trưng bày chéo cùng An Nhiên Boutique để tăng nhận diện thương hiệu.',
  choices:[
   {label:'Đồng ý trưng bày chéo nhận tài trợ quảng bá',cash:160,rep:3,rel:7,msg:'Hợp tác suôn sẻ! Tiệm nhận +160.000đ tài trợ & +3 Danh tiếng.'},
   {label:'Đề xuất đổi quyền lợi lấy suất giới thiệu khách VIP',rep:4,visitors:2,rel:8,msg:'Đối tác rất thích ý tưởng này! +4 DT & +2 khách ngày mai.'}
  ]
 },
 {
  id:'ev_cafe_spark',title:'Một cuộc trò chuyện đầy thiện cảm',npcId:'bao_ngoc',
  text:'Tại góc quán quen, Bảo Ngọc mỉm cười mang ra hai tách trà đào và kể rằng dạo này cả khu phố ai cũng khen sự kiên trì của bạn từ ngày đầu mở tiệm nhỏ.',
  choices:[
   {label:'Ngồi lại tâm sự thêm về chặng đường sắp tới',energy:15,mood:15,rel:9,msg:'Tâm trạng phơi phới và tràn đầy năng lượng (+15 NL, +15 TT, +9 thân thiết)!'},
   {label:'Hỏi thăm tình hình thị hiếu khách quanh phố',rep:2,xp:10,rel:6,msg:'Bạn nắm thêm nhiều góc nhìn thực tế từ khu phố (+2 DT, +10 XP).'}
  ]
 }
];

function maybeTriggerCityEvent(contextLocId){
 const L=ensureCityNpcState(state);
 if((L.cityEventsToday||0)>=2)return false;
 if(Math.random()>0.45)return false;
 const pool=CITY_RANDOM_EVENTS.filter(ev=>!L.cityEventsSeenToday.includes(ev.id));
 if(!pool.length)return false;
 const ev=pool[Math.floor(Math.random()*pool.length)];
 const npc=CITY_NPCS.find(n=>n.id===ev.npcId)||CITY_NPCS[0];
 L.cityEventsToday=(L.cityEventsToday||0)+1;
 L.cityEventsSeenToday.push(ev.id);
 save();

 const bodyHtml='<div class="city-npc-modal">'+
  '<div class="city-npc-hero">'+
   '<div class="city-npc-portrait" style="border-color:'+npc.accent+'"><img src="'+npc.portrait+''+V_IMG+'" alt="'+npc.name+'"></div>'+
   '<div class="city-npc-meta">'+
    '<small style="color:#f2c99d;letter-spacing:.06em;text-transform:uppercase">Sự kiện thành phố</small>'+
    '<h3>'+ev.title+'</h3>'+
    '<small>Nhân vật liên quan: <b>'+npc.name+'</b> ('+npc.job+')</small>'+
   '</div>'+
  '</div>'+
  '<div class="npc-story-quote">'+ev.text+'</div>'+
  '<div class="city-npc-choices">'+ev.choices.map((ch,idx)=>'<button class="secondary npc-reply-btn" data-cev-ch="'+idx+'">▸ '+ch.label+'</button>').join('')+'</div>'+
 '</div>';

 modal(ev.title,bodyHtml);
 document.querySelectorAll('[data-cev-ch]').forEach(btn=>btn.onclick=()=>{
  const ch=ev.choices[Number(btn.dataset.cevCh)];
  if(!ch)return;
  const reserve=shopRent();
  if(ch.cost&&ch.cost>state.cash-reserve){sfx('error');toast('Không đủ tiền (cần giữ '+fmt(reserve)+' phí mặt bằng).');return;}
  if(ch.energyCost&&L.energy<ch.energyCost){sfx('error');toast('Cần ít nhất '+ch.energyCost+' NL để chọn phương án này.');return;}
  if(ch.cost){state.cash-=ch.cost;state.spent+=ch.cost;}
  if(ch.energyCost)L.energy=Math.max(0,L.energy-ch.energyCost);
  if(ch.cash){state.cash+=ch.cash;state.revenue+=ch.cash;}
  if(ch.rep)state.rep+=ch.rep;
  if(ch.xp)addSkillXp(ch.xp);
  if(ch.mood)L.mood=Math.min(100,L.mood+ch.mood);
  if(ch.energy)L.energy=Math.min(100,L.energy+ch.energy);
  if(ch.visitors)state.nextDayBonusVisitors=(state.nextDayBonusVisitors||0)+ch.visitors;
  if(ch.wholesaleBuff)L.wholesaleOutfitBuff=true;
  if(ch.rel)state.cityNpcRel[npc.id]=Math.min(100,(state.cityNpcRel[npc.id]||0)+ch.rel);
  sfx('levelUp');save();closeModal();render();
  toast(ch.msg);
 });
 return true;
}

// ===== v3.8.0: BẢN ĐỒ THÀNH PHỐ 2.5D & TRANG PHỤC THEO HOÀN CẢNH =====
const WORLD_DISTRICTS=[
 {id:'residential',name:'Khu dân cư',unlockLv:0,unlockText:'Mở sẵn'},
 {id:'commercial',name:'Khu thương mại',unlockLv:0,unlockText:'Mở sẵn'},
 {id:'market',name:'Khu chợ',unlockLv:0,unlockText:'Mở sẵn'},
 {id:'downtown',name:'Trung tâm thành phố',unlockLv:1,unlockText:'Mở từ Cấp 2'},
 {id:'luxury',name:'Khu cao cấp',unlockLv:3,unlockText:'Mở từ Cấp 4'}
];
const WORLD_LOCATIONS=[
 {id:'home',sceneImg:'home',district:'residential',name:'Nhà riêng',short:'Nhà riêng',x:11,y:74,ctx:'home',desc:'Không gian riêng tư để thay đồ, nghỉ ngơi lấy lại sức và ngủ qua ngày sau 21:00.'},
 {id:'park',sceneImg:'Assets/iso/loc_park.webp',district:'residential',name:'Công viên xanh',short:'Công viên',x:35,y:84,ctx:'park',desc:'Tản bộ hít thở không khí trong lành, giải tỏa căng thẳng và tình cờ gặp khách quen.'},
 {id:'boutique',sceneImg:'Assets/shop.webp',district:'commercial',name:'An Nhiên Boutique',short:'Tiệm của bạn',x:38,y:45,ctx:'business',desc:'Cửa hàng thời trang của riêng bạn — nơi đón khách, tư vấn phối đồ và mở rộng sự nghiệp.'},
 {id:'cafe',sceneImg:'Assets/iso/loc_cafe.webp',district:'commercial',name:'Quán cà phê góc phố',short:'Quán cà phê',x:55,y:50,ctx:'cafe',desc:'Thưởng thức cà phê sáng/tối, hóng sớm xu hướng thời trang ngày mai và gặp gỡ bạn bè.'},
 {id:'salon',sceneImg:'Assets/iso/loc_cafe.webp',district:'commercial',name:'Tiệm tóc & Làm đẹp',short:'Tiệm làm đẹp',x:21,y:61,ctx:'cafe',desc:'Đổi kiểu tóc, màu tóc và phong cách trang điểm trực tiếp trước gương để nhận hiệu ứng Diện mạo rạng rỡ (+8% ngân sách khách hôm nay).'},
 {id:'market',district:'market',name:'Chợ đầu mối',short:'Chợ đầu mối',x:23,y:22,ctx:'wholesale',desc:'Khu chợ sỉ tấp nập. Mặc đồ năng động đi khảo giá giúp chủ sạp quý mến và bớt thêm 5%.'},
 {id:'mall',sceneImg:'Assets/iso/loc_studio.webp',district:'downtown',name:'Trung tâm thương mại',short:'TTTM',x:71,y:21,ctx:'business',desc:'Khảo sát xu hướng trưng bày của các thương hiệu lớn và mua sắm đồ dùng cá nhân.'},
 {id:'studio',sceneImg:'Assets/iso/loc_studio.webp',district:'downtown',name:'Studio chụp ảnh',short:'Studio',x:88,y:30,ctx:'business',desc:'Chụp bộ ảnh lookbook quảng bá cho tiệm để hút thêm khách ghé thăm vào ngày hôm sau.'},
 {id:'gala',district:'luxury',name:'Hội trường thời trang',short:'Hội trường',x:74,y:58,ctx:'gala',desc:'Nơi tổ chức tiệc thời trang, gặp gỡ nhà thiết kế và nâng tầm danh tiếng thương hiệu.'},
 {id:'resort',sceneImg:'Assets/iso/home_villa.webp',district:'luxury',name:'Khu nghỉ dưỡng ven sông',short:'Nghỉ dưỡng',x:91,y:74,ctx:'resort',desc:'Thư giãn bên hồ bơi sang trọng, nạp lại toàn bộ năng lượng và cảm hứng sáng tạo.'}
];
function isDistrictUnlocked(did){
 const d=WORLD_DISTRICTS.find(x=>x.id===did);
 return !d||(state.level||0)>=d.unlockLv;
}
function ensureCityLifeState(L){
 if(!L.cityUsedToday||typeof L.cityUsedToday!=='object')L.cityUsedToday={};
 if(typeof L.wholesaleOutfitBuff!=='boolean')L.wholesaleOutfitBuff=false;
 if(typeof L.trendPeekDone!=='boolean')L.trendPeekDone=false;
 return L;
}
function evaluateOutfitForContext(ctxId){
 const o=Fitting.normalize(state.outfit);
 const wornIds=Fitting.wearing(o).filter(id=>!isPersonal(byId(id)));
 const wornItems=wornIds.map(byId).filter(Boolean);
 const mainStyle=outfitStyle(o)||'Cơ bản';
 const hasType=(t)=>wornItems.some(x=>x.type===t);
 const hasStyle=(s)=>mainStyle===s||wornItems.some(x=>x.style===s);
 const hasLux=wornItems.some(x=>(x.cost||0)>=225||x.festival);
 const hasSummer=wornItems.some(x=>x.season==='Hạ');
 const hasSeason=wornItems.some(x=>isSeasonItem(x));
 let matched=false,want='',comment='',bonusText='';
 if(ctxId==='wholesale'){
  want='Thoải mái, năng động (Đường phố / Cơ bản / Quần)';
  matched=hasStyle('Đường phố')||hasStyle('Cơ bản')||hasType('Quần')||hasType('Đồ bộ');
  comment=matched?'Chủ sạp khen bạn ăn mặc gọn gàng, nhanh nhẹn đúng dân đi lấy hàng chuyên nghiệp!':'Trang phục hơi cầu kỳ khi chen chợ sỉ, nhưng vẫn đi khảo giá bình thường.';
  bonusText='Thưởng hợp đồ: Giảm thêm 5% toàn bộ hàng Chợ đầu mối hôm nay & đỡ tốn 5 NL.';
 }else if(ctxId==='business'){
  want='Thanh lịch, chuyên nghiệp (Thanh lịch / Áo khoác / Túi xách)';
  matched=hasStyle('Thanh lịch')||hasType('Áo khoác')||hasType('Túi xách');
  comment=matched?'Phong thái chỉn chu, thanh lịch giúp bạn gây ấn tượng mạnh với đối tác và giới chuyên môn!':'Phong cách khá thoải mái; mặc thêm đồ Thanh lịch hoặc Áo khoác/Túi xách sẽ ghi điểm hơn.';
  bonusText='Thưởng hợp đồ: +25% Danh tiếng & XP khi khảo sát hoặc chụp Lookbook.';
 }else if(ctxId==='cafe'){
  want='Nữ tính, nhẹ nhàng hoặc Thanh lịch (Nữ tính / Đầm / Váy)';
  matched=hasStyle('Nữ tính')||hasStyle('Thanh lịch')||hasType('Đầm')||hasType('Váy');
  comment=matched?'Gu ăn mặc tinh tế khiến mấy bàn bên cạnh tấm tắc khen và chủ động bắt chuyện chia sẻ tin mốt mới!':'Bộ đồ trông dễ chịu; phối thêm Đầm/Váy hoặc style Nữ tính sẽ tăng thêm hứng khởi.';
  bonusText='Thưởng hợp đồ: +8 Tâm trạng thêm khi ghé quán cà phê.';
 }else if(ctxId==='home'){
  want='Thoải mái, nhẹ nhàng (Cơ bản / Đồ bộ / ít lớp)';
  matched=hasStyle('Cơ bản')||hasType('Đồ bộ')||wornItems.length<=3;
  comment=matched?'Trang phục nhẹ nhàng giúp bạn thả lỏng cơ thể và hồi sức nhanh hơn hẳn.':'Đồ hơi nhiều lớp để nằm nghỉ, nhưng nghỉ ngơi vẫn hồi sức tốt.';
  bonusText='Thưởng hợp đồ: Hồi thêm +10 Năng lượng khi nghỉ tại nhà.';
 }else if(ctxId==='park'){
  want='Năng động hoặc đúng mùa (Đường phố / Nữ tính / Đúng mùa)';
  matched=hasStyle('Đường phố')||hasStyle('Nữ tính')||hasSeason;
  comment=matched?'Bộ đồ rất hợp tiết trời hôm nay, dạo công viên ai đi ngang cũng ngoái nhìn khen ngợi!':'Đi dạo thư giãn vẫn rất dễ chịu; phối đồ đúng mùa sẽ vui hơn nữa.';
  bonusText='Thưởng hợp đồ: +6 Tâm trạng thêm khi dạo công viên.';
 }else if(ctxId==='gala'){
  want='Sang trọng, nổi bật (Đầm / Hàng cao cấp / Lễ hội)';
  matched=hasType('Đầm')||hasLux;
  comment=matched?'Bộ cánh lộng lẫy tỏa sáng giữa hội trường! Nhà thiết kế chú ý ngay và tặng thêm suất tài trợ.':'Bạn vẫn vào dự tiệc thoải mái, nhưng mặc Đầm hoặc hàng cao cấp sẽ nổi bật hơn hẳn.';
  bonusText='Thưởng hợp đồ: +35% Danh tiếng & +150.000đ quà tài trợ giao lưu.';
 }else if(ctxId==='resort'){
  want='Thoáng mát mùa Hạ hoặc Nữ tính (Mùa Hạ / Nữ tính / Đầm / Váy)';
  matched=hasSummer||hasStyle('Nữ tính')||hasType('Đầm')||hasType('Váy');
  comment=matched?'Diện mạo chuẩn kỳ nghỉ dưỡng ven sông — tinh thần sảng khoái tuyệt đối!':'Kỳ nghỉ vẫn rất thư thái; diện đồ mùa Hạ hoặc Nữ tính sẽ hồi đầy 100% tâm trạng.';
  bonusText='Thưởng hợp đồ: Hồi đầy 100% Tâm trạng & +15 Năng lượng thêm.';
 }
 return {matched,want,comment,bonusText,mainStyle};
}
function closeWorldEnterModal(){
 const m=document.getElementById('worldEnterModal');
 if(m)m.hidden=true;
}
if(!window._weEscBound){
 window._weEscBound=true;
 document.addEventListener('keydown',e=>{
  const m=document.getElementById('worldEnterModal');
  if(e.key==='Escape'&&m&&!m.hidden){sfx('tap');closeWorldEnterModal();}
 });
}
const WORLD_VENDOR_HINTS={
 park:'Thầy Minh Gieo Quẻ (Miễn phí)',
 cafe:'Cô Ba Vé Số (16:30)',
 market:'Chị Lan Hàng Si (50k)',
 mall:'Bé My Túi Mù (90k)'
};
function openWorldEnterModal(locId){
 const loc=WORLD_LOCATIONS.find(x=>x.id===locId);
 if(!loc)return;
 const distObj=WORLD_DISTRICTS.find(d=>d.id===loc.district)||{name:'',unlockText:''};
 const unlocked=isDistrictUnlocked(loc.district);
 const mTime=state.shopMinutes||DAY_START_MIN;
 const lp=getLifePeriod(mTime);
 const fitEval=evaluateOutfitForContext(loc.ctx);
 const npcsHere=unlocked?getNpcsAtLocation(loc.id,mTime):[];
 const vHint=unlocked?WORLD_VENDOR_HINTS[loc.id]:'';
 const sceneSrc=loc.sceneImg==='home'?(curHome().img||'Assets/iso/home_room.webp'):(loc.sceneImg||('Assets/iso/loc_'+loc.id+'.webp'));
 let m=document.getElementById('worldEnterModal');
 if(!m){
  m=document.createElement('div');
  m.id='worldEnterModal';
  m.className='modal we-modal';
  m.hidden=true;
  m.onclick=(e)=>{if(e.target===m){sfx('tap');closeWorldEnterModal();}};
  document.body.appendChild(m);
 }
 const peopleTags=[];
 if(vHint)peopleTags.push('<span class="we-tag vendor">'+vHint+'</span>');
 for(const n of npcsHere)peopleTags.push('<span class="we-tag npc">'+n.name+'</span>');
 const peopleHtml=peopleTags.length
  ?'<div class="we-people"><small>Đang có mặt ('+lp.label+'):</small><div class="we-tags">'+peopleTags.join('')+'</div></div>'
  :'';
 const lockNote=!unlocked
  ?'<div class="world-locked-note">Khu vực <b>'+distObj.name+'</b> mở khóa khi cửa hàng đạt <b>'+distObj.unlockText+'</b> (hiện tại: Cấp '+(state.level+1)+').</div>'
  :'';
 let footHtml='';
 if(!unlocked){
  footHtml='<button type="button" class="soft" id="weCancelBtn">Đóng</button>';
 }else if(loc.id==='boutique'){
  footHtml='<button type="button" class="soft" id="weCancelBtn">Hủy</button><button type="button" class="primary" id="weConfirmBtn">Vào cửa hàng ngay</button>';
 }else if(loc.id==='home'){
  footHtml='<button type="button" class="soft" id="weCancelBtn">Hủy</button><button type="button" class="soft" id="weDecorBtn">Vào & Trang trí</button><button type="button" class="primary" id="weConfirmBtn">Bước vào nhà</button>';
 }else{
  footHtml='<button type="button" class="soft" id="weCancelBtn">Hủy</button><button type="button" class="primary" id="weConfirmBtn">Bước vào '+loc.short+'</button>';
 }
 m.innerHTML=
  '<div class="we-modal-box">'+
   '<div class="we-banner tint-'+lp.id+'">'+
    '<img src="'+sceneSrc+''+V_IMG+'" alt="'+loc.name+'" draggable="false">'+
    '<div class="we-banner-ov"></div>'+
    '<div class="we-banner-head"><div><small>'+distObj.name.toUpperCase()+'</small><h3>'+loc.name+'</h3></div><span class="decor-tag '+(unlocked?'on':'')+'">'+(unlocked?'Đang mở':'Cần '+distObj.unlockText)+'</span></div>'+
   '</div>'+
   '<div class="we-body">'+
    '<p class="we-desc">'+loc.desc+'</p>'+
    (unlocked?'<div class="we-fit-row"><span class="wo-badge '+(fitEval.matched?'ok':'mid')+'">'+(fitEval.matched?'Trang phục hợp hoàn cảnh':'Trang phục chưa đúng gu lắm')+'</span><button type="button" class="soft we-ward-btn" id="weWardBtn">Đổi đồ</button></div>':'')+
    peopleHtml+
    lockNote+
    '<div class="we-ask">'+(unlocked?'Bạn có muốn bước vào <b>'+loc.name+'</b> không?':'')+'</div>'+
    '<div class="we-actions">'+footHtml+'</div>'+
   '</div>'+
  '</div>';
 m.hidden=false;
 const cBtn=document.getElementById('weCancelBtn');
 if(cBtn)cBtn.onclick=()=>{sfx('tap');closeWorldEnterModal();};
 const wBtn=document.getElementById('weWardBtn');
 if(wBtn)wBtn.onclick=()=>{sfx('tap');closeWorldEnterModal();setTab('wardrobe');};
 const dBtn=document.getElementById('weDecorBtn');
 if(dBtn)dBtn.onclick=()=>{sfx('tap');closeWorldEnterModal();if(window.Home25D)window.Home25D.open({decorate:true});else if(window.IsoCityScene)window.IsoCityScene.open('home',{decorate:true});};
 const okBtn=document.getElementById('weConfirmBtn');
 if(okBtn)okBtn.onclick=()=>{
  sfx('tap');
  closeWorldEnterModal();
  if(loc.id==='boutique'){setTab('shop');return;}
  if(loc.id==='home'&&window.Home25D){window.Home25D.open({decorate:false});return;}
  if(window.IsoCityScene)window.IsoCityScene.open(loc.id,{decorate:false});
 };
}
function renderWorldMap(panel){
 ensureShopClockState(state);
 const L=ensureCityLifeState(ensureLifeState(state));
 const m=state.shopMinutes||DAY_START_MIN;
 const lp=getLifePeriod(m);
 const periods=[
  {id:'morning',label:'Sáng',r:'07–09h'},
  {id:'noon',label:'Trưa',r:'09–12h'},
  {id:'afternoon',label:'Chiều',r:'12–17h'},
  {id:'evening',label:'Tối',r:'17–21h'},
  {id:'night',label:'Đêm',r:'21–24h'}
 ];
 const curLoc=WORLD_LOCATIONS.find(x=>x.id===worldLocId)||WORLD_LOCATIONS[2];
 const locUnlocked=isDistrictUnlocked(curLoc.district);
 const distObj=WORLD_DISTRICTS.find(d=>d.id===curLoc.district);
 const fitEval=evaluateOutfitForContext(curLoc.ctx);
 const canSpendCity=state.phase!=='open';
 const tooLate=state.phase==='closed'&&m>=DAY_END_MIN;

 const clockBar='<div class="world-clock-strip">'+
  '<div class="world-clock-now"><b>'+fmtClock(m)+'</b><span>'+lp.label+' · '+lp.desc+'</span></div>'+
  '<div class="world-period-pills">'+periods.map(p=>'<span class="wp-pill '+(lp.id===p.id?'active':'')+'">'+p.label+' <small>'+p.r+'</small></span>').join('')+'</div>'+
  (state.phase==='closed'?'<button class="primary world-sleep-btn" id="worldNextDayBtn">Ngủ & Sang ngày '+(state.day+1)+'</button>':'')+
 '</div>';

 const distBar='<div class="world-districts-bar">'+WORLD_DISTRICTS.map(d=>{
  const ok=isDistrictUnlocked(d.id);
  const act=curLoc.district===d.id;
  return '<span class="wd-chip '+(ok?'unlocked':'locked')+(act?' active':'')+'">'+d.name+(ok?'':' · '+d.unlockText)+'</span>';
 }).join('')+'</div>';

 ensureCityNpcState(state);
 const pinsHtml=WORLD_LOCATIONS.map(loc=>{
  const ok=isDistrictUnlocked(loc.district);
  const act=loc.id===curLoc.id;
  const done=!!L.cityUsedToday[loc.id];
  const hereNpcs=ok?getNpcsAtLocation(loc.id,m):[];
  const npcAvatars=hereNpcs.length?'<span class="wp-npc-avas" title="'+hereNpcs.map(n=>n.name).join(', ')+'">'+hereNpcs.slice(0,3).map(n=>'<img class="wp-npc-ava" src="'+n.portrait+''+V_IMG+'" alt="'+n.name+'">').join('')+'</span>':'';
  return '<button type="button" class="world-pin '+(act?'active':'')+' '+(ok?'':'locked')+' '+(done?'done':'')+'" data-wloc="'+loc.id+'" style="left:'+loc.x+'%;top:'+loc.y+'%">'+
   '<span class="wp-dot"></span><span class="wp-label">'+loc.short+(ok?'':' (Khóa)')+'</span>'+npcAvatars+
  '</button>';
 }).join('');
 const quickStrip='<div class="world-quick-strip" aria-label="Chọn nhanh địa điểm">'+WORLD_LOCATIONS.map(loc=>{
  const ok=isDistrictUnlocked(loc.district);
  const act=loc.id===curLoc.id;
  const hereNpcs=ok?getNpcsAtLocation(loc.id,m):[];
  return '<button type="button" class="wqs-btn '+(act?'active':'')+' '+(ok?'':'locked')+'" data-wloc="'+loc.id+'">'+loc.short+(hereNpcs.length?' <span class="wqs-dot">'+hereNpcs.length+'</span>':'')+'</button>';
 }).join('')+'</div>';
 const sceneSrc=curLoc.sceneImg==='home'?(curHome().img||'Assets/iso/home_room.webp'):(curLoc.sceneImg||'Assets/iso/world_map.webp');

 // Build action buttons for selected location
 let actionsHtml='';
 if(!locUnlocked){
  actionsHtml='<div class="world-locked-note">Khu vực <b>'+distObj.name+'</b> sẽ mở khóa khi cửa hàng đạt <b>'+distObj.unlockText+'</b> (hiện tại: Cấp '+(state.level+1)+').</div>';
 }else if(curLoc.id==='boutique'){
  actionsHtml='<div class="world-actions-grid">'+
   '<button class="primary" data-wact="go_shop">Vào cửa hàng An Nhiên Boutique</button>'+
   '<button class="soft" data-wact="go_wardrobe">Đổi trang phục cá nhân</button>'+
  '</div>';
 }else if(curLoc.id==='home'){
  const rested=!!L.restedToday;
  actionsHtml='<div class="world-actions-grid">'+
   '<button class="primary" data-wact="home_rest" '+(rested||!canSpendCity?'disabled':'')+'>'+(rested?'Đã nghỉ ngơi hôm nay':!canSpendCity?'Đang mở tiệm':'Nghỉ ngơi tại nhà (+'+(fitEval.matched?'35':'25')+' NL, +15 TT · 45 phút)')+'</button>'+
   '<button class="soft" data-wact="go_wardrobe">Mở tủ đồ & Thay trang phục</button>'+
   '<button class="secondary" data-wact="go_home_tab">Xem danh sách nâng cấp nhà</button>'+
   (state.phase==='closed'?'<button class="primary" data-wact="sleep_next">Đi ngủ · Bắt đầu Ngày '+(state.day+1)+' (07:00)</button>':'')+
  '</div>';
 }else if(curLoc.id==='park'){
  const used=!!L.cityUsedToday.park,ft=ensureDailyActivities(state).fortune;
  actionsHtml='<div class="world-actions-grid">'+
   '<button class="primary" data-wact="enter_park_25d">Vào Công viên 2.5D</button>'+
   '<button class="primary" data-wact="park_walk" '+(used||!canSpendCity||tooLate?'disabled':'')+'>'+(used?'Đã dạo công viên hôm nay':!canSpendCity?'Đang mở tiệm (đóng tiệm để đi)':tooLate?'Đã 24:00 · Về nhà nghỉ':'Dạo công viên (+'+(fitEval.matched?'18':'12')+' TT, +1 DT · 30 phút)')+'</button>'+
   '<button class="soft" data-wact="open_daily_fortune">'+(ft.done?'Quẻ hôm nay: '+ft.title:'Gặp Thầy Minh Gieo Quẻ (Miễn phí)')+'</button>'+
  '</div>';
 }else if(curLoc.id==='cafe'){
  const used=!!L.cityUsedToday.cafe;
  const nextTr=curTrend(state.day+1);
  actionsHtml=(L.trendPeekDone?'<div class="world-tip-banner">Tin thời trang ngày mai: Khách sẽ chuộng phong cách <b>'+nextTr.style+'</b>'+(nextTr.tag?' ('+nextTr.tag+')':'')+'!</div>':'')+
   '<div class="world-actions-grid">'+
   '<button class="primary" data-wact="enter_cafe_25d">Vào Quán cà phê 2.5D</button>'+'<button class="primary" data-wact="cafe_visit" '+(used||!canSpendCity||tooLate?'disabled':'')+'>'+(used?'Đã ghé quán hôm nay':!canSpendCity?'Đang mở tiệm (đóng tiệm để đi)':tooLate?'Đã 24:00 · Về nhà nghỉ':'Uống cà phê & hóng xu hướng (45.000đ · +18 NL, +'+(fitEval.matched?'20':'12')+' TT · 45 phút)')+'</button>'+
   '<button class="soft" data-wact="open_daily_lottery">Gặp Cô Ba Vé Số ('+ensureDailyActivities(state).lottery.tickets.length+'/3 tờ · 16:30)</button>'+
   '<button class="soft" data-wact="go_social_tab">Gặp gỡ & Trò chuyện NPC</button>'+
  '</div>';
 }else if(curLoc.id==='market'){
  const scouted=!!L.cityUsedToday.market;
  actionsHtml=(L.wholesaleOutfitBuff?'<div class="world-tip-banner">Đã kích hoạt ưu đãi đồ năng động: <b>Giảm thêm 5%</b> toàn bộ giá nhập tại Chợ đầu mối hôm nay!</div>':'')+
   '<div class="world-actions-grid">'+
   '<button class="primary" data-wact="enter_nightmarket_25d">Vào Chợ đêm Phố cổ 2.5D</button>'+
   '<button class="primary" data-wact="go_market_import">Vào Chợ đầu mối nhập hàng ngay</button>'+
   '<button class="soft" data-wact="market_scout" '+(scouted||!canSpendCity||tooLate?'disabled':'')+'>'+(scouted?'Đã khảo giá sỉ hôm nay':!canSpendCity?'Đang mở tiệm':tooLate?'Đã 24:00 · Về nhà nghỉ':'Khảo giá & mặc cả chủ sạp ('+(fitEval.matched?'5':'10')+' NL · 45 phút)')+'</button>'+
   '<button class="soft" data-wact="open_daily_thrift">'+(ensureDailyActivities(state).thrift.done?'Chị Lan Hàng Si (Đã săn hôm nay)':'Săn hàng Si cùng Chị Lan (50k · 10 NL)')+'</button>'+
  '</div>';
 }else if(curLoc.id==='mall'){
  const used=!!L.cityUsedToday.mall;
  actionsHtml='<div class="world-actions-grid">'+
   '<button class="primary" data-wact="enter_mall_25d">Vào Trung tâm thương mại 2.5D</button>'+
   '<button class="primary" data-wact="mall_study" '+(used||!canSpendCity||tooLate?'disabled':'')+'>'+(used?'Đã khảo sát TTTM hôm nay':!canSpendCity?'Đang mở tiệm':tooLate?'Đã 24:00 · Về nhà nghỉ':'Khảo sát thương hiệu (+'+(fitEval.matched?'3':'2')+' DT, +'+(fitEval.matched?'20':'15')+' XP · 15 NL · 60 phút)')+'</button>'+
   '<button class="soft" data-wact="open_daily_blindbox">'+(ensureDailyActivities(state).blindBox.done?'Quầy Túi mù Bé My (Đã mở)':'Bóc Túi mù phụ kiện cùng Bé My (90k)')+'</button>'+
   '<button class="soft" data-wact="go_shop_tab">Mua sắm đồ dùng cá nhân</button>'+
  '</div>';
 }else if(curLoc.id==='salon'){
  actionsHtml='<div class="world-actions-grid">'+
   '<button class="primary" data-wact="enter_salon_25d">Vào Salon Làm đẹp 2.5D</button>'+
   '<button class="soft" data-wact="open_salon">Chọn nhanh 22 kiểu tóc & 15 trang điểm</button>'+
  '</div>';
 }else if(curLoc.id==='studio'){
  actionsHtml='<div class="world-actions-grid">'+
   '<button class="primary" data-wact="open_studio">Mở Studio Chụp Ảnh & Album Lookbook</button>'+
  '</div>';
 }else if(curLoc.id==='gala'){
  const used=!!L.cityUsedToday.gala;
  actionsHtml='<div class="world-actions-grid">'+
   '<button class="primary" data-wact="open_contest">Tham gia Cuộc thi Phối đồ (3 Giám khảo chấm điểm)</button>'+
   '<button class="soft" data-wact="gala_attend" '+(used||!canSpendCity||tooLate?'disabled':'')+'>'+(used?'Đã dự tiệc giao lưu hôm nay':!canSpendCity?'Đang mở tiệm':tooLate?'Đã 24:00 · Về nhà nghỉ':'Dự tiệc giao lưu thiết kế (250.000đ · 25 NL · 90 phút)')+'</button>'+
  '</div>';
 }else if(curLoc.id==='resort'){
  const used=!!L.cityUsedToday.resort;
  actionsHtml='<div class="world-actions-grid">'+
   '<button class="primary" data-wact="enter_resort_25d">Vào Khu nghỉ dưỡng 2.5D</button>'+
   '<button class="primary" data-wact="enter_restaurant_25d">Vào Nhà hàng Minh Khôi 2.5D</button>'+
   '<button class="primary" data-wact="resort_relax" '+(used||!canSpendCity||tooLate?'disabled':'')+'>'+(used?'Đã nghỉ dưỡng hôm nay':!canSpendCity?'Đang mở tiệm':tooLate?'Đã 24:00 · Về nhà nghỉ':'Nghỉ dưỡng ven sông (300.000đ · hồi '+(fitEval.matched?'+75 NL & đầy TT':'+60 NL, +40 TT')+', +3 DT · 90 phút)')+'</button>'+
  '</div>';
 }

 const outfitCard='<div class="world-outfit-box '+(fitEval.matched?'is-match':'')+'">'+
  '<div class="wo-head"><span>Trang phục đang mặc: <b>'+fitEval.mainStyle+'</b></span><span class="wo-badge '+(fitEval.matched?'ok':'mid')+'">'+(fitEval.matched?'Hợp hoàn cảnh':'Chưa đúng gu lắm')+'</span></div>'+
  '<p class="wo-comment">'+fitEval.comment+'</p>'+
  '<div class="wo-foot"><small>Gợi ý: '+fitEval.want+' · '+fitEval.bonusText+'</small><button type="button" class="soft wo-change-btn" data-wact="go_wardrobe">Đổi đồ ngay</button></div>'+
 '</div>';

 const startPos=lastWorldLocCoords||{x:curLoc.x,y:curLoc.y};
 panel.innerHTML=clockBar+distBar+
  '<div class="world-map-stage tint-'+lp.id+'">'+
   '<img class="world-map-img" src="Assets/iso/world_map.webp'+V_IMG+'" alt="Bản đồ thành phố An Nhiên" draggable="false">'+
   '<div class="world-map-tint"></div>'+
   pinsHtml+
   '<div class="world-player-marker" id="worldPlayerMarker" style="left:'+startPos.x+'%;top:'+startPos.y+'%" title="Vị trí của An Nhiên"><img src="Assets/iso/chibi_owner.webp'+V_IMG+'" alt="An Nhiên" draggable="false"></div>'+
  '</div>'+
  quickStrip;

 if($('worldNextDayBtn'))$('worldNextDayBtn').onclick=()=>{sfx('tap');nextDay();};
 const pm=$('worldPlayerMarker');
 if(pm){
  pm.getBoundingClientRect();
  requestAnimationFrame(()=>{
   pm.style.left=curLoc.x+'%';
   pm.style.top=curLoc.y+'%';
   lastWorldLocCoords={x:curLoc.x,y:curLoc.y};
  });
 }
 panel.querySelectorAll('[data-wloc]').forEach(b=>b.onclick=()=>{
  const lid=b.dataset.wloc;
  if(!lid)return;
  worldLocId=lid;
  sfx('tap');
  const nextLoc=WORLD_LOCATIONS.find(x=>x.id===lid);
  panel.querySelectorAll('[data-wloc]').forEach(el=>el.classList.toggle('active',el.dataset.wloc===lid));
  const marker=$('worldPlayerMarker');
  if(marker&&nextLoc){
   marker.style.left=nextLoc.x+'%';
   marker.style.top=nextLoc.y+'%';
   lastWorldLocCoords={x:nextLoc.x,y:nextLoc.y};
  }
  openWorldEnterModal(lid);
 });
 panel.querySelectorAll('[data-cnpc]').forEach(b=>b.onclick=()=>{
  sfx('tap');openCityNpcDialogue(b.dataset.cnpc);
 });
 panel.querySelectorAll('[data-enter-25d]').forEach(b=>b.onclick=()=>{
  const lid=b.getAttribute('data-enter-25d');
  if(!lid||!isDistrictUnlocked((WORLD_LOCATIONS.find(x=>x.id===lid)||{}).district))return;
  sfx('tap');
  if(lid==='home'&&window.Home25D){window.Home25D.open({decorate:b.getAttribute('data-enter-decor')==='1'});}else if(window.IsoCityScene){window.IsoCityScene.open(lid,{decorate:b.getAttribute('data-enter-decor')==='1'});}
 });
 panel.querySelectorAll('[data-wact]').forEach(b=>b.onclick=()=>runWorldLocationAction(b.dataset.wact,curLoc.id));
}
function runWorldLocationAction(act,locId){
  const L=ensureCityLifeState(ensureLifeState(state));
  const curLoc=WORLD_LOCATIONS.find(x=>x.id===(locId||worldLocId))||WORLD_LOCATIONS[2];
  const fitEval=evaluateOutfitForContext(curLoc.ctx);
  const m=state.shopMinutes||DAY_START_MIN;
  const canSpendCity=state.phase!=='open';
  const tooLate=state.phase==='closed'&&m>=DAY_END_MIN;
  const reserve=shopRent();
  if(act==='go_shop'){sfx('tap');setTab('shop');return;}
  if(act==='open_salon'){sfx('tap');openBeautySalonModal();return;}
  if(act==='open_studio'){sfx('tap');openStudioModal('shoot');return;}
  if(act==='open_studio_album'){sfx('tap');openStudioModal('album');return;}
  if(act==='open_contest'){sfx('tap');openFashionContestModal();return;}
  if(act==='open_daily_lottery'){sfx('tap');openDailyActivityModal('lottery');return;}
  if(act==='open_daily_blindbox'){sfx('tap');openDailyActivityModal('blindbox');return;}
  if(act==='open_daily_thrift'){sfx('tap');openDailyActivityModal('thrift');return;}
  if(act==='open_daily_fortune'){sfx('tap');openDailyActivityModal('fortune');return;}
  if(act==='go_wardrobe'){sfx('tap');setTab('wardrobe');return;}
  if(act==='go_home_tab'){sfx('tap');lifeTab='home';renderLife();return;}
  if(act==='go_shop_tab'){sfx('tap');lifeTab='shop';renderLife();return;}
  if(act==='go_social_tab'){sfx('tap');lifeTab='social';renderLife();return;}
  if(act==='go_market_import'){sfx('tap');supplierFilter='market';setTab('import');return;}
  if(act==='sleep_next'){sfx('tap');nextDay();return;}
  const blockCityReason=(used)=>{
   if(!canSpendCity){sfx('error');toast('Đang mở cửa tiệm — hãy đóng tiệm xong mới thực hiện hoạt động này.');return true;}
   if(tooLate){sfx('error');toast('Đã 24:00 khuya rồi — hãy về nhà đi ngủ để sang ngày mới.');return true;}
   if(used){sfx('tap');toast('Bạn đã thực hiện hoạt động này hôm nay rồi.');return true;}
   return false;
  };
  if(act==='home_rest'){
   if(!canSpendCity){sfx('error');toast('Đang mở cửa tiệm — hãy đóng tiệm xong mới về nhà nghỉ ngơi.');return;}
   if(L.restedToday){sfx('tap');toast('Bạn đã nghỉ ngơi tại nhà hôm nay rồi.');return;}
   const addE=fitEval.matched?35:25;
   L.restedToday=true;L.energy=Math.min(100,L.energy+addE);L.mood=Math.min(100,L.mood+15);
   advanceCityClock(45);sfx('heart');save();render();
   toast('Đã nghỉ ngơi tại '+curHome().name+' (+'+addE+' NL, +15 TT)!');
   return;
  }
  if(act==='park_walk'){
   if(blockCityReason(L.cityUsedToday.park))return;
   const addM=fitEval.matched?18:12;
   L.cityUsedToday.park=true;L.mood=Math.min(100,L.mood+addM);state.rep+=1;
   advanceCityClock(30);sfx('heart');save();render();
   toast('Tản bộ công viên thật dễ chịu (+'+addM+' TT, +1 DT)!');
   setTimeout(()=>maybeTriggerCityEvent(curLoc.id),120);
   return;
  }
  if(act==='enter_cafe_25d'){sfx('tap');if(window.Cafe25D&&window.Cafe25D.open){window.Cafe25D.open();}else{toast('Không gian Quán cà phê 2.5D đang tải...');}return;}
 if(act==='enter_park_25d'){sfx('tap');if(window.Park25D&&window.Park25D.open){window.Park25D.open();}else{toast('Không gian Công viên 2.5D đang tải...');}return;}
 if(act==='enter_restaurant_25d'){sfx('tap');if(window.Restaurant25D&&window.Restaurant25D.open){window.Restaurant25D.open();}else{toast('Không gian Nhà hàng 2.5D đang tải...');}return;}
 if(act==='enter_mall_25d'){sfx('tap');if(window.Mall25D&&window.Mall25D.open){window.Mall25D.open();}else{toast('Không gian TTTM 2.5D đang tải...');}return;}
 if(act==='enter_salon_25d'){sfx('tap');if(window.Salon25D&&window.Salon25D.open){window.Salon25D.open();}else{toast('Không gian Salon 2.5D đang tải...');}return;}
 if(act==='enter_resort_25d'){sfx('tap');if(window.Resort25D&&window.Resort25D.open){window.Resort25D.open();}else{toast('Không gian Khu nghỉ dưỡng 2.5D đang tải...');}return;}
 if(act==='enter_nightmarket_25d'){sfx('tap');if(window.NightMarket25D&&window.NightMarket25D.open){window.NightMarket25D.open();}else{toast('Không gian Chợ đêm 2.5D đang tải...');}return;}
  if(act==='cafe_visit'){
   if(blockCityReason(L.cityUsedToday.cafe))return;
   if(45>state.cash-reserve){sfx('error');toast('Cần giữ đủ '+fmt(reserve)+' phí mặt bằng.');return;}
   const addM=fitEval.matched?20:12;
   state.cash-=45;state.spent+=45;L.cityUsedToday.cafe=true;L.trendPeekDone=true;
   L.energy=Math.min(100,L.energy+18);L.mood=Math.min(100,L.mood+addM);
   advanceCityClock(45);sfx('heart');save();render();
   const nt=curTrend(state.day+1);
   toast('Cà phê thơm quá (+18 NL, +'+addM+' TT)! Nghe lỏm xu hướng mai: '+nt.style+'.');
   setTimeout(()=>maybeTriggerCityEvent(curLoc.id),120);
   return;
  }
  if(act==='market_scout'){
   if(blockCityReason(L.cityUsedToday.market))return;
   const costE=fitEval.matched?5:10;
   if(L.energy<costE){sfx('error');toast('Hơi mệt rồi, hãy nghỉ ngơi trước khi đi chợ.');return;}
   L.energy=Math.max(0,L.energy-costE);L.cityUsedToday.market=true;
   if(fitEval.matched)L.wholesaleOutfitBuff=true;
   addSkillXp(10);advanceCityClock(45);sfx('buy');save();render();
   toast(fitEval.matched?'Chủ sạp rất ưng phong cách năng động! Giảm thêm 5% giá nhập Chợ đầu mối hôm nay.':'Đã khảo giá xong tại Chợ đầu mối (+10 XP).');
   setTimeout(()=>maybeTriggerCityEvent(curLoc.id),120);
   return;
  }
  if(act==='mall_study'){
   if(blockCityReason(L.cityUsedToday.mall))return;
   if(L.energy<15){sfx('error');toast('Cần ít nhất 15 NL để đi khảo sát TTTM.');return;}
   L.energy=Math.max(0,L.energy-15);L.cityUsedToday.mall=true;
   const repAdd=fitEval.matched?3:2,xpAdd=fitEval.matched?20:15;
   state.rep+=repAdd;addSkillXp(xpAdd);advanceCityClock(60);sfx('levelUp');save();render();
   toast('Khảo sát Trung tâm thương mại thành công (+'+repAdd+' DT, +'+xpAdd+' XP)!');
   setTimeout(()=>maybeTriggerCityEvent(curLoc.id),120);
   return;
  }
  if(act==='gala_attend'){
   if(blockCityReason(L.cityUsedToday.gala))return;
   if(250>state.cash-reserve){sfx('error');toast('Không đủ tiền dự tiệc (cần giữ '+fmt(reserve)+' phí mặt bằng).');return;}
   if(L.energy<25){sfx('error');toast('Cần ít nhất 25 NL để dự tiệc thời trang.');return;}
   state.cash-=250;state.spent+=250;L.energy=Math.max(0,L.energy-25);L.cityUsedToday.gala=true;
   const repAdd=fitEval.matched?8:6;
   state.rep+=repAdd;addSkillXp(35);
   if(fitEval.matched)state.cash+=150;
   advanceCityClock(90);sfx('levelUp');save();render();
   toast(fitEval.matched?'Tỏa sáng tại Hội trường thời trang (+8 DT, +35 XP & +150.000đ tài trợ)!':'Giao lưu thành công tại Hội trường thời trang (+6 DT, +35 XP)!');
   setTimeout(()=>maybeTriggerCityEvent(curLoc.id),120);
   return;
  }
  if(act==='resort_relax'){
   if(blockCityReason(L.cityUsedToday.resort))return;
   if(300>state.cash-reserve){sfx('error');toast('Không đủ tiền nghỉ dưỡng (cần giữ '+fmt(reserve)+' phí mặt bằng).');return;}
   state.cash-=300;state.spent+=300;L.cityUsedToday.resort=true;
   L.energy=Math.min(100,L.energy+(fitEval.matched?75:60));
   L.mood=fitEval.matched?100:Math.min(100,L.mood+40);
   state.rep+=3;advanceCityClock(90);sfx('heart');save();render();
   toast(fitEval.matched?'Kỳ nghỉ ven sông tuyệt đỉnh — hồi đầy Tâm trạng, +75 NL & +3 DT!':'Nghỉ dưỡng ven sông thật thư thái (+60 NL, +40 TT, +3 DT)!');
   return;
  }
}
window.CitySceneBridge={
 getHomeId:()=>ensureLifeState(state).homeId||'home_room',
 getOwnedPersonalItems:()=>ensureLifeState(state).ownedItems||[],
 getHomeDecor:()=>ensureLifeState(state).homeDecor,
 canSleep:()=>state.phase==='closed',
 getPeriodId:()=>getLifePeriod(state.shopMinutes||DAY_START_MIN).id,
 getLocationMeta:(locId)=>{
  const loc=WORLD_LOCATIONS.find(x=>x.id===locId)||WORLD_LOCATIONS[0];
  const dist=WORLD_DISTRICTS.find(d=>d.id===loc.district)||{name:''};
  const m=state.shopMinutes||DAY_START_MIN;
  const lp=getLifePeriod(m);
  return {
   name:loc.name,
   districtName:dist.name,
   clockText:fmtClock(m),
   periodLabel:lp.label,
   fitMatched:evaluateOutfitForContext(loc.ctx).matched
  };
 },
 getNpcsAtLocation:(locId)=>{
  ensureCityNpcState(state);
  const L=ensureLifeState(state);
  const m=state.shopMinutes||DAY_START_MIN;
  return getNpcsAtLocation(locId,m).map(n=>({
   id:n.id,name:n.name,job:n.job,portrait:n.portrait,
   talked:(L.cityNpcTalked||[]).includes(n.id)
  }));
 },
 openNpcDialogue:(npcId)=>openCityNpcDialogue(npcId),
 triggerAction:(actId)=>{
  const lid=(window.IsoCityScene&&window.IsoCityScene.getActiveLoc())||worldLocId;
  if(actId==='go_wardrobe'||actId==='go_shop_tab'||actId==='go_market_import'||actId==='sleep_next'){
   if(window.IsoCityScene&&window.IsoCityScene.isOpen())window.IsoCityScene.close(true);
  }
  runWorldLocationAction(actId,lid);
 },
 spendCash:(cost,label)=>window.GameEconomy.spendCash(cost,label),
 fmt:(v)=>fmt(v),
 sfx:(k)=>sfx(k),
 toast:(msg)=>toast(msg),
 save:()=>save(),
 refreshTop:()=>{renderTop();if($('lifeCash'))$('lifeCash').textContent=fmt(state.cash);},
 petCat:()=>{
  const L=ensureLifeState(state);
  if(!L.homeDecor.pettedCatToday){
   L.homeDecor.pettedCatToday=true;
   L.mood=Math.min(100,L.mood+4);
   sfx('heart');save();renderTop();
   toast('Vuốt ve Mèo Mỡ thật thư giãn (+4 Tâm trạng)!');
   return {msg:'Meo meo~ (+4 Tâm trạng)'};
  }
  sfx('tap');
  return {msg:'Mỡ đang lim dim ngủ ngon lành~'};
 },
 onSceneClosed:()=>{
  if(tab==='life')renderLife();
 }
};


// ===== v4.1.0: BẢN TIN BUỔI SÁNG 07:00 & HỒ SƠ HÀNH TRÌNH AN NHIÊN =====
function showMorningBriefing(){
 const modalEl=$('modal');
 if((modalEl&&!modalEl.hidden)||activeStory)return;
 ensureCityNpcState(state);
 ensurePhase4State(state);
 const w=curWeather(),tr=curTrend(),ev=curEvent(),fest=curFestivalDay();
 const theme=CONTEST_THEMES[(state.day||1)%CONTEST_THEMES.length];
 const bonusVis=state.regularVisitorBonus||0;
 const activeNpcs=CITY_NPCS.filter(n=>(state.cityNpcRel[n.id]||0)>=40);
 const body='<div class="morning-brief">'+
  '<div class="mb-top"><span class="mb-time">07:00 · NGÀY '+state.day+'</span><b>Chào buổi sáng tại thành phố!</b></div>'+
  '<div class="mb-grid">'+
   '<div class="mb-item"><small>Thời tiết & Xu hướng</small><b>'+w.label+'</b><span>Xu hướng: '+(tr.name||(tr.styles&&tr.styles.join(', '))||'Cơ bản')+(tr.bonus?' (+'+Math.round(tr.bonus*100)+'%)':'')+'</span></div>'+
   '<div class="mb-item"><small>Sự kiện & Lễ hội</small><b>'+(fest?fest.name:ev.name)+'</b><span>'+(fest?'Chuẩn bị Quốc phục lễ hội!':ev.desc)+'</span></div>'+
   '<div class="mb-item"><small>Khách thưởng hôm nay</small><b>'+(bonusVis>0?'+'+bonusVis+' khách đặt lịch ghé tiệm':'Nhịp khách tiêu chuẩn')+'</b><span>'+(activeNpcs.length?activeNpcs.length+' NPC thành phố đang hỗ trợ buff':'Trò chuyện NPC đạt 40đ để mở buff')+'</span></div>'+
   '<div class="mb-item"><small>Chủ đề Hội trường thời trang</small><b>'+theme.name+'</b><span>'+theme.want+'</span></div>'+
  '</div>'+
  '<div class="p4-btns">'+
   '<button type="button" class="primary" id="mbGoShop">Vào cửa hàng chuẩn bị</button>'+
   '<button type="button" class="soft" id="mbGoCity">Ra thành phố buổi sáng (07:00)</button>'+
  '</div>'+
 '</div>';
 modal('Bản Tin Buổi Sáng · Ngày '+state.day,body);
 if($('mbGoShop'))$('mbGoShop').onclick=()=>{sfx('tap');closeModal();setTab('shop');};
 if($('mbGoCity'))$('mbGoCity').onclick=()=>{sfx('tap');closeModal();lifeTab='map';setTab('life');};
}
function renderJourneyTab(panel){
 ensureCityNpcState(state);
 ensurePhase4State(state);
 const L=ensureLifeState(state),h=curHome(),lb=lifeBonus();
 const ownItems=personalItems.filter(it=>it.kind==='own'&&L.ownedItems.includes(it.id));
 const hIdx=Math.max(0,homes.findIndex(x=>x.id===L.homeId));
 const pts=hIdx*20+ownItems.length*8;
 const rank=pts>=120?'Biểu tượng Thượng lưu':pts>=80?'Doanh nhân Thành đạt':pts>=45?'Phong cách Thành thị':pts>=20?'Cuộc sống Ổn định':'Khởi đầu Giản dị';
 panel.innerHTML=
  '<div class="journey-hero">'+
   '<div class="jh-left"><small>HÀNH TRÌNH SỰ NGHIỆP & PHONG CÁCH SỐNG</small><h3>'+(lvl().name||'An Nhiên Boutique')+'</h3><p>Ngày '+state.day+' · Đẳng cấp sống: <b>'+rank+'</b> · Nhà hiện tại: <b>'+h.name+'</b></p></div>'+
   '<div class="jh-stats">'+
    '<div><small>Cúp Sàn diễn</small><b>'+(state.contestWins||0)+'</b></div>'+
    '<div><small>Album Lookbook</small><b>'+(state.lookbookAlbum||[]).length+'</b></div>'+
    '<div><small>Tài sản cá nhân</small><b>'+ownItems.length+'/'+personalItems.filter(x=>x.kind==='own').length+'</b></div>'+
    '<div><small>Hiệu ứng Đời sống</small><b>+'+Math.round(lb.budget*100)+'% giá · +'+lb.visitors+' khách</b></div>'+
   '</div>'+
  '</div>'+
  '<div class="journey-section"><h4>'+CITY_NPCS.length+' Nhân vật thành phố & Mốc đặc quyền (40đ)</h4><div class="journey-npc-grid">'+
   CITY_NPCS.map(n=>{
    const p=state.cityNpcRel[n.id]||0;
    const mem=state.npcMemory[n.name];
    return '<div class="jnpc-card '+(p>=40?'active':'')+'" data-jnpc-prof="'+n.id+'" style="cursor:pointer">'+
     '<img src="'+(n.portraitReal||n.portrait)+''+V_IMG+'" alt="'+n.name+'">'+
     '<div class="jnpc-body"><b>'+n.name+' <span>'+n.job+'</span></b><div class="jnpc-bar"><i style="width:'+Math.min(100,p)+'%"></i></div><small>♥ '+p+'/100'+(p>=40?' · Đã mở đặc quyền':'')+(mem&&mem.lastItemName?' · Nhớ: '+mem.lastItemName:'')+'</small></div>'+
    '</div>';
   }).join('')+
  '</div></div>'+
  '<div class="journey-section"><div class="js-head"><h4>Bộ sưu tập Tài sản & Kỷ niệm</h4><button type="button" class="soft" id="journeyOpenAlbum">Mở Album Lookbook ('+(state.lookbookAlbum||[]).length+')</button></div>'+
   '<div class="hsh-assets">'+(ownItems.length?ownItems.map(a=>'<span class="hsh-chip">'+a.name+'</span>').join(''):'<span class="hsh-chip muted">Chưa sở hữu xe cộ, đồ hiệu hay nội thất cá nhân nào</span>')+'</div>'+
  '</div>';
 if($('journeyOpenAlbum'))$('journeyOpenAlbum').onclick=()=>{sfx('tap');openStudioModal('album');};
 panel.querySelectorAll('[data-jnpc-prof]').forEach(el=>el.onclick=()=>{sfx('tap');openNpcProfileModal(el.dataset.jnpcProf);});
}

function renderLife(){
 const L=ensureLifeState(state),h=curHome(),lb=lifeBonus();
 $('lifeCash').textContent=fmt(state.cash);
 $('lifeOverview').innerHTML=
  '<div class="life-stat"><small>Năng lượng</small><b>'+L.energy+'/100</b><div class="life-bar energy"><i style="width:'+L.energy+'%"></i></div></div>'+
  '<div class="life-stat"><small>Tâm trạng</small><b>'+L.mood+'/100'+(L.mood>=80?' · +5% giá':'')+'</b><div class="life-bar mood"><i style="width:'+L.mood+'%"></i></div></div>'+
  '<div class="life-stat"><small>Chỗ ở hiện tại</small><b>'+h.name+'</b><small style="margin-top:4px;text-transform:none">Thuê '+fmt(h.rent)+'/ngày</small></div>'+
  '<div class="life-stat"><small>Hiệu ứng đời sống</small><b>+'+Math.round(lb.budget*100)+'% ngân sách · +'+lb.visitors+' khách</b><small style="margin-top:4px;text-transform:none">Nhập sỉ -'+Math.round((1-lb.wholesaleMult)*100)+'% · Phí -'+Math.round((1-lb.rentMult)*100)+'%</small></div>';
 ensureExtraState(state);
 const dq=$('dailyQuests');
 if(dq){
  dq.innerHTML=state.quests.map(q=>{
   const ready=q.prog>=q.goal&&!q.claimed;
   return '<div class="quest-card '+(q.claimed||ready?'done':'')+'"><small>NHIỆM VỤ NGÀY · '+q.prog+'/'+q.goal+'</small><b>'+q.label+'</b><small>Thưởng: +'+fmt(q.rewardCash)+' · +'+q.rewardRep+' DT</small><button class="'+(ready?'primary':'secondary')+'" data-qclaim="'+q.id+'" '+(ready?'':'disabled')+'>'+(q.claimed?'Đã nhận thưởng':ready?'Nhận thưởng ngay':'Đang thực hiện')+'</button></div>';
  }).join('');
  dq.querySelectorAll('[data-qclaim]').forEach(b=>b.onclick=()=>{
   const q=state.quests.find(x=>x.id===b.dataset.qclaim);if(!q||q.claimed||q.prog<q.goal)return;
   q.claimed=true;state.cash+=q.rewardCash;state.rep+=q.rewardRep;
   sfx('levelUp');save();render();toast('Nhận thưởng nhiệm vụ: +'+fmt(q.rewardCash)+' & +'+q.rewardRep+' danh tiếng!');
  });
 }
 if(lifeTab==='daily')lifeTab='map';
 const subTabs=[['map','Bản đồ thành phố'],['home','Nhà riêng'],['shop','Mua sắm cá nhân'],['social','Mối quan hệ'],['journey','Hành trình']];
 $('lifeSubTabs').innerHTML=subTabs.map(([k,label])=>'<button class="'+(lifeTab===k?'active':'')+'" data-ltab="'+k+'">'+label+'</button>').join('');
 $('lifeSubTabs').querySelectorAll('[data-ltab]').forEach(b=>b.onclick=()=>{if(window.IsoCityScene&&window.IsoCityScene.isOpen())window.IsoCityScene.close(true);lifeTab=b.dataset.ltab;renderLife()});
 const panel=$('lifePanel');
 if(lifeTab==='map'){if(window.IsoCityScene&&window.IsoCityScene.isOpen()){window.IsoCityScene.refresh();return;}renderWorldMap(panel);return;}
 if(lifeTab==='journey'){renderJourneyTab(panel);return;}
 const lifestyleScore=()=>{
  const hIdx=Math.max(0,homes.findIndex(x=>x.id===L.homeId));
  const ownCnt=(L.ownedItems||[]).length;
  const pts=hIdx*20+ownCnt*8;
  const rank=pts>=120?'Biểu tượng Thượng lưu':pts>=80?'Doanh nhân Thành đạt':pts>=45?'Phong cách Thành thị':pts>=20?'Cuộc sống Ổn định':'Khởi đầu Giản dị';
  return {pts:Math.min(160,pts),rank,ownCnt};
 };
 if(lifeTab==='home'){
  const ls=lifestyleScore();
  const ownedAssets=personalItems.filter(it=>it.kind==='own'&&L.ownedItems.includes(it.id));
  const homeHero='<div class="home-showcase-hero">'+
   '<div class="hsh-art"><img src="'+(h.img||'Assets/iso/home_room.webp')+''+V_IMG+'" alt="'+h.name+'" draggable="false"><span class="hsh-badge">'+(h.tier||'Chỗ ở hiện tại')+'</span></div>'+
   '<div class="hsh-info">'+
    '<small>KHÔNG GIAN SỐNG HIỆN TẠI · ĐẲNG CẤP: '+ls.rank.toUpperCase()+'</small>'+
    '<h3>'+h.name+'</h3>'+
    '<p>'+h.desc+'</p>'+
    '<div class="hsh-assets">'+(ownedAssets.length?ownedAssets.map(a=>'<span class="hsh-chip">'+a.name+'</span>').join(''):'<span class="hsh-chip muted">Chưa sắm thêm xe cộ hay đồ nội thất cá nhân</span>')+'</div>'+
    '<div class="hsh-actions">'+
     '<button class="primary" id="restHomeBtn" '+(L.restedToday||state.phase==='open'?'disabled':'')+'>'+(L.restedToday?'Đã nghỉ ngơi hôm nay':state.phase==='open'?'Đang mở tiệm':'Nghỉ ngơi tại nhà (+'+(evaluateOutfitForContext('home').matched?'35':'25')+' NL, +15 TT · 45 phút)')+'</button>'+
     '<button class="soft" id="homeEnter25dBtn">Vào nhà 2.5D & Trang trí</button>'+
     '<button class="soft" id="homeGoShopBtn">Sắm xe, đồ hiệu & nội thất</button>'+
    '</div>'+
   '</div>'+
  '</div>';
  const cards='<div class="life-grid home-tier-grid">'+homes.map(hm=>{
   const cur=L.homeId===hm.id,owned=L.homesOwned.includes(hm.id);
   const perks='<span>Thuê '+fmt(hm.rent)+'/ngày</span><span>Hồi '+hm.energy+' NL</span><span>Hồi '+hm.mood+' TT</span>'+(hm.budget?'<span>+'+Math.round(hm.budget*100)+'% ngân sách</span>':'')+(hm.rep?'<span>+'+hm.rep+' DT</span>':'')+(hm.visitors?'<span>+'+hm.visitors+' khách</span>':'');
   return '<article class="life-card home-tier-card '+(cur?'active':'')+'">'+
    '<div class="home-card-thumb"><img src="'+(hm.img||'Assets/iso/home_room.webp')+''+V_IMG+'" alt="'+hm.name+'" loading="lazy" draggable="false"><span class="hct-tier">'+(hm.tier||'')+'</span></div>'+
    '<div class="life-card-head"><h3>'+hm.name+'</h3><span class="decor-tag '+(cur?'on':'')+'">'+(cur?'Đang ở':owned?'Đã đặt cọc':'Cọc '+fmt(hm.deposit))+'</span></div>'+
    '<p>'+hm.desc+'</p><div class="life-perks">'+perks+'</div>'+
    '<button class="'+(cur?'secondary':owned?'soft':'primary')+'" data-home="'+hm.id+'" '+(cur?'disabled':'')+'>'+(cur?'Đang sinh sống':owned?'Chuyển về đây':'Nâng cấp nhà · Cọc '+fmt(hm.deposit))+'</button>'+
   '</article>';
  }).join('')+'</div>';
  panel.innerHTML=homeHero+cards;
  if($('restHomeBtn'))$('restHomeBtn').onclick=()=>{
   if(L.restedToday||state.phase==='open')return;
   const addE=evaluateOutfitForContext('home').matched?35:25;
   L.restedToday=true;L.energy=Math.min(100,L.energy+addE);L.mood=Math.min(100,L.mood+15);
   advanceCityClock(45);sfx('heart');save();render();toast('Đã nghỉ ngơi tại '+h.name+' (+'+addE+' NL, +15 TT)');
  };
  if($('homeEnter25dBtn'))$('homeEnter25dBtn').onclick=()=>{sfx('tap');if(window.Home25D)window.Home25D.open({decorate:false});else if(window.IsoCityScene)window.IsoCityScene.open('home',{decorate:true});};
  if($('homeGoShopBtn'))$('homeGoShopBtn').onclick=()=>{sfx('tap');lifeTab='shop';renderLife();};
  panel.querySelectorAll('[data-home]').forEach(b=>b.onclick=()=>{
   const hm=homes.find(x=>x.id===b.dataset.home);if(!hm)return;
   if(!L.homesOwned.includes(hm.id)){
    const reserve=shopRent();
    if(hm.deposit>state.cash-reserve){toast('Không đủ tiền cọc (cần giữ '+fmt(reserve)+' phí mặt bằng).');return}
    state.cash-=hm.deposit;state.spent+=hm.deposit;L.homesOwned.push(hm.id);
   }
   L.homeId=hm.id;L.mood=Math.min(100,L.mood+15);
   sfx('levelUp');save();render();toast('Chúc mừng! Bạn đã chuyển đến '+hm.name+'!');
  });
  return;
 }
 if(lifeTab==='shop'){
  const ls=lifestyleScore();
  const cats=[['all','Tất cả'],['vehicle','Xe cộ'],['luxury','Đồ hiệu & Trang sức'],['interior','Nội thất nhà riêng'],['consume','Thư giãn & Du lịch'],['gift','Quà tặng NPC']];
  const filtered=lifeShopCat==='all'?personalItems:personalItems.filter(it=>(it.cat||'consume')===lifeShopCat);
  const catBar='<div class="lifestyle-tier-bar"><div><b>Đẳng cấp sống: '+ls.rank+'</b><small>Đã sở hữu '+ls.ownCnt+' tài sản cá nhân · Hiệu ứng cộng dồn trực tiếp vào tiệm</small></div></div>'+
   '<div class="life-shop-cats">'+cats.map(([cid,lbl])=>'<button type="button" class="'+(lifeShopCat===cid?'active':'')+'" data-lscat="'+cid+'">'+lbl+'</button>').join('')+'</div>';
  panel.innerHTML=catBar+'<div class="life-grid">'+filtered.map(it=>{
   const owned=it.kind==='own'&&L.ownedItems.includes(it.id);
   const badge=owned?'Đã sở hữu':it.kind==='gift'?'Tặng NPC':it.kind==='use'?'Dùng ngay':'Sở hữu lâu dài';
   return '<article class="life-card '+(owned?'active':'')+'"><div class="life-card-head"><h3>'+it.name+'</h3><span class="decor-tag '+(owned?'on':'')+'">'+badge+'</span></div><p>'+it.desc+'</p><button class="'+(owned?'secondary':'primary')+'" data-pitem="'+it.id+'" '+(owned?'disabled':'')+'>'+(owned?'Đã sở hữu':it.kind==='gift'?'Mua & Chọn người tặng · '+fmt(it.price):'Mua · '+fmt(it.price))+'</button></article>';
  }).join('')+'</div>';
  panel.querySelectorAll('[data-lscat]').forEach(b=>b.onclick=()=>{lifeShopCat=b.dataset.lscat;sfx('tap');renderLife();});
  panel.querySelectorAll('[data-pitem]').forEach(b=>b.onclick=()=>{
   const it=personalItems.find(x=>x.id===b.dataset.pitem);if(!it)return;
   if(it.kind==='own'&&L.ownedItems.includes(it.id))return;
   const reserve=shopRent();
   if(it.price>state.cash-reserve){sfx('error');toast('Không đủ tiền (cần giữ '+fmt(reserve)+' phí mặt bằng).');return}
   if(it.kind==='gift'){
    ensureCityNpcState(state);
    modal('Chọn nhân vật nhận '+it.name,'<div class="city-npc-choices">'+CITY_NPCS.map(n=>'<button class="secondary npc-reply-btn" data-gpick="'+n.id+'">▸ Tặng cho <b>'+n.name+'</b> ('+n.job+' · hiện ♥ '+(state.cityNpcRel[n.id]||0)+'/100)</button>').join('')+'</div>');
    document.querySelectorAll('[data-gpick]').forEach(gb=>gb.onclick=()=>{
     const npc=CITY_NPCS.find(x=>x.id===gb.dataset.gpick);if(!npc)return;
     state.cash-=it.price;state.spent+=it.price;
     state.cityNpcRel[npc.id]=Math.min(100,(state.cityNpcRel[npc.id]||0)+18);
     state.rep+=2;L.mood=Math.min(100,L.mood+10);
     sfx('heart');save();closeModal();render();
     toast(npc.name+' cực kỳ thích '+it.name+' (+18 thân thiết, +2 DT)!');
    });
    return;
   }
   state.cash-=it.price;state.spent+=it.price;
   if(it.kind==='use'){
    L.energy=Math.min(100,L.energy+(it.energy||0));L.mood=Math.min(100,L.mood+(it.mood||0));
    if(it.rep)state.rep+=it.rep;
    if(it.visitors)state.nextDayBonusVisitors=(state.nextDayBonusVisitors||0)+it.visitors;
    sfx('heart');toast('Đã tận hưởng '+it.name+'!');
   }else{
    L.ownedItems.push(it.id);L.mood=Math.min(100,L.mood+12);
    sfx('buy');toast('Đã sở hữu '+it.name+' — nâng tầm cuộc sống mới!');
   }
   save();render();
  });
  return;
 }
 // social tab: Mối quan hệ (Hồ sơ 8 Cư dân thành phố + Đối tác kinh doanh)
 ensureCityNpcState(state);
 const locLabelMap={park:'Công viên',cafe:'Quán cà phê',salon:'Salon',market:'Chợ đầu mối',mall:'TTTM',studio:'Studio',gala:'Hội trường',resort:'Ven sông',home:'Nhà riêng'};
 const cityCastHtml='<div class="social-section-head"><h4>Cư dân thành phố ('+CITY_NPCS.length+' nhân vật)</h4><small>Chạm vào từng nhân vật để xem hồ sơ cá nhân, sở thích và lịch trình</small></div><div class="city-cast-grid">'+
  CITY_NPCS.map(n=>{
   const p=state.cityNpcRel[n.id]||0;
   const hCnt=Math.min(5,Math.floor(p/20));
   const hStr='♥'.repeat(hCnt)+'♡'.repeat(5-hCnt);
   const curLoc=locLabelMap[getNpcCurrentLocation(n,state.shopMinutes)]||'Thành phố';
   return '<article class="npc-profile-card '+(n.romanceable?'romanceable':'')+'">'+
    '<div class="npc-pc-top">'+
     '<div class="npc-pc-avatar" style="border-color:'+n.accent+'"><img src="'+(n.portraitReal||n.portrait)+V_IMG+'" alt="'+n.name+'"></div>'+
     '<div class="npc-pc-info">'+
      (function(){const st=getRomanceStage(n.id);const cls=st.code==='married'?'is-spouse':(st.code==='dating'?'is-partner':'');return '<h3>'+n.name+(cls?' <em class="npc-romance-badge '+cls+'">'+st.label+'</em>':(n.romanceable?' <em class="npc-romance-badge">'+st.label+'</em>':''))+'</h3>';})()+
      '<small class="npc-pc-job">'+(n.gender==='male'?'Nam':'Nữ')+' · '+(n.age||26)+'t · '+n.job+'</small>'+
      '<div class="npc-hearts">'+hStr+' <small>('+p+'/100)</small></div>'+
      '<small class="npc-pc-loc">Đang ở: <b>'+curLoc+'</b> · Gu: '+n.favStyle+'</small>'+
     '</div>'+
    '</div>'+
    '<p class="npc-pc-trait">'+(n.personality||n.bio)+'</p>'+
    '<div class="npc-pc-actions"><button type="button" class="soft" data-view-profile="'+n.id+'">Xem hồ sơ</button></div>'+
   '</article>';
  }).join('')+'</div><div class="social-section-head" style="margin-top:16px"><h4>Đối tác kinh doanh</h4><small>Tăng độ thân thiết để mở ưu đãi nhập hàng và vận hành tiệm</small></div>';
 panel.innerHTML=cityCastHtml+'<div class="life-grid">'+relationships.map(npc=>{
  const pts=L.rel[npc.id]||0,hearts=Math.min(5,Math.floor(pts/20)),talked=L.talkedToday.includes(npc.id);
  const hStr='♥'.repeat(hearts)+'♡'.repeat(5-hearts);
  return '<article class="life-card"><div class="npc-head"><div class="npc-avatar" style="background:'+npc.color+'">'+npc.avatar+'</div><div><h3>'+npc.name+'</h3><small style="color:var(--muted)">'+npc.role+'</small><div class="npc-hearts">'+hStr+' <small style="color:var(--muted);letter-spacing:0">('+pts+'/100)</small></div></div></div><p>'+npc.bio+'</p><div class="npc-perk-row '+(pts>=35?'unlocked':'')+'">♥2 (35đ): '+npc.perk1+'</div><div class="npc-perk-row '+(pts>=75?'unlocked':'')+'">♥4 (75đ): '+npc.perk2+'</div><div class="npc-actions"><button class="soft" data-talk="'+npc.id+'" '+(talked?'disabled':'')+'>'+(talked?'Đã trò chuyện':'Trò chuyện (+8đ)')+'</button><button class="primary" data-gift="'+npc.id+'">'+npc.giftName+' · '+fmt(npc.giftCost)+'</button></div></article>';
 }).join('')+'</div>';
 panel.querySelectorAll('[data-view-profile]').forEach(b=>b.onclick=()=>{sfx('tap');openNpcProfileModal(b.dataset.viewProfile);});
 panel.querySelectorAll('[data-talk]').forEach(b=>b.onclick=()=>{
  const npc=relationships.find(x=>x.id===b.dataset.talk);if(!npc||L.talkedToday.includes(npc.id))return;
  if(L.energy<10){sfx('error');toast('Hơi mệt rồi, hãy nghỉ ngơi hoặc uống cà phê trước.');return}
  const pts=L.rel[npc.id]||0,stories=npcDialogues[npc.id]||[];
  const story=[...stories].reverse().find(s=>pts>=s.min)||stories[0];
  modal('Trò chuyện cùng '+npc.name,'<div class="npc-story-box"><div class="npc-head"><div class="npc-avatar" style="background:'+npc.color+'">'+npc.avatar+'</div><div><b>'+npc.name+'</b><br><small style="color:var(--muted)">'+npc.role+' · '+pts+'/100 thân thiết</small></div></div><div class="npc-story-quote">'+formatNpcText(story.text)+'</div>'+story.choices.map((ch,ci)=>'<button class="secondary npc-reply-btn" data-nrep="'+ci+'">▸ '+formatNpcText(ch.label)+' <small style="color:#f2c99d">(+'+ch.rel+' thân thiết, +'+ch.mood+' TT)</small></button>').join('')+'</div>');
  document.querySelectorAll('[data-nrep]').forEach(rb=>rb.onclick=()=>{
   const ch=story.choices[Number(rb.dataset.nrep)];
   L.energy=Math.max(0,L.energy-10);L.mood=Math.min(100,L.mood+ch.mood);
   L.talkedToday.push(npc.id);L.rel[npc.id]=Math.min(100,(L.rel[npc.id]||0)+ch.rel);
   bumpQuest('social',1);
   sfx('heart');save();closeModal();render();toast(npc.name+' rất quý câu trả lời của bạn (+'+ch.rel+' thân thiết)!');
  });
 });
 panel.querySelectorAll('[data-gift]').forEach(b=>b.onclick=()=>{
  const npc=relationships.find(x=>x.id===b.dataset.gift);if(!npc)return;
  const reserve=shopRent();
  if(npc.giftCost>state.cash-reserve){toast('Không đủ tiền (cần giữ '+fmt(reserve)+' phí mặt bằng).');return}
  state.cash-=npc.giftCost;state.spent+=npc.giftCost;
  L.mood=Math.min(100,L.mood+12);
  L.rel[npc.id]=Math.min(100,(L.rel[npc.id]||0)+18);bumpQuest('social',1);
  save();render();sfx('heart');toast(npc.name+' rất vui khi nhận "'+npc.giftName+'" (+18 thân thiết)!');
 });
}
function renderLedgerReviews(){
 const box=$('ledgerReviews');
 if(!box)return;
 ensureAtelierState(state);
 const feed=state.reviewFeed||[];
 if(!feed.length){
  box.innerHTML='<div class="rev-head"><h3>Bản tin đánh giá khách hàng</h3><span class="rev-avg">Chưa có đánh giá</span></div><p class="muted" style="margin:0;font-size:12px">Hoàn thành ca bán hàng đầu tiên để nhận đánh giá từ khách và KOC.</p>';
  return;
 }
 const avg=(feed.reduce((a,r)=>a+(r.stars||5),0)/feed.length).toFixed(1);
 const cards=feed.slice(0,6).map(r=>
  '<div class="rev-card">'+
   '<div class="rev-card-top"><div><b>'+r.name+'</b><span class="rev-role">'+r.role+' · Ngày '+r.day+'</span></div><span class="rev-stars">'+'★'.repeat(r.stars||5)+'☆'.repeat(Math.max(0,5-(r.stars||5)))+'</span></div>'+
   '<p>'+r.text+'</p>'+
  '</div>'
 ).join('');
 box.innerHTML='<div class="rev-head"><h3>Bản tin đánh giá khách hàng</h3><span class="rev-avg">'+avg+' ★ ('+feed.length+' lượt)</span></div><div class="rev-list">'+cards+'</div>';
}
function renderLedger(){
 renderLedgerReviews();
 ensureExtraState(state);
 let h=state.history;
 let r=h.reduce((a,x)=>a+x.revenue,0),c=h.reduce((a,x)=>a+x.cost+x.rent,0);
 $('ledgerSummary').innerHTML='<div><small>Doanh thu đã kết ca</small><b>'+fmt(r)+'</b></div><div><small>Lãi sau giá vốn &amp; phí</small><b>'+fmt(r-c)+'</b></div><div><small>Tổng món đã bán</small><b>'+h.reduce((a,x)=>a+x.sold,0)+'</b></div>';
 const ch=$('ledgerChart');
 if(ch){
  const recent=h.slice(0,14).reverse();
  if(!recent.length){
   ch.innerHTML='<p class="muted" style="margin:0">Biểu đồ doanh thu 14 ngày gần nhất sẽ hiện sau khi kết thúc ca bán đầu tiên.</p>';
  }else{
   const maxV=Math.max(100,...recent.map(x=>Math.max(x.revenue,Math.abs(x.revenue-x.cost-x.rent))));
   ch.innerHTML='<div class="chart-head"><b>Biểu đồ '+recent.length+' ngày gần nhất</b><div class="chart-legend"><span class="lg-rev">Doanh thu</span><span class="lg-prof">Lãi ròng</span></div></div><div class="chart-bars">'+recent.map(x=>{
    const prof=x.revenue-x.cost-x.rent;
    const hRev=Math.max(4,Math.round((x.revenue/maxV)*100));
    const hProf=Math.max(4,Math.round((Math.max(0,prof)/maxV)*100));
    return '<div class="chart-col" title="Ngày '+x.day+': Doanh thu '+fmt(x.revenue)+' · Lãi '+fmt(prof)+'"><div class="chart-pair"><i class="bar-rev" style="height:'+hRev+'%"></i><i class="bar-prof '+(prof<0?'neg':'')+'" style="height:'+hProf+'%"></i></div><small>N'+x.day+'</small></div>';
   }).join('')+'</div>';
  }
 }
 const ins=$('ledgerInsights');
 if(ins){
  const topSold=sellableItems.filter(p=>(state.salesLog[p.id]||0)>0).sort((a,b)=>(state.salesLog[b.id]||0)-(state.salesLog[a.id]||0)).slice(0,5);
  const slowStock=sellableItems.filter(p=>(state.stock[p.id]||0)>=2).sort((a,b)=>((state.salesLog[a.id]||0)-(state.salesLog[b.id]||0))||((state.stock[b.id]||0)-(state.stock[a.id]||0))).slice(0,5);
  ins.innerHTML=
   '<div class="insight-box"><b>Top mẫu bán chạy</b>'+(topSold.length?topSold.map(p=>'<div class="insight-row"><span>'+p.name+'</span><small>Đã bán '+state.salesLog[p.id]+' · Kho '+state.stock[p.id]+'</small></div>').join(''):'<p class="muted">Chưa có dữ liệu bán hàng.</p>')+'</div>'+
   '<div class="insight-box"><b>Hàng tồn nhiều / chậm bán</b>'+(slowStock.length?slowStock.map(p=>'<div class="insight-row"><span>'+p.name+'</span><small>Kho '+state.stock[p.id]+' · Đã bán '+(state.salesLog[p.id]||0)+'</small></div>').join(''):'<p class="muted">Không có mẫu tồn kho cao.</p>')+'</div>';
 }
 $('ledgerRows').innerHTML=h.length?h.map(x=>'<div class="ledger-row"><div><b>Ngày '+x.day+' · '+levels[x.level].name+'</b><p>'+x.sold+' món · Nhập '+fmt(x.spent)+' · Mặt bằng '+fmt(x.shopRent??x.rent)+(x.homeRent?' · Thuê nhà '+fmt(x.homeRent):'')+(x.staffWage?' · Nhân viên '+fmt(x.staffWage):'')+'</p></div><div><b>'+fmt(x.revenue)+'</b><p>Lãi '+fmt(x.revenue-x.cost-x.rent)+'</p></div></div>').join(''):'<div class="ledger-row muted">Chưa kết thúc ca bán nào.</div>';
}
function renderUpgrade(targetEl){
 const box=targetEl||$('upgrades');
 if(!box)return;
 const roadmap='<div class="upgrade-roadmap">'+levels.map((l,i)=>'<div class="road-step '+(i<state.level?'done':i===state.level?'current':'')+'"><small>Cấp '+(i+1)+'</small><b>'+l.short+'</b></div>').join('')+'</div>';
 const cards=levels.map((l,i)=>{
  const locked=i!==state.level+1||state.phase!=='prep'||state.rep<l.rep||state.cash<l.price+l.rent;
  const roomSizes=['6×6 (36 ô)','8×8 (64 ô)','10×8 (80 ô)','12×10 (120 ô)','14×12 (168 ô)'];
  const perks='<span>Phòng '+(roomSizes[i]||'6×6')+'</span><span>'+l.slots+' giá treo</span><span>'+l.customers+' khách/ca</span><span>Ngân sách ×'+l.budgetMult.toFixed(2)+'</span><span>VIP '+Math.round(l.vipRate*100)+'%</span>';
  const reqHint=state.phase!=='prep'&&i===state.level+1?'<p class="muted">Chỉ nâng cấp khi đang ở bước Chuẩn bị (trước giờ mở cửa).</p>':'<p>Cần <b>'+l.rep+' danh tiếng</b> và <b>'+fmt(l.price)+'</b> · Phí ca '+fmt(l.rent)+'</p>';
  return '<article class="upgrade-card '+(i===state.level?'current':'')+'"><img class="upgrade-thumb" src="'+l.bg+'" alt="'+l.name+'"><small>'+(i===state.level?'ĐANG SỞ HỮU · CẤP '+(i+1):i<state.level?'ĐÃ VƯỢT QUA · CẤP '+(i+1):'CẤP '+(i+1))+'</small><h3>'+l.name+'</h3><p>'+l.desc+'</p><div class="upgrade-perks">'+perks+'</div>'+(i===state.level?'<button disabled class="secondary">Đang hoạt động</button>':i<state.level?'<button disabled class="secondary">Đã mở khóa</button>':reqHint+'<button class="primary" data-up="'+i+'" '+(locked?'disabled':'')+'>Nâng cấp · '+fmt(l.price)+'</button>')+'</article>';
 }).join('');
 box.innerHTML=roadmap+cards;
 box.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{
  const i=Number(b.dataset.up),l=levels[i];
  if(i!==state.level+1||state.phase!=='prep'||state.rep<l.rep||state.cash<l.price+l.rent)return;
  modal('Nâng cấp lên '+l.name+'?','<img class="upgrade-thumb" src="'+l.bg+'" alt="'+l.name+'"><p>Trừ <b>'+fmt(l.price)+'</b> khỏi tiền mặt. Chi phí vận hành mới: <b>'+fmt(l.rent)+'/ca</b>.</p><p>Mở khóa '+l.slots+' giá treo, '+l.customers+' khách/ca, ngân sách ×'+l.budgetMult.toFixed(2)+' và tỉ lệ VIP '+Math.round(l.vipRate*100)+'%.</p><div class="form-buttons"><button class="secondary" id="upCancel">Để sau</button><button class="primary" id="upConfirm">Xác nhận nâng cấp</button></div>');
  $('upCancel').onclick=closeModal;
  $('upConfirm').onclick=()=>{
   state.cash-=l.price;state.level=i;sfx('levelUp');save();closeModal();render();
   modal('Chúc mừng khai trương '+l.name+'!','<img class="upgrade-thumb" src="'+l.bg+'" alt="'+l.name+'"><p>Thương hiệu <b>'+playerName().replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))+'</b> đã bước lên một tầm cao mới: <b>'+l.name+'</b>! Hãy bày thêm hàng lên giá và đón tệp khách cao cấp hơn.</p><div class="form-buttons"><button class="primary" id="upDone">Vào '+l.venue+' ngay</button></div>');
   $('upDone').onclick=()=>{closeModal();setTab('shop');if(i>=1&&i<=4)openStoryOverlay('lvl_'+i);};
  };
 });
}
function exportSaveFile(){
 try{
  const now=new Date(),stamp=now.getFullYear()+String(now.getMonth()+1).padStart(2,'0')+String(now.getDate()).padStart(2,'0');
  state.lastBackupAt=now.toISOString();
  save();
  const expObj={...state,appVersion:window.APP_VERSION||'6.0.7'};if(window.IsoShop&&typeof window.IsoShop.exportData==='function')expObj.isoBackup=window.IsoShop.exportData();
  const payload=JSON.stringify(expObj,null,2);
  const blob=new Blob([payload],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='an-nhien-boutique-ngay-'+state.day+'-'+stamp+'.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  sfx('buy');
  toast('Đã tải xuống file sao lưu (Ngày '+state.day+').');
 }catch{
  sfx('error');
  toast('Không thể tạo file sao lưu.');
 }
}
function triggerImportSave(){
 const input=document.createElement('input');
 input.type='file';
 input.accept='.json,application/json';
 input.onchange=e=>{
  const f=e.target.files?.[0];if(!f)return;
  const r=new FileReader();
  r.onload=()=>{
   try{
    const parsed=JSON.parse(String(r.result||''));
    if(!parsed||typeof parsed!=='object')throw new Error('bad');
    sanitizeSave(parsed);if(!validSave(parsed))throw new Error('bad');
    const curDay=state.day,curCash=fmt(state.cash),bakDay=parsed.day,bakCash=fmt(parsed.cash);
    modal('Xác nhận khôi phục',
     '<p>Ghi đè tiến trình hiện tại bằng file sao lưu?</p>'+
     '<div class="restore-compare">'+
      '<div><small>Hiện tại</small><b>Ngày '+curDay+' · '+curCash+'</b></div>'+
      '<div><small>File sao lưu</small><b>Ngày '+bakDay+' · '+bakCash+'</b></div>'+
     '</div>'+
     '<div class="form-buttons"><button class="secondary" id="cancelRestore">Hủy</button><button class="primary" id="confirmRestore">Khôi phục</button></div>'
    );
    $('cancelRestore').onclick=closeModal;
    $('confirmRestore').onclick=()=>{
     const isoBak=parsed.isoBackup;delete parsed.isoBackup;
     state=parsed;
     if(isoBak&&window.IsoShop&&typeof window.IsoShop.importData==='function')window.IsoShop.importData(isoBak);syncRacksWithStock();
     state.outfit=Fitting.normalize(state.outfit);
     ensureDecorState(state);ensureLifeState(state);ensureExtraState(state);ensureStaffState(state);ensureDramaState(state);ensureIdentityState(state);ensureStoryState(state);ensureAtelierState(state);ensureSkillState(state);ensureTutorialState(state);ensureEventDeckState(state);ensureCompleteState(state);
     if(state.customer)ensureCustomer(state.customer);
     if(window.Livestream&&window.Livestream.reset)window.Livestream.reset();save();closeModal();renderAvatar(true);render();if(window.Livestream&&window.Livestream.updateButton)window.Livestream.updateButton();sfx('levelUp');
     toast('Đã khôi phục tiến trình thành công (Ngày '+state.day+').');
    };
   }catch{
    sfx('error');
    toast('File sao lưu không hợp lệ hoặc bị hỏng.');
   }
  };
  r.readAsText(f);
 };
 input.click();
}
function formatBackupDate(iso){
 if(!iso)return 'Chưa từng sao lưu';
 const d=new Date(iso);
 if(Number.isNaN(d.getTime()))return 'Chưa từng sao lưu';
 return 'Sao lưu gần nhất: '+String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
}
if($('renamePlayerBtn'))$('renamePlayerBtn').onclick=()=>openNameModal(false);
if($('openSkillTreeBtn'))$('openSkillTreeBtn').onclick=openSkillTreeModal;
if($('openAchBtn'))$('openAchBtn').onclick=openAchievementsModal;
if($('openCustBookBtn'))$('openCustBookBtn').onclick=()=>openCustomerBookModal('regulars');
if($('profileExportSave'))$('profileExportSave').onclick=exportSaveFile;
if($('profileImportSave'))$('profileImportSave').onclick=triggerImportSave;
function redeemGiftCode(raw){
 const code=String(raw||'').trim();
 if(!code)return{ok:false,msg:'Vui lòng nhập mã code.'};
 if(code==='030519'){
  let count=0;
  for(const p of sellableItems){
   state.stock[p.id]=Math.max(state.stock[p.id]||0,5);
   if(!Number.isFinite(state.prices[p.id])||state.prices[p.id]<=0)state.prices[p.id]=p.price;
   count++;
  }
  ensureExtraState(state);
  for(const p of sellableItems)if(!state.unlocked.includes(p.id))state.unlocked.push(p.id);
  syncCollectionOwned();
  sfx('coin');
  save();
  render();
  return{ok:true,msg:'Đã mở khóa toàn bộ '+count+' mẫu trang phục vào kho (tối thiểu 5 cái/mẫu).'};
 }
 sfx('error');
 return{ok:false,msg:'Mã không hợp lệ, vui lòng thử lại.'};
}
$('settings').onclick=()=>{
 const sOn=window.Sound?window.Sound.enabled:false,bOn=window.Sound?window.Sound.bgmOn:false;
 modal('Cài đặt','<div class="set-group"><small class="set-label">Âm thanh</small><div class="set-row-2"><button class="'+(sOn?'primary':'secondary')+'" id="setSfx">Hiệu ứng: '+(sOn?'Bật':'Tắt')+'</button><button class="'+(bOn?'primary':'secondary')+'" id="setBgm">Nhạc nền: '+(bOn?'Bật':'Tắt')+'</button></div></div><div class="set-group"><small class="set-label">Sao lưu tiến trình</small><div class="set-row-2"><button class="soft" id="exportSave">Xuất file sao lưu</button><button class="soft" id="importSaveBtn">Khôi phục sao lưu</button></div><p class="muted set-note">'+formatBackupDate(state.lastBackupAt)+'</p></div><div class="set-group"><small class="set-label">Cốt truyện &amp; Biến cố</small><div class="set-row-2"><button type="button" class="soft" id="openStoryArchive">Xem lại cốt truyện</button><button type="button" class="soft" id="replayTutorialBtn">Hướng dẫn tân thủ</button></div></div><div class="set-group"><small class="set-label">Mã code</small><div class="set-code-row"><input id="giftCodeInput" class="tool-search" type="text" inputmode="numeric" maxlength="20" placeholder="Nhập mã code..." autocomplete="off"><button type="button" class="primary" id="giftCodeBtn">Áp dụng</button></div><p id="giftCodeMsg" class="set-code-msg" aria-live="polite"></p></div><div class="set-group set-danger"><p class="muted set-note">Tiến trình tự lưu trên trình duyệt. Chơi mới sẽ xóa dữ liệu hiện tại.</p><button class="secondary" id="restart">Chơi mới</button></div>');
 if($('setSfx'))$('setSfx').onclick=()=>{if(!window.Sound)return;const v=window.Sound.toggle();syncSoundBtn();$('setSfx').textContent='Hiệu ứng: '+(v?'Bật':'Tắt');$('setSfx').className=v?'primary':'secondary'};
 if($('setBgm'))$('setBgm').onclick=()=>{if(!window.Sound)return;const v=window.Sound.toggleBgm();syncSoundBtn();$('setBgm').textContent='Nhạc nền: '+(v?'Bật':'Tắt');$('setBgm').className=v?'primary':'secondary'};
 if($('exportSave'))$('exportSave').onclick=exportSaveFile;
 if($('importSaveBtn'))$('importSaveBtn').onclick=triggerImportSave;
 if($('openStoryArchive'))$('openStoryArchive').onclick=openStoryArchiveModal;
 if($('replayTutorialBtn'))$('replayTutorialBtn').onclick=()=>{state.tutorialDone=false;state.tutorialStep=0;save();closeModal();setTab('shop');renderTutorialGuide();};
 const applyCode=()=>{
  const inp=$('giftCodeInput'),msg=$('giftCodeMsg');
  if(!inp||!msg)return;
  const r=redeemGiftCode(inp.value);
  msg.textContent=r.msg;
  msg.className='set-code-msg '+(r.ok?'ok':'err');
  if(r.ok){inp.value='';toast('Đã mở khóa toàn bộ trang phục vào kho!');}
  else inp.focus();
 };
 if($('giftCodeBtn'))$('giftCodeBtn').onclick=applyCode;
 if($('giftCodeInput'))$('giftCodeInput').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();applyCode();}};
 $('restart').onclick=()=>{modal('Xóa tiến trình?', '<p>Toàn bộ hàng, vốn và tiến độ sẽ trở về ban đầu.</p><div class="form-buttons"><button class="secondary" id="cancelRestart">Hủy</button><button class="primary" id="confirmRestart">Chơi mới</button></div>');$('cancelRestart').onclick=closeModal;$('confirmRestart').onclick=()=>{state=fresh();ensureDecorState(state);ensureLifeState(state);ensureExtraState(state);ensureStaffState(state);ensureDramaState(state);ensureIdentityState(state);ensureStoryState(state);ensureAtelierState(state);ensureSkillState(state);ensureTutorialState(state);ensureEventDeckState(state);ensureCompleteState(state);if(window.IsoShop&&typeof window.IsoShop.resetAll==='function')window.IsoShop.resetAll();if(window.Livestream&&window.Livestream.reset)window.Livestream.reset();picked=null;feedback='';save();closeModal();renderAvatar(true);setTab('shop');if(window.Livestream&&window.Livestream.updateButton)window.Livestream.updateButton();openNameModal(true)}}};
let calSelectedDay=null,calPage=null;
function getCalendarDayEvents(d){
 const list=[];
 const fest=curFestivalDay(d);
 if(fest){
  const fp=byId(fest.itemId);
  list.push({
   kind:'fest',short:fest.name,tag:'Lễ hội mua sắm',title:fest.name,
   desc:'Ngân sách khách +'+Math.round(fest.budget*100)+'%, thêm +'+fest.visitors+' lượt khách. Phong cách chủ đạo: '+fest.style+(fp?('. Mẫu nổi bật: '+fp.name):'')+'.'
  });
 }
 const tr=curTrend(d);
 const isTrendStart=((d-1)%4)===0;
 if(isTrendStart){
  list.push({
   kind:'trend',short:'Trend: '+tr.name.split(' ')[0],tag:'Đổi xu hướng (4 ngày)',title:'Xu hướng: '+tr.name,
   desc:tr.desc
  });
 }
 const sn=curSeason(d);
 const isSeasonStart=((d-1)%7)===0;
 if(isSeasonStart){
  list.push({
   kind:'season',short:sn.name,tag:'Chuyển mùa (7 ngày)',title:sn.name,
   desc:sn.desc
  });
 }
 if(d===4){
  list.push({
   kind:'story',short:'Hạn cọc ông Trịnh',tag:'Biến cố đầu game',title:'Hạn chót tiền cọc đợt 1',
   desc:'Ông Trịnh tới tiệm đòi 450.000đ tiền giữ cọc mặt bằng tiệm cũ của bà ngoại — có thể trả ngay hoặc nhận kèo bán tối thiểu 3 món.'
  });
 }
 const bt=getBattleDayInfo(d);
 if(bt){
  list.push({
   kind:'battle',short:'Đấu: Vân Hà',tag:'Đấu phối đồ định kỳ',title:'Sàn đấu · '+bt.name,
   desc:bt.desc+' Thắng nhận thưởng lớn, Danh tiếng & Viral ngày mai (+25 điểm khi có đồ Limited từ Sổ phác thảo).'
  });
 }
 if(d===8){
  list.push({
   kind:'story',short:'Vân Hà phá giá',tag:'Biến cố giữa game',title:'Chiến dịch phá giá từ Vân Hà Fashion',
   desc:'Đối thủ tung tin đồn và phá giá — chọn dựng góc di sản, lật kèo bằng thực lực (4 món / Chuỗi x3) hoặc hạ nhiệt an toàn.'
  });
 }
 if(d===14){
  list.push({
   kind:'story',short:'Pop-up Phố Đi Bộ',tag:'Biến cố mở rộng',title:'Gian hàng Pop-up Phố Đi Bộ',
   desc:'Lời mời dựng gian hàng Pop-up cuối tuần — chọn đầu tư lớn nhận thử thách bán >= 5 món để bứt phá Danh tiếng hoặc mở góc trưng bày mini.'
  });
 }
 if(d===20){
  list.push({
   kind:'story',short:'Gala Vân Hà',tag:'Cao trào thương hiệu',title:'Đêm Gala Thời Trang Đối Đầu Vân Hà',
   desc:'Sân khấu quyết đấu thương hiệu với Vân Hà Fashion — nhận kèo doanh số, trưng bày Bộ sưu tập Sổ phác thảo Limited hoặc tri ân khách quen.'
  });
 }
 if(state.vipOrder&&!state.vipOrder.done&&state.vipOrder.dueDay===d){
  list.push({
   kind:'vip',short:'Hạn đơn VIP',tag:'Hạn chót đơn VIP',title:'Đơn VIP: '+state.vipOrder.occasionName,
   desc:'Khách '+state.vipOrder.clientName+' · Phong cách '+state.vipOrder.style+' · Ngân sách '+fmt(state.vipOrder.budget)+' (+'+fmt(state.vipOrder.bonusCash)+' thưởng).'
  });
 }
 const R=ensureRomanceState(state);
 if(R.spouseId&&R.weddingDay){
  const sp=CITY_NPCS.find(x=>x.id===R.spouseId);
  const spName=sp?sp.name:'Bạn đời';
  if(d===R.weddingDay){
   list.unshift({kind:'wedding',short:'Ngày cưới',tag:'Hạnh phúc lứa đôi',title:'Lễ cưới cùng '+spName,desc:(R.weddingStyle||'Lễ cưới ấm cúng')+' — Khởi đầu cuộc sống chung mái nhà.'});
  }else if(d>R.weddingDay&&((d-R.weddingDay)%28===0)){
   const nth=Math.floor((d-R.weddingDay)/28);
   list.unshift({kind:'wedding',short:'Kỷ niệm cưới',tag:'Kỷ niệm ngày cưới',title:'Kỷ niệm mùa thứ '+nth+' bên '+spName,desc:'Ngày đặc biệt đánh dấu hành trình vợ chồng hạnh phúc. Thưởng +20 Tâm trạng, +20 Năng lượng & +5 Danh tiếng khi sang ngày này!'});
  }
 }
 return list;
}
function renderCalendar(){
 const today=state.day||1;
 if(!calSelectedDay||calSelectedDay<1)calSelectedDay=today;
 if(calPage===null)calPage=Math.floor((today-1)/28);
 const startDay=calPage*28+1,endDay=startDay+27;
 const nowStat=$('calNowStat');
 if(nowStat)nowStat.textContent='Ngày '+String(today).padStart(2,'0')+' · '+curSeason(today).name;
 const nf=nextFestivalInfo(today);
 const nextFestDay=today+(nf.daysLeft||0);
 const trRem=trendDaysLeft(today);
 const nextTrDay=today+trRem;
 const nextTr=curTrend(nextTrDay);
 const snRem=7-((today-1)%7);
 const nextSnDay=today+snRem;
 const nextSn=curSeason(nextSnDay);
 const vipHtml=(state.vipOrder&&!state.vipOrder.done)
  ?('Hạn Ngày '+state.vipOrder.dueDay+' · '+state.vipOrder.occasionName+' ('+fmt(state.vipOrder.budget)+')')
  :('Đổi sang '+nextSn.name+' vào Ngày '+nextSnDay+' (còn '+snRem+' ngày)');
 $('calUpcoming').innerHTML=
  '<div class="cal-up-card"><small>Lễ hội mua sắm kế tiếp</small><b>'+nf.festival.name+' · Ngày '+nextFestDay+'</b><span>'+(nf.daysLeft===0?'Đang diễn ra hôm nay':'Còn '+nf.daysLeft+' ngày nữa')+' · +'+Math.round(nf.festival.budget*100)+'% ngân sách, +'+nf.festival.visitors+' khách</span></div>'+
  '<div class="cal-up-card"><small>Đợt đổi xu hướng kế tiếp</small><b>'+nextTr.name+' · Ngày '+nextTrDay+'</b><span>Còn '+trRem+' ngày · Nhóm đồ hot +'+Math.round((nextTr.bonus||0.2)*100)+'% ngân sách</span></div>'+
  '<div class="cal-up-card"><small>'+(state.vipOrder&&!state.vipOrder.done?'Hạn chót đơn VIP':'Chuyển mùa sắp tới')+'</small><b>'+(state.vipOrder&&!state.vipOrder.done?'Ngày '+state.vipOrder.dueDay+' · '+state.vipOrder.clientName:nextSn.name+' · Ngày '+nextSnDay)+'</b><span>'+vipHtml+'</span></div>';
 $('calPageTitle').textContent='Ngày '+startDay+' – '+endDay;
 $('calPrevPage').disabled=calPage<=0;
 $('calPrevPage').onclick=()=>{if(calPage>0){calPage--;calSelectedDay=calPage*28+1;sfx('tap');renderCalendar();}};
 $('calNextPage').onclick=()=>{calPage++;calSelectedDay=calPage*28+1;sfx('tap');renderCalendar();};
 $('calGoToday').onclick=()=>{calPage=Math.floor((today-1)/28);calSelectedDay=today;sfx('tap');renderCalendar();};
 let gridHtml='';
 for(let d=startDay;d<=endDay;d++){
  const evs=getCalendarDayEvents(d);
  const isToday=d===today,isPast=d<today,isSel=d===calSelectedDay;
  const hasFest=evs.some(e=>e.kind==='fest');
  const tagsHtml=evs.slice(0,3).map(e=>'<span class="cal-tag '+e.kind+'">'+e.short+'</span>').join('');
  gridHtml+='<button type="button" class="cal-cell'+(isPast?' past':'')+(isToday?' today':'')+(isSel?' selected':'')+(hasFest?' has-fest':'')+'" data-cal-day="'+d+'"><div class="cal-cell-head"><span class="cal-day-num">Ngày '+String(d).padStart(2,'0')+'</span>'+(isToday?'<span class="cal-today-tag">Hôm nay</span>':'')+'</div><div class="cal-tags">'+(tagsHtml||'<span class="muted" style="font-size:10px">Bán thường</span>')+'</div></button>';
 }
 $('calGrid').innerHTML=gridHtml;
 $('calGrid').querySelectorAll('[data-cal-day]').forEach(b=>b.onclick=()=>{
  calSelectedDay=Number(b.dataset.calDay);
  sfx('tap');
  renderCalendar();
 });
 const d=calSelectedDay;
 const evs=getCalendarDayEvents(d);
 const tr=curTrend(d),sn=curSeason(d);
 const statusTxt=d===today?'Hôm nay':d>today?('Còn '+(d-today)+' ngày nữa'):'Đã qua';
 const cards=[];
 for(const e of evs){
  cards.push('<div class="cal-ev-card '+e.kind+'"><small>'+e.tag+'</small><b>'+e.title+'</b><p>'+e.desc+'</p></div>');
 }
 if(d===today){
  const de=curEvent();
  cards.push('<div class="cal-ev-card"><small>Sự kiện phố hôm nay</small><b>'+de.name+'</b><p>'+de.desc+(state.kocBuff>0?' · Đang có hiệu ứng Viral KOC (+2 khách, +12% ngân sách).':state.kocBuff<0?' · Đang chịu ảnh hưởng review xấu từ KOC.':'')+'</p></div>');
 }
 if(d<today){
  const rec=state.history.find(x=>x.day===d);
  if(rec){
   cards.push('<div class="cal-ev-card"><small>Kết quả kinh doanh đã ghi nhận</small><b>Doanh thu '+fmt(rec.revenue)+' · '+rec.sold+' món</b><p>Chi phí ca: '+fmt(rec.rent||0)+' · Nhập hàng: '+fmt(rec.spent||0)+'</p></div>');
  }
 }
 if(!evs.some(e=>e.kind==='trend')){
  cards.push('<div class="cal-ev-card"><small>Xu hướng đang áp dụng</small><b>'+tr.name+'</b><p>'+tr.desc+'</p></div>');
 }
 if(!evs.some(e=>e.kind==='season')){
  cards.push('<div class="cal-ev-card"><small>Thời tiết &amp; Mùa hiện hành</small><b>'+sn.name+'</b><p>'+sn.desc+'</p></div>');
 }
 $('calDetail').innerHTML=
  '<div class="cal-detail-head"><h3>Ngày '+String(d).padStart(2,'0')+'</h3><span class="cal-detail-status">'+statusTxt+'</span></div>'+
  cards.join('')+
  '<div class="form-buttons" style="margin-top:4px"><button type="button" class="primary" id="calGoImport">Đi chợ sỉ nhập hàng chuẩn bị</button></div>';
 if($('calBattleBtn'))$('calBattleBtn').onclick=openStylingBattleModal;
 if($('calGoImport'))$('calGoImport').onclick=()=>{sfx('tap');setTab('import');};
}
let whQuery='',whQuick='all',whCat='Tất cả';
function renderWarehouse(){
 const inStock=sellableItems.filter(p=>(state.stock[p.id]||0)>0);
 const totalQty=inStock.reduce((a,p)=>a+(state.stock[p.id]||0),0);
 const totalCostVal=inStock.reduce((a,p)=>a+(state.stock[p.id]||0)*itemCost(p),0);
 const totalSaleVal=inStock.reduce((a,p)=>a+(state.stock[p.id]||0)*(state.prices[p.id]||p.price),0);
 const lowCnt=inStock.filter(p=>(state.stock[p.id]||0)<=1).length;
 if($('whSummary')){
  $('whSummary').innerHTML=
   '<div class="wh-stat"><small>Số mẫu tồn kho</small><b>'+inStock.length+' mẫu</b><span>'+state.display.length+'/'+maxDisplaySlots()+' đang trưng bày</span></div>'+
   '<div class="wh-stat"><small>Tổng số lượng</small><b>'+totalQty+' món</b><span>'+(lowCnt?lowCnt+' mẫu sắp hết':'Kho ổn định')+'</span></div>'+
   '<div class="wh-stat"><small>Giá trị vốn</small><b>'+fmt(totalCostVal)+'</b><span>Tiền hàng đang nằm kho</span></div>'+
   '<div class="wh-stat"><small>Doanh thu dự kiến</small><b>'+fmt(totalSaleVal)+'</b><span>Lãi ước tính '+fmt(Math.max(0,totalSaleVal-totalCostVal))+'</span></div>';
 }
 if($('whSketchbookBtn'))$('whSketchbookBtn').onclick=openSketchbookModal;
 if($('whBulkPriceBtn'))$('whBulkPriceBtn').onclick=bulkPriceModal;
 if($('whClearanceBtn'))$('whClearanceBtn').onclick=offSeasonClearanceModal;
 if($('whAutoRackBtn'))$('whAutoRackBtn').onclick=()=>{autoFillRack();renderWarehouse();};
 if($('whGoImportBtn'))$('whGoImportBtn').onclick=()=>{sfx('tap');setTab('import');};
 const ws=$('whSearch');
 if(ws){
  if(ws.value!==whQuery)ws.value=whQuery;
  ws.oninput=()=>{whQuery=ws.value;renderWarehouseGrid();};
 }
 const wq=$('whQuick');
 if(wq){
  wq.querySelectorAll('[data-whq]').forEach(b=>{
   b.classList.toggle('active',b.dataset.whq===whQuick);
   b.onclick=()=>{whQuick=b.dataset.whq;sfx('tap');renderWarehouse();};
  });
 }
 const whPresent=new Set(inStock.map(itemGroupOf));
 const cats=CLOTHING_TABS.filter(c=>c==='Tất cả'||whPresent.has(c));
 if(!cats.includes(whCat))whCat='Tất cả';
 if($('whCatFilters')){
  $('whCatFilters').innerHTML=cats.map(c=>'<button type="button" class="'+(whCat===c?'active':'')+'" data-whc="'+c+'">'+c+'</button>').join('');
  $('whCatFilters').querySelectorAll('[data-whc]').forEach(b=>b.onclick=()=>{whCat=b.dataset.whc;sfx('tap');renderWarehouse();});
 }
 renderWarehouseGrid();
}
function renderWarehouseGrid(){
 const grid=$('whGrid');
 if(!grid)return;
 const qNorm=normText(whQuery);
 const curSn=curSeason().id;
 const list=sellableItems.filter(p=>{
  const qty=state.stock[p.id]||0;
  if(qty<=0)return false;
  if(whCat!=='Tất cả'&&itemGroupOf(p)!==whCat)return false;
  if(whQuick==='rack'&&!state.display.includes(p.id))return false;
  if(whQuick==='low'&&qty>1)return false;
  if(whQuick==='trend'&&!isTrendItem(p))return false;
  if(whQuick==='offseason'&&!(p.season&&p.season!==curSn))return false;
  if(qNorm&&!normText(p.name+' '+p.color+' '+p.style+' '+p.type+' '+(p.festival||'')).includes(qNorm))return false;
  return true;
 }).sort((a,b)=>(state.display.includes(b.id)?1:0)-(state.display.includes(a.id)?1:0)||((state.stock[b.id]||0)-(state.stock[a.id]||0)));
 if(!list.length){
  grid.innerHTML='<div class="wh-empty"><b>Không có mẫu nào khớp bộ lọc</b><span>Hãy đổi bộ lọc hoặc sang Chợ sỉ để nhập thêm hàng mới.</span></div>';
  return;
 }
 grid.innerHTML=list.map(p=>{
  const qty=state.stock[p.id]||0;
  const price=state.prices[p.id]||p.price;
  const cost=itemCost(p);
  const onRack=state.display.includes(p.id);
  const off=p.season&&p.season!==curSn;
  const badges=[];
  if(p.limited)badges.push('<span class="wh-badge limited">Limited</span>');
  if(onRack)badges.push('<span class="wh-badge rack">Trên giá</span>');
  if(qty<=1)badges.push('<span class="wh-badge low">Sắp hết</span>');
  if(isTrendItem(p))badges.push('<span class="wh-badge trend">Hot Trend</span>');
  if(off)badges.push('<span class="wh-badge off">Trái mùa</span>');
  return '<article class="wh-card'+(p.limited?' is-limited':'')+(onRack?' on-rack':'')+'">'+
   '<div class="wh-card-top">'+
    '<img class="wh-thumb" src="'+asset(p.id)+'" alt="'+p.name+'" loading="lazy" decoding="async">'+
    '<div class="wh-info"><b>'+p.name+'</b><small>Tồn: '+qty+' · Vốn '+fmt(cost)+'</small><div class="wh-badges">'+badges.join('')+'</div></div>'+
   '</div>'+
   '<div class="wh-price-row"><small>Giá bán</small><div class="wh-price-ctrl"><button type="button" class="soft" data-whp-down="'+p.id+'">-</button><b>'+fmt(price)+'</b><button type="button" class="soft" data-whp-up="'+p.id+'">+</button></div></div>'+
   '<div class="wh-card-actions"><button type="button" class="'+(onRack?'secondary':'primary')+'" data-wh-rack="'+p.id+'">'+(onRack?'Gỡ khỏi giá':'Đưa lên giá')+'</button>'+(p.sketchbook?'<button type="button" class="soft" data-wh-sk="1">Xưởng</button>':'<button type="button" class="soft" data-wh-buy="'+p.id+'">+1</button>')+'</div>'+
  '</article>';
 }).join('');
 grid.querySelectorAll('[data-whp-down]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.whpDown,p=byId(id);if(!p)return;
  state.prices[id]=Math.max(10,(state.prices[id]||p.price)-10);
  sfx('tap');save();renderWarehouse();
 });
 grid.querySelectorAll('[data-whp-up]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.whpUp,p=byId(id);if(!p)return;
  state.prices[id]=Math.min(5000,(state.prices[id]||p.price)+10);
  sfx('tap');save();renderWarehouse();
 });
 grid.querySelectorAll('[data-wh-rack]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.whRack;
  if(state.customer){toast('Phục vụ khách hiện tại trước khi đổi giá treo.');return;}
  if(state.display.includes(id)){
   if(window.IsoShop&&window.IsoShop.removeItemFromAllRacks)window.IsoShop.removeItemFromAllRacks(id);
   state.display=state.display.filter(x=>x!==id);
   toast('Đã gỡ mẫu khỏi giá treo.');
  }else{
   if(window.IsoShop&&window.IsoShop.addItemToAnyRack){
    if(!window.IsoShop.addItemToAnyRack(id)){toast('Tất cả giá treo đã đầy sức chứa hoặc hết tồn kho chưa treo. Hãy cất bớt 1 món hoặc đặt thêm giá treo.');return;}
   }else{
    if(state.display.length>=maxDisplaySlots()){toast('Giá treo đã đầy ('+maxDisplaySlots()+'/'+maxDisplaySlots()+'). Hãy gỡ bớt 1 mẫu hoặc nâng cấp tiệm.');return;}
    state.display.push(id);
   }
   toast('Đã đưa mẫu lên giá treo hôm nay.');
  }
  sfx('tap');save();renderWarehouse();
 });
 grid.querySelectorAll('[data-wh-sk]').forEach(b=>b.onclick=openSketchbookModal);
 grid.querySelectorAll('[data-wh-buy]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.whBuy,p=byId(id);if(!p)return;
  const cost=itemCost(p);
  if(state.cash<cost){toast('Không đủ tiền mặt để nhập thêm 1 cái ('+fmt(cost)+').');return;}
  state.cash-=cost;state.spent=(state.spent||0)+cost;state.stock[id]=(state.stock[id]||0)+1;
  sfx('coin');save();renderTop();renderWarehouse();toast('Đã nhập thêm +1 '+p.name+' (-'+fmt(cost)+').');
 });
}
function render(){renderTop();if(tab==='shop')renderShop();else if(tab==='import')renderImport();else if(tab==='warehouse')renderWarehouse();else if(tab==='profile')renderProfile();else if(tab==='wardrobe')renderWardrobe();else if(tab==='vip')renderVip();else if(tab==='decor')renderDecor();else if(tab==='life')renderLife();else if(tab==='ledger')renderLedger();else if(tab==='calendar')renderCalendar();else renderDecor();renderTutorialGuide();}
window.LivestreamBridge={
 getState:()=>state,
 getSeason:()=>curSeason().id,
 getItems:()=>items,
 getAsset:id=>asset(id),
 fmt:n=>fmt(n),
 sfx:k=>sfx(k),
 toast:m=>toast(m),
 save:()=>save(),
 render:()=>render(),
 spendCash:amount=>{
  const cost=Math.max(0,Math.round(Number(amount)||0));
  if(cost<=0)return true;
  if(!Number.isFinite(state.cash)||state.cash<cost)return false;
  state.cash-=cost;state.spent=(state.spent||0)+cost;save();renderTop();return true;
 },
 addCash:amount=>{
  const gain=Math.max(0,Math.round(Number(amount)||0));
  if(gain<=0)return;
  state.cash=(state.cash||0)+gain;save();renderTop();
 },
 spendEnergy:n=>{const L=ensureLifeState(state);L.energy=Math.max(0,L.energy-(n||0));save();renderTop();},
 commitOrder:({soldCounts,revenue,cost,itemsSold,ordersCount,repGain,followersGain})=>{
  for(const [id,qty] of Object.entries(soldCounts||{})){state.stock[id]=Math.max(0,(state.stock[id]||0)-qty);}syncRacksWithStock();
  state.cash=(state.cash||0)+(revenue||0);
  state.revenue=(state.revenue||0)+(revenue||0);
  state.costSold=(state.costSold||0)+(cost||0);
  state.sold=(state.sold||0)+(itemsSold||0);
  state.rep=(state.rep||0)+(repGain||0);
  if(state.livestream){
   state.livestream.followers=(state.livestream.followers||120)+(followersGain||0);
   state.livestream.totalOrders=(state.livestream.totalOrders||0)+(ordersCount||1);
   state.livestream.totalRevenue=(state.livestream.totalRevenue||0)+(revenue||0);
  }
  save();renderTop();
 }
};


const NPC_PHONE_NUMBERS={
 minh_anh:'0908 · 412 · 688',
 khanh_vy:'0912 · 735 · 204',
 bao_ngoc:'0938 · 519 · 802',
 tu_linh:'0909 · 624 · 315',
 thanh_phong:'0974 · 815 · 903',
 hoang_nam:'0988 · 200 · 779',
 gia_huy:'0903 · 547 · 618',
 minh_khoi:'0916 · 882 · 450'
};
const NPC_PHONE_REPLIES={
 minh_anh:[
  'Nhắn đúng lúc mình vừa nghỉ giữa buổi chụp luôn! Hôm nào rảnh mình ghé tiệm bạn thử mẫu đầm mới nha.',
  'Cảm ơn bạn hỏi thăm! Hôm nay ánh sáng đẹp lắm, chúc An Nhiên Boutique bán thật đắt hàng nhé.'
 ],
 khanh_vy:[
  'Đang giải lao giữa giờ họp thì nhận được tin nhắn của bạn, thấy đỡ căng thẳng hẳn luôn đó.',
  'Chiều tan làm mình định ghé phố dạo một vòng. Có mẫu công sở nào mới về nhắn mình biết với nha!'
 ],
 bao_ngoc:[
  'Quán mình hôm nay vừa rang mẻ hạt mới thơm lắm! Khi nào rảnh ghé qua mình pha tặng một ly nhé.',
  'Nhớ ăn uống giữ sức nha cô chủ tiệm. Khách bên quán mình dạo này hay nhắc tới An Nhiên Boutique lắm.'
 ],
 tu_linh:[
  'Mình đang phác thảo vài mẫu váy mới thì thấy tin nhắn của bạn. Hôm nào gặp mình cho xem bản vẽ thử nhé!',
  'Cảm ơn bạn đã nhớ tới mình! Mùa này chất liệu lụa và linen đang lên ngôi, tiệm bạn nhập thêm sẽ chạy lắm.'
 ],
 thanh_phong:[
  'Vừa đi săn ảnh phố về xong. Khi nào bạn muốn chụp lookbook cho tiệm cứ nhắn mình một tiếng nha!',
  'Nhắn tin thế này làm mình có thêm cảm hứng rồi đó. Hẹn gặp bạn ở Studio hoặc Công viên nhé.'
 ],
 hoang_nam:[
  'Cảm ơn lời hỏi thăm tinh tế của bạn. Hôm nay công việc khá bận nhưng nghe tin từ bạn thấy rất dễ chịu.',
  'Chúc An Nhiên Boutique một ngày kinh doanh thuận lợi. Tối rảnh nếu tiện mình cùng thưởng trà nói chuyện thêm nhé.'
 ],
 gia_huy:[
  'Mình đang vẽ bản phối cảnh thì thấy tin nhắn của bạn. Nếu cần góp ý ánh sáng hay góc trưng bày tiệm cứ bảo mình nhé.',
  'Cảm ơn bạn đã hỏi thăm! Hôm nào rảnh mình rất muốn mời bạn ghé quán cà phê trò chuyện về gu thẩm mỹ.'
 ],
 minh_khoi:[
  'Vừa chuẩn bị xong nguyên liệu cho bếp tối thì nhận tin của bạn! Nhớ đừng bỏ bữa khi tiệm đông khách nha.',
  'Nghe bạn hỏi thăm là thấy vui rồi. Hôm nào tan ca mệt cứ ghé nhà hàng ven sông mình làm món ngon đãi bạn!'
 ]
};
const CITY_LOC_LABELS={
 park:'Công viên',
 cafe:'Quán cà phê',
 salon:'Salon',
 market:'Chợ đầu mối',
 mall:'Trung tâm thương mại',
 studio:'Studio chụp ảnh',
 gala:'Hội trường thời trang',
 resort:'Khu nghỉ dưỡng ven sông',
 home:'Nhà riêng'
};
window.PhoneContactsBridge={
 getContacts:()=>{
  const L=ensureCityNpcState(state);
  return CITY_NPCS.map(n=>{
   const rel=state.cityNpcRel[n.id]||0;
   const met=state.npcMet.includes(n.id)||rel>0;
   const curLocId=getNpcCurrentLocation(n,state.shopMinutes);
   const mem=state.npcMemory[n.name]||null;
   return {
    id:n.id,name:n.name,gender:n.gender,age:n.age,job:n.job,favStyle:n.favStyle,
    personality:n.personality,hobbies:n.hobbies||[],favGifts:n.favGifts||[],
    favPlace:n.favPlace||'',bio:n.bio,perk:n.perk,accent:n.accent,
    portrait:n.portrait,portraitReal:n.portraitReal||n.portrait,
    romanceable:!!n.romanceable,schedule:n.schedule||{},
    phoneNumber:NPC_PHONE_NUMBERS[n.id]||'0909 · 123 · 456',
    rel,hearts:Math.min(5,Math.floor(rel/20)),met,
    talkedToday:(L.cityNpcTalked||[]).includes(n.id),
    textedToday:(L.npcTextedToday||[]).includes(n.id),
    giftedToday:ensureRomanceState(state).giftedToday.includes(n.id),
    datedToday:!!ensureRomanceState(state).datedToday,
    datesCount:ensureRomanceState(state).datesCount[n.id]||0,
    stage:getRomanceStage(n.id),
    canDate:canDateNpc(n.id),
    canConfess:canConfessNpc(n.id),
    canPropose:canProposeNpc(n.id),
    isPartner:ensureRomanceState(state).partnerId===n.id,
    isSpouse:ensureRomanceState(state).spouseId===n.id,
    weddingDay:ensureRomanceState(state).spouseId===n.id?ensureRomanceState(state).weddingDay:null,
    curLocId,curLocName:CITY_LOC_LABELS[curLocId]||'Thành phố',
    memory:mem
   };
  });
 },
 sendQuickMessage:(npcId)=>{
  const npc=CITY_NPCS.find(x=>x.id===npcId);
  if(!npc)return {ok:false,msg:'Không tìm thấy liên hệ.'};
  const L=ensureCityNpcState(state);
  if(!state.npcMet.includes(npc.id)&&(state.cityNpcRel[npc.id]||0)<=0){
   return {ok:false,msg:'Hãy gặp trực tiếp '+npc.name+' trước để lưu số điện thoại nhé.'};
  }
  if(L.npcTextedToday.includes(npc.id)){
   return {ok:false,already:true,msg:'Hôm nay bạn đã nhắn tin hỏi thăm '+npc.name+' rồi.'};
  }
  L.npcTextedToday.push(npc.id);
  markNpcMet(npc.id);
  state.cityNpcRel[npc.id]=Math.min(100,(state.cityNpcRel[npc.id]||0)+3);
  L.mood=Math.min(100,(L.mood||75)+2);
  const pool=NPC_PHONE_REPLIES[npc.id]||['Cảm ơn bạn đã nhắn tin hỏi thăm! Hẹn sớm gặp lại nhé.'];
  const Rnow=ensureRomanceState(state);
  const reply=(Rnow.spouseId===npc.id&&SPOUSE_DAILY_REPLIES[npc.id])?SPOUSE_DAILY_REPLIES[npc.id]:((Rnow.partnerId===npc.id&&PARTNER_DAILY_REPLIES[npc.id])?PARTNER_DAILY_REPLIES[npc.id]:pool[(state.day+npc.id.length)%pool.length]);
  sfx('heart');save();renderTop();
  return {ok:true,reply,rel:state.cityNpcRel[npc.id],hearts:Math.min(5,Math.floor(state.cityNpcRel[npc.id]/20))};
 },
 applyMessageReward:(npcId,relDelta,moodDelta,repDelta)=>{
  const npc=CITY_NPCS.find(x=>x.id===npcId);
  if(!npc)return false;
  const L=ensureCityNpcState(state);
  markNpcMet(npc.id);
  if(relDelta)state.cityNpcRel[npc.id]=Math.min(100,(state.cityNpcRel[npc.id]||0)+relDelta);
  if(moodDelta)L.mood=Math.min(100,(L.mood||75)+moodDelta);
  if(repDelta)state.rep=(state.rep||0)+repDelta;
  save();renderTop();
  return true;
 },
 goMeetContact:(npcId)=>{
  const npc=CITY_NPCS.find(x=>x.id===npcId);
  if(!npc)return false;
  const locId=getNpcCurrentLocation(npc,state.shopMinutes);
  if(locId==='home'){
   toast(npc.name+' hiện đang nghỉ ngơi tại nhà riêng. Hãy quay lại vào khung giờ khác nhé!');
   return false;
  }
  if(window.AnPhone&&typeof window.AnPhone.close==='function')window.AnPhone.close();
  lifeTab='map';
  setTab('life');
  setTimeout(()=>{
   if(window.IsoCityScene&&typeof window.IsoCityScene.open==='function'){
    window.IsoCityScene.open(locId);
   }
  },80);
  return true;
 },
 openFullProfile:(npcId)=>{
  if(window.AnPhone&&typeof window.AnPhone.close==='function')window.AnPhone.close();
  openNpcProfileModal(npcId);
 },
 openGift:(npcId)=>{
  if(window.AnPhone&&typeof window.AnPhone.close==='function')window.AnPhone.close();
  openNpcGiftModal(npcId);
 },
 openDate:(npcId)=>{
  if(window.AnPhone&&typeof window.AnPhone.close==='function')window.AnPhone.close();
  openRomanceDateModal(npcId);
 },
 openConfess:(npcId)=>{
  if(window.AnPhone&&typeof window.AnPhone.close==='function')window.AnPhone.close();
  openConfessionModal(npcId);
 },
 openPropose:(npcId)=>{
  if(window.AnPhone&&typeof window.AnPhone.close==='function')window.AnPhone.close();
  openProposalModal(npcId);
 }
};

window.HomeBridge={
 getState:()=>state,
 evalSocialOutfit:(rawOutfit,styleTag)=>{
  const o=Fitting.normalize(rawOutfit||state.outfit);
  const allIds=Fitting.wearing(o);
  const sellIds=allIds.filter(id=>!isPersonal(byId(id)));
  const worn=sellIds.map(byId).filter(Boolean);
  let score=0;
  // 1. Completeness (max 35)
  const hasDress=!!o.dress,hasTop=!!o.top,hasBottom=!!o.bottom;
  if(hasDress||(hasTop&&hasBottom))score+=18;
  else if(hasTop||hasBottom)score+=8;
  if(o.shoes)score+=6;
  if(o.bag)score+=5;
  let extra=0;
  if(o.outer)extra+=2;
  if(o.accessory)extra+=2;if(o.earring)extra+=2;if(o.headwear)extra+=2;
  if(o.hair&&o.hair!=='default_bob')extra+=1;
  if(o.makeup&&(o.makeup.lip||o.makeup.blush||o.makeup.eye))extra+=1;
  score+=Math.min(6,extra);

  // 2. Style tag match (max 28)
  const mainStyle=outfitStyle(o)||'Cơ bản';
  const tagMap={
    'Thanh lịch':['Thanh lịch','Công sở','Tối giản','Nhẹ nhàng'],
    'Dạo phố':['Dạo phố','Trẻ trung','Tối giản','Cơ bản','Dễ thương'],
    'Tiệc tối':['Tiệc tối','Sang trọng','Dự tiệc','Đồ cưới','Quyến rũ','Lễ hội'],
    'Cổ điển':['Cổ điển','Việt phục','Quốc phục','Hoài cổ','Lễ hội'],
    'Năng động':['Năng động','Thể thao','Dạo phố','Trẻ trung','Cá tính']
  };
  const accept=tagMap[styleTag]||[styleTag];
  const exactMain=accept.includes(mainStyle);
  const matchCnt=worn.filter(p=>p.style&&accept.includes(p.style)).length;
  if(exactMain)score+=18;
  else if(matchCnt>0)score+=10;
  if(matchCnt>=2)score+=10;
  else if(matchCnt===1&&exactMain)score+=4;

  // 3. Color harmony (max 15, penalty for clashing brights)
  const getTone=(id)=>{
    const k=String(id||'').toLowerCase();
    if(/white|ivory|cream|milk|snow|black|charcoal|dark|jet|gray|grey|beige|camel|mocha|brown|khaki|navy|denim|silver|champagne/.test(k))return 'neutral';
    if(/pink|rose|sakura|blush|peach|lotus|mint|sage|sky|lilac|lavender|butter|pastel|baby/.test(k))return 'pastel';
    if(/red|wine|ruby|crimson|berry|tet|noel|coral|orange|terracotta|gold|yellow/.test(k))return 'warm_bold';
    if(/emerald|jade|forest|olive|blue|indigo|purple|violet/.test(k))return 'cool_bold';
    return 'neutral';
  };
  const garmentIds=[o.dress,o.top,o.bottom,o.outer,o.shoes,o.bag].filter(Boolean);
  const tones=garmentIds.map(getTone);
  const nonNeutral=tones.filter(t=>t!=='neutral');
  const uniqBold=new Set(nonNeutral.filter(t=>t==='warm_bold'||t==='cool_bold'));
  if(garmentIds.length>=2){
    if(uniqBold.size>=2&&nonNeutral.length>=3)score-=5;
    else if(nonNeutral.length<=2)score+=14;
    else if(new Set(nonNeutral).size===1)score+=15;
    else score+=9;
  }else if(garmentIds.length===1){
    score+=6;
  }

  // 4. Trend, season & craftsmanship (max 22)
  const totalCost=worn.reduce((s,p)=>s+(p.cost||75),0);
  score+=Math.min(10,Math.round(totalCost/65));
  if(worn.some(p=>isTrendItem(p)))score+=7;
  if(worn.some(p=>isSeasonItem(p)))score+=5;

  // 5. Context mismatch penalties (sleepwear / swimwear / mismatched formal-sport)
  const idsJoined=garmentIds.join(' ').toLowerCase();
  const isSleep=/sleep_|pajama|robe/.test(idsJoined);
  const isSwim=/swim_|bikini|sarong/.test(idsJoined);
  const isSport=/sport_|track|hoodie|sneakers/.test(idsJoined);
  const isFormal=/wedding_|viet_|aodai|ballgown|evening|gala/.test(idsJoined);
  let mismatchReason='';
  if(isSleep){
    score-=30;
    mismatchReason='sleep';
  }else if(isSwim){
    score-=(styleTag==='Năng động'||styleTag==='Dạo phố'?18:32);
    mismatchReason='swim';
  }else if(isSport&&(styleTag==='Tiệc tối'||styleTag==='Cổ điển')){
    score-=20;
    mismatchReason='sport_formal';
  }else if(isFormal&&styleTag==='Năng động'){
    score-=20;
    mismatchReason='formal_sport';
  }

  score=Math.max(12,Math.min(100,Math.round(score)));
  const repReward=score>=86?5:(score>=72?4:(score>=52?3:2));
  return {score,pieceCount:allIds.length,detectedStyle:mainStyle,repReward,mismatchReason,bodyShape:state.bodyShape||'standard'};
 },
  getLife:()=>ensureLifeState(state),
 getHome:()=>homes.find(x=>x.id===ensureLifeState(state).homeId)||homes[0],
 getHomes:()=>homes,
 getShopClock:()=>{ensureShopClockState(state);const m=state.shopMinutes||DAY_START_MIN;return {minutes:m,hour:Math.floor(m/60),minute:m%60,day:state.day||1,phase:state.phase,season:curSeason().id,text:fmtClock(m)};},
 advanceClock:mins=>{advanceCityClock(mins);save();renderTop();},
 openWardrobe:mode=>{if(window.Home25D)window.Home25D.close(true);setTab('wardrobe');if(mode==='beauty'){const b=document.querySelector('#wardModeTabs [data-wmode="beauty"]');if(b)b.click();}},
 openLivestream:()=>{if(window.Home25D)window.Home25D.close(true);if(window.Livestream)window.Livestream.open();},
 openImport:()=>{if(window.Home25D)window.Home25D.close(true);setTab('import');},
 openLedger:()=>{if(window.Home25D)window.Home25D.close(true);setTab('ledger');},
 openShop:()=>{if(window.Home25D)window.Home25D.close(true);setTab('shop');},
 openWorldMap:()=>{if(window.Home25D)window.Home25D.close(true);lifeTab='map';setTab('life');},
 openRelations:()=>{if(window.Home25D)window.Home25D.close(true);lifeTab='people';setTab('life');},
 openLifeHome:()=>{if(window.Home25D)window.Home25D.close(true);lifeTab='home';setTab('life');},
 fmt:n=>fmt(n),
 sfx:k=>sfx(k),
 toast:m=>toast(m),
 save:()=>save(),
 render:()=>render(),
 renderTop:()=>renderTop(),
 spendCash:amount=>{
  const cost=Math.max(0,Math.round(Number(amount)||0));
  if(cost<=0)return true;
  if(!Number.isFinite(state.cash)||state.cash<cost)return false;
  state.cash-=cost;state.spent=(state.spent||0)+cost;save();renderTop();return true;
 },
 addCash:amount=>{
  const gain=Math.max(0,Math.round(Number(amount)||0));
  if(gain<=0)return;
  state.cash=(state.cash||0)+gain;save();renderTop();
 },
 addRep:amount=>{
  const gain=Math.round(Number(amount)||0);
  if(!gain)return;
  state.rep=Math.max(0,(state.rep||0)+gain);save();renderTop();
 },
 getCityNpcs:()=>{
  ensureCityNpcState(state);
  return CITY_NPCS.map(n=>({id:n.id,name:n.name,gender:n.gender,age:n.age,job:n.job,favStyle:n.favStyle,personality:n.personality,hobbies:n.hobbies,favGifts:n.favGifts,favPlace:n.favPlace,portrait:n.portrait,portraitReal:n.portraitReal,romanceable:!!n.romanceable,accent:n.accent,bio:n.bio,schedule:n.schedule,rel:state.cityNpcRel[n.id]||0}));
 },
 getCityNpcRel:id=>{
  ensureCityNpcState(state);
  return state.cityNpcRel[id]||0;
 },
 getSpouseId:()=>{
  const R=ensureRomanceState(state);
  return R.spouseId||null;
 },
 getRomanceInfo:()=>{
  return ensureRomanceState(state);
 },
 grantSpouseShopBonus:()=>{
  const R=ensureRomanceState(state);
  if(R.spouseHelpDay===state.day)return false;
  R.spouseHelpDay=state.day;
  state.nextDayBonusVisitors=(state.nextDayBonusVisitors||0)+1;
  state.rep=(state.rep||0)+3;
  save();renderTop();
  return true;
 },
 addCityNpcRel:(id,delta)=>{
  ensureCityNpcState(state);
  state.cityNpcRel[id]=Math.max(0,Math.min(100,(state.cityNpcRel[id]||0)+(Number(delta)||0)));
  save();
  return state.cityNpcRel[id];
 },
 switchOrUpgradeHome:homeId=>{
  const L=ensureLifeState(state);
  const hm=homes.find(x=>x.id===homeId);
  if(!hm)return {ok:false,msg:'Không tìm thấy mẫu nhà.'};
  if(!L.homesOwned.includes(hm.id)){
   const reserve=shopRent();
   if(hm.deposit>state.cash-reserve){
    toast('Không đủ tiền cọc (cần giữ '+fmt(reserve)+' phí mặt bằng).');
    return {ok:false};
   }
   state.cash-=hm.deposit;state.spent=(state.spent||0)+hm.deposit;
   L.homesOwned.push(hm.id);
   L.homeId=hm.id;L.mood=Math.min(100,(L.mood||75)+15);
   sfx('levelUp');save();renderTop();
   toast('Chúc mừng! Bạn đã chuyển đến '+hm.name+'!');
   return {ok:true,upgraded:true};
  }
  L.homeId=hm.id;sfx('tap');save();renderTop();
  toast('Đã chuyển về '+hm.name+'.');
  return {ok:true,upgraded:false};
 }
};
window.anNhien={get state(){return JSON.parse(JSON.stringify(state))},get phase(){return state.phase}};render();ensurePatienceLoop();save();Fitting.preloadIds(['base_body','default_bob',...Fitting.wearing(state.outfit),...state.display]).catch(()=>{});if(!state.nameSet)openNameModal(true);else if(!state.storySeen)openStoryOverlay('intro');else checkDailyStoryTrigger();
function canUseLocationService(){
 ensureShopClockState(state);
 if(state.phase==='open'){toast('Hãy đóng cửa tiệm trước khi sử dụng dịch vụ.');return false;}
 const cap=state.phase==='prep'?1200:DAY_END_MIN;
 if(state.shopMinutes>=cap){toast('Đã hết thời gian hoạt động hôm nay.');return false;}
 return true;
}
window.CafeBridge={
 getCash:()=>state.cash,
 fmt,
 getLife:()=>ensureCityLifeState(ensureLifeState(state)),
 getClock:()=>{
  ensureShopClockState(state);
  const mins=state.shopMinutes||DAY_START_MIN;
  const lp=getLifePeriod(mins);
  return {day:state.day,hour:Math.floor(mins/60),min:mins%60,label:fmtClock(mins)+' · '+lp.label};
 },
 getTomorrowTrend:()=>curTrend(state.day+1),
 hasTrendPeekedToday:()=>!!ensureCityLifeState(ensureLifeState(state)).trendPeekDone,
 hasRestedAtCafeToday:()=>ensureCityLifeState(ensureLifeState(state)).cafeRestDay===state.day,
 hasSatWithNpcToday:id=>{
  const L=ensureCityLifeState(ensureLifeState(state));
  return Array.isArray(L.cafeSatToday)&&L.cafeSatToday.includes(id);
 },
 getCafeNpcs:()=>{
  ensureCityNpcState(state);
  const R=ensureRomanceState(state);
  ensureShopClockState(state);
  const slot=getLifePeriod(state.shopMinutes||DAY_START_MIN).id;
  const present=[];
  const bao=CITY_NPCS.find(x=>x.id==='bao_ngoc');
  if(bao)present.push(bao);
  CITY_NPCS.forEach(n=>{
   if(n.id==='bao_ngoc')return;
   if(n.schedule&&n.schedule[slot]==='cafe')present.push(n);
  });
  if(present.length<3){
   const rot=CITY_NPCS.filter(n=>!present.some(p=>p.id===n.id));
   const start=(state.day+(slot==='morning'?0:slot==='noon'?1:slot==='afternoon'?2:3))%rot.length;
   for(let i=0;i<rot.length&&present.length<3;i++){
    present.push(rot[(start+i)%rot.length]);
   }
  }
  return present.map(n=>{
   const st=getRomanceStage(n.id);
   return {
    id:n.id,name:n.name,job:n.job,portrait:n.portrait,portraitReal:n.portraitReal,
    rel:state.cityNpcRel[n.id]||0,stageLabel:st.label,
    canDate:canDateNpc(n.id),isSpouse:R.spouseId===n.id
   };
  });
 },
 orderCafeItem:item=>{
  if(!item||typeof item.name!=='string'||![item.cost,item.energy,item.mood,item.mins].every(n=>Number.isFinite(n)&&n>=0))return {ok:false};
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  const reserve=shopRent();
  if(item.cost>state.cash-reserve){sfx('error');toast('Không đủ tiền (cần giữ '+fmt(reserve)+' phí mặt bằng).');return {ok:false};}
  state.cash-=item.cost;state.spent+=item.cost;
  L.energy=Math.min(100,L.energy+item.energy);
  L.mood=Math.min(100,L.mood+item.mood);
  advanceCityClock(item.mins||15);
  markNpcMet('bao_ngoc');
  state.cityNpcRel.bao_ngoc=Math.min(100,(state.cityNpcRel.bao_ngoc||0)+2);
  sfx('buy');save();renderTop();
  toast('Thưởng thức '+item.name+' (+'+item.energy+' NL, +'+item.mood+' TT).');
  return {ok:true};
 },
 restAtCafeTable:()=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.cafeRestDay===state.day){toast('Hôm nay bạn đã ngồi nghỉ tại quán rồi.');return {ok:false};}
  L.cafeRestDay=state.day;
  L.energy=Math.min(100,L.energy+8);
  L.mood=Math.min(100,L.mood+6);
  advanceCityClock(15);
  sfx('tap');save();renderTop();
  toast('Ngồi nghỉ tại bàn cà phê (+8 NL, +6 TT).');
  return {ok:true};
 },
 readCafeMagazine:()=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.trendPeekDone){toast('Hôm nay bạn đã xem tin xu hướng ngày mai rồi.');return {ok:false};}
  L.trendPeekDone=true;
  advanceCityClock(15);
  addSkillXp(10);
  const nextTr=curTrend(state.day+1);
  sfx('heart');save();renderTop();
  toast('Đọc tạp chí (+10 XP)! Ngày mai khách sẽ chuộng '+nextTr.style+'.');
  return {ok:true};
 },
 sitWithNpcInCafe:npcId=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(!Array.isArray(L.cafeSatToday))L.cafeSatToday=[];
  if(L.cafeSatToday.includes(npcId)){toast('Hôm nay bạn đã ngồi uống cà phê cùng người này rồi.');return {ok:false};}
  const npc=CITY_NPCS.find(x=>x.id===npcId);
  if(!npc)return {ok:false};
  L.cafeSatToday.push(npcId);
  markNpcMet(npcId);
  state.cityNpcRel[npcId]=Math.min(100,(state.cityNpcRel[npcId]||0)+6);
  L.mood=Math.min(100,L.mood+8);
  advanceCityClock(20);
  bumpQuest('social',1);
  sfx('heart');save();renderTop();
  toast('Ngồi trò chuyện uống cà phê cùng '+npc.name+' (+6 thân thiết, +8 TT).');
  return {ok:true};
 },
 openProfile:id=>{if(window.Cafe25D)window.Cafe25D.close(true);openNpcProfileModal(id);},
 openGift:id=>{if(window.Cafe25D)window.Cafe25D.close(true);openNpcGiftModal(id);},
 openDate:id=>{if(window.Cafe25D)window.Cafe25D.close(true);openRomanceDateModal(id);},
 openHome:()=>{if(window.Home25D&&window.Home25D.open)window.Home25D.open();},
 render:()=>render()
};

window.ParkBridge={
 getCash:()=>state.cash,
 fmt,
 getLife:()=>ensureCityLifeState(ensureLifeState(state)),
 getClock:()=>{
  ensureShopClockState(state);
  const mins=state.shopMinutes||DAY_START_MIN;
  const lp=getLifePeriod(mins);
  return {day:state.day,hour:Math.floor(mins/60),min:mins%60,label:fmtClock(mins)+' · '+lp.label};
 },
 hasParkWalkedToday:()=>!!ensureCityLifeState(ensureLifeState(state)).cityUsedToday.park,
 hasRestedAtParkToday:()=>ensureCityLifeState(ensureLifeState(state)).parkRestDay===state.day,
 hasFortuneDoneToday:()=>!!ensureDailyActivities(state).fortune.done,
 hasWalkedWithNpcToday:id=>{
  const L=ensureCityLifeState(ensureLifeState(state));
  return Array.isArray(L.parkWalkedNpcsToday)&&L.parkWalkedNpcsToday.includes(id);
 },
 getParkNpcs:()=>{
  ensureCityNpcState(state);
  const R=ensureRomanceState(state);
  ensureShopClockState(state);
  const slot=getLifePeriod(state.shopMinutes||DAY_START_MIN).id;
  const present=[];
  CITY_NPCS.forEach(n=>{
   if(n.schedule&&n.schedule[slot]==='park')present.push(n);
  });
  if(present.length<3){
   const rot=CITY_NPCS.filter(n=>!present.some(p=>p.id===n.id));
   const start=(state.day+2+(slot==='morning'?0:slot==='noon'?1:slot==='afternoon'?2:3))%rot.length;
   for(let i=0;i<rot.length&&present.length<3;i++){
    present.push(rot[(start+i)%rot.length]);
   }
  }
  return present.map(n=>{
   const st=getRomanceStage(n.id);
   return {
    id:n.id,name:n.name,job:n.job,portrait:n.portrait,portraitReal:n.portraitReal,
    rel:state.cityNpcRel[n.id]||0,stageLabel:st.label,
    canDate:canDateNpc(n.id),isSpouse:R.spouseId===n.id
   };
  });
 },
 doParkWalk:()=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.cityUsedToday.park){toast('Hôm nay bạn đã dạo công viên rồi.');return {ok:false};}
  L.cityUsedToday.park=true;
  L.mood=Math.min(100,L.mood+14);
  state.rep=(state.rep||0)+1;
  advanceCityClock(25);
  bumpQuest('relax',1);
  sfx('heart');save();renderTop();
  toast('Dạo bộ quanh đài phun nước công viên (+14 TT, +1 Danh tiếng).');
  return {ok:true};
 },
 restAtParkBench:()=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.parkRestDay===state.day){toast('Hôm nay bạn đã ngồi nghỉ tại công viên rồi.');return {ok:false};}
  L.parkRestDay=state.day;
  L.energy=Math.min(100,L.energy+10);
  L.mood=Math.min(100,L.mood+8);
  advanceCityClock(15);
  sfx('tap');save();renderTop();
  toast('Ngồi nghỉ hóng gió dưới tán cây (+10 NL, +8 TT).');
  return {ok:true};
 },
 openFortune:()=>{
  if(window.Park25D)window.Park25D.close(true);
  openDailyActivityModal('fortune');
 },
 walkWithNpcInPark:npcId=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(!Array.isArray(L.parkWalkedNpcsToday))L.parkWalkedNpcsToday=[];
  if(L.parkWalkedNpcsToday.includes(npcId)){toast('Hôm nay bạn đã tản bộ cùng người này rồi.');return {ok:false};}
  const npc=CITY_NPCS.find(x=>x.id===npcId);
  if(!npc)return {ok:false};
  L.parkWalkedNpcsToday.push(npcId);
  markNpcMet(npcId);
  state.cityNpcRel[npcId]=Math.min(100,(state.cityNpcRel[npcId]||0)+6);
  L.mood=Math.min(100,L.mood+8);
  advanceCityClock(20);
  bumpQuest('social',1);
  sfx('heart');save();renderTop();
  toast('Tản bộ trò chuyện cùng '+npc.name+' (+6 thân thiết, +8 TT).');
  return {ok:true};
 },
 openProfile:id=>{if(window.Park25D)window.Park25D.close(true);openNpcProfileModal(id);},
 openGift:id=>{if(window.Park25D)window.Park25D.close(true);openNpcGiftModal(id);},
 openDate:id=>{if(window.Park25D)window.Park25D.close(true);openRomanceDateModal(id);},
 render:()=>render()
};

window.RestaurantBridge={
 getCash:()=>state.cash,
 fmt,
 getLife:()=>ensureCityLifeState(ensureLifeState(state)),
 getClock:()=>{
  ensureShopClockState(state);
  const mins=state.shopMinutes||DAY_START_MIN;
  const lp=getLifePeriod(mins);
  return {day:state.day,hour:Math.floor(mins/60),min:mins%60,label:fmtClock(mins)+' · '+lp.label};
 },
 hasWineTastedToday:()=>ensureCityLifeState(ensureLifeState(state)).restWineDay===state.day,
 hasPianoListenedToday:()=>ensureCityLifeState(ensureLifeState(state)).restPianoDay===state.day,
 hasRestedAtRestToday:()=>ensureCityLifeState(ensureLifeState(state)).restTableDay===state.day,
 hasDinedWithNpcToday:id=>{
  const L=ensureCityLifeState(ensureLifeState(state));
  return Array.isArray(L.restDinedToday)&&L.restDinedToday.includes(id);
 },
 getRestaurantNpcs:()=>{
  ensureCityNpcState(state);
  const R=ensureRomanceState(state);
  ensureShopClockState(state);
  const slot=getLifePeriod(state.shopMinutes||DAY_START_MIN).id;
  const present=[];
  const mk=CITY_NPCS.find(x=>x.id==='minh_khoi');
  if(mk)present.push(mk);
  CITY_NPCS.forEach(n=>{
   if(n.id==='minh_khoi')return;
   if(n.schedule&&n.schedule[slot]==='resort')present.push(n);
  });
  if(present.length<3){
   const rot=CITY_NPCS.filter(n=>!present.some(p=>p.id===n.id));
   const start=(state.day+4+(slot==='morning'?0:slot==='noon'?1:slot==='afternoon'?2:3))%rot.length;
   for(let i=0;i<rot.length&&present.length<3;i++){
    present.push(rot[(start+i)%rot.length]);
   }
  }
  return present.map(n=>{
   const st=getRomanceStage(n.id);
   return {
    id:n.id,name:n.name,job:n.job,portrait:n.portrait,portraitReal:n.portraitReal,
    rel:state.cityNpcRel[n.id]||0,stageLabel:st.label,
    canDate:canDateNpc(n.id),isSpouse:R.spouseId===n.id
   };
  });
 },
 orderRestaurantDish:item=>{
  if(!item||typeof item.name!=='string'||![item.cost,item.energy,item.mood,item.mins].every(n=>Number.isFinite(n)&&n>=0))return {ok:false};
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  const reserve=shopRent();
  if(item.cost>state.cash-reserve){sfx('error');toast('Không đủ tiền (cần giữ '+fmt(reserve)+' phí mặt bằng).');return {ok:false};}
  state.cash-=item.cost;state.spent+=item.cost;
  L.energy=Math.min(100,L.energy+item.energy);
  L.mood=Math.min(100,L.mood+item.mood);
  advanceCityClock(item.mins||20);
  markNpcMet('minh_khoi');
  state.cityNpcRel.minh_khoi=Math.min(100,(state.cityNpcRel.minh_khoi||0)+3);
  sfx('buy');save();renderTop();
  toast('Thưởng thức '+item.name+' (+'+item.energy+' NL, +'+item.mood+' TT, +3 thân thiết Minh Khôi).');
  return {ok:true};
 },
 tasteWineAtRest:()=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.restWineDay===state.day){toast('Hôm nay bạn đã nếm rượu kết giao rồi.');return {ok:false};}
  const reserve=shopRent();
  if(60>state.cash-reserve){sfx('error');toast('Không đủ tiền (cần giữ '+fmt(reserve)+' phí mặt bằng).');return {ok:false};}
  state.cash-=60;state.spent+=60;
  L.restWineDay=state.day;
  state.rep=(state.rep||0)+2;
  L.mood=Math.min(100,L.mood+10);
  advanceCityClock(20);
  sfx('buy');save();renderTop();
  toast('Nếm rượu kết giao đối tác tại Nhà hàng (+2 Danh tiếng, +10 TT).');
  return {ok:true};
 },
 listenPianoAtRest:()=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.restPianoDay===state.day){toast('Hôm nay bạn đã thưởng thức nhạc dương cầm rồi.');return {ok:false};}
  L.restPianoDay=state.day;
  L.mood=Math.min(100,L.mood+12);
  addSkillXp(8);
  advanceCityClock(15);
  sfx('heart');save();renderTop();
  toast('Thưởng thức giai điệu dương cầm cổ điển (+12 TT, +8 XP kỹ năng).');
  return {ok:true};
 },
 restAtRestTable:()=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.restTableDay===state.day){toast('Hôm nay bạn đã nghỉ chân tại bàn nến rồi.');return {ok:false};}
  L.restTableDay=state.day;
  L.energy=Math.min(100,L.energy+10);
  L.mood=Math.min(100,L.mood+10);
  advanceCityClock(15);
  sfx('tap');save();renderTop();
  toast('Thư giãn bên ánh nến tại Nhà hàng Minh Khôi (+10 NL, +10 TT).');
  return {ok:true};
 },
 dineWithNpcInRest:npcId=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(!Array.isArray(L.restDinedToday))L.restDinedToday=[];
  if(L.restDinedToday.includes(npcId)){toast('Hôm nay bạn đã dùng bữa cùng người này rồi.');return {ok:false};}
  const npc=CITY_NPCS.find(x=>x.id===npcId);
  if(!npc)return {ok:false};
  L.restDinedToday.push(npcId);
  markNpcMet(npcId);
  state.cityNpcRel[npcId]=Math.min(100,(state.cityNpcRel[npcId]||0)+8);
  L.mood=Math.min(100,L.mood+10);
  advanceCityClock(25);
  bumpQuest('social',1);
  sfx('heart');save();renderTop();
  toast('Dùng bữa trò chuyện cùng '+npc.name+' (+8 thân thiết, +10 TT).');
  return {ok:true};
 },
 openProfile:id=>{if(window.Restaurant25D)window.Restaurant25D.close(true);openNpcProfileModal(id);},
 openGift:id=>{if(window.Restaurant25D)window.Restaurant25D.close(true);openNpcGiftModal(id);},
 openDate:id=>{if(window.Restaurant25D)window.Restaurant25D.close(true);openRomanceDateModal(id);},
 render:()=>render()
};

window.MallBridge={
 getCash:()=>state.cash,
 fmt,
 getLife:()=>ensureCityLifeState(ensureLifeState(state)),
 getClock:()=>{
  ensureShopClockState(state);
  const mins=state.shopMinutes||DAY_START_MIN;
  const lp=getLifePeriod(mins);
  return {day:state.day,hour:Math.floor(mins/60),min:mins%60,label:fmtClock(mins)+' · '+lp.label};
 },
 hasMallStudiedToday:()=>!!ensureCityLifeState(ensureLifeState(state)).cityUsedToday.mall,
 hasBlindBoxDoneToday:()=>!!ensureDailyActivities(state).blindBox.done,
 hasRestedAtMallToday:()=>ensureCityLifeState(ensureLifeState(state)).mallRestDay===state.day,
 hasShoppedWithNpcToday:id=>{
  const L=ensureCityLifeState(ensureLifeState(state));
  return Array.isArray(L.mallShoppedToday)&&L.mallShoppedToday.includes(id);
 },
 getMallNpcs:()=>{
  ensureCityNpcState(state);
  const R=ensureRomanceState(state);
  ensureShopClockState(state);
  const slot=getLifePeriod(state.shopMinutes||DAY_START_MIN).id;
  const present=[];
  CITY_NPCS.forEach(n=>{
   if(n.schedule&&n.schedule[slot]==='mall')present.push(n);
  });
  if(present.length<3){
   const rot=CITY_NPCS.filter(n=>!present.some(p=>p.id===n.id));
   const start=(state.day+1+(slot==='morning'?0:slot==='noon'?1:slot==='afternoon'?2:3))%rot.length;
   for(let i=0;i<rot.length&&present.length<3;i++)present.push(rot[(start+i)%rot.length]);
  }
  return present.map(n=>{
   const st=getRomanceStage(n.id);
   return {
    id:n.id,name:n.name,job:n.job,portrait:n.portrait,portraitReal:n.portraitReal,
    rel:state.cityNpcRel[n.id]||0,stageLabel:st.label,
    canDate:canDateNpc(n.id),isSpouse:R.spouseId===n.id
   };
  });
 },
 doMallStudy:()=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.cityUsedToday.mall){toast('Hôm nay bạn đã khảo sát thương hiệu tại TTTM rồi.');return {ok:false};}
  if((L.energy||0)<15){sfx('error');toast('Cần ít nhất 15 năng lượng để khảo sát TTTM.');return {ok:false};}
  L.cityUsedToday.mall=true;
  L.energy=Math.max(0,L.energy-15);
  state.rep=(state.rep||0)+2;
  addSkillXp(18);
  advanceCityClock(45);
  bumpQuest('study',1);
  sfx('heart');save();renderTop();
  toast('Khảo sát các gian hàng thời trang tại TTTM (+2 Danh tiếng, +18 XP).');
  return {ok:true};
 },
 buyMallGood:item=>{
  if(!item||typeof item.name!=='string'||![item.cost,item.mood,item.rep,item.xp,item.mins].every(n=>Number.isFinite(n)&&n>=0))return {ok:false};
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  const reserve=shopRent();
  if(item.cost>state.cash-reserve){sfx('error');toast('Không đủ tiền (cần giữ '+fmt(reserve)+' phí mặt bằng).');return {ok:false};}
  state.cash-=item.cost;state.spent+=item.cost;
  L.mood=Math.min(100,L.mood+(item.mood??10));
  if(item.rep)state.rep=(state.rep||0)+item.rep;
  if(item.xp)addSkillXp(item.xp);
  advanceCityClock(item.mins||15);
  sfx('buy');save();renderTop();
  toast('Mua sắm '+item.name+' tại TTTM (+'+item.mood+' TT'+(item.rep?', +'+item.rep+' DT':'')+(item.xp?', +'+item.xp+' XP':'')+').');
  return {ok:true};
 },
 restAtMallLounge:()=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.mallRestDay===state.day){toast('Hôm nay bạn đã nghỉ chân tại sảnh TTTM rồi.');return {ok:false};}
  L.mallRestDay=state.day;
  L.energy=Math.min(100,L.energy+10);
  L.mood=Math.min(100,L.mood+6);
  advanceCityClock(15);
  sfx('tap');save();renderTop();
  toast('Nghỉ chân tại sảnh điều hòa TTTM (+10 NL, +6 TT).');
  return {ok:true};
 },
 shopWithNpcInMall:npcId=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(!Array.isArray(L.mallShoppedToday))L.mallShoppedToday=[];
  if(L.mallShoppedToday.includes(npcId)){toast('Hôm nay bạn đã đi mua sắm cùng người này rồi.');return {ok:false};}
  const npc=CITY_NPCS.find(x=>x.id===npcId);
  if(!npc)return {ok:false};
  L.mallShoppedToday.push(npcId);
  markNpcMet(npcId);
  state.cityNpcRel[npcId]=Math.min(100,(state.cityNpcRel[npcId]||0)+6);
  L.mood=Math.min(100,L.mood+8);
  advanceCityClock(20);
  bumpQuest('social',1);
  sfx('heart');save();renderTop();
  toast('Dạo mua sắm trò chuyện cùng '+npc.name+' (+6 thân thiết, +8 TT).');
  return {ok:true};
 },
 openBlindBox:()=>{if(window.Mall25D)window.Mall25D.close(true);openDailyActivityModal('blindbox');},
 openPersonalShop:()=>{if(window.Mall25D)window.Mall25D.close(true);lifeTab='shop';setTab('life');},
 openProfile:id=>{if(window.Mall25D)window.Mall25D.close(true);openNpcProfileModal(id);},
 openGift:id=>{if(window.Mall25D)window.Mall25D.close(true);openNpcGiftModal(id);},
 openDate:id=>{if(window.Mall25D)window.Mall25D.close(true);openRomanceDateModal(id);},
 render:()=>render()
};

window.SalonBridge={
 getCash:()=>state.cash,
 fmt,
 getLife:()=>ensureCityLifeState(ensureLifeState(state)),
 getClock:()=>{
  ensureShopClockState(state);
  const mins=state.shopMinutes||DAY_START_MIN;
  const lp=getLifePeriod(mins);
  return {day:state.day,hour:Math.floor(mins/60),min:mins%60,label:fmtClock(mins)+' · '+lp.label};
 },
 hasSalonGlowToday:()=>!!ensureCityLifeState(ensureLifeState(state)).salonGlowToday,
 hasShampooedToday:()=>ensureCityLifeState(ensureLifeState(state)).salonShampooDay===state.day,
 hasSkincaredToday:()=>ensureCityLifeState(ensureLifeState(state)).salonSkinDay===state.day,
 hasReadSalonMagToday:()=>ensureCityLifeState(ensureLifeState(state)).salonMagDay===state.day,
 hasChattedAtSalonToday:id=>{
  const L=ensureCityLifeState(ensureLifeState(state));
  return Array.isArray(L.salonChattedToday)&&L.salonChattedToday.includes(id);
 },
 getSalonNpcs:()=>{
  ensureCityNpcState(state);
  const R=ensureRomanceState(state);
  ensureShopClockState(state);
  const slot=getLifePeriod(state.shopMinutes||DAY_START_MIN).id;
  const present=[];
  CITY_NPCS.forEach(n=>{
   if(n.schedule&&n.schedule[slot]==='salon')present.push(n);
  });
  if(present.length<3){
   const rot=CITY_NPCS.filter(n=>!present.some(p=>p.id===n.id));
   const start=(state.day+3+(slot==='morning'?0:slot==='noon'?1:slot==='afternoon'?2:3))%rot.length;
   for(let i=0;i<rot.length&&present.length<3;i++)present.push(rot[(start+i)%rot.length]);
  }
  return present.map(n=>{
   const st=getRomanceStage(n.id);
   return {
    id:n.id,name:n.name,job:n.job,portrait:n.portrait,portraitReal:n.portraitReal,
    rel:state.cityNpcRel[n.id]||0,stageLabel:st.label,
    canDate:canDateNpc(n.id),isSpouse:R.spouseId===n.id
   };
  });
 },
 doQuickStyling:()=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.salonGlowToday){toast('Hôm nay bạn đã kích hoạt hiệu ứng Diện mạo rạng rỡ rồi.');return {ok:false};}
  const reserve=shopRent();
  if(60>state.cash-reserve){sfx('error');toast('Không đủ tiền (cần giữ '+fmt(reserve)+' phí mặt bằng).');return {ok:false};}
  state.cash-=60;state.spent+=60;
  L.salonGlowToday=true;
  L.mood=Math.min(100,L.mood+15);
  state.rep=(state.rep||0)+2;
  advanceCityClock(30);
  sfx('heart');save();renderTop();
  toast('Tạo kiểu tóc & trang điểm hoàn tất! +15 TT, +2 DT & +8% ngân sách khách hôm nay.');
  return {ok:true};
 },
 doShampoo:()=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.salonShampooDay===state.day){toast('Hôm nay bạn đã gội đầu dưỡng sinh rồi.');return {ok:false};}
  const reserve=shopRent();
  if(45>state.cash-reserve){sfx('error');toast('Không đủ tiền (cần giữ '+fmt(reserve)+' phí mặt bằng).');return {ok:false};}
  state.cash-=45;state.spent+=45;
  L.salonShampooDay=state.day;
  L.energy=Math.min(100,L.energy+18);
  L.mood=Math.min(100,L.mood+14);
  advanceCityClock(25);
  sfx('buy');save();renderTop();
  toast('Gội đầu dưỡng sinh thư giãn (+18 NL, +14 TT).');
  return {ok:true};
 },
 doSkincare:()=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.salonSkinDay===state.day){toast('Hôm nay bạn đã chăm sóc da tại Salon rồi.');return {ok:false};}
  const reserve=shopRent();
  if(55>state.cash-reserve){sfx('error');toast('Không đủ tiền (cần giữ '+fmt(reserve)+' phí mặt bằng).');return {ok:false};}
  state.cash-=55;state.spent+=55;
  L.salonSkinDay=state.day;
  L.mood=Math.min(100,L.mood+12);
  state.rep=(state.rep||0)+1;
  advanceCityClock(20);
  sfx('buy');save();renderTop();
  toast('Đắp mặt nạ tinh chất dưỡng ẩm (+12 TT, +1 Danh tiếng).');
  return {ok:true};
 },
 readSalonCatalogue:()=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.salonMagDay===state.day){toast('Hôm nay bạn đã xem catalogue tóc rồi.');return {ok:false};}
  L.salonMagDay=state.day;
  L.energy=Math.min(100,L.energy+8);
  addSkillXp(8);
  advanceCityClock(15);
  sfx('tap');save();renderTop();
  toast('Đọc catalogue kiểu tóc mới (+8 NL, +8 XP kỹ năng).');
  return {ok:true};
 },
 chatWithNpcInSalon:npcId=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(!Array.isArray(L.salonChattedToday))L.salonChattedToday=[];
  if(L.salonChattedToday.includes(npcId)){toast('Hôm nay bạn đã trò chuyện cùng người này tại Salon rồi.');return {ok:false};}
  const npc=CITY_NPCS.find(x=>x.id===npcId);
  if(!npc)return {ok:false};
  L.salonChattedToday.push(npcId);
  markNpcMet(npcId);
  state.cityNpcRel[npcId]=Math.min(100,(state.cityNpcRel[npcId]||0)+6);
  L.mood=Math.min(100,L.mood+8);
  advanceCityClock(20);
  bumpQuest('social',1);
  sfx('heart');save();renderTop();
  toast('Trò chuyện làm đẹp cùng '+npc.name+' (+6 thân thiết, +8 TT).');
  return {ok:true};
 },
 openFullSalonModal:()=>{if(window.Salon25D)window.Salon25D.close(true);openBeautySalonModal();},
 openProfile:id=>{if(window.Salon25D)window.Salon25D.close(true);openNpcProfileModal(id);},
 openGift:id=>{if(window.Salon25D)window.Salon25D.close(true);openNpcGiftModal(id);},
 openDate:id=>{if(window.Salon25D)window.Salon25D.close(true);openRomanceDateModal(id);},
 render:()=>render()
};

window.ResortBridge={
 getCash:()=>state.cash,
 fmt,
 getLife:()=>ensureCityLifeState(ensureLifeState(state)),
 getClock:()=>{
  ensureShopClockState(state);
  const mins=state.shopMinutes||DAY_START_MIN;
  const lp=getLifePeriod(mins);
  return {day:state.day,hour:Math.floor(mins/60),min:mins%60,label:fmtClock(mins)+' · '+lp.label};
 },
 hasCheckedInToday:()=>!!ensureCityLifeState(ensureLifeState(state)).cityUsedToday.resort,
 hasSwamToday:()=>ensureCityLifeState(ensureLifeState(state)).resortSwimDay===state.day,
 hasPhotographedToday:()=>ensureCityLifeState(ensureLifeState(state)).resortPhotoDay===state.day,
 hasChattedAtResortToday:id=>{
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.resortChatDay!==state.day){L.resortChatDay=state.day;L.resortChattedIds=[];}
  return (L.resortChattedIds||[]).includes(id);
 },
 getPresentNpcs:()=>{
  ensureCityNpcState(state);
  ensureShopClockState(state);
  const lp=getLifePeriod(state.shopMinutes||DAY_START_MIN);
  const slot=lp.id;
  const matched=CITY_NPCS.filter(n=>n.schedule&&['resort','restaurant','plaza'].includes(n.schedule[slot]));
  const pool=matched.length?matched:CITY_NPCS.slice(0,3);
  return pool.slice(0,4).map(n=>{
   const rel=state.cityNpcRel[n.id]||0;
   const st=getRomanceStage(n.id);
   return {id:n.id,name:n.name,role:n.job||'',portrait:n.portrait,rel,stageLabel:st?st.label:'Quen biết',canDate:canDateNpc(n.id)};
  });
 },
 checkInResort:()=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.cityUsedToday.resort){toast('Bạn đã nhận phòng nghỉ dưỡng VIP hôm nay rồi.');return {ok:false};}
  if(state.cash-shopRent()<300){sfx('error');toast('Cần '+fmt(300)+' để nhận phòng nghỉ dưỡng VIP.');return {ok:false};}
  state.cash-=300;state.spent+=300;
  L.cityUsedToday.resort=true;
  L.energy=Math.min(100,L.energy+70);
  L.mood=Math.min(100,L.mood+45);
  state.rep=(state.rep||0)+3;
  advanceCityClock(90);
  sfx('heart');save();render();
  toast('Nhận phòng nghỉ dưỡng ven sông VIP thành công (+70 NL, +45 TT, +3 DT).');
  return {ok:true};
 },
 swimPool:()=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.resortSwimDay===state.day){toast('Bạn đã bơi thư giãn hôm nay rồi.');return {ok:false};}
  const cost=L.cityUsedToday.resort?0:80;
  if(cost>0&&state.cash-shopRent()<cost){sfx('error');toast('Cần '+fmt(cost)+' cho vé hồ bơi vô cực.');return {ok:false};}
  if(cost>0){state.cash-=cost;state.spent+=cost;}
  L.resortSwimDay=state.day;
  L.energy=Math.min(100,L.energy+35);
  L.mood=Math.min(100,L.mood+24);
  advanceCityClock(45);
  sfx('heart');save();render();
  toast('Bơi lội bên hồ bơi vô cực thật sảng khoái (+35 NL, +24 TT).');
  return {ok:true};
 },
 takeResortPhoto:()=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.resortPhotoDay===state.day){toast('Bạn đã chụp ảnh check-in nghỉ dưỡng hôm nay rồi.');return {ok:false};}
  if(state.cash-shopRent()<25){sfx('error');toast('Cần '+fmt(25)+' cho gói chụp ảnh check-in.');return {ok:false};}
  state.cash-=25;state.spent+=25;
  L.resortPhotoDay=state.day;
  L.mood=Math.min(100,L.mood+14);
  state.rep=(state.rep||0)+2;
  addSkillXp(15);
  advanceCityClock(30);
  sfx('level');save();render();
  toast('Bộ ảnh check-in ven sông tuyệt đẹp (+2 DT, +15 XP Phong cách, +14 TT).');
  return {ok:true};
 },
 orderDrink:item=>{
  if(!item||typeof item.name!=='string'||![item.price,item.energy,item.mood].every(n=>Number.isFinite(n)&&n>=0))return {ok:false};
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(state.cash-shopRent()<item.price){sfx('error');toast('Không đủ '+fmt(item.price)+' để gọi '+item.name+'.');return {ok:false};}
  state.cash-=item.price;state.spent+=item.price;
  L.energy=Math.min(100,L.energy+item.energy);
  L.mood=Math.min(100,L.mood+item.mood);
  advanceCityClock(20);
  sfx('buy');save();render();
  toast('Thưởng thức '+item.name+' bên bờ sông (+'+item.energy+' NL, +'+item.mood+' TT).');
  return {ok:true};
 },
 chatWithNpc:id=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.resortChatDay!==state.day){L.resortChatDay=state.day;L.resortChattedIds=[];}
  if(L.resortChattedIds.includes(id)){toast('Bạn đã trò chuyện cùng người này tại khu nghỉ dưỡng hôm nay.');return {ok:false};}
  const npc=CITY_NPCS.find(n=>n.id===id);
  if(!npc)return {ok:false};
  ensureCityNpcState(state);
  L.resortChattedIds.push(id);
  markNpcMet(id);
  state.cityNpcRel[id]=Math.min(100,(state.cityNpcRel[id]||0)+8);
  L.mood=Math.min(100,L.mood+10);
  bumpQuest('social',1);
  advanceCityClock(25);
  sfx('heart');save();render();
  toast('Trò chuyện thư giãn bên hồ bơi cùng '+npc.name+' (+8 thân thiết, +10 TT).');
  return {ok:true};
 },
 openProfile:id=>{if(window.Resort25D)window.Resort25D.close(true);openNpcProfileModal(id);},
 openGift:id=>{if(window.Resort25D)window.Resort25D.close(true);openNpcGiftModal(id);},
 openDate:id=>{if(window.Resort25D)window.Resort25D.close(true);openRomanceDateModal(id);},
 render:()=>render()
};

window.NightMarketBridge={
 getCash:()=>state.cash,
 fmt,
 getLife:()=>ensureCityLifeState(ensureLifeState(state)),
 getClock:()=>{
  ensureShopClockState(state);
  const mins=state.shopMinutes||DAY_START_MIN;
  const lp=getLifePeriod(mins);
  return {day:state.day,hour:Math.floor(mins/60),min:mins%60,label:fmtClock(mins)+' · '+lp.label};
 },
 hasHaggledFabricToday:()=>ensureCityLifeState(ensureLifeState(state)).nmFabricDay===state.day,
 hasHaggledCraftToday:()=>ensureCityLifeState(ensureLifeState(state)).nmCraftDay===state.day,
 hasStrolledLanternsToday:()=>ensureCityLifeState(ensureLifeState(state)).nmLanternDay===state.day,
 hasChattedAtMarketToday:id=>{
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.nmChatDay!==state.day){L.nmChatDay=state.day;L.nmChattedIds=[];}
  return (L.nmChattedIds||[]).includes(id);
 },
 getPresentNpcs:()=>{
  ensureCityNpcState(state);
  ensureShopClockState(state);
  const lp=getLifePeriod(state.shopMinutes||DAY_START_MIN);
  const slot=lp.id;
  const matched=CITY_NPCS.filter(n=>n.schedule&&['market','cafe','park'].includes(n.schedule[slot]));
  const pool=matched.length?matched:CITY_NPCS.slice(1,4);
  return pool.slice(0,4).map(n=>{
   const rel=state.cityNpcRel[n.id]||0;
   const st=getRomanceStage(n.id);
   return {id:n.id,name:n.name,role:n.job||'',portrait:n.portrait,rel,stageLabel:st?st.label:'Quen biết',canDate:canDateNpc(n.id)};
  });
 },
 haggleFabric:mode=>{
  if(!['fair', 'gentle', 'bold'].includes(mode))return {ok:false};
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.nmFabricDay===state.day){toast('Bạn đã thương lượng tại sạp vải hôm nay rồi.');return {ok:false};}
  if(mode==='fair'&&state.cash-shopRent()<60){sfx('error');toast('Cần '+fmt(60)+' để mua mẫu vải đúng giá.');return {ok:false};}
  L.nmFabricDay=state.day;
  L.cityUsedToday.market=true;
  advanceCityClock(30);
  if(mode==='fair'){
   state.cash-=60;state.spent+=60;
   L.wholesaleOutfitBuff=true;
   L.mood=Math.min(100,L.mood+12);
   state.rep=(state.rep||0)+2;
   addSkillXp(15);
   sfx('buy');save();render();
   toast('Chủ sạp vải rất quý cách mua sòng phẳng! Kích hoạt ưu đãi nhập sỉ -5% (+2 DT, +12 TT).');
   return {ok:true,won:true,pop:'Chốt đơn! Ưu đãi sỉ -5%',note:'Chủ sạp tặng thẻ khách quen giảm thêm 5% giá nhập hôm nay.'};
  }
  const chance=mode==='gentle'?0.86:(state.level>=3?0.80:0.65);
  const won=Math.random()<chance;
  if(won){
   L.wholesaleOutfitBuff=true;
   const bonusCash=mode==='bold'?45:0;
   if(bonusCash>0){state.cash+=bonusCash;state.earned=(state.earned||0)+bonusCash;}
   const xp=mode==='bold'?20:15;
   const repAdd=mode==='bold'?2:1;
   state.rep=(state.rep||0)+repAdd;
   addSkillXp(xp);
   sfx('level');save();render();
   const msg=mode==='bold'
    ?'Mặc cả thành công mỹ mãn! Kích hoạt ưu đãi sỉ -5%, tiết kiệm '+fmt(45)+' (+20 XP, +2 DT).'
    :'Trả giá duyên dáng thành công! Kích hoạt ưu đãi sỉ -5% (+15 XP, +1 DT).';
   toast(msg);
   return {ok:true,won:true,pop:mode==='bold'?'Chốt hời! +'+fmt(45):'Thành công! Sỉ -5%',note:msg};
  }else{
   addSkillXp(8);
   sfx('tap');save();render();
   const msg='Chủ sạp lắc đầu vì giá sát vốn, nhưng bạn vẫn rút ra kinh nghiệm thương lượng (+8 XP).';
   toast(msg);
   return {ok:true,won:false,pop:'Chưa chốt · +8 XP',note:msg};
  }
 },
 haggleCraft:mode=>{
  if(!['vip', 'mid', 'hard'].includes(mode))return {ok:false};
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.nmCraftDay===state.day){toast('Bạn đã mặc cả tại gian hàng thủ công hôm nay rồi.');return {ok:false};}
  const cost=mode==='vip'?75:(mode==='mid'?45:30);
  if(state.cash-shopRent()<cost){sfx('error');toast('Cần '+fmt(cost)+' để giao dịch tại gian hàng thủ công.');return {ok:false};}
  L.nmCraftDay=state.day;
  advanceCityClock(25);
  if(mode==='vip'){
   state.cash-=cost;state.spent+=cost;
   L.mood=Math.min(100,L.mood+25);
   state.rep=(state.rep||0)+3;
   addSkillXp(15);
   sfx('level');save();render();
   const msg='Mua gói quà thủ công cao cấp thành công (+25 TT, +3 DT, +15 XP).';
   toast(msg);
   return {ok:true,won:true,pop:'+25 TT · +3 DT',note:msg};
  }
  const chance=mode==='mid'?0.82:0.58;
  const won=Math.random()<chance;
  if(won){
   state.cash-=cost;state.spent+=cost;
   const addM=mode==='hard'?22:18;
   const addR=mode==='hard'?3:2;
   L.mood=Math.min(100,L.mood+addM);
   state.rep=(state.rep||0)+addR;
   addSkillXp(mode==='hard'?15:12);
   sfx('heart');save();render();
   const msg='Mặc cả thành công món đồ thủ công tinh xảo với giá '+fmt(cost)+' (+'+addM+' TT, +'+addR+' DT).';
   toast(msg);
   return {ok:true,won:true,pop:'Chốt giá '+fmt(cost)+'!',note:msg};
  }else{
   addSkillXp(6);
   sfx('tap');save();render();
   const msg='Nghệ nhân giữ nguyên giá gốc vì làm thủ công tỉ mỉ. Bạn học thêm kinh nghiệm (+6 XP).';
   toast(msg);
   return {ok:true,won:false,pop:'Chưa chốt · +6 XP',note:msg};
  }
 },
 buyStreetFood:item=>{
  if(!item||typeof item.name!=='string'||![item.price,item.energy,item.mood].every(n=>Number.isFinite(n)&&n>=0))return {ok:false};
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(state.cash-shopRent()<item.price){sfx('error');toast('Không đủ '+fmt(item.price)+' để mua '+item.name+'.');return {ok:false};}
  state.cash-=item.price;state.spent+=item.price;
  L.energy=Math.min(100,L.energy+item.energy);
  L.mood=Math.min(100,L.mood+item.mood);
  advanceCityClock(20);
  sfx('buy');save();render();
  toast('Ăn '+item.name+' nóng hổi giữa chợ đêm (+'+item.energy+' NL, +'+item.mood+' TT).');
  return {ok:true};
 },
 strollLanterns:()=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.nmLanternDay===state.day){toast('Bạn đã dạo ngắm đèn lồng hôm nay rồi.');return {ok:false};}
  if(state.cash-shopRent()<20){sfx('error');toast('Cần '+fmt(20)+' để mua đèn hoa đăng.');return {ok:false};}
  state.cash-=20;state.spent+=20;
  L.nmLanternDay=state.day;
  L.mood=Math.min(100,L.mood+16);
  state.rep=(state.rep||0)+2;
  addSkillXp(12);
  advanceCityClock(25);
  sfx('heart');save();render();
  toast('Dạo bước dưới cổng đèn lồng phố cổ thật lung linh (+16 TT, +2 DT, +12 XP).');
  return {ok:true};
 },
 chatWithNpc:id=>{
  if(!canUseLocationService())return {ok:false};
  const L=ensureCityLifeState(ensureLifeState(state));
  if(L.nmChatDay!==state.day){L.nmChatDay=state.day;L.nmChattedIds=[];}
  if(L.nmChattedIds.includes(id)){toast('Bạn đã dạo chợ đêm cùng người này hôm nay rồi.');return {ok:false};}
  const npc=CITY_NPCS.find(n=>n.id===id);
  if(!npc)return {ok:false};
  ensureCityNpcState(state);
  L.nmChattedIds.push(id);
  markNpcMet(id);
  state.cityNpcRel[id]=Math.min(100,(state.cityNpcRel[id]||0)+7);
  L.mood=Math.min(100,L.mood+10);
  bumpQuest('social',1);
  advanceCityClock(25);
  sfx('heart');save();render();
  toast('Dạo chợ đêm ăn vặt vui vẻ cùng '+npc.name+' (+7 thân thiết, +10 TT).');
  return {ok:true};
 },
 openProfile:id=>{if(window.NightMarket25D)window.NightMarket25D.close(true);openNpcProfileModal(id);},
 openGift:id=>{if(window.NightMarket25D)window.NightMarket25D.close(true);openNpcGiftModal(id);},
 openDate:id=>{if(window.NightMarket25D)window.NightMarket25D.close(true);openRomanceDateModal(id);},
 render:()=>render()
};


})();

// === v4.6.7: Full-Body Lightbox Viewer (Mobile & Desktop) ===
(()=>{
  const $=id=>document.getElementById(id);
  let fbZoom=1,fbX=0,fbY=0,fbDrag=false,fbSX=0,fbSY=0,fbOX=0,fbOY=0,fbLastTap=0;
  function syncFbTransform(){
    const cv=$('fullBodyCanvas'),st=$('fullBodyStage'),zb=$('fullBodyZoomBtn');
    if(!cv)return;
    cv.style.transform='translate('+fbX+'px,'+fbY+'px) scale('+fbZoom+')';
    if(st)st.classList.toggle('is-zoomed',fbZoom>1);
    if(zb)zb.textContent=fbZoom>1?'Thu nhỏ 1×':'Phóng to 2×';
  }
  function openFullBody(){
    const mod=$('fullBodyModal'),src=$('model'),dst=$('fullBodyCanvas'),pr=$('fullBodyPrice'),lp=$('lookPrice');
    if(!mod||!src||!dst)return;
    const ctx=dst.getContext('2d');
    ctx.clearRect(0,0,dst.width,dst.height);
    ctx.drawImage(src,0,0,dst.width,dst.height);
    if(window.Fitting&&window.anNhien&&window.anNhien.state)window.Fitting.draw(dst,window.Fitting.normalize(window.anNhien.state.outfit)).catch(()=>{});
    if(pr&&lp)pr.textContent=lp.textContent||'Toàn thân An Nhiên';
    fbZoom=1;fbX=0;fbY=0;syncFbTransform();
    mod.hidden=false;
  }
  function closeFullBody(){
    const mod=$('fullBodyModal');
    if(mod)mod.hidden=true;
  }
  function toggleFbZoom(){
    fbZoom=fbZoom>1?1:2.1;
    if(fbZoom===1){fbX=0;fbY=0;}
    syncFbTransform();
  }
  const btn=$('fullBodyLook'),cls=$('fullBodyCloseBtn'),bg=$('fullBodyBackdrop'),zb=$('fullBodyZoomBtn'),st=$('fullBodyStage'),mdl=$('model');
  if(btn)btn.addEventListener('click',openFullBody);
  if(cls)cls.addEventListener('click',closeFullBody);
  if(bg)bg.addEventListener('click',closeFullBody);
  if(zb)zb.addEventListener('click',toggleFbZoom);
  // Tap directly on the model mirror on mobile to open full-body view
  if(mdl)mdl.addEventListener('click',()=>{if(wardDrawerOpen||wardWornOpen){wardDrawerOpen=false;wardWornOpen=false;syncWardrobeDrawerUI();return;}if(window.innerWidth<=768&&!mdl.closest('.fitting-mirror.is-zoomed'))openFullBody();});
  if(st){
    st.addEventListener('pointerdown',e=>{
      const now=Date.now();
      if(now-fbLastTap<300){toggleFbZoom();fbLastTap=0;return;}
      fbLastTap=now;
      if(fbZoom<=1)return;
      fbDrag=true;fbSX=e.clientX;fbSY=e.clientY;fbOX=fbX;fbOY=fbY;
      try{st.setPointerCapture(e.pointerId);}catch(_){}
    });
    st.addEventListener('pointermove',e=>{
      if(!fbDrag||fbZoom<=1)return;
      const limX=180*fbZoom,limY=260*fbZoom;
      fbX=Math.max(-limX,Math.min(limX,fbOX+(e.clientX-fbSX)));
      fbY=Math.max(-limY,Math.min(limY,fbOY+(e.clientY-fbSY)));
      syncFbTransform();
    });
    const endD=()=>{fbDrag=false;};
    st.addEventListener('pointerup',endD);
    st.addEventListener('pointercancel',endD);
    let fbPinchD=0,fbPinchZ=1;
    const tDist=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
    st.addEventListener('touchstart',e=>{
      if(e.touches.length===2){e.preventDefault();fbDrag=false;fbPinchD=tDist(e.touches[0],e.touches[1]);fbPinchZ=fbZoom;}
    },{passive:false});
    st.addEventListener('touchmove',e=>{
      if(e.touches.length===2&&fbPinchD>0){
        e.preventDefault();
        fbZoom=Math.max(1,Math.min(2.8,fbPinchZ*(tDist(e.touches[0],e.touches[1])/fbPinchD)));
        if(fbZoom<=1.02){fbZoom=1;fbX=0;fbY=0;}
        syncFbTransform();
      }
    },{passive:false});
    const endP=e=>{if(!e.touches||e.touches.length<2)fbPinchD=0;};
    st.addEventListener('touchend',endP,{passive:true});
    st.addEventListener('touchcancel',endP,{passive:true});
  }
  window.addEventListener('keydown',e=>{if(e.key==='Escape')closeFullBody();});
})();

window.openUpgradeTab=()=>setTab('upgrade');
