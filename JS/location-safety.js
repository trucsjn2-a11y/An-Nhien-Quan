/* Shared location safety, v7.4.1 */
window.LocationSafety = (() => {
 const names=['Home25D','IsoCityScene','Cafe25D','Park25D','Restaurant25D','Mall25D','Salon25D','Resort25D','NightMarket25D'];
 function closeOthers(keep){for(const name of names){const m=window[name];if(name!==keep&&m&&m.isOpen() )m.close(true);}}
 function path(sx,sy,tx,ty,blocked,size){
  if(![sx,sy,tx,ty].every(Number.isFinite))return null;
  const start={x:Math.floor(sx),y:Math.floor(sy)}, goal={x:Math.floor(tx),y:Math.floor(ty)};
  if(blocked(start.x,start.y))return null;
  const key=p=>p.x+','+p.y, q=[start], prev=new Map([[key(start),null]]);
  for(let i=0;i<q.length;i++){const p=q[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const n={x:p.x+dx,y:p.y+dy};if(!blocked(n.x,n.y)&&!prev.has(key(n))){prev.set(key(n),p);q.push(n);}}}
  let end=q.find(p=>key(p)===key(goal));
  if(!end){if(!blocked(goal.x,goal.y))return null;end=q.reduce((a,b)=>Math.hypot(b.x-goal.x,b.y-goal.y)<Math.hypot(a.x-goal.x,a.y-goal.y)?b:a,start);if(Math.hypot(end.x-goal.x,end.y-goal.y)>3)return null;}
  const out=[];for(let p=end;key(p)!==key(start);p=prev.get(key(p)))out.unshift({x:p.x+.5,y:p.y+.5});
  if(out.length&&Math.hypot(sx-start.x-.5,sy-start.y-.5)>.001)out.unshift({x:start.x+.5,y:start.y+.5});
  return out;
 }
 function input(canvas,rt,active,click,min=.7,max=1.5){
  const pts=new Map();let moved=false,dist=0,origin=null;
  const reset=()=>{pts.clear();moved=false;dist=0;origin=null;rt.dragging=false;};
  canvas.style.touchAction='none';
  canvas.addEventListener('pointerdown',e=>{if(!active()||e.button!==0)return;canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===1){origin={x:e.clientX,y:e.clientY};moved=false;rt.dragging=true;}else{moved=true;const a=[...pts.values()];dist=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);}});
  canvas.addEventListener('pointermove',e=>{if(!active()||!pts.has(e.pointerId))return;const old=pts.get(e.pointerId),p={x:e.clientX,y:e.clientY};pts.set(e.pointerId,p);if(pts.size>=2){const a=[...pts.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(dist>0)rt.zoom=Math.max(min,Math.min(max,rt.zoom*d/dist));dist=d;moved=true;}else{if(origin&&Math.hypot(p.x-origin.x,p.y-origin.y)>6)moved=true;if(moved){rt.panX+=p.x-old.x;rt.panY+=p.y-old.y;}}});
  const end=e=>{if(!pts.has(e.pointerId))return;const tap=pts.size===1&&!moved&&e.type==='pointerup'&&active();pts.delete(e.pointerId);dist=0;if(!pts.size){reset();if(tap)click(e);}else moved=true;};
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,end);
  canvas.addEventListener('wheel',e=>{if(!active())return;e.preventDefault();rt.zoom=Math.max(min,Math.min(max,rt.zoom+(e.deltaY<0?.08:-.08)));},{passive:false});
  window.addEventListener('blur',reset);return reset;
 }
 return {closeOthers,path,input};
})();
