const {chromium}=require('playwright-core'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 let opts={headless:true};if(process.env.CHROMIUM_MODULE){const sw=(await import(process.env.CHROMIUM_MODULE)).default;opts={...opts,executablePath:await sw.executablePath(),args:sw.args}}if(process.env.CHROMIUM_PATH)opts.executablePath=process.env.CHROMIUM_PATH;
 const browser=await chromium.launch(opts);
 try{
 const p=await browser.newPage({viewport:{width:1500,height:1050}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>errors.push(r.url()));
 await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForFunction(()=>window.Fitting&&window.anNhien);
 await p.evaluate(()=>Fitting.preload());
 const looks=[
 {top:'linen',bottom:'jeans',hair:'ashbob',accessory:'sunglasses'},
 {top:'tee',bottom:'skirt',hair:'ponytail',shoes:'boots',bag:'tote'},
 {top:'pink',bottom:'trousers',hair:'longwave',shoes:'sneakers',bag:'minibag',accessory:'pearl'},
 {top:'linen',bottom:'widejeans',hair:'twintails',shoes:'heels',outer:'denim',bag:'crossbody'},
 {dress:'satin',hair:'ponytail',shoes:'heels',bag:'strawbag',accessory:'pearl'},
 {dress:'redress',outer:'trench',hair:'ashbob',shoes:'loafers',accessory:'beret'},
 {top:'blouse',bottom:'cargopants',hair:'ashbob',outer:'hoodie',shoes:'boots',bag:'crossbody',accessory:'cap'},
 {dress:'floral',outer:'cardigan',hair:'ponytail',shoes:'sneakers',bag:'tote'},
 {top:'knit',bottom:'shorts',outer:'blazer',hair:'longwave',shoes:'loafers',accessory:'sunglasses'},
 {top:'vest',bottom:'midiskirt',outer:'tweed',hair:'twintails',shoes:'heels',bag:'minibag'},
 {top:'stripe',bottom:'plaidskirt',outer:'bomber',hair:'ashbob',shoes:'boots',bag:'strawbag'},
 {dress:'blackdress',hair:'longwave',shoes:'heels',accessory:'beret'}
 ];
 await p.evaluate(async looks=>{
  document.body.innerHTML='';document.body.style.cssText='margin:0;background:#a27c7a';
  const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(6,1fr);gap:4px;padding:4px';document.body.append(grid);
  for(const o of looks){const item=document.createElement('div');item.style.cssText='text-align:center;color:white;font:11px sans-serif';const c=document.createElement('canvas');c.style.cssText='height:470px;width:auto;display:block;margin:auto';item.append(c);const t=document.createElement('div');t.textContent=Object.values(o).join(' · ');item.append(t);grid.append(item);await Fitting.draw(c,o)}
 },looks);
 await p.screenshot({path:path.resolve(__dirname,'../Preview/contact-sheet.png'),fullPage:true});
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
