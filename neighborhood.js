import * as T from './vendor/three.module.min.js';
import {ease,bump,clamp,mix,pulse} from './roster.js';
import {trot} from './motion.js';
import {landscape,porch,at,shade,clearGroup} from './scenery.js';
import {prop,crossing,pat,sleeper} from './actors.js';
import {squirrel} from './world.js';
import {valid} from './courses.js';

const pi=Math.PI,vec=new T.Vector3();
export class Neighborhood{
 constructor(world,animals){
  this.world=world;this.ren=world.ren;
  this.animals=new Map(animals.map(a=>[a.entry.id,a]));
  this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(43,1,.045,92);
  this.sun=new T.DirectionalLight(0xffedc9,1.96);
  this.sky=new T.HemisphereLight(0xfff5e4,0xcbb588,1.63);
  const sun=this.sun;sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:.05,far:49});
  sun.shadow.bias=-.00027;sun.shadow.normalBias=.021;
  this.scene.add(sun,sun.target,this.sky,...animals.map(a=>a.actor));
  this.ren.shadowMap.type=T.PCFShadowMap;
  this.ren.shadowMap.autoUpdate=false;
  this.visible=new Set();this.look=[0,0];this.construction=0;
 }
 build(key,r){
  if(this.key===key)return;
  if(this.env)clearGroup(this.env);
  this.key=key;this.construction++;
  const end=key==='porch',late=end||key===6;
  this.scene.background=new T.Color(late?0xffca93:0xbde2eb);
  this.scene.fog=new T.FogExp2(late?0xf6c394:0xcde7ef,end?.014:.028);
  this.sun.color.set(late?0xffc389:0xffedd3);this.sky.color.set(late?0xffe0c2:0xe8f4ff);
  this.sun.position.set(-7,end?8:12,1);this.sun.target.position.set(0,0,end?0:-6);
  this.ren.shadowMap.needsUpdate=true;
  if(end){
   const p=this.env=porch();this.scene.add(p);this.hand=pat(p);
   this.blanket=sleeper(p);this.chip=squirrel();p.add(this.chip);
   this.chip.scale.setScalar(.55);return
  }
  const {scene,door}=landscape(r.c,key);
  this.env=scene;this.scene.add(scene);this.door=door;
  this.crossings=r.c.lanes.map(l=>crossing(l,scene));
  this.toys=r.c.toys.map(([x,y],j)=>[at(prop(j),x,.26,-y,scene),shade(scene,x,-y,.594,.52)]);
  this.acorn=at(prop('acorn'),0,.22,0,scene);this.acorn.visible=false;
  this.orbiters=scene.children.filter(m=>['Tire swing','Table'].includes(m.name));
  for(let o of this.orbiters){o.material=o.material.clone();o.material.transparent=true;o.castShadow=false}
  if(key===6)this.otto=sleeper(scene);
 }
 put(id,x,y,z,yaw,scale,t,pose={}){
   if(this.visible.has(id))throw Error('Duplicate performer '+id);
   this.visible.add(id);
   const p=this.animals.get(id),o=p.actor;
   o.visible=true;o.position.set(x,y,z);o.scale.setScalar(scale);o.rotation.set(0,yaw,0);
   trot(p,t,{...pose,scale});
 }
 course(r,dt,reduce,look){
  const {cam}=this,{time:t,c,level:i}=r;
  this.build(i,r);
  const fresh=this.last!==r;this.last=r;
  this.crossings.forEach(fn=>fn(r.clock));
  this.door.rotation.y=1.55*ease(0,.45,r.gate?t-r.gate:0);
  if(i===6)this.otto(1.45,-c.finish-1.85,t,pulse(t-(r.gate||-10),.74,.62));
  this.toys.forEach(([o,s],j)=>{
   o.visible=s.visible=!r.toys.has(j);
   let drop=!i&&!j?1-ease(.6,1.65,t):0;
   o.position.y=.321+.052*Math.sin(t*4+j)+Math.abs(Math.sin(8*t))*drop*.72;
   o.position.x=c.toys[j][0]+drop*1.36;s.position.x=o.position.x;o.rotation.y=t*1.68;
  });
  this.acorn.visible=!!r.lure&&t<r.lure.until;
  if(this.acorn.visible){
   let l=r.lure,f=ease(0,1.13,t-l.start);
   this.acorn.position.set(mix(l.x,l.target,f),.215+.19*(1-f)*Math.abs(Math.sin(14*t)),-l.r);
   this.acorn.rotation.z=-14*f
  }
  for(let ob of this.orbiters)ob.material.opacity=1-.78*bump(r.r+ob.position.z,-1.1,-.12,3,4);
  const m=r.move,q=m?.progress||0,bonk=r.status==='recover',recoil=bonk?Math.sin(pi*clamp(r.age/.52)):0;
  const splat=bonk&&r.tantrum?bump(r.age,.51,.76,1.21,1.42):0;
  const blink=bonk?recoil:undefined;
  let dy=.028+.21*recoil+(m?.tunnel?1.09*Math.sin(q*pi):0),squeak=t-(r.react?.t??-10);
  if(i===6)dy+=.078*ease(13.42,14,r.r);
  const f=r.family,age=t-(f?.at??-12),lookAtToy=bump(squeak,0,.123,.303,.72);
  const body=this.animals.get(r.id).entry;
  const actorScale=.906*body.stature;
  const playTag=f?.kind==='alley'&&age<2.16;
  const feint=playTag?pulse(age,1.11,.175):0;
  let yaw=r.yaw;
  if(r.status==='ready'&&!i&&t<1.3&&!reduce)yaw=pi-.21*(1-ease(.42,1.195,t));
  const flick=r.flash===-9?0:bump(t-r.flash,0,.21,.41,.75);
  this.put(r.id,r.x,dy,-r.r+.25*recoil,yaw,actorScale,t,{
   distance:r.distance,gait:m?Math.min(1,.28+5*Math.sin(pi*q)):0,
   nod:-.056-.21*lookAtToy+.261*recoil+.111*splat*Math.sin(22*t)+(r.id==='pup'&&r.passage?.25*flick:0),
   tilt:.24*splat+.116*lookAtToy,ear:.22*lookAtToy,
   turn:.441*lookAtToy+.077*Math.sin(t*2.3)+.46*feint,frontR:.172*feint,
   tail:m?.dash?.44:.21,stamp:splat*Math.abs(Math.sin(t*15)),blink,stop:recoil,perk:.19*flick
  });
  const d=r.tracker;
  if(d?.dog&&(d.mode!=='warn'||d.age>.64)){
   this.put('pup',d.x,.029,-d.r+Math.max(0,1.118-Math.hypot(r.x-d.x,r.r-d.r)),d.yaw,1.018,t,{
    distance:d.dist,gait:d.mode==='follow'?.964:0,tail:.481,stop:d.mode==='skid'?1:0,turn:d.mode==='skid'?.86:.04
   })
  }
  if(playTag||f?.kind==='town'&&age<1.92){
    const a=ease(0,.659,age),z=-f.r-.53,side=f.x>0?-1:1;
    if(r.id!=='kiki'){
     let x=playTag?mix(1.46,3.31,a):mix(-3.367,4.22,ease(.18,1.92,age));
     this.put('kiki',x,.039+(playTag?.626*a+.758*Math.sin(a*pi):0),z,pi/2+(playTag?2.24*ease(.68,1.176,age):0),.794,t,{distance:Math.abs(x+4),gait:a<1||!playTag?1:0,turn:.37})
    }
    if(r.id!=='chester'){
     const out=ease(1.34,2.18,age),x=playTag?mix(mix(-3.2,f.x+side*1.094,a),3.99*side,out):mix(-3.384,4.36,ease(0,1.76,age));
     this.put('chester',x,.027,z+.19,playTag?1.57-(1+side)*1.57*bump(age,.541,.839,1.27,1.62):pi/2,.823,t,{distance:x+5,gait:playTag&&age>.69&&age<1.29?.12:1,frontL:.192*pulse(age,1.241,.13),turn:.19})
    }
  }
  if(r.id!=='bewkie'&&!(i===6&&r.r>12.9&&['kiki','chester'].includes(r.id))){
    let row=c.safe.find(v=>v>=r.last[1]+2&&v<c.finish)??c.finish+.76;
    const side=r.last[0]>0?-1:1;
    let x=[2,1,3,-1,-2,-3,0].map(v=>v*side).find(x=>valid(c,x,row)&&!c.toys.some(([a,b])=>a===x&&b===row))??side*1.72;
    if(row<=r.r+.69&&row<c.finish){row=Math.min(c.finish+.71,row+1.39);x=side*2.35}
    if(playTag){row=f.r+.71;x=r.id==='chester'?f.x+(f.x>0?-1:1):f.x}
    if(fresh){this.bx=x;this.br=row}
    const speed=1-Math.exp(-dt*4);
    this.bx+=speed*(x-this.bx);this.br+=speed*(row-this.br);
    this.put('bewkie',this.bx,.037,-this.br,playTag?1.56:Math.PI-.656,.827,t,{turn:.47*Math.sin(t*4),frontR:.176*feint,gait:Math.min(1,Math.abs(this.br-row)*2),distance:this.br+Math.abs(this.bx)*.72,ear:lookAtToy*.18})
  }
  const w=this.w,h=this.h,a=w/h,phone=a<.92;
  const lift=reduce||r.status!=='ready'?1:ease(i?.43:.959,i?1.446:1.57,t);
  const dist=phone?10.3:9.56,fullW=phone?9.91:Math.max(10.64,8.22*a);
  const target=reduce?Math.floor(r.r+.51):r.r;
  if(fresh||reduce){this.camR=target;this.camX=0}
  this.camR+=clamp(1-Math.exp(-dt*8.8))*(target-this.camR);
  this.camX+=clamp(1-Math.exp(-dt*6))*(r.x*.166-this.camX);
  for(let k=0;k<2;k++)this.look[k]+=((look?.[k]||0)-this.look[k])*clamp(dt*7.8);
  let phi=lift*(.883+(phone?.132:0))+.175*(1-lift)+.139*this.look[1];
  const focusX=this.camX,focusZ=-this.camR-lift*(phone?2.03:1.538),focusY=.364*(1-lift);
  const lng=dist*Math.cos(phi),a0=this.look[0]*.302;
  cam.fov=mix(39,360/pi*Math.atan(fullW/(2*a*dist)),lift);
  cam.position.set(focusX+Math.sin(a0)*lng,focusY+dist*Math.sin(phi),focusZ+lng*Math.cos(a0));
  cam.lookAt(focusX,focusY,focusZ);
  cam.near=.045;
  if(!reduce&&!i&&r.status==='ready'&&t<.96){
   const glide=ease(.03,.96,t);
   cam.position.set(phone?.78:mix(5.56,4.56,glide),mix(2.84,2.391,glide),phone?-4.36:mix(-9.62,-8.82,glide));
   cam.lookAt(phone?0:mix(3.05,2.567,glide),1.285,1.702);cam.fov=phone?61:54;
  }
  if(i&&lift<1&&[1,2,5,6].includes(i)){
   const side=i===2||i===6?1:-1;
   cam.position.x-=side*4.62*(1-lift);
   cam.position.z=mix(2.28,cam.position.z,lift);
   cam.position.y+=.82*(1-lift);
   cam.lookAt(mix(side*2.89,focusX,lift),mix(.86,focusY,lift),mix(i===5?-3.74:-4.31,focusZ,lift));
  }
  for(let o of this.env.children)if(['ranch','red'].includes(o.name)&&o.position.z>0)o.visible=cam.position.z<0;
  this.lift=lift
 }
 porch(t,id,after=false,reduce=false){
   this.build('porch');this.last=null;this.cam.near=.045;
   let p=this.cam,wide=Math.max(5.165,4.03*this.w/this.h);
   const squish=ease(5.035,5.794,t),take=ease(0,1.265,t),reach=bump(t,4.28,5.076,6.221,7.129);
   this.put('kiki',-1.345,.121,.338,.585-1.74*ease(2.598,3.236,t),.837,t,{turn:.219-.657*ease(2.358,3.36,t),tail:.12});
   this.put('chester',1.351,.121,.351,-.481,.873,t,{blink:bump(t,1.89,2.194,2.427,2.818),turn:.027,tail:.083});
   if(id==='pup')this.put('pup',-2.29,.109,.389,.6,1.053,t,{turn:.43});
   const left=bump(t,1.39,1.941,2.403,2.926),right=bump(t,2.416,3.148,3.615,4.469);
   this.put('bewkie',0,.12-.524*(1-take),.836+2.844*(1-take),pi*1.014+pi*ease(.736,1.401,t),1.059,t,{
     distance:take*3.453,gait:take<1?1:0,turn:-left*.718+right*.731,tilt:-left*.12+right*.163,
     nod:-.095+.128*(1-take)*Math.sin(t*16)-.142*reach,breath:Math.sin(t*14),ear:-.155*squish,
     sploot:squish,blink:bump(t,5.04,5.176,5.527,5.966),perk:after?.31:0
   });
   this.blanket(2.108,.984,t,bump(t,3.354,3.791,4.228,4.883));
   this.hand.visible=reach>0;
   this.hand.position.set(.084+1.43*(1-reach),1.127-.293*squish+.6*(1-reach),1.225+.146*Math.sin(t*10));
   this.chip.visible=after;if(after){this.chip.position.set((t*1.125)%5.81-2.9,.129,1.88);this.chip.run(t)}
   const lens=wide/(this.w/this.h);
   p.fov=360/pi*Math.atan(lens/10.33);
   p.position.set(0,1.518+1.13*(1-take),5.74+1.864*(1-take));
   p.lookAt(0,.61,.513);this.lift=1
 }
 render(ctx,g,dt){
   let {w,h}=g;this.w=w;this.h=h;
   const ren=this.ren,c=this.cam;
   this.visible.clear();for(let p of this.animals.values())p.actor.visible=false;
   if(g.ending)this.porch(g.ending.t,g.run.id,g.ending.after,g.s.reduce);
   else this.course(g.run,dt,g.s.reduce,g.look);
   c.aspect=w/h;c.updateProjectionMatrix();
   if(ren.domElement.width!==w||ren.domElement.height!==h)ren.setSize(w,h,false);
   ren.shadowMap.enabled=true;ren.render(this.scene,c);ren.shadowMap.enabled=false;
   if(this.world.errors.length)throw Error(this.world.errors[0]);
   ctx.drawImage(ren.domElement,0,0,w,h);
 }
 project(x,y,r){
   vec.set(x,y,-r).project(this.cam);
   return [(1+vec.x)*.5*this.w,(1-vec.y)*.5*this.h]
 }
}
