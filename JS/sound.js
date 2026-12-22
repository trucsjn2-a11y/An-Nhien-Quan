(()=>{
'use strict';
const SKEY='an-nhien-sound-v1';
let ctx=null,enabled=true,bgmOn=false,bgmTimer=null,bgmStep=0;
try{
 const saved=JSON.parse(localStorage.getItem(SKEY)||'null');
 if(saved&&typeof saved==='object'){
  if(typeof saved.enabled==='boolean')enabled=saved.enabled;
  if(typeof saved.bgmOn==='boolean')bgmOn=saved.bgmOn;
 }
}catch{}
function persist(){try{localStorage.setItem(SKEY,JSON.stringify({enabled,bgmOn}))}catch{}}
function ensureCtx(){
 if(!enabled)return null;
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return null;
 if(!ctx)ctx=new AC();
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 return ctx;
}
function tone(freq,dur,type='sine',vol=0.08,delay=0,slideTo=null){
 const c=ensureCtx();if(!c)return;
 const now=c.currentTime+delay;
 const osc=c.createOscillator(),g=c.createGain();
 osc.type=type;osc.frequency.setValueAtTime(freq,now);
 if(slideTo)osc.frequency.exponentialRampToValueAtTime(slideTo,now+dur);
 g.gain.setValueAtTime(0.0001,now);
 g.gain.linearRampToValueAtTime(vol,now+0.015);
 g.gain.exponentialRampToValueAtTime(0.0001,now+dur);
 osc.connect(g);g.connect(c.destination);
 osc.start(now);osc.stop(now+dur+0.02);
}
function play(kind){
 if(!enabled)return;
 switch(kind){
  case 'tap': tone(520,0.055,'triangle',0.045,0,460); break;
  case 'try': tone(390,0.09,'sine',0.05,0,540); tone(620,0.11,'triangle',0.04,0.05); break;
  case 'cash': tone(880,0.12,'triangle',0.08,0); tone(1174.66,0.22,'sine',0.09,0.08); break;
  case 'tip': tone(880,0.10,'triangle',0.07,0); tone(1174.66,0.12,'triangle',0.08,0.07); tone(1567.98,0.26,'sine',0.09,0.15); break;
  case 'buy': tone(440,0.08,'triangle',0.06,0); tone(587.33,0.13,'sine',0.07,0.06); break;
  case 'open': tone(523.25,0.12,'sine',0.06,0); tone(659.25,0.12,'sine',0.06,0.09); tone(783.99,0.22,'triangle',0.07,0.18); break;
  case 'close': tone(659.25,0.14,'sine',0.06,0); tone(523.25,0.22,'sine',0.06,0.11); break;
  case 'levelUp': [523.25,659.25,783.99,1046.5].forEach((f,i)=>tone(f,0.22,'triangle',0.08,i*0.09)); break;
  case 'heart': tone(587.33,0.12,'sine',0.06,0); tone(880,0.20,'sine',0.07,0.09); break;
  case 'error': tone(240,0.13,'sawtooth',0.04,0,180); break;
 }
}
// Gentle cozy pentatonic boutique music-box loop
const NOTES=[523.25,587.33,659.25,783.99,880,783.99,659.25,587.33,440,523.25,659.25,587.33];
function tickBgm(){
 if(!enabled||!bgmOn)return;
 const f=NOTES[bgmStep%NOTES.length];
 tone(f,0.65,'sine',0.022,0);
 if(bgmStep%4===0)tone(f/2,0.95,'triangle',0.016,0.02);
 bgmStep++;
}
function syncBgm(){
 clearInterval(bgmTimer);bgmTimer=null;
 if(enabled&&bgmOn){bgmTimer=setInterval(tickBgm,920)}
}
function setEnabled(v){enabled=!!v;persist();syncBgm();if(enabled)play('tap');return enabled}
function setBgm(v){bgmOn=!!v;if(bgmOn)enabled=true;persist();syncBgm();if(bgmOn)tickBgm();return bgmOn}
window.Sound={
 play,
 get enabled(){return enabled},
 get bgmOn(){return bgmOn},
 toggle(){return setEnabled(!enabled)},
 toggleBgm(){return setBgm(!bgmOn)},
 unlock(){ensureCtx();syncBgm()}
};
document.addEventListener('pointerdown',()=>{if(enabled&&bgmOn&&!bgmTimer)syncBgm();if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{})},{passive:true});
})();
