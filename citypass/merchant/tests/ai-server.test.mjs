import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createPrivateServer,brief,copyRequest,planRequest,imageRequest,imagePayload,parseCopy,parsePlan,validRef,apiError} from '../ai-server.mjs';
const folder=()=>mkdtempSync(path.join(tmpdir(),'citypass-test-'));
let nextPort=18787;
async function fixture(t,{env={},stateDir=folder(),port=nextPort++}={}){
 const app=createPrivateServer({env,stateDir,port});await new Promise(r=>app.server.listen(port,'127.0.0.1',r));t.after(async()=>{await new Promise(r=>app.server.close(r));rmSync(stateDir,{recursive:true,force:true})});
 const page=await fetch(app.origin+'/citypass/merchant/'),cookie=page.headers.get('set-cookie').split(';')[0];assert.match(page.headers.get('content-security-policy'),/frame-ancestors 'none'/);
 const health=await(await fetch(app.origin+'/api/health',{headers:{Cookie:cookie}})).json();
 const post=(route,data,headers={})=>fetch(app.origin+'/api/'+route,{method:'POST',headers:{Origin:app.origin,Cookie:cookie,'Content-Type':'application/json','X-CityPass-CSRF':health.csrf,...headers},body:typeof data==='string'?data:JSON.stringify(data)});
 return {...app,cookie,health,post,stateDir};
}
const input={subject:'已確認品項',consent:true,requestId:'contract-check-0001'};
test('private HTTP denies unauthenticated / cross-origin / missing CSRF and hides private paths',async t=>{
 const x=await fixture(t);assert.equal((await fetch(x.origin+'/api/health')).status,401);
 assert.equal((await x.post('copy',input,{Origin:'https://evil.example'})).status,403);
 assert.equal((await x.post('copy',input,{'X-CityPass-CSRF':'wrong'})).status,403);
 assert.equal((await x.post('copy',input,{'Content-Type':'text/plain'})).status,403);
 for(const p of ['/ai-server.mjs','/.env','/citypass/merchant/.citypass-private/usage.json','/AI_TRIAL.md'])assert.equal((await fetch(x.origin+p)).status,404);
 assert.equal((await fetch(x.origin+'/citypass/merchant/ai-client.js')).status,200);
});
test('missing API key returns actual local 503 without consuming allowance or leaking secrets',async t=>{
 const x=await fixture(t);assert.deepEqual(x.health.remaining,{copy:1,image:1,plan:0});
 const r=await x.post('copy',input),d=await r.json();assert.equal(r.status,503);assert.equal(d.code,'missing_key');
 const h=await(await fetch(x.origin+'/api/health',{headers:{Cookie:x.cookie}})).json();assert.deepEqual(h.used,{copy:0,image:0,plan:0});assert.equal(h.calls.length,0);
});
test('bad JSON / oversized input rejected before any provider request',async t=>{
 const x=await fixture(t);assert.equal((await x.post('copy','{')).status,400);assert.equal((await x.post('copy',JSON.stringify({facts:'a'.repeat(5*1024*1024)}))).status,413);
});
test('persisted quota survives server creation; duplicate jobs and disabled planning never call provider',async t=>{
 const stateDir=folder();writeFileSync(path.join(stateDir,'usage.json'),JSON.stringify({used:{copy:1,image:1,plan:0},requests:[{id:'prior-request-0001',kind:'copy',state:'attempted'}]}));
 const x=await fixture(t,{stateDir,env:{OPENAI_API_KEY:'test-only-never-sent'}});assert.deepEqual(x.health.remaining,{copy:0,image:0,plan:0});
 assert.equal((await x.post('copy',{...input,requestId:'prior-request-0001'})).status,409);
 for(const route of ['copy','image','plan']){const r=await x.post(route,input);assert.equal(r.status,429);assert.equal((await r.json()).code,'trial_limit')}
 assert.equal(JSON.parse(readFileSync(path.join(stateDir,'usage.json'))).requests.length,1);
 assert.throws(()=>createPrivateServer({env:{},stateDir,port:18788}),/locked/);
});
test('corrupt usage state fails closed instead of resetting paid allowance',()=>{
 const dir=folder();writeFileSync(path.join(dir,'usage.json'),'broken');assert.throws(()=>createPrivateServer({env:{},stateDir:dir}),/Refusing to reset quota/);rmSync(dir,{recursive:true});
});
test('server validates consent / subject / reference before reserving calls',async t=>{
 const x=await fixture(t,{env:{OPENAI_API_KEY:'test-only-never-sent'}});
 assert.equal((await x.post('image',{...input,consent:false})).status,400);
 assert.equal((await x.post('image',{...input,subject:''})).status,400);
 assert.equal((await x.post('image',{...input,photo:'https://example.com/private.jpg'})).status,400);
 assert.equal((await x.post('image',input)).status,400);
 assert.equal((await x.post('copy',{...input,operation:'tone'})).status,400);
 const h=await(await fetch(x.origin+'/api/health',{headers:{Cookie:x.cookie}})).json();assert.equal(h.calls.length,0);
});
test('request contract: exact requested models, strict three platforms, limited image count, bounded planning',()=>{
 const b=brief({subject:'品項',store:'a'.repeat(100),palette:['#112233','not-a-color'],format:'story'});assert.equal(b.store.length,60);assert.deepEqual(b.palette,['#112233']);
 const c=copyRequest(b);assert.equal(c.model,'gpt-5-mini');assert.equal(c.store,false);assert.equal(JSON.parse(c.input).palette,undefined);assert.equal(JSON.parse(c.input).style,undefined);assert.equal(c.text.format.strict,true);assert.deepEqual(c.text.format.schema.required,['ig','threads','fb']);
 const image=imageRequest(b,true);assert.equal(image.model,'gpt-image-2.6-flare');assert.equal(image.n,1);assert.match(image.prompt,/EDIT THE SUPPLIED ORIGINAL/);assert.equal(image.output_format,'png');
 assert.match(imageRequest(b,false).prompt,/CONCEPT ONLY/);
 const form=imagePayload(b,'data:image/jpeg;base64,/9j/AA==','gpt-image-2.6-flare');assert.ok(form instanceof FormData);assert.equal(form.get('image[]').type,'image/jpeg');assert.equal(form.get('n'),'1');assert.equal(form.has('images'),false);
 assert.equal(planRequest(b,14).text.format.schema.properties.days.maxItems,14);
 assert.equal(validRef('data:image/jpeg;base64,/9j/AA=='),true);assert.equal(validRef('data:image/jpeg;base64,YWJj'),false);
});
test('structured output checks reject incomplete, oversized or invented price/discount; not live generation',()=>{
 const response=p=>({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(p)}]}]});
 assert.deepEqual(parseCopy(response({ig:'介紹',threads:'聊聊',fb:'歡迎詢問'})),{ig:'介紹',threads:'聊聊',fb:'歡迎詢問'});
 assert.throws(()=>parseCopy(response({ig:'畫面重點：肉圓',threads:'供店家審核草案',fb:'配色參考：黑色'})),/內部/);
 assert.throws(()=>parseCopy({...response({}),status:'incomplete'}),/完整/);
 assert.throws(()=>parseCopy(response({ig:'介紹',threads:'字'.repeat(501),fb:'介紹'})),/格式/);
 assert.throws(()=>parseCopy(response({ig:'只要 100 元',threads:'買一送一',fb:'介紹'})),/未確認/);
 assert.equal(parseCopy(response({ig:'100 元',threads:'聊聊',fb:'介紹'}),{facts:'售價 100 元'}).ig,'100 元');
 assert.throws(()=>parsePlan(response({summary:'草案',roles:[],days:[]}),{},7),/格式/);
});
test('provider error mapping distinguishes invalid key, model permission, quota, rate limit and request errors',()=>{
 assert.equal(apiError(401).code,'invalid_key');assert.equal(apiError(403).code,'model_access');assert.equal(apiError(429,'insufficient_quota').code,'insufficient_quota');assert.equal(apiError(429).code,'rate_limited');assert.equal(apiError(400).code,'provider_error');
});
test('one-time private setup stays in backend environment, requires CSRF/consent and never reflects or persists key',async t=>{
 const env={},x=await fixture(t,{env});
 const page=await fetch(x.origin+'/private/setup');assert.equal(page.status,200);const html=await page.text();assert.match(html,/type="password"/);
 assert.equal((await x.post('private-key',{key:'invalid',consent:true})).status,400);
 const secret='sk-'+ 'contract-test-'.repeat(3);
 assert.equal((await x.post('private-key',{key:secret,consent:false})).status,400);
 assert.equal((await x.post('private-key',{key:secret,consent:true},{Origin:'https://evil.example'})).status,403);
 const set=await x.post('private-key',{key:secret,consent:true});assert.equal(set.status,200);assert.equal((await set.text()).includes(secret),false);assert.equal(env.OPENAI_API_KEY,secret);
 const h=await fetch(x.origin+'/api/health',{headers:{Cookie:x.cookie}}),health=await h.text();assert.equal(health.includes(secret),false);assert.equal(JSON.parse(health).configured,true);
 assert.equal((await x.post('private-key',{key:secret,consent:true})).status,409);
 assert.equal((await(await fetch(x.origin+'/private/setup')).text()).includes(secret),false);
 assert.equal(JSON.parse(health).calls.length,0);
});
