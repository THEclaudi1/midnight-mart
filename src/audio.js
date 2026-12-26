// All samples synthesized locally. Mono emitters are spatialized in listener coordinates.
export function sound({o,t,caption}){
 let ctx,mix,noise,loops=[],nextSpatial=0,phase=0,pulse=0,quiet=0
 function init(){
 if(ctx){ctx.resume().catch(()=>{});return}
 if(!window.AudioContext)return
 ctx=new AudioContext();mix=ctx.createGain();mix.connect(ctx.destination);volume()
 noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);let a=noise.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 for(let [f,v,x,z] of [[54,.068,5.2,-2.2],[111,.026,5,.6],[181,.012,0,-1],[61,.018,-4,-2],[0,.135,-6.1,1.6],[0,.18,3,17]]){
 const s=source(f,f===181?'sawtooth':'sine'),g=ctx.createGain(),p=ctx.createStereoPanner();g.gain.value=0
 if(!f){let filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=z>10?265:620;s.connect(filter).connect(g)}else s.connect(g)
 g.connect(p).connect(mix);loops.push({p,g,v,x,z});s.start()
 }
 }
 function volume(){if(mix)mix.gain.setTargetAtTime(o.mute?0:o.volume/100,ctx.currentTime,.045)}
 function source(f,type){let s=f?ctx.createOscillator():ctx.createBufferSource()
 if(f){s.type=type;s.frequency.value=f}else{s.buffer=noise;s.loop=true}return s}
 function emit(f,d,v,type='sine',delay=0,end=f,p=0){
 if(!ctx||!f&&!noise)return
 const s=source(f,type),g=ctx.createGain(),pan=ctx.createStereoPanner(),a=ctx.currentTime+delay
 pan.pan.value=p
 if(f){s.frequency.setValueAtTime(f,a);s.frequency.exponentialRampToValueAtTime(end,a+d);s.connect(g)}
 else {let q=ctx.createBiquadFilter();q.type='bandpass';q.frequency.value=end||1100;s.connect(q).connect(g)}
 g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+Math.min(.018,d*.13));g.gain.exponentialRampToValueAtTime(.0001,a+d)
 g.connect(pan).connect(mix);s.onended=()=>{s.disconnect();g.disconnect();pan.disconnect()};s.start(a);s.stop(a+d+.04)
 }
 let x=0,z=0,yaw=0
 const spatial=(a,b)=>{let dx=a-x,dz=b-z,d=Math.hypot(dx,dz);return [Math.min(1,2.1/(d+.6)),.84*(dx*Math.cos(yaw)-dz*Math.sin(yaw))/(d+.2)]}
 function fx(id,pt){
 if(!ctx)return
 let [v,p]=pt?spatial(pt.x,pt.z):[1,0]
 const s=(f,d,a,type,delay,end)=>emit(f,d,a*v,type,delay,end,p)
 let cap
 switch(id){
 case 'hiss':quiet=1.5;for(let i=0;i<4;i++){emit(0,.51,.099,'',i*.12,2900-i*575,.44-i*.26);emit(38,.62,.15,'sine',i*.17,29)}break
 case 'thump':emit(68,.89,.16,'sine',0,34,.6);emit(52,1.25,.2,'sine',.36,31,-.6);break
 case 'ring':for(let i=0;i<9;i++){s(849,.135,.082,'triangle',i*.067,818);s(1074,.18,.052,'sine',i*.067)}cap=t('رنّة تلفون','Telephone ringing');break
 case 'fail':quiet=4;s(90,1,.35,'sawtooth',0,27);s(0,1.04,.6,'',0,290);cap=t('انقطاع الكهرباء','Power cuts out');break
 case 'restore':s(0,.63,.38);s(39,1.2,.16,'triangle',.1,164);break
 case 'knock':for(let d of [0,.44,.85]){emit(76,.52,.3,'sine',d,46,-.74);emit(0,.31,.5,'',d,185,-.74)}cap=t('طرق بالمخزن','Knocking in storage');break
 case 'whisper':quiet=2.4;for(let i=0;i<12;i++)emit(0,.63,.071,'',i*.1,380+i*190,i/7-.9);emit(47,3,.17,'sine',0,35);cap=t('همس بعيد','Distant whisper');break
 case 'chime':s(1190,1.4,.12);s(847,1.7,.1,'sine',.17);cap=t('جرس الباب','Door chime');break
 case 'door':s(0,.5,.21,'',0,620);s(95,.18,.19,'triangle',.23,48);break
 case 'error':s(158,.3,.096,'square',0,94);break
 case 'scan':s(1744,.18,.16);fx('bag');break
 case 'card':s(1230,.11,.1);s(1600,.18,.09,'sine',.13);break
 case 'till':s(0,.54,.4);s(112,.22,.19,'triangle');s(1320,.82,.12,'sine',.11);break
 case 'mop':case 'paper':for(let i=0;i<10;i++)s(0,.175,.2,'',i*.055,id==='mop'?450:1980);if(id==='paper')s(235,.64,.06,'sawtooth',0,302);break
 case 'bag':case 'pickup':for(let i=0;i<6;i++)s(0,.135,.045+Math.random()*.12,'',i*.064,3000+Math.random()*2900);break
 case 'step':case 'gravel':s(120+Math.random()*25,.148,.098,'sine',0,56);s(0,.19,id==='step'?.09:.21,'',.013,id==='step'?470:1650);break
 default:s(315,.082,.087,'triangle',0,129);s(0,.085,.08)
 }
 if(cap)caption(cap)
 }
 function tick(dt,pos,angle,f){
 if(!ctx)return
 x=pos.x;z=pos.z;yaw=angle;quiet-=dt;phase+=dt
 if(phase>=nextSpatial){
 nextSpatial=phase+.04
 for(let {g,p,v,x,z} of loops){
 let [level,pan]=spatial(x,z)
 if(z>10){level*=.45+4*Math.pow(.5+.5*Math.cos(phase*.53),9);pan=.9*Math.sin(phase*.53)}
 g.gain.setTargetAtTime(quiet>0||(!f.power&&z<10)?0:v*level,ctx.currentTime,.09);p.pan.setTargetAtTime(pan,ctx.currentTime,.1)
 }
 }
 if((f.ghost||!f.power)&&phase%12<dt&&!f.phone&&quiet<0)fx('thump')
 if(f.phone){pulse-=dt;if(pulse<=0){fx('ring',{x:-2.27,z:3.53});pulse=3.3}}else pulse=0
 }
 return {init,fx,tick,volume,suspend(b){if(b)ctx?.suspend().catch(()=>{});else init()}}
}
