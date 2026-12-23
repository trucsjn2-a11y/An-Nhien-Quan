(()=>{
<<<<<<< HEAD
const V='?v='+(window.APP_VERSION||'4.2.28');
=======
const V='?v='+(window.APP_VERSION||'4.2.22');
>>>>>>> 6d5077cab9775b90340cb7b571eafea3d71b4860
const map={
 shop:'ico_shop',
 import:'ico_import',
 warehouse:'ico_warehouse',
 vip:'ico_vip',
 wardrobe:'ico_warehouse',
 decor:'ico_decor',
 life:'ico_life',
 calendar:'ico_calendar',
 upgrade:'ico_decor',
 ledger:'ico_ledger',
 guest:'ico_shop',
 rack:'ico_rack',
 quest:'ico_quest',
 settings:'ico_settings',
 sound:'ico_sound',
 day:'ico_day',
 cash:'ico_cash',
 rep:'ico_rep',
 energy:'ico_energy'
};
const ico=(k,cls='')=>`<img class="ui-ico${cls?' '+cls:''}" src="Assets/ui/${map[k]||'ico_shop'}.webp${V}" alt="" draggable="false" aria-hidden="true">`;

document.querySelectorAll('.nav button').forEach(b=>{
 const el=b.querySelector('.nav-ico');
 if(el)el.innerHTML=ico(b.dataset.tab,'ui-ico-nav');
});
document.querySelectorAll('.hud-rail .side-btn').forEach((b,i)=>{
 const el=b.querySelector('span');
 if(el)el.innerHTML=ico(['guest','rack','quest','ledger'][i],'ui-ico-rail');
});
document.querySelectorAll('.top-actions [data-tab]').forEach(b=>{
 const el=b.querySelector('span');
 if(el)el.innerHTML=ico(b.dataset.tab==='life'?'quest':'ledger','ui-ico-top');
});
const st=document.getElementById('settings');
if(st)st.innerHTML=ico('settings','ui-ico-round');
const snd=document.getElementById('soundToggle');
if(snd&&!snd.querySelector('.ui-ico'))snd.innerHTML=ico('sound','ui-ico-round');

// Inject hand-painted game icons into top HUD resource plates
const metricIcons=['day','cash','rep','energy'];
document.querySelectorAll('.top-metrics .metric').forEach((m,i)=>{
 if(m.querySelector('.metric-ico'))return;
 const k=metricIcons[i];
 if(!k)return;
 const wrap=document.createElement('div');
 wrap.className='metric-body';
 while(m.firstChild)wrap.appendChild(m.firstChild);
 const ic=document.createElement('span');
 ic.className='metric-ico';
 ic.innerHTML=ico(k,'ui-ico-metric');
 m.append(ic,wrap);
});

// Live glowing Energy progress bar inside #energyMetric
const em=document.getElementById('energyMetric');
const te=document.getElementById('topEnergy');
if(em&&te&&!em.querySelector('.energy-bar')){
 const bar=document.createElement('div');
 bar.className='energy-bar';
 bar.innerHTML='<i class="energy-fill"></i>';
 const mb=em.querySelector('.metric-body')||em;
 mb.appendChild(bar);
 const syncEnergy=()=>{
  const pct=Math.max(0,Math.min(100,parseInt(te.textContent,10)||0));
  const fill=bar.querySelector('.energy-fill');
  if(fill)fill.style.width=pct+'%';
  em.classList.toggle('is-low-energy',pct<=25);
 };
 new MutationObserver(syncEnergy).observe(te,{childList:true,subtree:true,characterData:true});
 syncEnergy();
}

const log=document.createElement('div');
log.className='art-log';
log.setAttribute('aria-live','polite');
document.getElementById('shop').append(log);
const update=()=>{log.textContent=document.getElementById('sceneNotice').textContent};
new MutationObserver(update).observe(document.getElementById('sceneNotice'),{childList:true,subtree:true,characterData:true});
update();
})();
