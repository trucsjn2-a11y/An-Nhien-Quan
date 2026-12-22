const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
let options={headless:true};if(process.env.CHROMIUM_MODULE){const sw=(await import(process.env.CHROMIUM_MODULE)).default;options={...options,executablePath:await sw.executablePath(),args:sw.args}}if(process.env.CHROMIUM_PATH) options.executablePath=process.env.CHROMIUM_PATH;
const browser=await chromium.launch(options);let errors=[];
const url='file://'+path.resolve(__dirname,'../index.html');
const shot=(page,name,fullPage=false)=>page.screenshot({path:path.resolve(__dirname,'../Preview/'+name+'.png'),fullPage});
async function setup(opts={}){let p=await browser.newPage(opts);p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>errors.push(r.url()+': '+r.failure().errorText));await p.goto(url);await p.waitForFunction(()=>window.anNhien&&Fitting);await p.evaluate(()=>document.fonts.ready);return p}
const state=p=>p.evaluate(()=>anNhien.state);
const wear=(p,id)=>p.locator('[data-wear="'+id+'"]').click();
const cat=(p,name)=>p.locator('[data-ward="'+name+'"]').click();
const layer=(p,x)=>p.waitForFunction(x=>document.querySelector('#model').dataset.layers===x,x);
const wearPaged=async(p,id)=>{if(!await p.locator('[data-wear="'+id+'"]').count()){await p.locator('#wardrobePager button').last().click()}await wear(p,id)};
try{
let p=await setup({viewport:{width:1366,height:900}});
await shot(p,'01-sap');
assert.equal(await p.evaluate(async()=>{const checks=await Promise.all(FASHION.items.map(p=>new Promise((ok,fail)=>{const i=new Image();i.onload=()=>ok(i.naturalWidth>0);i.onerror=fail;i.src='Assets/clothes/'+p.id+'.webp'})));return checks.filter(Boolean).length}),48);
await p.locator('[data-tab=import]').click();await p.locator('[data-buy=tee]').click();await p.locator('#qty').fill('3');await p.locator('#buyConfirm').click();assert.equal((await state(p)).stock.tee,5);
await p.locator('[data-price=tee]').click();await p.locator('#priceInput').fill('89');await p.locator('#savePrice').click();assert.equal((await state(p)).prices.tee,89);
await p.locator('[data-tab=wardrobe]').click();await layer(p,'jeans,tee');
const check=await p.evaluate(async()=>{await Fitting.preload();const c=document.createElement('canvas');let count=0;
for(const outer of [null,...Fitting.groups.outer]){
for(const top of Fitting.groups.top)for(const bottom of Fitting.groups.bottom){let o={top,bottom,outer};let ok=await Fitting.draw(c,o);if(!ok||c.dataset.layers!==Fitting.plan(o).map(l=>l.id).join(','))throw Error('Layer mismatch');count++}
for(const dress of Fitting.groups.dress){let o={dress,outer};let ok=await Fitting.draw(c,o);if(!ok)throw Error('Dress draw failed');count++}
}
return {count,assets:Fitting.all.length};});assert.deepEqual(check,{count:768,assets:54});
await wear(p,'pink');await layer(p,'jeans,pink');assert.equal((await state(p)).outfit.bottom,'jeans');
await cat(p,'Quần và váy');await wearPaged(p,'skirt');await layer(p,'skirt,pink');assert.equal((await state(p)).outfit.top,'pink');await p.waitForTimeout(2600);await shot(p,'02-pink-skirt');
await cat(p,'Áo khoác');await wear(p,'denim');await layer(p,'skirt,pink,denim');assert.equal((await state(p)).outfit.bottom,'skirt');await shot(p,'03-denim-pink-skirt');
await cat(p,'Áo');await wear(p,'linen');await layer(p,'skirt,linen,denim');assert.equal((await state(p)).outfit.outer,'denim');await shot(p,'04-denim-linen-skirt');
await cat(p,'Áo khoác');await wear(p,'hoodie');await layer(p,'skirt,hoodie');assert.equal((await state(p)).outfit.top,'linen');await shot(p,'05-hoodie-skirt');await p.locator('#removeOuter').click();await layer(p,'skirt,linen');
await cat(p,'Đầm');await wear(p,'floral');await layer(p,'floral');assert.equal((await state(p)).outfit.top,'linen');await cat(p,'Áo khoác');await wear(p,'cardigan');await layer(p,'floral-under,cardigan');await shot(p,'06-cardigan-floral');await p.locator('#zoomLook').click();await p.waitForFunction(()=>document.querySelector('#zoomCanvas')?.dataset.layers==='floral-under,cardigan');await shot(p,'07-zoom');await p.locator('#closeModal').click();
assert(await p.locator('#rackLook').isDisabled());await p.locator('#removeDress').click();await layer(p,'skirt,linen,cardigan');assert.equal((await state(p)).outfit.bottom,'skirt');
await p.locator('#removeOuter').click();await layer(p,'skirt,linen');await p.locator('#rackLook').click();await p.locator('#cancelLook').click();let prev=await state(p);await p.locator('#rackLook').click();await p.locator('#confirmLook').click();let now=await state(p);assert(now.display.includes('linen')&&now.display.includes('skirt'));assert.deepEqual(now.stock,prev.stock);
await p.locator('[data-tab=import]').click();await p.locator('[data-try=tee]').click();await layer(p,'skirt,tee');assert.equal((await state(p)).outfit.bottom,'skirt');
await p.reload();await p.locator('[data-tab=wardrobe]').click();await layer(p,'skirt,tee');assert.equal((await state(p)).outfit.top,'tee');
await p.locator('#clearOutfit').click();await layer(p,'jeans,tee');
await cat(p,'Áo');await wear(p,'linen');
await cat(p,'Kiểu tóc');await wear(p,'ashbob');
await cat(p,'Phụ kiện');await wear(p,'sunglasses');await layer(p,'jeans,linen,ashbob,sunglasses');await shot(p,'11-fix-bob');
await p.locator('#zoomLook').click();await p.waitForFunction(()=>document.querySelector('#zoomCanvas')?.dataset.layers==='jeans,linen,ashbob,sunglasses');await shot(p,'12-fix-zoom');await p.locator('#closeModal').click();
await cat(p,'Giày');await wear(p,'sneakers');await cat(p,'Túi xách');await wear(p,'tote');
assert(await p.locator('#rackLook').isDisabled());assert.match(await p.locator('#rackHint').innerText(),/chỉ có 4 chỗ/);
await p.reload();await p.locator('[data-tab=wardrobe]').click();await layer(p,'jeans,linen,sneakers,ashbob,tote,sunglasses');await shot(p,'13-full-style');
const extended=await p.evaluate(async()=>{const c=document.createElement('canvas');let count=0;
const samples=[{top:'linen',bottom:'jeans'},{top:'vest',bottom:'shorts',outer:'blazer'},{dress:'satin'},{dress:'redress',outer:'trench'},{top:'tee',bottom:'trousers',outer:'hoodie'}];
for(const base of samples)for(const hair of [null,...Fitting.groups.hair])for(const shoes of [null,...Fitting.groups.shoes])for(let i=0;i<5;i++){const o={...base,hair,shoes,bag:Fitting.groups.bag[i]||null,accessory:Fitting.groups.accessory[(i+2)%5]||null};if(!await Fitting.draw(c,o))throw Error('Draw failed');count++}
const later=Fitting.draw(c,{top:'linen',hair:'ashbob'});const latest=Fitting.draw(c,{top:'pink',hair:'ponytail'});if(await later!==false||!await latest||!c.dataset.layers.includes('ponytail'))throw Error('Stale canvas');
return count});assert.equal(extended,625);
console.log('PASS: 625 extended combinations; 48 items; accessories persist, rack capacity warning, rapid draw race.');
await p.locator('#clearOutfit').click();await layer(p,'jeans,tee');
assert(await p.evaluate(()=>{const a=document.querySelector('.fitting-mirror').getBoundingClientRect(),b=document.querySelector('#model').getBoundingClientRect();return b.height<=a.height+1&&b.width<=a.width+1&&b.bottom<=a.bottom+1}));
console.log('PASS: 54 registered sprites loaded; all 768 base outfit states composed; independent top, bottom, jacket; closed hoodie; dress + jacket; restore separates; zoom; stock guard; rack confirm; catalog try-on; persisted outfit.');
await p.locator('[data-tab=shop]').click();await p.locator('#openBtn').click();let transactions=0;
await p.locator('#greet').click();
await p.evaluate(()=>{const s=anNhien.state;const id=s.display.find(id=>s.stock[id]>0);const item=FASHION.items.find(x=>x.id===id);s.customer.type=item.type;s.customer.style=item.style;s.customer.budget=999;s.customer.tried=[];localStorage.setItem('an-nhien-market-v01',JSON.stringify(s))});
await p.reload();let match=(await state(p)).display.find(id=>(id==='linen'||id==='skirt'||id==='tee') );
const beforeSale=await state(p);match=beforeSale.display.find(id=>beforeSale.stock[id]>0);await p.locator('#rack [data-item="'+match+'"]').click();await p.locator('#negotiate').click();assert.equal((await state(p)).stock[match],beforeSale.stock[match]-1);await shot(p,'08-khach');

let before=await state(p);await p.locator('#closeEarly').click();await p.locator('#confirmClose').click();assert.equal((await state(p)).cash,before.cash-45);await p.locator('#nextBtn').click();assert.equal((await state(p)).day,2);await p.reload();await p.locator('[data-tab=ledger]').click();assert.equal(await p.locator('.ledger-row').count(),1);console.log('PASS: wholesale, pricing, customer transaction, rent, next day, ledger & reload.');await p.close();
let m=await setup({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
await m.locator('[data-tab=wardrobe]').tap();await layer(m,'jeans,tee');await m.locator('[data-wear=pink]').tap();await m.locator('[data-ward="Quần và váy"]').tap();await m.locator('[data-wear=cargo]').tap();await layer(m,'cargo,pink');await shot(m,'09-mobile',true);assert(await m.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
await m.locator('[data-ward="Áo khoác"]').tap();await m.locator('[data-wear=denim]').tap();await layer(m,'cargo,pink,denim');assert.equal((await state(m)).outfit.top,'pink');await m.locator('#removeOuter').tap();await layer(m,'cargo,pink');await m.locator('[data-tab=shop]').tap();await m.locator('#openBtn').tap();await m.locator('#greet').tap();await m.locator('#pass').tap();assert.deepEqual(errors,[]);console.log('PASS: mobile touch and no horizontal overflow, 390x844.');await m.close();
let small=await setup({viewport:{width:320,height:640},isMobile:true,hasTouch:true});await small.locator('[data-tab=wardrobe]').tap();await layer(small,'jeans,tee');assert(await small.evaluate(()=>document.documentElement.scrollWidth===innerWidth));await shot(small,'10-small',true);await small.close();
let u=await setup({viewport:{width:1366,height:900}});await u.evaluate(()=>{let s=anNhien.state;s.cash=6000;s.rep=40;s.lookId='look07';s.outfit={outer:'hoodie',bottom:'jeans'};localStorage.setItem('an-nhien-market-v01',JSON.stringify(s))});await u.reload();assert.deepEqual((await state(u)).outfit,{top:'tee',bottom:'jeans',outer:'hoodie',dress:null,shoes:null,bag:null,accessory:null,hair:null});assert.equal((await state(u)).lookId,undefined);await u.locator('[data-tab=upgrade]').click();await u.locator('[data-up="1"]').click();await u.locator('#upConfirm').click();await u.locator('[data-up="2"]').click();await u.locator('#upConfirm').click();assert.equal((await state(u)).level,2);await u.locator('[data-tab=shop]').click();assert.equal(await u.locator('#rack .rack-item').count(),8);assert.equal((await state(u)).cash,2850);await u.close();assert.deepEqual(errors,[]);console.log('PASS: 320px layout, old-save migration, both upgrades (preloaded test funds), no page/request errors.');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
