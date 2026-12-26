import * as T from 'three'
import {group,box as b,cyl as c,bake,plane,glow,label,shade,paint,ink,navy,cream,gold,cyan} from '../src/ink'
const {PI,sin,cos}=Math,H=PI/2,night='#100b21',rose='#ec304c',honey='#ffc474',ochre='#9f5566'
function dice(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
function polygon(ctx,color,...v){
  ctx.fillStyle=color;ctx.beginPath()
  for(let i=0;i<v.length;i+=2)ctx.lineTo(v[i],v[i+1])
  ctx.fill()
}
function sunset(g){
  // A continuous panoramic plate. Clouds are clusters of dry pen strokes.
  const rand=dice(8432)
  const horizon=paint(4096,1024,(t,w,h)=>{
    const grad=t.createLinearGradient(0,0,0,h)
    for(const [y,color] of [[0,'#090820'],[.32,'#15102e'],[.58,'#2a1a50'],[.75,'#412361'],[.82,'#904373'],[1,night]])grad.addColorStop(y,color)
    t.fillStyle=grad;t.fillRect(0,0,w,h)
    t.fillStyle='#14072339'
    for(let i=0;i<w;i+=6)for(let j=i%12;j<810;j+=6){
      if(rand()>.6)t.fillRect(i,j,1.65,1.65)
    }
    for(let i=0;i<5300;i++){
      const x=rand()*w,y=rand()*780,sz=rand()**7*2+.42
      t.fillStyle=rand()>.3?'#f1d2b893':'#b1d0ffba';t.fillRect(x,y,sz,sz)
      if(sz>2.3){t.fillRect(x-3,y+.8,8,1);t.fillRect(x+.8,y-3,1,8)}
    }
    function circle(x,y,r,color){t.beginPath();t.arc(x,y,r,0,2*PI);t.fillStyle=color;t.fill()}
    t.save();t.translate(2180,718)
    let halo=t.createRadialGradient(0,0,18,0,0,189);halo.addColorStop(0,'#ffa465b9');halo.addColorStop(.26,'#ff64557a');halo.addColorStop(1,'#ff777700')
    t.fillStyle=halo;t.fillRect(-200,-200,400,400)
    circle(0,0,57,'#ffed9e');t.clip()
    for(let j=0;j<41;j++){
      const ax=(rand()-.5)*125,ay=(rand()-.5)*125
      circle(ax,ay,rand()*15,'#f2925255')
      for(let i=0;i<100;i++){
        const u=rand()*PI*2,r=rand()*24
        circle(ax+cos(u)*r,ay+sin(u)*r,rand()*2.8,rand()>.5?'#ed5f342e':'#d9805321')
      }
    }
    t.restore()
    for(let j=0;j<42;j++){
      const x=rand()*w,y=437+rand()*405,pitch=.06+rand()*.28,radius=80+rand()*340
      t.save();t.translate(x,y);t.rotate(-pitch)
      for(let i=0;i<340;i++){
        const a=(rand()-.5)*radius,d=(rand()-.5)*(radius*.09)*(1-Math.abs(a)/radius*2)+sin(a*.08)*3
        const col=d<-2?'#f4558259':d<3?'#cc367258':'#51164d63'
        polygon(t,col,a,d,a+rand()*48,d+1,a+rand()*37,d+rand()*4)
      }
      t.restore()
    }
    for(let j=0;j<3;j++){
      const tint=['#56265d','#381b45','#21102e'][j]
      let y0=819+28*j,z=y0
      for(let i=0;i<w;){
        const len=rand()*90+17,y=y0+rand()*34
        polygon(t,tint,i,z,i+len,y,i+len+1,h,i,h)
        for(let k=0;k<len;k++){
          const level=z+(y-z)*k/len
          t.fillStyle=tint;t.fillRect(i+k,level-rand()*4,1.5,10)
          if(k%4===0&&z>y)polygon(t,'#e9567065',i+k,level,i+k+5,level+1,i+k-18,level+rand()*16)
        }
        i+=len;z=y
      }
    }
    for(let i=0;i<240;i++){
      let x=rand()*w,y=897-rand()*11
      t.fillStyle=night;t.fillRect(x,y,rand()*27,32)
      for(let j=0;j<6;j++)if(rand()<.45)t.fillStyle=rand()>.7?rose:honey,t.fillRect(x+j*3,y+3,1.5,1.3)
    }
  })
  return horizon
}
function pavement(){
  return paint(2048,1280,(t,w,h)=>{
    let rand=dice(34)
    t.fillStyle='#251532';t.fillRect(0,0,w,h)
    // Reflected light strips on broken asphalt.
    const bloom=(x,y,rx,ry,color)=>{
      t.save();t.translate(x,y);t.scale(rx,ry)
      const m=t.createRadialGradient(0,0,0,0,0,1)
      m.addColorStop(0,color);m.addColorStop(.42,color+'8f');m.addColorStop(1,color+'00')
      t.fillStyle=m;t.fillRect(-1,-1,2,2);t.restore()
    }
    bloom(720,0,1000,1300,'#9d3465');bloom(1500,0,830,1150,'#e53656')
    bloom(210,950,525,650,'#523589');bloom(1930,967,410,700,'#c24a5c')
    for(let [x,col] of [[502,'#f2264d'],[610,'#fcbd62'],[806,'#e47666'],[1046,'#ffcf73'],[1250,'#df6a68'],[1470,'#f4ae6a'],[1560,'#e22155']]){
      bloom(x,160,121,985,col)
      for(let i=0;i<4100;i++){
        const y=rand()**1.7*1200,dx=x+(rand()+rand()+rand()-1.5)*(75+y*.06)
        t.fillStyle=rand()>.67?'#13091e75':col+'9e'
        t.fillRect(dx,y,rand()*52,rand()*3+1)
      }
    }
    for(let j=0;j<1450;j++){
      let x=rand()*w,y=rand()*h,r=rand()**2*176
      t.fillStyle=rand()>.25?'#130b21bb':'#18091d75'
      for(let k=0;k<60;k++){
        const dx=rand()*r,dy=(rand()-.5)*(1-dx/(r+.1))
        t.fillRect(x+dx,y+dy*r*.13,r*rand()*.56,rand()*3)
      }
    }
    for(let x of [220,480,740,1300,1560,1820]){
      t.fillStyle='#fdb78492';t.fillRect(x,164,9,505);t.fillRect(x,164,145,7)
    }
    for(let j=0;j<126;j++){
      let x=rand()*w,y=rand()*h,dx=(rand()-.5)*37
      t.strokeStyle=night;t.lineWidth=rand()*1.9;t.beginPath();t.moveTo(x,y)
      for(let k=0;k<17;k++)t.lineTo(x+=dx+(rand()-.5)*29,y+=(rand()-.5)*17)
      t.stroke()
    }
    for(let j=0;j<71500;j++){
      t.fillStyle=rand()>.94?'#ffbeaf8f':'#170b2373'
      t.fillRect(rand()*w,rand()*h,rand()*9,rand()*3)
    }
  })
}

export function generate(){
  return { 'night-sky':sunset().image.toDataURL('image/webp',.942), forecourt:pavement().image.toDataURL('image/webp',.942) }
}
