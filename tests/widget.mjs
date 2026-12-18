import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const code=readFileSync(new URL('../iphone/Reval.js',import.meta.url),'utf8')
let texts=[]
class Mock {
 constructor(){return new Proxy(this,{get:(t,k)=>t[k]??(()=>new Mock())})}
 addText(t){texts.push(t);return new Mock()}
 async loadJSON(){let d=new Date();return {date:[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),items:['A','B','C'],left:8,p:95,cal:800,goal:2100,protein:60,proteinGoal:120}}
}
Object.assign(global,{Script:new Mock(),Font:new Mock(),Keychain:{contains:()=>true,get:()=>'{}'}})
for(let k of ['ListWidget','LinearGradient','Point','DrawContext','Size','Path','Rect','Request','Color'])global[k]=Mock
Mock.white=()=>new Mock()
for(let widgetFamily of ['medium','accessoryRectangular']){
 global.config={widgetFamily};texts=[]
 await new (Object.getPrototypeOf(async()=>{}).constructor)(code)()
 if(widgetFamily==='medium'){assert(texts.includes('C  ○'));assert(texts.join(' ').includes('۲۱۰۰'))}
 else {assert(texts.includes('۸ کار مانده'));assert(!texts.join('').includes('A'))}
}
console.log('Medium and lock screen content with mocked Scriptable APIs OK')
