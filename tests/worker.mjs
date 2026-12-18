import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=name=>readFileSync(new URL('../cloudflare/'+name,import.meta.url),'utf8')
const db=new DatabaseSync(':memory:')
db.exec(read('schema.sql'))
const DB={prepare(sql){
 let stmt=db.prepare(sql),args=[]
 return {bind(...data){args=data;return this},first(){return stmt.get(...args)},run(){return stmt.run(...args)}}
}}
const auth='a'.repeat(64),widget='b'.repeat(64)
const env={DB,REVAL_KEYS:JSON.stringify({auth,widget,publicKey:'test'})}
let n=0
const code=read('worker.js').replace(/^import .*$/m,'const buildPushPayload=async ({data})=>({body:data})')
const {default:worker,tick}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
global.fetch=async (url,payload)=>{n++;assert.equal(JSON.parse(payload.body).label,'کار');return new Response(null,{status:201})}
const req=(path,x,k=auth)=>worker.fetch(new Request('https://unit.test/'+path,{method:x?'POST':'GET',headers:{Authorization:'Bearer '+k},body:JSON.stringify(x)}),env)
assert.equal((await req('widget')).status,401)
assert.equal((await req('schedule',{},widget)).status,401)
assert.equal((await req('subscribe',{endpoint:'http://example.org'})).status,400)
const sub={endpoint:'https://web.push.apple.com/example',keys:{auth:'example',p256dh:'example'}}
assert.equal((await req('subscribe',sub)).status,200)
const packet={alarms:[{id:'a',at:Date.now()+10000,label:'کار'}],widget:{p:65,items:['کار'],expenses:[1]}}
await req('schedule',packet)
assert.deepEqual(await (await req('widget',undefined,widget)).json(),{p:65,items:['کار']})
await req('schedule',{...packet,alarms:[]})
await tick(env,Date.now()+30000);assert.equal(n,0)
await req('schedule',packet);await tick(env,Date.now()+30000);await tick(env,Date.now()+90000);assert.equal(n,1)
await req('clear',{});assert.deepEqual(await (await req('widget',undefined,widget)).json(),{})
console.log('SQLite scheduling, mock push, cancellation, permissions, widget redaction and disconnect OK')
