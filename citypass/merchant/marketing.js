/* Merchant workspace: local, deterministic planning and original-photo artwork. No AI API or publishing. */
(function(root){'use strict';
const platforms={ig:'Instagram',threads:'Threads',fb:'Facebook'};
const dayNames=['週一','週二','週三','週四','週五','週六','週日'];
const sectorTopics={food:['招牌餐點','備餐日常','口味選擇'],cafe:['今日飲品或甜點','製作過程','日常搭配'],product:['商品介紹','材質或使用方式','選購小知識'],local:['街區故事','店家日常','地方探索'],event:['服務介紹','工作花絮','活動資訊'],auto:['商品或服務介紹','店家日常','品牌故事']};
function weekStart(date){const d=new Date(date.getTime());d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d}
function isoDay(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function planWeek(profile,date=new Date(),offset=0){const start=weekStart(date);start.setDate(start.getDate()+offset*7);const topic=sectorTopics[profile.visualSector]||sectorTopics.auto;const goal=profile.goal;const slots=[
[0,goal==='提高回購'?'熟客回訪邀請':topic[0],['ig','fb'],'準備一張主打商品照片；確認商品名稱。'],
[1,'和客人聊聊', ['threads'],'以真實店家日常或問題開啟對話，不虛構顧客故事。'],
[2,topic[1],['ig','fb'],'拍攝實際工作過程；不要加入未確認的承諾。'],
[4,goal==='提升客單價'?topic[2]:'週末來店提醒',['ig','fb','threads'],'確認營業時間；若有優惠，先確認條件。'],
[6,'本週回顧',[],'記錄實際發文與互動；無社群數據不推測成效。']];
return {key:isoDay(start),goal:goal||'增加來客',entries:slots.map(([i,title,channels,tip])=>{const d=new Date(start.getTime());d.setDate(start.getDate()+i);return {id:isoDay(d),day:dayNames[i],title,channels,tip}})}}
function captions(profile,subject,theme){const name=String(subject||'').trim(),store=String(profile.store||'').trim(),topic=name||String(theme||'').trim()||'今天的店家日常';const tone=profile.tone;const lead=tone==='年輕活潑'?'今天想和大家分享這個！':tone==='簡約質感'?'把日常的美好，留在這一刻。':tone==='職人專業'?'記錄我們在意的每個細節。':'想和你分享今天的日常。';const cta=profile.goal==='提高回購'?'熟悉我們的朋友，歡迎分享你的喜愛。':profile.goal==='提高品牌曝光'?'喜歡這樣的日常，歡迎分享給朋友。':'有興趣的朋友，歡迎留言詢問。';return {ig:lead+'\n\n'+topic+'\n'+cta+(store?'\n\n— '+store:''),threads:topic+'，你最想了解哪個部分？\n歡迎和我們聊聊。',fb:(store?store+'｜':'')+topic+'\n\n'+lead+'\n'+cta}}
function fit(iw,ih,x,y,w,h){if(![iw,ih,w,h].every(v=>Number.isFinite(v)&&v>0))throw Error('invalid dimensions');const r=Math.min(w/iw,h/ih);return{x:x+(w-iw*r)/2,y:y+(h-ih*r)/2,w:iw*r,h:ih*r}}
function artwork(canvas,image,style,{headline='',store='',format='portrait'}={}){const W=1080,H=format==='square'?1080:1350;canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas unavailable');const [paper,accent,ink]=style.palette;ctx.fillStyle=paper;ctx.fillRect(0,0,W,H);let area,tx,ty,max,align='left';const title=String(headline).trim().slice(0,32),brand=String(store).trim().slice(0,32),has=!!(title||brand);if(style.layout==='split'){ctx.fillStyle=accent;ctx.fillRect(0,0,42,H);area=[84,has?200:70,W-146,H-(has?270:140)];tx=84;ty=72;max=W-160}else if(style.layout==='frame'){ctx.strokeStyle=accent;ctx.lineWidth=5;ctx.strokeRect(38,38,W-76,H-76);area=[82,82,W-164,H-(has?300:164)];tx=W/2;ty=H-170;max=W-160;align='center'}else{area=[54,54,W-108,H-(has?310:108)];if(has){ctx.fillStyle=accent;ctx.fillRect(54,H-208,116,7)}tx=54;ty=H-176;max=W-108}
const b=fit(image.width||image.naturalWidth,image.height||image.naturalHeight,...area);ctx.drawImage(image,b.x,b.y,b.w,b.h);
if(has){ctx.fillStyle=ink;ctx.textAlign=align;ctx.textBaseline='top';const family=style.family==='heritage'||style.family==='editorial'?'serif':'sans-serif';function draw(text,y,size,weight){if(!text)return;let n=size;do{ctx.font=weight+' '+n+'px '+family;if(ctx.measureText(text).width<=max)break;n-=2}while(n>22);ctx.fillText(text,tx,y,max)}draw(title,ty,62,'600');draw(brand,ty+(title?82:0),32,'400')}
return{width:W,height:H,box:b}}
function report(drafts){const total=drafts.length,posted=drafts.filter(d=>d.posted===true).length;return{total,posted,pending:total-posted}}
root.CityPassMerchant={platforms,planWeek,captions,artwork,report,fit,isoDay};
})(typeof globalThis==='object'?globalThis:this);