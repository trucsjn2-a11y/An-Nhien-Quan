(()=>{const $=id=>document.getElementById(id);const shop=$('shop'),rail=shop.querySelector('.hud-rail');if(rail)shop.querySelector('.scene-wrap').after(rail);for(const [id,cls] of [['salesPanel','show-sales'],['rack','show-rack']]){const target=id==='rack'?$('rack').parentElement:$(id);const b=document.createElement('button');b.className='soft ux-panel-close';b.textContent='Đóng ×';b.onclick=()=>shop.classList.remove(cls);target.prepend(b)}
// fitting-summary removed in v1.5.6 for a full-size model preview
const q=document.createElement('details');q.className='ux-details';q.innerHTML='<summary>Nhiệm vụ hôm nay</summary>';$('dailyQuests').before(q);q.append($('dailyQuests'));document.querySelectorAll('.hud-rail button').forEach((b,i)=>{if(i===2)b.addEventListener('click',()=>{q.open=true})});
const nav=document.querySelector('.nav');nav.addEventListener('click',()=>{document.querySelectorAll('.screen').forEach(s=>s.scrollTop=0)});
// Smooth horizontal scroll (mouse wheel + drag-to-scroll) for card strips — zero pagination.
function enableHScroll(el){
 if(!el||el.dataset.hscroll)return;
 el.dataset.hscroll='1';
 el.classList.add('h-scroll-strip');
 el.addEventListener('wheel',e=>{
  if(el.scrollWidth<=el.clientWidth)return;
  if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&e.deltaY!==0){
   e.preventDefault();
   el.scrollLeft+=e.deltaY;
  }
 },{passive:false});
 let down=false,startX=0,startScroll=0,moved=false;
 el.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'||e.button!==0)return;
  down=true;moved=false;startX=e.clientX;startScroll=el.scrollLeft;
 });
 window.addEventListener('pointermove',e=>{
  if(!down)return;
  const dx=e.clientX-startX;
  if(Math.abs(dx)>6){moved=true;el.classList.add('is-dragging');}
  if(moved)el.scrollLeft=startScroll-dx;
 });
 const end=()=>{if(!down)return;down=false;el.classList.remove('is-dragging');};
 window.addEventListener('pointerup',end);
 window.addEventListener('pointercancel',end);
 el.addEventListener('click',e=>{
  if(moved){e.preventDefault();e.stopPropagation();moved=false;}
 },true);
}
['catalog','outfitItems','upgrades','filters','seasonFilters','wardrobeFilters'].forEach(id=>enableHScroll($(id)));
// Keep rack picker position when selecting another item; sticky close remains reachable.
let rackScroll=0;const modal=$('modal'),card=modal.querySelector('.modal-card');card.addEventListener('scroll',()=>{if($('rackChoices'))rackScroll=card.scrollTop});new MutationObserver(()=>{if($('rackChoices'))card.scrollTop=rackScroll;else{rackScroll=0;card.scrollTop=0}}).observe($('modalBody'),{childList:true});new MutationObserver(()=>{if(modal.hidden)rackScroll=0}).observe(modal,{attributes:true,attributeFilter:['hidden']});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.hidden)shop.classList.remove('show-sales','show-rack')});
// Smooth mouse-wheel zoom, 2-finger pinch zoom, and drag-to-pan for fitting mirror & zoom modals.
function enablePanZoom(stage){
 if(!stage||stage.dataset.pzBound)return;
 const target=stage.querySelector('canvas');
 if(!target)return;
 stage.dataset.pzBound='1';
 stage.classList.add('pz-stage');
 target.classList.add('pz-target');
 const hud=document.createElement('button');
 hud.type='button';
 hud.className='pz-reset';
 hud.hidden=true;
 stage.append(hud);

 let scale=1,tx=0,ty=0;
 const MIN=1,MAX=2.8;
 const clamp=()=>{
  const r=stage.getBoundingClientRect();
  const maxX=Math.max(0,(r.width*(scale-1))/2);
  const maxY=Math.max(0,(r.height*(scale-1))/2);
  tx=Math.max(-maxX,Math.min(maxX,tx));
  ty=Math.max(-maxY,Math.min(maxY,ty));
 };
 const apply=()=>{
  if(scale<=1.01){scale=1;tx=0;ty=0;}
  clamp();
  target.style.transform=`translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${scale.toFixed(3)})`;
  stage.classList.toggle('is-zoomed',scale>1.01);
  hud.hidden=scale<=1.01;
  hud.textContent=Math.round(scale*100)+'% · Đặt lại';
 };
 const zoomAt=(nextScale,clientX,clientY)=>{
  const clamped=Math.max(MIN,Math.min(MAX,nextScale));
  const r=stage.getBoundingClientRect();
  const cx=clientX-(r.left+r.width/2);
  const cy=clientY-(r.top+r.height/2);
  const ratio=clamped/scale;
  tx=cx-(cx-tx)*ratio;
  ty=cy-(cy-ty)*ratio;
  scale=clamped;
  apply();
 };
 hud.onclick=e=>{e.stopPropagation();scale=1;tx=0;ty=0;apply()};

 // Mouse wheel zoom
 stage.addEventListener('wheel',e=>{
  e.preventDefault();
  const factor=e.deltaY<0?1.14:1/1.14;
  zoomAt(scale*factor,e.clientX,e.clientY);
 },{passive:false});

 // Double-click reset
 stage.addEventListener('dblclick',()=>{scale=1;tx=0;ty=0;apply()});

 // Mouse drag pan when zoomed
 let mDown=false,mX=0,mY=0,sTx=0,sTy=0;
 stage.addEventListener('mousedown',e=>{
  if(e.button!==0||scale<=1.01||e.target===hud)return;
  mDown=true;mX=e.clientX;mY=e.clientY;sTx=tx;sTy=ty;
  stage.classList.add('is-panning');
 });
 window.addEventListener('mousemove',e=>{
  if(!mDown)return;
  tx=sTx+(e.clientX-mX);ty=sTy+(e.clientY-mY);apply();
 });
 window.addEventListener('mouseup',()=>{if(mDown){mDown=false;stage.classList.remove('is-panning')}});

 // Touch 2-finger pinch-to-zoom & 1-finger pan
 let pinchDist=0,pinchScale=1,tDown=false,tX=0,tY=0,tTx=0,tTy=0,lastTap=0;
 const dist=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
 stage.addEventListener('touchstart',e=>{
  if(e.target===hud)return;
  if(e.touches.length===2){
   e.preventDefault();
   tDown=false;
   pinchDist=dist(e.touches[0],e.touches[1]);
   pinchScale=scale;
  }else if(e.touches.length===1){
   const now=Date.now();
   if(now-lastTap<280&&scale>1.01){scale=1;tx=0;ty=0;apply();lastTap=0;return;}
   lastTap=now;
   if(scale>1.01){
    tDown=true;tX=e.touches[0].clientX;tY=e.touches[0].clientY;tTx=tx;tTy=ty;
   }
  }
 },{passive:false});
 stage.addEventListener('touchmove',e=>{
  if(e.touches.length===2&&pinchDist>0){
   e.preventDefault();
   const d=dist(e.touches[0],e.touches[1]);
   const midX=(e.touches[0].clientX+e.touches[1].clientX)/2;
   const midY=(e.touches[0].clientY+e.touches[1].clientY)/2;
   zoomAt(pinchScale*(d/pinchDist),midX,midY);
  }else if(e.touches.length===1&&tDown&&scale>1.01){
   e.preventDefault();
   tx=tTx+(e.touches[0].clientX-tX);
   ty=tTy+(e.touches[0].clientY-tY);
   apply();
  }
 },{passive:false});
 stage.addEventListener('touchend',e=>{
  if(e.touches.length<2)pinchDist=0;
  if(e.touches.length===0)tDown=false;
 });
 stage._setFaceZoom=on=>{
  requestAnimationFrame(()=>{
   const r=stage.getBoundingClientRect();
   if(on&&!r.height)return;
   target.style.transition='transform .26s cubic-bezier(.22,1,.36,1)';
   if(on){
    scale=2.55;
    tx=0;
    ty=Math.max(0,(r.height*(scale-1))/2);
   }else{
    scale=1;tx=0;ty=0;
   }
   apply();
   setTimeout(()=>{target.style.transition='';},280);
  });
 };
}
const mirrorEl=document.querySelector('.fitting-mirror');
if(mirrorEl)enablePanZoom(mirrorEl);
window.setMirrorFaceZoom=function(on){
 if(mirrorEl&&typeof mirrorEl._setFaceZoom==='function')mirrorEl._setFaceZoom(!!on);
};
new MutationObserver(()=>{
 const zs=document.querySelector('#modalBody .zoom-stage');
 if(zs)enablePanZoom(zs);
}).observe($('modalBody'),{childList:true,subtree:true});
})();

// v3.7.2: Native-app interaction guard (prevent web copy/drag/contextmenu outside editable inputs)
(function(){
 function isEditable(el){
  return !!(el && el.closest && el.closest('input, textarea, [contenteditable="true"], .allow-select'));
 }
 document.addEventListener('contextmenu', function(e){
  if(!isEditable(e.target)) e.preventDefault();
 });
 document.addEventListener('dragstart', function(e){
  if(!isEditable(e.target)) e.preventDefault();
 });
 document.addEventListener('selectstart', function(e){
  if(!isEditable(e.target)) e.preventDefault();
 });
})();
