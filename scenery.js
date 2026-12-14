import * as T from './vendor/three.module.min.js';
import {seedRandom} from './courses.js';
import {shadow} from './pets.js';
import {neighbor,tire,table} from './homes.js';

export const lawn=0x78aa4a, ivory=0xfff5d8, navy=0x163949, pine=0x165646, gold=0xffbd34, berry=0xcd4530;
const shapes={
 block:new T.BoxGeometry(1,1,1),
 ball:new T.SphereGeometry(.5,12,8),
 leaf:new T.IcosahedronGeometry(.5,1),
 bloom:new T.IcosahedronGeometry(.5,0),
 rod:new T.CylinderGeometry(.5,.5,1,12),
 cone:new T.CylinderGeometry(.01,.5,1,10),
 ring:new T.TorusGeometry(.46,.044,6,24)
};
const plain=new T.MeshLambertMaterial({vertexColors:true});
const turf=new T.MeshLambertMaterial({vertexColors:true});
turf.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 spot;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n spot=position;');
 s.fragmentShader='varying vec3 spot;\n'+
 'float flowerNoise(vec2 v){vec3 q=fract(vec3(v.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);} \n'+
 'float dapple(vec2 st){vec2 i=floor(st); vec2 f=fract(st);f=f*f*(3.-2.*f);return mix(mix(flowerNoise(i),flowerNoise(i+vec2(1,0)),f.x),mix(flowerNoise(i+vec2(0,1)),flowerNoise(i+vec2(1)),f.x),f.y);}\n'+
 s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+
 'vec2 q=spot.xz;float grass=step(diffuseColor.r*1.22,diffuseColor.g);float shade=smoothstep(.37,.63,dapple(q*.83)+.21*dapple(q*4.81));'+
 'float fine=dapple(vec2(q.x*81.,q.y*42.));float blades=dapple(q*17.);'+
 'diffuseColor.rgb*=mix(.82,1.02,shade)+(.12+.22*grass)*(fine-.5)+(.04+.158*grass)*(blades-.5);'+
 'diffuseColor.rgb*=1.-.16*smoothstep(2.4,6.1,abs(q.x));');
};
// Static pieces are packed by material into one draw call to limit mobile draw overhead.
export class Batch{
 constructor(){this.v=[];this.n=[];this.c=[];this.i=[]}
 shape(type,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   const g=shapes[type],base=this.v.length/3;
   const q=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz));
   const mat=new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d));
   const norm=new T.Matrix3().getNormalMatrix(mat),p=new T.Vector3(),col=new T.Color(color);
   for(let j=0;j<g.attributes.position.count;j++){
     p.fromBufferAttribute(g.attributes.position,j).applyMatrix4(mat);
     this.v.push(p.x,p.y,p.z);
     p.fromBufferAttribute(g.attributes.normal,j).applyMatrix3(norm).normalize();
     this.n.push(p.x,p.y,p.z);this.c.push(col.r,col.g,col.b);
   }
   if(g.index)for(let index of g.index.array)this.i.push(base+index);
   else for(let u=base;u<this.v.length/3;u++)this.i.push(u);
   return this;
 }
 box(...v){return this.shape('block',...v)}
 orb(c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){return this.shape('ball',c,x,y,z,w,h,d,rx,ry,rz)}
 pole(c,x,y,z,d,h){return this.shape('rod',c,x,y,z,d,h,d)}
 bar(c,a,b,r){
   const mid=a.map((v,j)=>(v+b[j])/2);
   const v=new T.Vector3(...b).sub(new T.Vector3(...a));
   let len=v.length();
   const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
   return this.shape('rod',c,...mid,r,len,r,e.x,e.y,e.z);
 }
 mesh(mat=plain){
   let g=new T.BufferGeometry();
   for(const [name,data] of [['position',this.v],['normal',this.n],['color',this.c]])g.setAttribute(name,new T.Float32BufferAttribute(data,3));
   g.setIndex(this.i);
   const obj=new T.Mesh(g,mat);obj.castShadow=obj.receiveShadow=true;return obj;
 }
}
export function at(obj,x,y,z,parent){
 obj.position.set(x,y,z);
 if(parent)parent.add(obj);
 return obj;
}
export function shade(parent,x,z,w,d,a=.48,y=.018){return at(shadow(w,d,a),x,y,z,parent)}
export function clearGroup(group){
 group.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material!==plain&&o.material!==turf)o.material.dispose()});
 group.removeFromParent()
}
const flowers=[0xffbd52,0xff9889,0xffe5c6,0xf79cb2];
function bush(b,x,y,z,size,r,blossoms=true){
 for(let i=0;i<9;i++){
  const a=2.4*i,d=.28*r()**.5,h=.16+.35*r();
  b.shape('leaf',[0x38613c,0x588047,0x688f3a,0x749b41][i%4],x+Math.cos(a)*d*size,y+h*.6*size,z+Math.sin(a)*d*size,.576*size,h*size,.514*size,0,a,.15);
 }
 if(blossoms)for(let i=0;i<25;i++){
  const a=r()*6.28,d=r()*.43;
  b.shape('bloom',flowers[i%4],x+Math.cos(a)*d*size,y+(.45+.15*r()-.21*d)*size,z+Math.sin(a)*d*size,.081*size,.082*size,.09*size);
 }
}
function tree(b,x,z,s,r,blossom){
 let bark=0x775541;
 b.pole(bark,x,s*.72,z,.164*s,1.44*s);
 for(let i=0;i<6;i++){
   let a=i*2.4,dx=Math.cos(a)*s,dz=Math.sin(a)*s,h=(1.33+.57*r())*s;
   b.bar(bark,[x,.78*s,z],[x+dx*.55,h,z+dz*.55],.076*s);
   for(let j=0;j<4;j++){
    const pink=[0xdc8a89,0xeeb4a1,0xfbd4c7,0xffe6c9],green=[0x366442,0x46793b,0x78a53b,0xa0bb49];
    b.shape('leaf',(blossom?pink:green)[j],x+dx*(.32+r()*.59),h+s*(r()*.38+j*.13),z+dz*(.29+r()*.54),
     s*(.64+r()*.46),s*(.49+r()*.28),s*.94,r()*.2,a,r()*.51);
   }
 }
}
function fence(b,x,z,width,along=false){
 const beam=(u,y,w,h,d,c=ivory)=>along?b.box(c,x,y,z+u,d,h,w):b.box(c,x+u,y,z,w,h,d);
 for(let y of [.18,.426])beam(0,y,width,.064,.068,0xcac3a0);
 let n=Math.ceil(width/.232);
 for(let i=0;i<n;i++){
   let u=(i+.5)*width/n-width/2;beam(u,.303,.124,.613,.081);
   beam(u,.61,.091,.082,.08);
 }
}
function mailbox(b,x,z){
 b.box(0x774936,x,.364,z,.098,.728,.096);
 b.box(0x397797,x,.769,z,.395,.247,.471);b.orb(0x397797,x,.878,z,.402,.243,.47);
 b.box(0x19475c,x,.765,z+.244,.324,.201,.018);
 b.box(0xf9edc7,x,.797,z+.26,.174,.044,.012);
 b.box(berry,x+.207,.93,z,.034,.341,.039);b.box(berry,x+.261,1.06,z,.15,.11,.034);
}
function grassDetails(b,x,z,r){
 for(let i=0;i<22;i++){
  const xx=x+(r()-.5)*.92,zz=z+(r()-.5)*.91;
  b.shape('bloom',i%4?0x93b352:0xb7c566,xx,.022,zz,.043,.072,.017,0,r()*4,r()-.5);
  if(i%9===1)b.shape('bloom',i===1?ivory:0xffcf54,xx,.055,zz,.069,.039,.069);
 }
}
export function landscape(c,index){
 const scene=new T.Group(),land=new Batch(),b=new Batch(),gate=new Batch(),r=seedRandom(9387+index);
 const green=index===6?0x9eaf54:0x8bb84e;
 land.box(green,0,-.2,-6,52,.308,48);
 for(let row=-5;row<=c.finish+2;row++){
   const l=c.lanes.find(a=>a.row===row),street=l&&['car','van','bike','scooter'].includes(l.type);
   const alley=l?.type==='bin'||l?.type==='ranger';
   const col=street?(l.type==='car'||l.type==='van'?0x586371:0x8d8780):alley?0xc89c74:row%2?green:0x81b14b;
   land.box(col,0,-.041,-row,32,.082,1.003);
   if(l){
    if(street||alley)for(let side of [-1,1]){
      if(!c.safe.includes(row+side))continue;
      const z=-row-side*.485;
      b.box(0xd4c8a8,0,.02,z,19,.047,.071);
      for(let j=-6;j<=6;j+=.74)b.box(0xfdf0b8,j,.019,z+side*.09,.374,.015,.035);
    }
    if(street){
      for(let j=-7;j<=7;j+=1.45)b.box(0xf7d27d,j,.009,-row,.714,.008,.045);
      if(c.theme==='town')for(let j=-2;j<=2;j++)b.box(ivory,j*.327,.015,-row,.187,.009,.76);
    }
    if(l.type==='water')for(let a of [-1,1]){
       b.pole(0x398186,a*3.71,.159,-row,.13,.32);b.pole(0x234955,a*3.71,.319,-row,.201,.092);
    }
    continue;
   }
   if(row>=0&&row<c.finish){
    for(let j=-3;j<=3;j++){
     const sidewalk=c.theme==='town'||c.theme==='alley'&&row%2===0;
     if(sidewalk)land.box(0xe0c6a2,j,.002,-row,.988,.013,.963);
     else if(Math.abs(j)>1&&r()>.24)grassDetails(b,j,-row,r);
     // Little inset stepping stones mark the seven legal columns.
     b.shape('rod',sidewalk?0xc0a889:0xb4c86c,j,.014,-row,.143,.018,.127);
    }
    if(c.checks.includes(row)&&row){
      for(let j=-3.375;j<3.5;j+=.25)b.box(0xf9edc5,j,.017,-row+.434,.114,.015,.038);
    }
   }
   for(let side of [-1,1]){
    if(row>=c.finish)continue;
    fence(b,side*3.73,-row,1,true);
    bush(b,side*(4.13+r()*.43),-.09,-row,.8+.47*r(),r,row%2===0);
    if(row%4===1){
      const offset=index===0&&side===1?14:5.6;
      tree(b,side*(offset+r()*1.6),-row,1.12+r()*.35,r,(row+side)%3===0);
      if(c.theme==='post')mailbox(b,side*3.48,-row);
    }
   }
 }
 for(let [x,y] of c.blocks){
   if(index===1&&x===-2&&y===7||index===6&&x===2&&y===6){
     const obj=new Batch();tire(obj);at(obj.mesh(),x,0,-y,scene).name='Tire swing';
   }
   else if(index===5&&x===1&&y===11||index===2&&x===-1&&y===6){
     const obj=new Batch();table(obj,index===2);at(obj.mesh(),x,0,-y,scene).name='Table';
   }
   else if(c.theme==='alley')fence(b,x,-y,.99);
   else if(c.theme==='post'&&x===0)mailbox(b,x,-y);
   else if(c.theme==='park'&&Math.abs(x)===2){
     b.box(0xb26f38,x,.29,-y,.879,.133,.44);
     for(const dx of [-.3,.3])b.box(navy,x+dx,.175,-y,.079,.35,.36);
   }else bush(b,x,0,-y,1.118,r,true);
   shade(scene,x,-y,1.33,1.23,.41);
 }
 const z=-c.finish;
 for(let side of [-1,1]){
  fence(b,side*2.61,z,3.69);
  b.box(ivory,side*.762,.51,z,.16,1.02,.17);b.orb(gold,side*.762,1.083,z,.2);
  tree(b,side*(index===0&&side===1?7.84:4.432),z-.52,1.29,r,true);
  bush(b,side*2.27,0,z+.27,1.18,r,true);
  for(let j=0;j<4;j++){
   const margin=index===0&&side===1?14.88:6.46;
   tree(b,side*(margin+r()*2.9),z+2.58*j,1.02+r()*.47,r,j%2===1);
  }
 }
 function property(type,x,z,yaw=0){
  const parts=new Batch();neighbor(parts,type);
  const node=at(parts.mesh(),x,0,z,scene);node.name=type;node.rotation.y=yaw;
 }
 const beyond=['yellow','blue',null,'bakery','green','red','ranch'][index];
 if(beyond)property(beyond,0,z-3.48);
 if(index===0){
   property('ranch',0,3.49,Math.PI);
   const swing=new Batch();tire(swing);at(swing.mesh(),-1.8,0,z-1.06,scene);
 }
 if(index===1)property('yellow',-5.39,-6,Math.PI*.5);
 if(index===2){
   property('blue',5.55,-4,-Math.PI*.5);
   b.box(0xc78c57,3.41,.288,-5,1.224,.569,1.806);
   for(let j=0;j<9;j++)b.box(0xd99b6d,3.41,.611,-4.24-j*.192,1.24,.075,.183);
 }
 if(index===3){
  for(let i of [-1,1]){
   b.pole(pine,i*1.54,1.496,.46,.144,2.994);
   b.box(0xa67745,i*2.47,.37,.46,1.863,.122,.129);
  }
  b.box(0x308351,0,2.713,.46,3.21,.529,.192);
 }
 if(index===4){
  property('bakery',5.36,-7,-Math.PI*.5);
  for(let j=0;j<3;j++)b.box(0xda9e6f,3.55+.284*j,.05+.061*j,-7,.368,.123*j+.09,1.92);
 }
 if(index===5){
   property('green',-5.39,-3.31,Math.PI*.5);
   property('red',5.4,-10.53,-Math.PI*.5);
   for(let side of [-1,1]){
    b.box(ivory,side*1.38,.52,-6,.178,1.023,.177);b.orb(gold,side*1.38,1.091,-6,.202);
   }
 }
 if(index===6){
  property('red',0,4.15,Math.PI);property('yellow',5.61,-6,-Math.PI*.5);
 }
 // Entrance, crosswalk through the pickets and a curb on either side.
 for(let side of [-1,1]){
   fence(b,side*2.367,.697,2.46);
   b.pole(ivory,side*1.05,.462,.696,.154,.923);
   b.orb(gold,side*1.05,.987,.696,.198);
 }
 for(let j=0;j<13;j++)b.box(0xe7cfab,(j-6)*.704,.012,z-1.015,.687,.052,.987);
 if(index===6||index===4){
   for(let j=0;j<3;j++)b.box(0xac7951,0,.04*j-.022,z+.23-j*.27,1.38,.08,.31);
 }
 gate.box(ivory,.712,.413,0,1.4,.071,.117);
 gate.box(ivory,.712,.192,0,1.4,.071,.117);
 for(let j=0;j<8;j++)gate.box(0xfff4d9,j*.177+.077,.384,0,.14,.77-.06*Math.sin(j*.44),.066);
 gate.box(0xe8d7af,.712,.419,.057,1.416,.083,.061,0,0,.335);
 gate.orb(navy,1.309,.504,.071,.104);
 for(let j=0;j<25;j++){
   let x=r()*33-16,z=-c.finish-5-r()*5;
   tree(b,x,z,1.56+r()*1.38,r,j%6===0);
   b.shape('leaf',j%2?0x6c8c93:0x627f87,x,0,z-7,11+r()*9,8+r()*7,12);
 }
 const hard=b.mesh(),ground=land.mesh(turf);ground.castShadow=false;
 scene.add(ground,hard);
 const door=at(gate.mesh(),-.713,0,z,scene);
 return {scene,door};
}
export function porch(){
 const b=new Batch(),scene=new T.Group(),r=seedRandom(356);
 const house=new Batch();neighbor(house,'ranch');at(house.mesh(),0,-.012,-1.67,scene);
 for(let i=0;i<15;i++)b.box(i%2?0xaa6d42:0xbf8653,0,.037,.31+.148*i,7,.069,.144);
 for(let side of [-1,1]){
   if(side<0){
    b.pole(0xae5037,side*2.53,.31,-.52,.526,.54);
    bush(b,side*2.53,.557,-.52,1.05,r,true);
   }
   tree(b,side*4.52,-1.8,1.6,r,true);
   fence(b,side*3,1.266,1.79,true);
 }
 b.box(0x98644b,0,-.166,2.62,5.71,.35,.58);
 b.box(0xaf6944,0,-.31,3.07,5.78,.32,.518);
 b.box(0x8eaa4f,0,-.506,3.3,25,.08,14);
 b.box(0x8b3922,.01,.085,.46,3.91,.027,1.514);
 for(let i of [-1,1])b.box(0xe5a550,0,.101,.46+i*.664,3.81,.011,.047);
 scene.add(b.mesh());return scene
}
