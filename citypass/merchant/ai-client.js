/* Optional private same-origin AI. Public Pages never calls an AI provider. */
'use strict';
let aiConfigured=false,aiRemaining={copy:0,image:0,plan:0},aiBusy=false,aiEpoch=0,aiBitmap=null,aiConcept=false,aiImageModel='',aiCSRF='',aiPreviousCopy=null,aiEvidence=[],aiPlanDraft=null;
const aiLocal=location.protocol==='http:'&&location.hostname==='127.0.0.1'&&location.port==='8787';
function aiControls(){
  for(const [id,k] of [['aiGenerateCopy','copy'],['aiShortenCopy','copy'],['aiToneCopy','copy'],['aiGenerateArt','image'],['aiPlan7','plan'],['aiPlan14','plan']])$(id).disabled=!aiConfigured||aiBusy||aiRemaining[k]<=0;
  $('aiVerifyModels').disabled=!aiLocal||aiBusy||!aiConfigured;
  $('aiRestoreArt').hidden=!aiBitmap;$('undoCopy').hidden=!aiPreviousCopy;
  $('stage2').setAttribute('aria-busy',String(aiBusy));
}
function resetAIArt(){aiEpoch++;if(aiBitmap)aiBitmap.close();aiBitmap=null;aiConcept=false;aiImageModel='';$('aiRestoreArt').hidden=true;put('aiImageStatus','')}
function resetAI(){resetAIArt();aiPreviousCopy=null;aiControls();put('aiCopyStatus','');$('confirmPost').checked=false}
async function aiHealth(){
  if(!aiLocal){put('aiConnection','私人 AI 未連線；可使用原圖排版，真實生成請啟動私人服務。');aiControls();return}
  try{const r=await fetch('/api/health',{cache:'no-store'}),d=await r.json();if(!r.ok)throw Error();aiConfigured=d.configured===true;$('aiSetupKey').hidden=aiConfigured;aiCSRF=d.csrf||'';aiRemaining=d.remaining||{copy:0,image:0,plan:0};aiEvidence=d.calls||[];
    put('aiConnection',aiConfigured?'私人 AI 已設定｜剩餘三平台文案 '+aiRemaining.copy+' 次・圖片 '+aiRemaining.image+' 次・計畫 '+aiRemaining.plan+' 次':'尚未設定 API Key，真實 AI 生成尚未驗證。請點「設定私人連線」。');
  }catch{aiConfigured=false;put('aiConnection','私人服務無法連線，請檢查是否已啟動。')}aiControls();
}
function aiBrief(){const s=styles[choice];return {store:demo?'示範品牌':profile.store,industry:profile.industry,tone:profile.tone,goal:profile.goal,audience:profile.audience||'',theme:$('theme').value,subject:$('subject').value.trim()||$('theme').value,facts:[profile.facts,$('facts').value,$('artPrice').value.trim()?'已確認價格：'+$('artPrice').value.trim():''].filter(Boolean).join('\n'),style:s?.name||'',light:s?.light||'',palette:s?.palette||[],format:$('artFormat').value};}
function aiSnapshot(kind){return JSON.stringify({kind,epoch:aiEpoch,stage,hash:location.hash,brief:aiBrief(),title:$('artTitle').value,brand:$('artBrand').value,platform:currentPlatform,captions,caption:$('caption').value});}
async function aiCall(kind,payload={}){
  const r=await fetch('/api/'+kind,{method:'POST',headers:{'Content-Type':'application/json','X-CityPass-CSRF':aiCSRF},body:JSON.stringify({...payload,consent:true,requestId:crypto.randomUUID()}),signal:AbortSignal.timeout(250000)});
  let d;try{d=await r.json()}catch{throw Error('後端回應異常；請先查看 API 用量。')}
  if(!r.ok)throw Error(d.error||'AI 生成失敗。');return d;
}
function aiPhoto(){if(!photo)return null;const scale=Math.min(1,1536/Math.max(photo.width,photo.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(photo.width*scale));c.height=Math.max(1,Math.round(photo.height*scale));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(photo,0,0,c.width,c.height);return c.toDataURL('image/jpeg',0.88);}
function renderAIArt(){
  const c=$('poster'),format=$('artFormat').value,W=1080,H=format==='square'?1080:format==='story'?1920:1350,style=styles[choice];if(!aiBitmap||!style)return;
  c.width=W;c.height=H;const ctx=c.getContext('2d'),[paper,,ink]=style.palette;ctx.fillStyle=paper;ctx.fillRect(0,0,W,H);
  const title=$('artTitle').value.trim(),brand=$('artBrand').value.trim(),price=$('artPrice').value.trim();
  // Contain the entire image. Never crop the product to force a social aspect ratio.
  const top=format==='story'?170:40,bottom=format==='story'?260:45,band=title||brand||price?255:70;
  const b=fit(aiBitmap.width,aiBitmap.height,40,top,W-80,H-top-bottom-band);ctx.drawImage(aiBitmap,b.x,b.y,b.w,b.h);ctx.fillStyle=ink;ctx.textBaseline='top';ctx.textAlign='left';
  function text(t,y,size,weight){if(!t)return;let n=size;do{ctx.font=weight+' '+n+'px sans-serif';if(ctx.measureText(t).width<=960)break;n-=2}while(n>22);ctx.fillText(t,60,y,960)}
  const y=H-bottom-band;text(title,y+16,62,'700');text([brand,price].filter(Boolean).join(' ｜ '),y+(title?108:24),34,'400');text(aiConcept?'AI 概念圖｜非實拍':'AI 改製｜商品需確認',H-bottom-27,22,'400');
  put('artSize',W+' × '+H+' px · '+(aiConcept?'AI 概念生圖（非實拍）':'AI 原圖改製，需商品保真審查'));$('aiRestoreArt').hidden=false;
}
function usageMessage(d){return '｜本次使用 1 次額度，實際費用待帳務核對';}
async function runAI(kind,operation='generate'){
  if(!aiLocal||!aiConfigured||aiBusy||stage!==2||aiRemaining[kind]<=0)return;
  const concept=kind==='image'&&!photo;
  const consent=kind==='copy'?'將已確認店家資訊'+(operation==='generate'?'':'與現有三平台文案')+'送至 OpenAI '+(operation==='shorten'?'縮短':operation==='tone'?'修改語氣':'生成')+'三平台文案？本次使用 1 次 API 額度，保留上次文案供復原。':concept?'沒有原始照片。本次付費生成 1 張「AI 概念圖｜非實拍」，不代表實際商品。確定繼續？':'將已確認資料與原始商品照（縮小轉 JPEG）送至 OpenAI 圖片編輯 API，付費改製 1 張廣告？須自行比對商品、容器與品牌；不自動重試。';
  if(!confirm(consent))return;
  captions[currentPlatform]=$('caption').value;
  const snap=aiSnapshot(kind),status=kind==='copy'?'aiCopyStatus':'aiImageStatus';aiBusy=true;aiControls();put(status,'生成中…請保持此草案，可能需要數分鐘。');
  try{
    const b=aiBrief();if(kind==='image'){b.photo=aiPhoto();b.concept=concept}else Object.assign(b,{operation,captions:{...captions},requestedTone:$('aiTone').value});
    const d=await aiCall(kind,b);
    if(snap!==aiSnapshot(kind)){put(status,'內容已變更，未套用舊生成結果；本次可能已計費，請先查看用量。');return}
    if(kind==='copy'){
      if(!['ig','threads','fb'].every(k=>typeof d.captions?.[k]==='string'&&d.captions[k].trim()))throw Error('AI 文案格式不完整。');
      aiPreviousCopy={...captions};captions={...d.captions};switchPlatform(currentPlatform,false);put(status,'生成成功，請逐一檢查三平台。'+usageMessage(d));
    }else{
      if(typeof d.image!=='string'||!d.image.startsWith('data:image/png;base64,'))throw Error('圖片回應格式錯誤。');
      const blob=await(await fetch(d.image)).blob(),im=await createImageBitmap(blob);
      if(snap!==aiSnapshot(kind)){im.close();put(status,'內容已變更，未套用舊圖片；本次可能已計費。');return}
      if(im.width*im.height>24000000){im.close();throw Error('生成圖片尺寸超過安全上限。')}
      if(aiBitmap)aiBitmap.close();aiBitmap=im;aiConcept=d.concept===true;aiImageModel=String(d.model||'');renderAIArt();put(status,'生成成功。請開啟原圖比對，確認商品與品牌。'+usageMessage(d));
    }
    dirty=true;$('confirmPost').checked=false;
  }catch(e){put(status,String(e.message||'AI 生成未完成。')+'（保留原草案；不自動重試）')}
  finally{aiBusy=false;await aiHealth()}
}
$('aiGenerateCopy').onclick=()=>runAI('copy');$('aiShortenCopy').onclick=()=>runAI('copy','shorten');$('aiToneCopy').onclick=()=>runAI('copy','tone');$('aiGenerateArt').onclick=()=>runAI('image');
$('undoCopy').onclick=()=>{if(!aiPreviousCopy)return;const current={...captions,[currentPlatform]:$('caption').value};captions={...aiPreviousCopy};aiPreviousCopy=current;switchPlatform(currentPlatform,false);dirty=true;$('confirmPost').checked=false;put('aiCopyStatus','已復原上次文案，未呼叫 API。')};
$('aiRestoreArt').onclick=()=>{resetAIArt();art();dirty=true;$('confirmPost').checked=false;put('aiImageStatus','已恢復原始商品照片排版，未呼叫 API。')};
$('compareArt').onclick=()=>{$('compareOriginal').hidden=!photoURL;$('compareNoPhoto').hidden=!!photoURL;if(photoURL)$('compareOriginal').src=photoURL;$('compareResult').src=$('poster').toDataURL('image/png');$('compareDialog').showModal()};$('closeCompare').onclick=()=>$('compareDialog').close();
$('aiVerifyModels').onclick=async()=>{if(aiBusy)return;aiBusy=true;aiControls();put('aiConnection','正在驗證專案模型權限（不生成圖文）…');try{const d=await aiCall('models');put('aiConnection',d.results.map(r=>r.model+'：'+(r.accessible?'帳戶可存取':'未通過，'+r.error)).join(' ｜ '))}catch(e){put('aiConnection',e.message)}finally{aiBusy=false;aiControls()}};

// AI planning is coded but disabled by default until the initial image/copy quality and costs are reviewed.
async function runAIPlan(days){
  if(!aiConfigured||aiBusy||aiRemaining.plan<=0)return;
  if(!profile.product?.trim()){put('aiPlanStatus','請先在店家設定填寫已確認的主打商品或服務。');return}
  if(!confirm('將店家已確認資訊送往 OpenAI，付費生成 '+days+' 天計畫？產出為單一模型的多職能草案，尚未排程或發布。'))return;
  const p=JSON.stringify(profile),start=iso(weekStart(offset));aiBusy=true;aiControls();put('aiPlanStatus','計畫生成中…原本週計畫仍保留。');
  try{const d=await aiCall('plan',{...profile,subject:profile.product,days});if(p!==JSON.stringify(profile)){put('aiPlanStatus','店家設定已變更，未套用舊計畫；請先查看用量。');return}aiPlanDraft={...d.plan,start,model:d.model,evidence:d.evidence};renderAIPlanPreview();put('aiPlanStatus','計畫已生成，請檢查後儲存；尚未排程。'+usageMessage(d))}catch(e){put('aiPlanStatus',e.message+'（保留原計畫；不自動重試）')}finally{aiBusy=false;await aiHealth()}
}
function renderAIPlanPreview(){
  const root=$('aiPlanPreview');root.replaceChildren();if(!aiPlanDraft)return;
  root.append(el('p',aiPlanDraft.summary),el('p','單一模型多職能規劃：'+aiPlanDraft.roles.join('、'),'small muted'));
  aiPlanDraft.days.forEach(x=>{const detail=el('details'),sum=el('summary','第 '+x.day+' 天｜'+x.title),body=el('div',undefined,'stack');const title=el('input');title.value=x.title;title.maxLength=80;title.setAttribute('aria-label','第 '+x.day+' 天主題');title.oninput=()=>x.title=title.value;body.append(title,channels(x.platforms),el('p','圖片方向：'+x.direction),el('p','目的：'+x.purpose+'｜'+x.cta));for(const k of ['ig','threads','fb']){const label=el('label',platforms[k]),area=el('textarea');area.id='plan-'+x.day+'-'+k;label.htmlFor=area.id;area.value=x.captions[k];area.maxLength=k==='threads'?500:2200;area.oninput=()=>x.captions[k]=area.value;body.append(label,area)}body.append(el('p','短影音：'+x.script),el('p','拍攝清單：'+x.shots.join('、')));detail.append(sum,body);root.append(detail)});
  root.append(btn('確認並儲存行銷計畫',()=>{
    const snapshot=structuredClone(plans),startDate=new Date(aiPlanDraft.start+'T12:00:00');
    for(let w=0;w<aiPlanDraft.days.length/7;w++){
      const first=new Date(startDate);first.setDate(first.getDate()+w*7);const key=iso(first);
      plans[key]={key,source:'ai',model:aiPlanDraft.model,entries:aiPlanDraft.days.slice(w*7,w*7+7).map(x=>{const day=new Date(startDate);day.setDate(day.getDate()+x.day-1);return {id:iso(day),day:dayNames[(day.getDay()+6)%7],title:x.title,platforms:x.platforms,theme:'商品推薦',tip:x.direction,purpose:x.purpose,cta:x.cta,captions:x.captions,script:x.script,shots:x.shots}})};
    }
    if(!persist()){plans=snapshot;put('aiPlanStatus','儲存失敗，原計畫保留。');return}aiPlanDraft=null;renderWeek();put('aiPlanStatus','AI 計畫已儲存；點選每日主題可編輯圖文。尚未排程或發布。');
  },'primary'));
}
$('aiPlan7').onclick=()=>runAIPlan(7);$('aiPlan14').onclick=()=>runAIPlan(14);

// Persist saved artwork in an origin-local IndexedDB, keyed by draft and store. No remote database.
let assetsDBPromise;
function assetsDB(){if(!assetsDBPromise)assetsDBPromise=new Promise((resolve,reject)=>{const r=indexedDB.open('citypass-private-art-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('art',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});return assetsDBPromise;}
async function assetTransaction(mode,operation){const db=await assetsDB();return new Promise((resolve,reject)=>{const t=db.transaction('art',mode),r=operation(t.objectStore('art'));let value;r.onsuccess=()=>value=r.result;t.oncomplete=()=>resolve(value);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error)})}
async function clearStoredImages(){aiPlanDraft=null;try{await assetTransaction('readwrite',s=>s.clear())}catch{}}
async function deleteStoredImage(id){try{await assetTransaction('readwrite',s=>s.delete(id))}catch{}}
async function hydrateImages(){try{const list=await assetTransaction('readonly',s=>s.getAll());for(const a of list){if(a.store===profile.store&&drafts.some(d=>d.id===a.id))imageCache.set(a.id,a.image);}if(location.hash==='#library')renderLibrary()}catch{put('libraryStatus','瀏覽器無法恢復圖片；請下載備份。')}}
const originalSavePost=$('savePost').onclick;
$('savePost').onclick=async()=>{const store=profile.store;originalSavePost();const id=editing,image=imageCache.get(id);if(!id||!image)return;const epoch=aiEpoch;try{await assetTransaction('readwrite',s=>s.put({id,store,image}));if(store!==profile.store||epoch!==aiEpoch){await deleteStoredImage(id);return}const keep=new Set(drafts.map(d=>d.id));for(const a of await assetTransaction('readonly',s=>s.getAll()))if(a.store!==store||!keep.has(a.id))await deleteStoredImage(a.id);put('postStatus','圖文草案已儲存，可重新整理後開啟；請另下載備份。')}catch{put('postStatus','文字草案已儲存，圖片僅暫留畫面，請先下載 PNG。')}};
hydrateImages();aiHealth();
