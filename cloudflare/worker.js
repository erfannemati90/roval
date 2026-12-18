import {buildPushPayload} from '@block65/webcrypto-web-push'
const origin='https://erfannemati90.github.io'
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Cache-Control':'no-store'}
const reply=(status,x={})=>Response.json(x,{status,headers})
function endpoint(s){
 const u=new URL(s)
 return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&/^(?:fcm\.googleapis\.com|(?:[\w-]+\.)*push\.apple\.com|updates\.push\.services\.mozilla\.com|[\w-]+\.notify\.windows\.com)$/.test(u.hostname)
}
async function handler(req,env){
 const path=new URL(req.url).pathname
 if(req.headers.has('origin')&&req.headers.get('origin')!==origin)return reply(403)
 if(req.method==='OPTIONS')return reply(200)
 const keys=JSON.parse(env.REVAL_KEYS)
 const key=path==='/widget'?keys.widget:keys.auth
 if(!/^[a-f0-9]{64}$/.test(key)||req.headers.get('Authorization')!=='Bearer '+key)return reply(401)
 let db=env.DB
 if(req.method==='GET'){
 if(path==='/publicKey')return reply(200,{key:keys.publicKey})
 if(path==='/widget')return reply(200,JSON.parse((await db.prepare('SELECT widget FROM app WHERE id=1').first())?.widget||'{}'))
 return reply(404)
 }
 if(req.method!=='POST')return reply(405)
 if(Number(req.headers.get('Content-Length'))>900000)return reply(413)
 let body=await req.text()
 if(new TextEncoder().encode(body).length>900000)return reply(413)
 const x=JSON.parse(body)
 if(path==='/schedule'){
 if(!Array.isArray(x.alarms)||!Array.isArray(x.widget?.items)||x.alarms.some(a=>!Number.isSafeInteger(a.at)||typeof a.label!=='string'||a.label.length>200||typeof a.id!=='string'))return reply(400)
 const {date,p,cal,protein,left,items,goal,proteinGoal}=x.widget
 let alarms=x.alarms.map(({at,label,id})=>({at,label,id})).filter(a=>a.at>Date.now()-60000)
 await db.prepare('UPDATE app SET widget=?,alarms=?,rev=rev+1 WHERE id=1').bind(JSON.stringify({date,p,cal,protein,left,items:items.slice(0,3),goal,proteinGoal}),JSON.stringify(alarms)).run()
 }else if(path==='/subscribe'){
 if(!endpoint(x.endpoint)||!x.keys?.p256dh||!x.keys?.auth)return reply(400)
 await db.prepare('UPDATE app SET sub=?,rev=rev+1 WHERE id=1').bind(JSON.stringify(x)).run()
 }else if(path==='/unsubscribe'){
 await db.prepare('UPDATE app SET sub=NULL,rev=rev+1 WHERE id=1').run()
 }else if(path==='/clear'){
 await db.prepare("UPDATE app SET widget=NULL,sub=NULL,alarms='[]',rev=rev+1 WHERE id=1").run()
 }else return reply(404)
 return reply(200,{ok:true})
}
export async function tick(env,now=Date.now()){
 const db=env.DB
 const row=await db.prepare('SELECT sub,alarms,rev FROM app WHERE id=1').first()
 if(!row?.sub)return
 let alarms=JSON.parse(row.alarms)
 if(!alarms.some(x=>x.at<=now))return
 let due=alarms.filter(x=>x.at<=now&&x.at>now-1800000)
 let sub=JSON.parse(row.sub)
 if(due.length){
 let {privateKey,publicKey}=JSON.parse(env.REVAL_KEYS)
 let label=due.slice(0,3).map(x=>x.label).join(' · ')+(due.length>3?' و '+(due.length-3)+' مورد دیگر':'')
 let payload=await buildPushPayload({data:JSON.stringify({id:due[0].id,label}),options:{ttl:900}},sub,{privateKey,publicKey,subject:origin})
 if((await db.prepare('SELECT rev FROM app WHERE id=1').first()).rev!==row.rev)return
 let r=await fetch(sub.endpoint,{...payload,redirect:'error'})
 if([404,410].includes(r.status)){await db.prepare('UPDATE app SET sub=NULL WHERE rev=?').bind(row.rev).run();return}
 if(!r.ok)throw Error('Push status '+r.status)
 }
 await db.prepare('UPDATE app SET alarms=?,rev=rev+1 WHERE id=1 AND rev=?').bind(JSON.stringify(alarms.filter(x=>x.at>now)),row.rev).run()
}
export default {async fetch(r,e){try{return await handler(r,e)}catch{return reply(400)}},scheduled(event,env,ctx){ctx.waitUntil(tick(env))}}
