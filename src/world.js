import {goods} from './story'
import {details} from './details'
import * as T from 'three'
import {group,box as b,cyl as c,bake,plane,glow,label,shade,paint,floorMap,ink,red,navy,steel,cream,gold,cyan} from './ink'
import {exterior} from './outside'
import {createAisles} from './aisles'
const pi=Math.PI,H=pi/2
const rooms=[['المراقبة','CCTV'],['المستودع','STORAGE'],['الكهرباء','POWER'],['دورة المياه','WC']]
export function makeWorld(scene,art,t=(a,b)=>b){
 let points={},solid=[],doors=[],p=group(scene),lamps=[]
 function stop(x,z,w,d,id){let s={x,z,w:w/2,d:d/2,id};solid.push(s);return s}
 function spot(id,x,y,z,r=.3,range=2.45){points[id]={id,v:new T.Vector3(x,y,z),r,range}}
 function sheet(name){
 if(!art)return
 const tex=new T.Texture(art[name]);tex.anisotropy=2;tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true
 return tex
 }
 const atlas=art?sheet('print'):new T.TextureLoader().load('./art/print.webp');atlas.colorSpace=T.SRGBColorSpace
 function ad(p,x,y,z,w,i,r=0){
 const t=atlas.clone();t.repeat.set(.491,.491);t.offset.set(.005+.5*(i%2),i>1?.005:.505);t.needsUpdate=true
 const g=group(p,x,y,z,r);b(g,0,0,0,w+.065,w+.065,.041,ink);plane(g,0,0,.022,w,w,t)
 }
 const wall='#c39395',tile='#5a3b76',aqua='#41bcc8'
 function text(p,x,y,z,w,h,str,bg=ink,fg=cream,r=0){return plane(p,x,y,z,w,h,label(str,bg,fg,512,128,86),r)}
 function clock(p,x,y,z,r){
 let o=group(p,x,y,z,r);c(o,0,0,0,.333,.095,ink,H)
 let m=paint(384,384,ctx=>{ctx.fillStyle=cream;ctx.beginPath();ctx.arc(192,192,190,0,7);ctx.fill();ctx.fillStyle=ink;ctx.translate(192,192)
 for(let i=0;i<60;i++){ctx.fillRect(-3,-180,i%5?3:8,i%5?9:25);ctx.rotate(pi/30)}
 ctx.textAlign='center';ctx.font='bold 38px sans-serif';ctx.fillText('12',0,-112);ctx.fillText('6',0,144);ctx.fillText('3',130,12);ctx.fillText('9',-130,12)})
 plane(o,0,0,.052,.62,.62,m,0,0,true)
 let hr=group(o,0,0,.06),min=group(o,0,0,.07);b(hr,0,.067,0,.025,.16,.009,ink);b(min,0,.105,0,.016,.24,.01,red,-1);bake(hr);bake(min);spot('clock',x,y,z,.39,3.6)
 return (h,m)=>{hr.rotation.z=-(h+m/60)*pi/6;min.rotation.z=-m*pi/30}
 }
 const time=clock(p,-4.05,2.05,-5.78,0)
 plane(p,0,0,-2,14,16,sheet('tiles')||floorMap(),0,-H)
 b(p,0,3.68,-2,14,.18,16,'#9b83bc');b(p,0,1.8,-10,14,3.6,.2,tile);stop(0,-10,14,.2)
 for(let s of [-1,1]){
 b(p,s*7,1.8,-2,.18,3.6,16,wall);stop(s*7,-2,.18,16)
 for(let [y,h,col] of [[.53,1.06,navy],[1.09,.08,red],[2.95,.6,red],[3.2,.09,gold],[3.35,.09,ink],[2.62,.06,ink]]) b(p,s*6.89,y,0,.05,h,12,col)
 for(let i=0;i<16;i++)b(p,0,3.57,i-9.5,14,.035,.022,'#564166',0)
 for(let i=-6;i<7;i++)b(p,i,3.574,-2,.016,.04,16,'#645080',0)
 }
 // fluorescent strips with recessed diffusers
 for(let x of [-5.25,-1.75,1.75,5.25])for(let z of [-8,-3.85,.15,4.15]){
 const o=group(p,x,3.45,z,z===-8?H:0)
 b(o,0,0,0,.49,.135,2.12,navy);b(o,0,-.065,0,.44,.045,2,'#d798bc')
 for(let s of [-1,1])b(o,s*.095,-.105,0,.143,.06,1.96,z<0||x>4?'#cbffff':'#fff8ce',-.38)
 lamps.push(glow(o,0,-.16,0,3,1.8,x>4?cyan:'#fff195',.25))
 }
 for(let j=0;j<4;j++){
 const x=j*3.5-5.25
 if(j){b(p,x-1.75,1.8,-8,.13,3.6,4,'#695583');stop(x-1.75,-8,.13,4)}
 for(let s of [-1,1]){
 let X=x+s*1.2
 b(p,X,1.31,-6,1.1,2.62,.18,wall);stop(X,-6,1.1,.18)
 b(p,X,.45,-5.896,1.1,.9,.035,tile);b(p,X,.91,-5.894,1.1,.067,.04,gold)
 b(p,x+s*.68,1.27,-6,.096,2.55,.29,ink)
 }
 b(p,x,3.05,-6,3.5,1.1,.22,wall)
 for(let [y,col] of [[2.67,ink],[3.29,red],[3.36,gold]])b(p,x,y,-5.865,3.5,.067,.06,col)
 b(p,x,2.52,-6,1.55,.115,.26,ink)
 let g=group(p,x,0,-6);b(g,0,1.25,0,1.305,2.5,.07,j===2?'#aa6469':'#388492')
 for(let s of [-1,1]){
 b(g,0,1.68,s*.04,.76,.44,.028,ink)
 for(let k=-3;k<=3;k++)b(g,0,1.67+k*.052,s*.061,.72,.028,.016,steel)
 b(g,.46,1.07,s*.06,.095,.29,.064,ink);b(g,.37,1.1,s*.11,.28,.052,.042,cream)
 b(g,0,.25,s*.04,1.2,.33,.024,steel)
 text(p,x,2.94,-6+s*.17,1.54,.4,rooms[j][0],ink,cream,s<0?pi:0)
 }
 text(g,0,2.13,.06,.85,.22,rooms[j][1],cream,ink)
 bake(g);doors.push({g,x,open:false,slide:0,s:stop(x,-6,1.27,.1,'d'+j)});spot('d'+j,x,1.32,-5.98,.7)
 }
 // Storefront and automatic double door
 for(let i=0;i<2;i++){
 const x=i===0?-3.75:4.25,w=i?5.5:6.5
 b(p,x,.32,6,w,.64,.16,tile);stop(x,6,w,.18)
 for(let j=0;j<=4;j++)b(p,x-w/2+w*j/4,1.72,6,.105,2.85,.18,ink)
 for(let [y,h,k] of [[.63,.1,ink],[2.95,.11,ink],[1,.038,red],[1.066,.027,gold]])b(p,x,y,6,w,h,.2,k,-1)
 let glass=paint(512,256,(ctx,w,h)=>{ctx.fillStyle='#9d74ff19';ctx.fillRect(0,0,w,h);ctx.setTransform(1,0,-.6,1,0,0);for(let a of [99,107,140,396,405,581]){ctx.fillStyle='#fecede18';ctx.fillRect(a,0,a%2?5:22,h)}})
 plane(p,x,1.77,6,w,2.35,glass,0,0,true)
 }
 b(p,0,3.34,6,14,.69,.38,red)
 for(let s of [-1,1]){
 let g=group(p,.5+s*.5,0,6)
 for(let a of [-1,1])b(g,.47*a,1.45,0,.065,2.9,.105,ink)
 for(let y of [.1,1.2,2.87])b(g,0,y,0,.99,.083,.12,y===1.2?red:ink,-1)
 b(g,-s*.31,1.35,0,.05,.53,.23,gold)
 bake(g);doors.push({g,x:.5+s*.5,s:stop(.5+s*.5,6,.98,.11,'front'),auto:s,slide:0})
 }
 b(p,.5,2.92,6,2.29,.2,.4,navy);text(p,.5,2.69,5.84,.91,.24,'خروج','#056b67','#dbfff2',pi)
 spot('entrance',1.48,1.46,5.87,.52);spot('window',2.42,1.45,7.67,.6,3.5)
 b(p,1.51,1.45,5.86,.2,.32,.14,navy);const lock=glow(p,1.51,1.46,5.76,.32,.38,'#59ffac',.95)
 for(let [x,i] of [[-6.17,0],[-2.94,1],[3.58,2],[6.24,0]]){ad(p,x,1.9,5.92,.98,i,pi);ad(p,x,1.9,6.08,.98,i)}
 // illuminated end signs and coffee counter
 text(p,6.84,2.95,-1.7,3.75,.52,'مشروبات باردة    •    COLD DRINKS',red,cream,-H)
 text(p,-6.84,2.95,-1.4,3.55,.53,'ركن القهوة    •    COFFEE',red,cream,H)
 let cafe=group(p,-6.48,0,-1.2,H)
 b(cafe,0,.51,0,5.2,1,.74,'#96515a');b(cafe,0,1.04,0,5.34,.1,.9,cream);stop(-6.48,-1.2,.94,5.34)
 for(let i=-2;i<=2;i++){b(cafe,i,.55,.383,.96,.79,.03,red);b(cafe,i,.79,.415,.34,.052,.03,ink)}
 for(let i=0;i<3;i++)ad(cafe,-1.77+i*1.74,1.92,-.36,1.23,[1,3,0][i])
 for(let x of [-1.95,-1.29,1.95]){
 b(cafe,x,1.51,0,.59,.85,.55,navy);b(cafe,x,1.75,.246,.54,.32,.18,'#bd9cad');b(cafe,x,1.27,.3,.48,.027,.21,ink);b(cafe,x,1.72,.355,.3,.13,.02,cyan,-1);c(cafe,x,1.42,.33,.048,.14,ink)
 }
 for(let i=-3;i<4;i++){let x=i*.224+.12;c(cafe,x,1.23,.15,.069,.29,i%2?red:gold,0,0,1.25);for(let j=0;j<5;j++)c(cafe,x,1.36+j*.024,.15,.09,.016,cream)}
 for(let z of [-4.68,2.42,4.7]){
 let g=group(p,-6.75,2.23,z,H);b(g,0,0,0,1.49,.49,.38,'#eee3c3');b(g,0,-.13,.2,1.28,.12,.05,navy)
 for(let j=0;j<4;j++)b(g,0,-.175+j*.028,.23,1.27,.009,.04,steel)
 b(g,.54,.1,.2,.12,.052,.02,cyan,-1)
 }
 // Checkout
 let counter=group(p,-4,0,3.42)
 stop(-4,3.42,4.12,.98)
 b(counter,0,.46,0,4,.91,.88,red);b(counter,0,.96,0,4.14,.1,.99,'#ffd397')
 for(let y of [.08,.77,.83])b(counter,0,y,-.45,4,y<.2?.14:.035,.034,y===.77?gold:ink)
 text(counter,0,.45,-.47,2.03,.4,'تموينات   ☾',red,cream,pi)
 // Shadows, receipt scraps and worn laminate on the counter.
 const counterArt=paint(1536,384,(g,w,h)=>{
 g.scale(371,388);g.translate(2.07,.495)
 for(let [x,z,u,v] of [[-.77,.05,.72,.55],[-1.4,0,.39,.36],[-.29,-.28,.205,.175],[1.17,.03,.56,.49],[1.73,.108,.4,.43],[0,0,.55,.65]]){
 g.save();g.translate(x,z);g.fillStyle='#2c104759';g.transform(1,0,-.3,1,.035,.02);g.fillRect(-u*.53,-v*.55,u*1.09,v*1.1)
 g.fillStyle='#24113480';g.fillRect(-u*.51,-v*.52,u*1.03,v*1.04);g.restore()
 }
 for(let j=0;j<400;j++){g.fillStyle=j%3?'#64354432':'#fff8a369';g.fillRect(Math.sin(j*43.344)*2,Math.cos(j*125.32)*.48,.026*Math.sin(j),.004)}
 g.save();g.translate(.49,.338);g.rotate(-.135);g.fillStyle='#5c2946';g.fillRect(-.18,-.078,.36,.161);g.fillStyle='#fff5d7';g.fillRect(-.184,-.087,.36,.16)
 g.fillStyle='#ea2945';g.fillRect(-.184,-.087,.36,.036);g.fillStyle=ink;g.textAlign='center';g.scale(.002,.002)
 g.font='800 34px Cairo';g.fillText('بدر   •   BADR',0,19,163);g.restore()
 })
 plane(counter,0,1.011,0,4.14,.99,counterArt,0,-H,true)
 b(counter,0,1.015,0,.56,.016,.64,ink);b(counter,0,1.026,0,.41,.01,.38,navy)
 b(counter,0,1.036,0,.33,.01,.018,red,-1)
 const laser=glow(counter,0,1.08,0,.81,.24,red,.4)
 let till=group(counter,-.77,1.015,.05)
 b(till,0,.085,0,.72,.16,.55,navy);b(till,0,.089,.279,.52,.077,.04,steel)
 for(let i=-4;i<5;i++)for(let j=0;j<4;j++)b(till,i*.062,.173,.053+j*.056,.053,.025,.047,i===4?red:cream,.63)
 b(till,0,.31,-.131,.102,.36,.111,navy);b(till,0,.519,-.13,.73,.47,.092,ink);b(till,0,.52,-.08,.694,.432,.018,steel)
 const display=plane(till,0,.52,-.067,.661,.394,label('00',ink,cyan))
 const show=sale=>{
 const last=goods[sale?.scanned.at(-1)]
 let receiptMap=paint(512,304,(ctx,w,h)=>{ctx.fillStyle='#14132c';ctx.fillRect(0,0,w,h);ctx.fillStyle=cyan;ctx.font='800 26px Cairo, monospace';ctx.fillText(t('منتصف الليل    /    01','MIDNIGHT  //  POS 01'),23,47);ctx.fillRect(23,69,466,3);ctx.fillStyle=sale?.paid?gold:'#c1ffb1';ctx.font='bold 94px monospace';ctx.fillText((sale?.total||0)+'.00',21,183);ctx.font='bold 32px monospace';ctx.fillText(t('ر.س','SAR'),412,181);ctx.font='800 27px Cairo, monospace';ctx.fillText(sale?.paid?t('تم الدفع  ✓','✓  PAID'):sale?(last?t(...last)+'  +'+last[2]+'.00':t('بانتظار المنتج','SCAN ITEM')):t('جاهز  _','READY  _'),24,264)})
 display.material.map.dispose();display.material.map=receiptMap
 };show(null)
 spot('register',-4.77,1.42,3.46,.38);spot('scan',-3.52,1.18,3.48,.32);spot('customer',-4,1.46,2.34,.44,3.15)
 let term=group(counter,-.29,1.14,-.28,.18)
 b(term,0,0,0,.205,.26,.175,ink);b(term,0,.052,.089,.17,.09,.012,cyan,-1)
 for(let j=0;j<3;j++)for(let i=0;i<3;i++)b(term,(i-1)*.05,-.023-j*.034,.095,.041,.027,.011,i===2?gold:cream,.6)
 spot('terminal',-4.29,1.19,3.23,.17)
 b(counter,-1.4,1.142,0,.38,.25,.36,navy);b(counter,-1.4,1.275,0,.27,.02,.117,ink)
 const paper=group(counter,-1.4,1.28,0);b(paper,0,.092,0,.2,.194,.009,cream);for(let i=0;i<6;i++)b(paper,0,.04+.022*i,.007,.135,.007,.004,ink,0);bake(paper);paper.visible=false
 spot('receipt',-5.4,1.24,3.42,.245)
 for(let j=0;j<4;j++){b(counter,1.17,1.024+j*.015,0,.57,.012,.46,j%2?cream:'#eb8994');b(counter,1.17,1.04+j*.015,.26,.1,.012,.14,cream)}
 const phone=group(counter,1.73,1.07,.108,-.32)
 b(phone,0,.02,0,.37,.15,.36,red);b(phone,-.115,.12,0,.118,.078,.4,ink)
 for(let j of [-1,1])c(phone,-.115,.095,j*.16,.079,.117,navy)
 for(let j=0;j<4;j++)for(let i=0;i<3;i++)b(phone,.061+(i-1)*.057,.103,-.08+j*.051,.05,.019,.037,cream)
 const ring=glow(phone,0,.18,0,1.38,.86,'#ff3422',.9)
 spot('phone',-2.27,1.19,3.53,.26)
 b(p,-1.07,1.53,5.78,.21,.3,.08,cream);b(p,-1.07,1.53,5.73,.1,.17,.05,red)
 spot('light',-1.07,1.53,5.73,.24);spot('fridge',5.48,1.86,.41,.36)
 b(p,5.47,1.86,.41,.124,.22,.36,ink);const thermometer=text(p,5.396,1.86,.41,.31,.14,'04°C',navy,cyan,-H)
 const normal=thermometer.material.map,offline=label('— —',ink,red)
 
 // Stacked wire shopping baskets
 function basket(g){
 b(g,0,.046,0,.5,.055,.38,red)
 for(let s of [-1,1]){
 for(let i=-5;i<=5;i++)b(g,i*.049,.16,.18*s,.026,.24,.025,red,.45)
 for(let i=-3;i<=3;i++)b(g,.24*s,.16,.048*i,.022,.24,.03,red,.4)
 b(g,0,.28,.18*s,.54,.046,.05,red);b(g,.24*s,.28,0,.05,.046,.41,red)
 b(g,0,.31,.13*s,.43,.029,.029,ink)
 }}
 for(let i=0;i<4;i++)basket(group(p,2.11,i*.099,5.38,.14))
 stop(2.11,5.38,.66,.58)
 let moved=group(p,2.73,0,5.24,-.24);basket(moved);bake(moved)
 // Staff rooms
 function carton(g,x,y,z,s=1){
 let a=group(g,x,y,z);a.scale.setScalar(s)
 b(a,0,.245,0,.71,.49,.58,'#db914a');b(a,0,.49,0,.106,.009,.58,cream,.55);b(a,0,.392,.296,.106,.19,.01,cream,.55)
 text(a,-.13,.196,.297,.338,.15,'↑↑   12',cream,ink);for(let i=0;i<8;i++)b(a,.132+i*.019,.15,.298,.006+i%3*.004,.1,.007,ink,0)
 }
 for(let x of [-2.91,-.59]){
 b(p,x,1.27,-8.53,.93,2.55,2.32,navy);stop(x,-8.53,.93,2.32)
 for(let j=0;j<4;j++){b(p,x,.13+j*.61,-8.44,1.06,.055,2.72,steel);carton(p,x,.17+j*.61,-7.37)}
 }
 carton(p,-1.75,0,-9.31,1.4);carton(p,-1.75,.7,-9.31);stop(-1.75,-9.31,1,.86)
 spot('box',-1.75,.93,-8.94,.56)
 b(p,-5.25,.397,-9.41,2.8,.78,.87,navy);stop(-5.25,-9.41,2.8,.88)
 b(p,-5.25,.82,-9.41,2.92,.092,1,cream);b(p,-5.25,1.31,-9.47,1.42,.85,.43,ink)
 const screen=plane(p,-5.25,1.31,-9.24,1.29,.73,label('◉   CCTV   /   01',navy,cyan))
 glow(p,-5.25,1.31,-9.09,2.4,1.64,cyan,.32);spot('monitor',-5.25,1.3,-9.24,.71)
 for(let j=-6;j<=6;j++)for(let i=0;i<4;i++)b(p,-5.25+j*.052,.884,-9.11+i*.05,.048,.03,.048,steel,.55)
 ad(p,-6.87,1.83,-8.38,1.34,3,H)
 for(let x of [1,1.75,2.5]){
 b(p,x,1.44,-9.69,.72,1.23,.31,steel);b(p,x,1.44,-9.51,.6,.99,.062,ink)
 for(let j=0;j<4;j++)for(let i=0;i<4;i++)b(p,x+(j-1.5)*.13,1.19+i*.132,-9.43,.09,.092,.115,j===2&&i===1?red:cream)
 text(p,x,1.83,-9.445,.54,.137,'⚡ 220 V',gold,ink)
 for(let j=-1;j<=1;j++)c(p,x+j*.122,2.81,-9.72,.048,1.5,navy)
 }
 spot('breaker',1.75,1.37,-9.4,.75)
 // WC, plumbing and mop
 b(p,6,.74,-9.65,.62,.83,.36,cream);c(p,6,.23,-9.12,.24,.43,cream,0,0,1.32);c(p,6,.47,-9.12,.346,.072,navy);c(p,6,.48,-9.12,.27,.094,cream);stop(6,-9.24,.72,1.1)
 b(p,4.42,.82,-9.5,1,.25,.7,cream);c(p,4.42,.47,-9.5,.12,.82,cream);b(p,4.42,1.64,-9.8,1,.95,.065,steel);b(p,4.42,1.66,-9.746,.89,.85,.02,aqua);stop(4.42,-9.5,1,.73)
 c(p,4.07,.23,-7.56,.216,.46,gold,0,0,1.24);c(p,4.07,.47,-7.56,.22,.016,navy);c(p,4.18,1.01,-7.56,.032,1.58,red,0,-.19);spot('mop',4.18,.86,-7.56,.46)
 const spill=plane(p,3.42,.015,.88,1.75,1.41,paint(256,256,(ctx)=>{
 for(let i=0;i<29;i++){let a=i*3.71,r=i*3.95;ctx.fillStyle='#471a4f';ctx.beginPath();ctx.arc(128+r*Math.cos(a),128+r*Math.sin(a),Math.max(4,68-i*3),0,7);ctx.fill();ctx.fillStyle='#ff8a81';ctx.fillRect(128+r*Math.cos(a),128+r*Math.sin(a),4+i%4,2)}
 }),0,-H,true);spill.visible=false;spot('spill',3.42,0,.88,.8)
 const alarms=[]
 for(let [x,z] of [[-1.75,-5.76],[1.75,-5.76],[1.75,-9.38],[.5,5.66]]){
  b(p,x,2.51,z,.24,.125,.068,ink);b(p,x,2.51,z,.184,.087,.083,red,-.45)
  alarms.push(glow(p,x,2.51,z+(z>5?-.07:.08),2.45,1.76,'#ff150c',.96))
 }
 let cams=[[-5.8,3.16,6.65,.8,1,9.4],[6.45,3.23,5.46,-.4,.88,-.7],[-.29,3.17,-6.45,-1.8,.84,-8.65],[-6.38,3.12,5.41,-3.58,1.17,3.18]]
 for(let [x,y,z,tx,ty,tz] of cams){
 let a=group(p,x,y,z);a.lookAt(tx,ty,tz)
 b(a,0,0,-.15,.27,.22,.39,cream);c(a,0,0,.055,.081,.09,ink,H);b(a,.1,-.062,.06,.021,.021,.016,red,-1)
 }
 for(let [x,z,w,d] of [[-3,-1.4,1,4.6],[1,-1.4,1,4.6],[6.25,-1.6,1.5,8],[4.8,4.4,3,1.1]])stop(x,z,w,d)
 bake(p);details(scene,sheet('printwork'))
 const forecourt=group(scene),outside=exterior(forecourt,stop),aisles=createAisles(scene,sheet('goods'))
 for(let [id,v] of Object.entries(aisles.spots))spot(id,...v,.47)
 function tick(dt,flags,pos,npc,t){
 outside(t);for(let lamp of alarms){lamp.visible=!flags.power;lamp.material.opacity=.72+.24*Math.sin(2.6*t)}ring.visible=!!flags.phone&&Math.sin(t*11)>-.2;laser.material.opacity=.24+.09*Math.sin(t*4)
 thermometer.material.map=flags.power?normal:offline;lock.material.color.set(flags.locked?red:'#59ffac');spill.visible=!!flags.spill
 moved.position.set(flags.move?-.68:2.73,0,flags.move?-2:5.24)
 for(let a of lamps)a.visible=flags.power!==false&&flags.light!==false
 for(let d of doors){
 let near=o=>o&&Math.abs(o.z-6)<1.65&&Math.abs(o.x-.5)<1.75
 let open=d.auto?(!flags.locked&&(near(pos)||near(npc))):d.open
 if(!open&&Math.abs(pos.z-d.s.z)<.37&&Math.abs(pos.x-d.x)<d.s.w+.27)open=true
 d.slide=T.MathUtils.clamp(d.slide+(open?1:-1)*dt*2.8,0,1)
 d.s.x=d.g.position.x=d.x+d.slide*(d.auto?d.auto*1.04:-1.35)
 }
 }
 return {forecourt,tick,aisles,points,solid,doors,screen,time,show,paper,cams,laser}
}
