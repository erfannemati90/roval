global.matchMedia=()=>({matches:false})
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync(__dirname+'/../roval/index.html','utf8').split('<script>')[1].split('boot().then(start4)')[0]
const mem=new Map(),nodes={},el={addEventListener(){},dataset:{},querySelectorAll(){return []},scrollIntoView(){},classList:{add(){},remove(){}}}
global.window=global;global.addEventListener=()=>{};global.location=new URL('http://localhost:8173')
global.document={...el,documentElement:el,querySelector:s=>s==='#app form[data-dirty]'?null:(nodes[s]??={...el}),getElementById:s=>nodes['#'+s]}
global.localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)}
global.alert=x=>{throw Error(x)}
global.prompt=()=>'1'
const AsyncFunction=Object.getPrototypeOf(async()=>{}).constructor
new AsyncFunction('assert','nodes',code+'\n'+fs.readFileSync(__dirname+'/cases.txt','utf8'))(assert,nodes).catch(e=>{console.error(e);process.exit(1)})
