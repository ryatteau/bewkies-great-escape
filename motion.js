import * as T from './vendor/three.module.min.js';
import {buildPet,contacts} from './pets.js';
import {crew,clamp,ease,performanceFor,bump,pulse,mix} from './roster.js';

// The game meshes face +Z. All distances here are normalized to each animal's withers.
// Front wrists and rear hocks bend in opposite directions. Solve two links with a pole.
export function bend(height,reach,length,pole){
 const dist=Math.max(.001,Math.hypot(height,reach));
 const hinge=pole*Math.sqrt(Math.max(.0001,length*length-.25*dist*dist))/dist;
 return [height*.5+reach*hinge,reach*.5-height*hinge];
}
export function pawCycle(distance,stride,index,weight){
 const offset=[0,.5,.5,0][index];
 const f=(distance/stride+offset)%1,stance=.49;
 // During stance the foot travels back exactly as far as the body travels forward.
 const q=clamp((f-stance)/(1-stance));
 const z=f<stance?(.5*stance-f):stance*(ease(0,1,q)-.5);
 return [weight*stride*z,weight*.119*Math.pow(Math.sin(q*Math.PI),1.3)];
}
export function rig(pet){
 if(pet.perform)return;
 const origin=pet.meta.paws.slice().sort((a,b)=>Number(a[2]<0)-Number(b[2]<0)||a[0]-b[0]);
 const g=pet.skin.geometry,positions=g.attributes.position,parts=g.attributes.part;
 const n=positions.count,weights=new Float32Array(n*4);
 const shoulder=pet.entry.id==='bewkie'?.471:.507;
 const joints=origin.map(([x,y,z],index)=>{
   const pole=index<2?1:-1,h=shoulder-y+(index<2?0:.025),length=h*.611;
   return {x,y,z,h,length,pole,knee:bend(h,0,length,pole)};
 });
 for(let i=0;i<n;i++){
   const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
   const index=(x>0?1:0)+(z<-.065?2:0),joint=joints[index];
   const side=1-ease(.125,.294,Math.abs(z-joint.z));
   const leg=parts.getX(i)%10===0;
   const influence=leg?(1-ease(.229,shoulder+.019,y))*side:0;
   const ankle=1-ease(.092,.315,y);
   weights.set([index,ankle*influence,(1-ankle)*influence,1-influence],i*4);
 }
 const skinIndex=new T.BufferAttribute(weights,4);
 const foot=origin.map(()=>new T.Vector3()),knee=origin.map(()=>new T.Vector3());
 const pelvis=new T.Vector3(),body=new T.Vector3();
 const uniforms={footDelta:{value:foot},kneeDelta:{value:knee},pelvisDelta:{value:pelvis},chestDelta:{value:body},perk:{value:0}};
 for(const mesh of [pet.skin,pet.strands]){
   mesh.geometry.setAttribute('legJoint',skinIndex);
   let m=mesh.material;Object.assign(m.uniforms,uniforms);
   m.vertexShader='attribute vec4 legJoint;\nuniform vec3 footDelta[4],kneeDelta[4],pelvisDelta,chestDelta;\nuniform float perk;\n'+m.vertexShader
   .replace('float e=fold*','float e=(fold+perk*step(0.,p.x))*')
   .replace('vec4 q=modelViewMatrix',[
     'int j=int(legJoint.x+.1);',
     'vec3 trunk=mix(pelvisDelta,chestDelta,smoothstep(-.42,.20,modelPt.z));',
     'p+=legJoint.y*footDelta[j]+legJoint.z*kneeDelta[j]+legJoint.w*trunk;',
     'vec4 q=modelViewMatrix'
   ].join('\n'));
   m.needsUpdate=true;
 }
 const pads=pet.actor.children.find(o=>o.isGroup)?.children.slice(-4)||[];
 const shadows=origin.map(([x,_,z])=>pads.find(m=>Math.abs(m.position.x-x)<.003&&Math.abs(m.position.z-z)<.003));
 pet.perform=({distance=0,gait=0,step=1,sploot=0,perk=0,stamp=0,stop=0,scale=1}={})=>{
   const stride=clamp(step/scale,.71,1.06),local=distance/scale;
   const phase=local*Math.PI*2/stride;
   const wobble=Math.sin(phase)*gait,lift=-.022*Math.cos(2*phase)*gait;
   body.set(.023*wobble,lift-.283*sploot-.022*stop,.052*sploot+.023*stop);
   pelvis.set(-.024*wobble,lift*.62-.298*sploot,-.022*sploot);
   uniforms.perk.value=perk;
   for(let [i,j] of joints.entries()){
     let [swing,up]=pawCycle(local,stride,i,gait);
     let root=i<2?body:pelvis;
     let offset=swing+sploot*(i<2?.264:-.284);
     let dy=up+(i===0?.102*stamp:0),dx=Math.sign(j.x)*sploot*(i<2?.087:.146);
     foot[i].set(dx,dy,offset);
     const k=bend(j.h-dy+root.y,offset-root.z,j.length,j.pole);
     knee[i].set(.54*dx+.46*root.x,root.y+j.knee[0]-k[0],root.z+k[1]-j.knee[1]);
     const pad=shadows[i];
     if(pad){
       pad.position.set(j.x+dx,.003,j.z+offset);pad.material.opacity=.8*(1-5*dy);
     }
   }
 };
 pet.perform();
}
export async function runners(){
 return Promise.all(crew.map(async (p,i)=>{
   const animal=await buildPet({...p,asset:'run/'+p.asset},i);
   contacts(animal);rig(animal);return animal;
 }));
}
export function trot(p,t,values={}){
 const a=performanceFor(p.entry,t,-1,false);
 const {turn=0,nod=-.025,tilt=0,blink=a.blink,tail=.12,ear=0,breath=a.breath,gait=0,distance=0,sploot=0,scale=.95,stop=0}=values;
 Object.assign(a,{turn,nod:nod+.046*Math.sin(13*distance)*gait+.112*sploot,tilt:tilt+.018*Math.sin(t*2),
  blink,ear:ear+a.ear+.06*Math.cos(12*distance)*gait,breath,tail:tail*Math.sin(4.3*t+distance*2.12)});
 for(const k of ['frontR','frontL','reach','bow'])a[k]=values[k]||0;
 p.pose(a);p.perform({...values,scale,stop});
}
export function selectorPose(p,t,hug,intro){
 if(!p.perform)return;
 const s=bump(hug,.04,.52,1.58,2.05);
 const dash=intro?ease(2.09,2.88,t):0;
 p.perform({gait:dash>0?1:0,distance:dash*2.37,sploot:s,perk:intro?bump(t,.28,.54,.72,1.1)*.26:0});
 if(dash>0){p.actor.rotation.y+=.93*ease(2.05,2.27,t);p.actor.position.x+=dash*2.37}
 if(hug>=0&&hug<2.72){
   let a=performanceFor(p.entry,t);
   a.turn-=.16*bump(hug,1.42,1.92,2.36,2.72);
   a.tilt-=.21*bump(hug,1.75,2.08,2.45,2.72);
   a.nod+=.176*s-.143*pulse(hug,2.24,.35);
   a.blink=Math.max(a.blink,bump(hug,.18,.34,.54,.77));a.ear-=s*.143;p.pose(a);
 }
}
