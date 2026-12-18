// Run once inside Scriptable, then select Reval in a medium or rectangular widget.
const store='reval.widget.v41'
const home='https://erfannemati90.github.io/roval/'
const w=new ListWidget()
const lock=config.widgetFamily==='accessoryRectangular'
const fa=n=>String(n).replace(/[0-9]/g,x=>'۰۱۲۳۴۵۶۷۸۹'[+x])
const g=new LinearGradient()
g.colors=[new Color('#315e45'),new Color('#091b13'),new Color('#102e21')]
g.locations=[0,.48,1]
g.startPoint=new Point(0,0);g.endPoint=new Point(1,1)
if(!lock)w.backgroundGradient=g
else w.backgroundColor=new Color('#164235',0.35)
w.url=home
w.refreshAfterDate=new Date(Date.now()+15*60000)
w.setPadding(...(lock?[0,0,0,0]:[13,14,13,14]))
function label(stack,str,size,color='#f7f3e7'){
 const t=stack.addText(str);t.font=Font.mediumSystemFont(size);t.textColor=new Color(color)
 t.lineLimit=1;t.minimumScaleFactor=.72;t.rightAlignText();return t
}
function draw(percent){
 let d=new DrawContext()
 d.size=new Size(120,120);d.opaque=false;d.respectScreenScale=true
 d.setStrokeColor(new Color('#52705b'));d.setLineWidth(7)
 d.strokeEllipse(new Rect(6,6,108,108))
 let arc=new Path()
 for(let i=0;i<=percent*3;i++){
 let ang=i*Math.PI/150-Math.PI/2,pt=new Point(60+54*Math.cos(ang),60+54*Math.sin(ang))
 if(i===0)arc.move(pt);else arc.addLine(pt)
 if(percent&&(i===0||i===percent*3)){d.setFillColor(new Color(percent>=90?'#f3d695':'#87f7a5'));d.fillEllipse(new Rect(pt.x-3.5,pt.y-3.5,7,7))}
 }
 if(percent){d.addPath(arc);d.setStrokeColor(new Color(percent>=90?'#f3d695':'#87f7a5'));d.strokePath()}
 d.setFont(Font.mediumSystemFont(lock?32:25));d.setTextColor(Color.white());d.setTextAlignedCenter()
 d.drawTextInRect(fa(percent)+'٪',new Rect(0,lock?39:43,120,42))
 return d.getImage()
}
async function load(){
 if(config.runsInApp){
 let a=new Alert();a.title='اتصال ویجت روال';a.message='آدرس سرور و کلید مخصوص ویجت را وارد کن.'
 a.addTextField('https://reval-iphone.example.workers.dev');a.addSecureTextField('Scriptable key')
 a.addAction('اتصال');a.addCancelAction('استفاده از اتصال قبلی')
 if(await a.presentAlert()===0){
 let url=a.textFieldValue(0).trim().replace(/\/$/,''),key=a.textFieldValue(1).trim()
 if(!/^https:\/\//.test(url)||!/^[a-f0-9]{64}$/.test(key))throw Error('آدرس یا کلید نامعتبر')
 Keychain.set(store,JSON.stringify({url,key}))
 }
 }
 if(!Keychain.contains(store))throw Error('ابتدا اسکریپت را اجرا کن')
 let {url,key}=JSON.parse(Keychain.get(store)),r=new Request(url+'/widget')
 r.headers={Authorization:'Bearer '+key};r.timeoutInterval=10
 let s=await r.loadJSON()
 if(!s.date)throw Error('اتصال روال را بررسی کن')
 let now=new Date(),date=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
 if(s.date!==date)throw Error('برای به‌روزرسانی، روال را باز کن')
 let row=w.addStack();row.layoutHorizontally();row.centerAlignContent()
 let ring=row.addImage(draw(s.p)),size=lock?46:104;ring.imageSize=new Size(size,size)
 row.addSpacer(lock?4:12)
 let col=row.addStack();col.layoutVertically()
 if(lock){
 for(let value of [fa(s.left)+' کار مانده',fa(s.cal)+' کالری',fa(s.protein)+' گرم پروتئین']){
 let line=col.addStack();line.addSpacer();label(line,value,10,'#c7f7da');col.addSpacer(1)
 }
 return
 }
 let items=s.items.length?s.items:[s.p?'همه انجام شد ✓':'بدون برنامه']
 for(let item of items.slice(0,lock?2:3)){
 let line=col.addStack();line.addSpacer();label(line,item+(s.left?'  ○':''),lock?10:13);col.addSpacer(lock?2:8)
 }
 for(let [value,goal,title] of [[s.cal,s.goal,'کالری'],[s.protein,s.proteinGoal,'گرم پروتئین']]){
 let line=col.addStack();line.addSpacer()
 label(line,fa(value)+(goal?' از '+fa(goal):'')+' '+title,11,'#edd3a0')
 }

}
try{await load()}catch(e){label(w,e.message||'اتصال برقرار نشد',12)}
Script.setWidget(w)
if(config.runsInApp)await w.presentMedium()
Script.complete()
