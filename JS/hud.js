(()=>{const el=id=>document.getElementById(id);
function hud(){const L=window.FASHION.levels,i=L.findIndex(l=>l.name===el('shopLevel').textContent),n=L[i+1];
el('hudDay').textContent='Ngày '+el('day').textContent;
el('hudWeather').textContent=el('weather').textContent;
el('hudGoal').textContent=n?'Nâng cấp lên '+n.name:'Đã đạt cấp cao nhất';}
const o=new MutationObserver(hud);['day','weather','shopLevel'].forEach(i=>o.observe(el(i),{childList:true,characterData:true,subtree:true}));hud()})();
(()=>{const shop=document.getElementById('shop'),rail=document.createElement('div');rail.className='hud-rail';
const show=c=>{const on=!shop.classList.contains(c);shop.classList.remove('show-sales','show-rack');if(on)shop.classList.add(c)};
const add=(ico,text,fn)=>{const b=document.createElement('button');b.className='side-btn';b.innerHTML=(ico?'<span>'+ico+'</span>':'')+text;b.onclick=fn;rail.append(b)};
add('','Khách',()=>show('show-sales'));
add('','Giá treo',()=>show('show-rack'));
add('','Nhiệm vụ',()=>document.querySelector('.nav [data-tab="life"]').click());
add('','Sổ sách',()=>document.querySelector('.top-actions [data-tab="ledger"]').click());
shop.append(rail);
const open=()=>{shop.classList.remove('show-rack');shop.classList.add('show-sales')};
document.getElementById('sceneAction').addEventListener('click',open);
if(!/CHUẨN BỊ/.test(document.getElementById('phaseLabel').textContent))open()})();
