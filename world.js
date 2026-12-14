import * as T from './vendor/three.module.min.js';
import {crew,clamp,mix,ease,bump,pulse,performanceFor} from './roster.js';
import {buildPet,contacts,makeStage,shadow} from './pets.js';

const tau=Math.PI*2;
function lamp(scene) {
 scene.add(new T.HemisphereLight(0xfff3e2,0xd0b483,1.92));
 const sun=new T.DirectionalLight(0xfff1ca,2.16);
 sun.position.set(-4,6,3);scene.add(sun);
 const rim=new T.DirectionalLight(0xffcc73,2.75);
 rim.position.set(-5,3,-4);scene.add(rim);
}
const oval=new T.SphereGeometry(1,24,18);
function form(g,c,p,s,angle=0){
 const m=new T.Mesh(oval,new T.MeshStandardMaterial({color:c,roughness:.77}));
 m.position.set(...p);m.scale.set(...s);m.rotation.z=angle;g.add(m);return m;
}
export function squirrel(){
 const g=new T.Group(), body=new T.Group(),tail=new T.Group();g.add(body);body.add(tail);
 const grey=0x835035,red=0x965130,cream=0xffdbad;
 form(body,grey,[-.13,.245,0],[.351,.17,.129],-.119);
 form(body,cream,[.06,.192,0],[.216,.113,.121],.15);
 form(body,red,[.245,.301,0],[.14,.122,.116]);
 form(body,grey,[.34,.276,0],[.108,.069,.084],-.28);
 form(body,0x170d08,[.43,.275,0],[.027,.026,.029]);
 let limbs=[];
 for(let s of [-1,1]){
  form(body,grey,[.19,.42,.053*s],[.048,.087,.039],.245);
  form(body,0x1b110b,[.291,.33,.101*s],[.03,.032,.024]);
  form(body,0xffedce,[.297,.343,.122*s],[.009,.008,.006]);
  form(body,grey,[-.241,.227,.074*s],[.152,.136,.089],.41);
  for(let i of [-1,1]){
    let leg=new T.Group();leg.position.set(i*.195-.058,.161,.093*s);body.add(leg);
    form(leg,red,[0,-.058,0],[.045,.098,.039]);
    form(leg,grey,[.038,-.136,.005*s],[.095,.029,.031]);
    limbs.push([leg,i,s]);
  }
 }
 tail.position.set(-.353,.31,0);
 const line=new T.CatmullRomCurve3([new T.Vector3(),new T.Vector3(-.165,.202,.01),new T.Vector3(-.22,.404,.015),new T.Vector3(-.46,.467,.015),new T.Vector3(-.61,.363,0)]);
 for(let j=0;j<21;j++){
   let u=j/20,a=line.getPoint(u),d=.053+.091*Math.sin(Math.PI*u),m=form(tail,j<17?0x744631:0x95684a,a.toArray(),[d,d,d*.78]);
   m.rotation.x=u;
 }
 g.run=(t)=>{
   const stride=t*22,air=Math.pow(Math.sin(stride),2);
   body.position.y=.089*air;body.rotation.z=.07*Math.sin(stride*2);
   tail.rotation.z=.26+.28*Math.sin(stride-.43);
   for(let [leg,i,s] of limbs)leg.rotation.z=.82*Math.sin(stride+s*.17)*i;
 };
 return g;
}
function acorn(){
 let g=new T.Group();
 form(g,0x9c501c,[0,-.009,0],[.052,.064,.052]);
 form(g,0x603016,[0,.036,0],[.059,.036,.058]);
 form(g,0x482410,[-.008,.064,0],[.008,.023,.009],.41);
 form(g,0xffc174,[-.016,-.014,.048],[.007,.018,.003],-.14);
 return g;
}

