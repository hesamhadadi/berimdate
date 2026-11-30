import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://127.0.0.1:3007';
const gift={type:'proposal',lang:'fa',to:'Test recipient',from:'Test sender',fromCity:'Rome',toCity:'Paris',moments:[{title:'Memory',body:'A test memory <script>alert(1)</script>'}],question:'Will you marry me?',theme:'rose',song:'',photo:'',skin:'#efc9ae',hair:'#40302c',openAt:0};
async function request(path,method='GET',body,headers={}){const r=await fetch(base+path,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...headers},...(body?{body:JSON.stringify(body)}:{})});const text=await r.text();let data;try{data=JSON.parse(text)}catch{data={error:text}}return {status:r.status,data};}
let count=0;function test(label,fn){fn();count++;console.log('PASS',label)}
const invalid=await request('/api/gifts','POST',{...gift,to:''});test('Reject empty names',()=>assert.equal(invalid.status,400));
const unsafe=await request('/api/gifts','POST',{...gift,song:'javascript:alert(1)'});test('Reject unsafe song URLs',()=>assert.equal(unsafe.status,400));
const origin=await request('/api/gifts','POST',gift,{Origin:'https://unrelated.example'});test('Reject cross-origin writes',()=>assert.equal(origin.status,403));
const created=await request('/api/gifts','POST',gift);test('Create durable gift',()=>assert.equal(created.status,201));const {id,ownerToken}=created.data;
const read=await request('/api/gifts/'+id);test('Read gift on a fresh request',()=>assert.equal(read.data.gift.to,gift.to));test('Never expose owner token',()=>assert.equal(JSON.stringify(read.data).includes(ownerToken),false));
const denied=await request(`/api/gifts/${id}/status`);test('Require owner key',()=>assert.equal(denied.status,401));
const wrong=await request(`/api/gifts/${id}/status`,'GET',undefined,{Authorization:'Bearer wrong'});test('Reject wrong owner key',()=>assert.equal(wrong.status,403));
const empty=await request(`/api/gifts/${id}/reply`,'POST',{reply:'  '});test('Reject empty replies',()=>assert.equal(empty.status,400));
const replies=await Promise.all([request(`/api/gifts/${id}/reply`,'POST',{reply:'Yes!'}),request(`/api/gifts/${id}/reply`,'POST',{reply:'Another answer'})]);test('Save exactly one concurrent answer',()=>assert.deepEqual(replies.map(x=>x.status).sort(),[200,409]));
const status=await request(`/api/gifts/${id}/status`,'GET',undefined,{Authorization:`Bearer ${ownerToken}`});test('Owner can read opening status and reply',()=>{assert.ok(status.data.openedAt);assert.ok(status.data.reply)});
const future=await request('/api/gifts','POST',{...gift,openAt:Date.now()+86400000});const locked=await request('/api/gifts/'+future.data.id);test('Scheduled gift hides content',()=>{assert.equal(locked.data.locked,true);assert.equal(locked.data.gift,undefined)});
const lockedReply=await request(`/api/gifts/${future.data.id}/reply`,'POST',{reply:'Too early'});test('Reject replies before unlock',()=>assert.equal(lockedReply.status,404));
const missing=await request('/api/gifts/missing');test('Missing gift returns 404',()=>assert.equal(missing.status,404));
console.log(`${count} API checks passed. Test records remain only in the local preview database.`);
