(()=>{
'use strict';
const themes={
 'Thanh lịch':['Thanh lịch','Tối giản','Nữ tính'],
 'Dạo phố':['Đường phố','Cơ bản','Năng động','Cá tính','Tối giản'],
 'Tiệc tối':['Sang trọng','Nữ tính','Thanh lịch'],
 'Cổ điển':['Thanh lịch','Nữ tính','Tối giản'],
 'Năng động':['Năng động','Đường phố','Cá tính','Cơ bản']
};
function attributes(p){
 const c=(p.color||'').toLowerCase(),n=p.name.toLowerCase(),k=p.id;
 const tone=/^(đen|trắng|be\b|nâu|kem|than|xám|bạc|chàm|cát|champagne|xanh (navy|denim|than|chàm))/.test(c)?'Trung tính':/pastel|phấn|nhạt|bơ|sage|bạc hà|lavender|thiên thanh|đào|phớt/.test(c)?'Pastel':/đỏ|vàng|hồng|cam|san hô/.test(c)?'Ấm':/xanh|tím|mận/.test(c)?'Lạnh':'Trung tính';
 const pattern=/caro|kẻ sọc|chấm bi|hoa nhí|in hoa|đầm hoa|họa tiết/.test(n+' '+c)||k.startsWith('floral')?'Có họa tiết':'Ít họa tiết';
 const use=/^sleep_/.test(k)?'Ở nhà':/^swim_/.test(k)?'Đi biển':/^sport_|^hoodie|^sneakers/.test(k)?'Thể thao':/^(viet_|nat_|aodai|sk_aodai)/.test(k)?'Truyền thống':/^(wedding_|fest_|velvet_|princess_)/.test(k)?'Dự tiệc':'Đa dụng';
 const fit=Object.keys(themes).filter(t=>use==='Ở nhà'||use==='Đi biển'?false:use==='Thể thao'?['Năng động','Dạo phố'].includes(t):use==='Truyền thống'?['Cổ điển','Thanh lịch','Tiệc tối'].includes(t):use==='Dự tiệc'?['Tiệc tối','Cổ điển'].includes(t):themes[t].includes(p.style));
 return {...p,tone,pattern,use,fit};
}
function rate(raw,tag,ctx){
 const o=Fitting.normalize(raw),ids=Fitting.wearing(o).filter(id=>!(o.outer&&/^hoodie/.test(o.outer)&&id===o.top));
 const pieces=ids.map(ctx.get).filter(Boolean).map(attributes);
 const main=pieces.filter(p=>['top','bottom','outer','dress'].includes(p.layer));
 const clothes=pieces.filter(p=>!['hair','face'].includes(p.layer));
 const weights=p=>p.layer==='dress'?4:main.includes(p)?2:1;
 const total=clothes.reduce((a,p)=>a+weights(p),0)||1;
 const match=t=>clothes.reduce((a,p)=>a+(p.fit.includes(t)?weights(p):0),0)/total;
 const best=Object.keys(themes).sort((a,b)=>match(b)-match(a))[0];
 if(!Object.hasOwn(themes,tag))tag=best;
 const primary=main.find(p=>p.layer==='dress'||p.layer==='outer')||main[0];
 let mismatchReason='',tip='';
 const special=main.find(p=>['Ở nhà','Đi biển'].includes(p.use));
 if(special){mismatchReason=special.use==='Ở nhà'?'sleep':'swim';tip=special.name+' hợp với dịp '+special.use.toLowerCase()+'. Hãy đổi trang phục chính cho chủ đề này.'}
 else if(['Tiệc tối','Cổ điển'].includes(tag)&&clothes.some(p=>p.use==='Thể thao')){mismatchReason='sport_formal';tip='Thay '+clothes.find(p=>p.use==='Thể thao').name+' bằng một món thanh lịch hơn.'}
 else if(tag==='Năng động'&&main.some(p=>['Truyền thống','Dự tiệc'].includes(p.use))){mismatchReason='formal_sport';tip='Thử quần jeans và áo thun để dễ vận động.'}
 const tones=new Set(clothes.filter(p=>p.tone!=='Trung tính').map(p=>p.tone));
 const motifs=main.filter(p=>p.pattern==='Có họa tiết');
 const color=tones.size>=3?12:tones.has('Ấm')&&tones.has('Lạnh')?18:25;
 const detail=motifs.length>1?7:15;
 const finish=8+(o.shoes?7:0)+(o.bag||o.accessory||o.earring||o.headwear||o.makeup?.lip||o.makeup?.eye||o.makeup?.blush?5:0);
 const parts=[['Hợp chủ đề',Math.round(35*match(tag)),35],['Phối màu',color,25],['Họa tiết',detail,15],['Độ hoàn thiện',finish,20],['Mùa và xu hướng',(clothes.some(p=>ctx.season(p))?3:0)+(clothes.some(p=>ctx.trend(p))?2:0),5]];
 const penalty=({sleep:30,swim:25,sport_formal:20,formal_sport:20})[mismatchReason]||0;
 const score=Math.max(12,parts.reduce((a,x)=>a+x[1],0)-penalty);
 const off=main.find(p=>!p.fit.includes(tag));
 if(!tip)tip=off?off.name+' chưa sát chủ đề. Thử món có phong cách '+themes[tag][0].toLowerCase()+'.':motifs.length>1?'Giữ một món họa tiết và thay món còn lại bằng vải trơn.':color<25?'Thử thay một món màu nổi bằng màu kem hoặc đen.':!o.shoes?'Chọn thêm đôi giày hợp chủ đề.':finish<20?'Thử một điểm nhấn nhỏ như khuyên tai hoặc son môi.':'Bộ đồ đã hài hòa. Bạn có thể giữ nguyên cách phối này.';
 return {score,tag,parts,pieces,tip,penalty,mismatchReason,suggestedTag:best,pieceCount:pieces.length,detectedStyle:primary?.style||'Cơ bản',repReward:score>=86?5:score>=72?4:score>=52?3:2,rank:score>=88?'Xuất sắc':score>=75?'Ấn tượng':score>=58?'Hài hòa':'Cần chỉnh thêm'};
}
window.StyleReview={attributes,rate,themes};
})();