export async function initWorld(){
 const ren=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 ren.setClearColor(0,0);
 const errors=[];
 ren.debug.onShaderError=(gl,prog,vs,fs)=>{errors.push([gl.getProgramInfoLog(prog),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].join('\n'))};
 const scene=new T.Scene();lamp(scene);
 const cam=new T.OrthographicCamera(-1,1,1,-1,.05,50);
 const pets=await Promise.all(crew.map(buildPet));
 pets.forEach(p=>{contacts(p);scene.add(p.actor);p.actor.visible=false});
 let width=0,height=0;
 function draw(w,h,x,y,unit,pitch){
   if(w!==width||h!==height||ren.domElement.width!==w||ren.domElement.height!==h){ren.setSize(w,h,false);width=w;height=h}
   Object.assign(cam,{left:-x/unit,right:(w-x)/unit,top:y/unit,bottom:(y-h)/unit});
   cam.updateProjectionMatrix();cam.position.set(0,12*Math.sin(pitch),12*Math.cos(pitch));cam.lookAt(0,0,0);
   ren.render(scene,cam);
   if(errors.length)throw Error(errors[0]);
   return ren.domElement;
 }
 // Portraits use the same coat, shaders, gesture rig and lighting as the turntable.
 for(const [i,pet] of pets.entries()){
   let {entry:p,actor,meta}=pet;
   actor.visible=true;actor.rotation.y=i===3?.198:.05;
   let r=performanceFor(p,.1,-1,true);
   r.turn=i===3?.071:-.035;r.nod=-.059;r.tilt=p.tilt;
   pet.pose(r);
   let c=document.createElement('canvas');c.width=c.height=256;
   let unit=256/[.73,.598,.598,.655][i];
   c.getContext('2d').drawImage(draw(256,256,128-meta.head[2]*.04*unit,128+(meta.head[1]-.023)*unit,unit,.035),0,0);
   pet.icon=c;actor.visible=false;
 }
 const stage=makeStage(),base=shadow(2.58,2.47,.83),chip=squirrel(),nut=acorn(),ns=shadow(.182,.173,.76);
 scene.add(stage,base,chip);pets.find(p=>p.entry.move==='tap').actor.add(nut,ns);
 function paint(ctx,f){
   let {x,y,unit,pitch,t,i,orbit=0,action=-1,reduce=false,incoming=0,group=false,back=false}=f;
   let w=ctx.canvas.width,h=ctx.canvas.height;
   pets.forEach(p=>p.actor.visible=false);
   stage.visible=base.visible=!!f.stage;
   base.position.set(.05,-.117,.04);
   nut.visible=ns.visible=false;chip.visible=!!f.chip;
   if(f.chip){
     let {u,v,size,dir=1}=f.chip,z=-1.7;
     chip.position.set((u-x)/unit,((y-v)/unit+z*Math.sin(pitch))/Math.cos(pitch),z);
     chip.rotation.y=dir>0?0:Math.PI;chip.scale.setScalar(size/unit);chip.run(t);
   }
   if(!group){
     let pet=pets[i],p=pet.entry,r=performanceFor(p,t,action,reduce);
     let a=pet.actor;
     let yaw=p.yaw+orbit+.34*incoming,scale=p.display*(1-.082*Math.abs(incoming));
     let px=0,pz=0;
     if(f.intro){
       yaw=.79-.25*ease(.3,1.78,t);
       r.ear=-.24+.45*ease(.33,.65,t)-.21*ease(.77,1.41,t);
       r.turn=-.456+.985*ease(.08,1.43,t)-.993*ease(1.69,2.77,t);
       r.tilt=.175*bump(t,.45,.91,1.35,1.99)-.142*ease(2.11,2.86,t);r.nod=-.34;
     }
     if(f.study!==undefined){yaw=f.study;r.turn=r.nod=r.tilt=r.blink=r.breath=r.tail=r.ear=0;scale=p.display}
     if(f.lift!==undefined){
        const v=f.lift;yaw=mix(yaw,Math.PI-.21,v);r.turn=mix(r.turn,.16*Math.sin(t*1.6),v);
        scale*=mix(1,p.stature/p.display,v);
     }
     if(p.move==='signal'||p.move==='tap')pz=.195;
     a.visible=true;a.scale.setScalar(scale);a.rotation.y=yaw;
     let offset=(pz+r.travel)*scale;
     a.position.set(px+Math.sin(yaw)*offset,0,Math.cos(yaw)*offset);
     pet.pose(r);pet.contact(r);
     if(f.apply)f.apply(pet,t,f.intro);
     if(r.acorn>0){
       nut.visible=ns.visible=true;
       let roll=ease(0,1.28,action),tap=ease(1.21,2.36,action);
       let nx=-.577+.476*roll-.429*tap,nz=.42+.144*roll+.072*tap;
       nut.position.set(nx,.068+.079*pulse(action,1.46,.09),nz);
       ns.position.set(nx,.004,nz);
       nut.rotation.z=-9*roll+10*tap-.62;
       nut.scale.setScalar(r.acorn);ns.material.opacity=r.acorn*.71;
     }
   }else{
     // Individual stances stay intact. Depth offsets keep cats' tails and the two dogs apart.
     for(let [j,pet] of pets.entries()){
       let p=pet.entry,r=performanceFor(p,t,-1,reduce),a=pet.actor;
       let side=[.415,-1.194,1.232,-.412][j],theta=[-.36,.7,-.77,.29][j];
       let z=[.19,-.063,-.022,-.131][j];
       if(back){
         side=[.42,-1.34,1.32,-.435][j];z=[-.03,.08,-.09,-.36][j];
         theta=Math.PI+[.08,-.26,.27,-.07][j];
         r.turn=.62-1.14*ease(1.04+j*.04,2.91+j*.04,f.groupTime);
         r.ear+=.11*pulse(f.groupTime,1.61+.06*j,.23);
         r.tilt+=.1*Math.sin(t*3+j);
       }else{
         r.turn=-theta*.90+(j===3?.241:0);r.nod=j===0?-.14:-.105;
         if(j===0){r.tilt=-.016-.287*ease(1.36,2.15,f.groupTime)+.039*ease(2.13,2.59,f.groupTime);r.blink=0}
       }
       a.visible=true;a.position.set(side,0,z);a.rotation.y=theta;a.scale.setScalar(p.stature);
       pet.pose(r);pet.contact(r);
     }
   }
   ctx.drawImage(draw(w,h,x,y,unit,pitch),0,0);
 }
 return {paint,pets,ren,errors};
}
