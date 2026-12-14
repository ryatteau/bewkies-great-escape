import * as T from './vendor/three.module.min.js';
import {Batch,at,shade,navy,ivory,berry,pine,gold} from './scenery.js';
import {laneAt} from './courses.js';
const rubber=0x24313b,blue=0x3681b3,chrome=0xd4e6df,skin=0xc68a62;
const mesh=(b,x,y,z,parent)=>{let m=at(b.mesh(),x,y,z,parent);m.castShadow=false;return m};
function cycle(b,small){
 const c=small?gold:berry;
 if(small)b.box(c,0,.16,0,.941,.109,.225);
 else{
   for(let ends of [[-.473,.28,-.238,.755],[-.238,.755,.422,.699],[.422,.699,-.066,.276],[-.066,.276,-.473,.28],[-.066,.276,-.238,.755]]){
     let [x,y,u,v]=ends;b.bar(c,[x,y,0],[u,v,0],.058)
   }
   b.orb(rubber,-.264,.798,0,.251,.098,.141);
   b.shape('ring',chrome,-.066,.276,0,.164,.164,.33);
 }
 b.bar(chrome,[.471,small?.155:.3,0],[.365,1.041,0],.053);
 b.bar(rubber,[.365,1.041,-.23],[.365,1.041,.23],.045);
 b.orb(small?blue:0x198579,-.111,1.068,0,.361,.611,.35,0,0,-.339);
 b.orb(skin,.039,1.453,0,.31,.356,.301).orb(c,.019,1.556,0,.405,.22,.354);
 for(let s of [-1,1]){
  b.bar(skin,[-.05,1.209,.151*s],[.367,1.043,.176*s],.077);
  b.bar(navy,[-.191,.863,s*.082],[.103,.603,s*.124],.136);
  b.bar(navy,[.103,.603,s*.124],[-.03,.309+s*.073,s*.123],.118);
  b.orb(ivory,.006,.299+s*.071,s*.124,.21,.111,.126);
 }
}
function car(b,big){
 let length=big?2.258:2.05,c=big?0xe0b775:0xc94839;
 b.box(c,0,.437,0,length,.463,.786).box(0x385263,big?-.233:-.082,.793,0,big?1.756:1.265,.412,.712);
 b.box(c,big?-.232:-.082,1.026,0,big?1.812:1.279,.091,.749);
 for(let i of [-1,1]){
  b.box(ivory,i*length*.496,.349,0,.103,.093,.784);
  b.box(i===1?0xffef8c:berry,i*length*.504,.541,-.238,.049,.125,.19);
  b.box(i===1?0xffef8c:berry,i*length*.504,.541,.238,.049,.125,.19);
  b.box(c,-.13,.814,i*.361,big?1.09:.065,.43,.027);
 }
}
function ranger(b){
 b.orb(blue,0,.86,0,.514,.731,.519,0,0,-.318);
 b.orb(skin,.141,1.369,0,.392,.451,.397).orb(navy,.104,1.552,0,.56,.191,.49);
 b.orb(navy,.308,1.527,0,.347,.064,.391);
 b.box(gold,.33,1.579,0,.042,.085,.125);
 for(let i of [-1,1]){
  b.bar(skin,[.03,1,i*.17],[.345,.876,i*.177],.122);
  b.orb(rubber,.291,1.377,i*.102,.046);
 }
 b.bar(0xb07948,[.23,.758,.186],[.812,1.678,.186],.045);
 b.shape('ring',ivory,.841,1.686,.186,.578,.55,.43,.33);
 for(let j=-2;j<3;j++)b.bar(ivory,[.841,1.686+j*.117,.186],[.337,1.691,.068],.014)
}
export function prop(type){
 const g=new T.Group(),b=new Batch(),wheels=[],legs=[],big=type==='van',small=type==='scooter';
 const auto=big||type==='car',bike=type==='bike'||small;
 if(auto||bike){
  if(auto)car(b,big);else cycle(b,small);
  const d=auto?.427:small?.303:.587;
  for(let i of [-1,1])for(let j of auto?[1,-1]:[0]){
    const o=new Batch();
    o.shape('ring',rubber,0,0,0,d,d,auto?1.816:.75);
    if(auto)o.orb(rubber,0,0,0,d*.89,d*.89,.16);
    for(let a=0;a<Math.PI-.02;a+=Math.PI/6)o.box(chrome,0,0,j*.075,d*(auto?.596:.899),.014,.015,0,0,a);
    o.orb(chrome,0,0,0,d*.28,d*.28,.23);
    wheels.push(mesh(o,(auto?.683:.469)*i,d*.51,j*.401,g))
  }
 }else if(type==='ranger'){
  ranger(b);
  for(let i of [-1,1]){
    let leg=new Batch();leg.box(0x4b493c,0,-.268,0,.174,.578,.182);
    leg.orb(rubber,.057,-.581,0,.31,.165,.192);
    legs.push(mesh(leg,-.1,.684,.119*i,g))
  }
 }else if(type==='bin'){
   b.box(pine,0,.453,0,.691,.788,.618).box(0x194845,0,.863,0,.805,.095,.684);
   for(let i of [-1,1])b.orb(rubber,0,.086,.241*i,.201,.179,.102);
   b.box(ivory,0,.536,.319,.37,.141,.02)
 }else if(type==='ball'){
   b.orb(0xd2e840,0,0,0,.633);
   for(let a of [-1,1])b.shape('ring',0xfff9de,a*.138,0,0,.586,.58,.61,0,Math.PI/2);
 }else if(type==='water'){
   for(let j=0;j<42;j++){
    const f=j/42,h=.069+Math.sin(f*Math.PI)*.68;
    b.orb(j%5?0x5ac8f3:0xd7fbff,.048*Math.sin(j*2.1)*f,h,f-.5,.04+.071*f,.05+.061*f,.034+.013*f);
   }
 }else if(type==='acorn'){
  b.orb(0xcf6829,0,0,0,.298,.406,.295).orb(0x733e18,0,.104,0,.344,.149,.34).pole(pine,0,.212,0,.041,.123)
 }else if(type===0){
  b.orb(berry,0,0,0,.406).shape('ring',ivory,0,0,0,.411,.411,.79,1.57,0,.304);
  b.orb(gold,0,.154,.062,.124);
 }else if(type===1){
  b.box(ivory,0,0,0,.417,.128,.113);
  for(let i of [-1,1])for(let h of [-1,1])b.orb(ivory,i*.19,h*.074,0,.149);
 }else{
  b.orb(gold,0,0,0,.415,.332,.277).orb(gold,.107,.159,0,.24);
  b.orb(0xec6b22,.227,.156,0,.156,.07,.131);
  for(let i of [-1,1])b.orb(navy,.152,.188,.096*i,.037);
 }
 const body=mesh(b,0,0,0,g);
 g.spin=(x,t)=>{
   wheels.forEach(o=>o.rotation.z=-x*(auto?4.68:3.43));
   legs.forEach((o,i)=>o.rotation.z=.88*Math.sin(t*11+i*Math.PI));
   if(type==='ball'){body.rotation.z=-x*3.15;body.position.y=.31+.383*Math.abs(Math.sin(x*2.11))}
 };
 return g;
}
export function crossing(l,parent){
 const g=prop(l.type),water=l.type==='water',shadow=shade(parent,0,-l.row,l.width*2.73,l.depth*2.8,water?.18:.56,.032);
 parent.add(g);let drops;
 if(water){
   let b=new Batch();for(let j=0;j<32;j++)b.orb(j%2?0x9cdeff:0xe0ffff,.37*Math.cos(2.4*j),.093+(j%7)*.057,.203*Math.sin(j*1.74),.069,.154,.068);
   drops=mesh(b,0,0,0,parent)
 }
 return t=>{
   let a=laneAt(l,t),x=a.x;
   g.position.set(x,.026,-l.row);g.rotation.y=a.dir>0?0:Math.PI;g.spin(a.dir*x,t);
   shadow.position.x=x;
   if(water){
     const end=-3.71*Math.sign(l.speed),length=x-end;
     g.rotation.y=length>=0?Math.PI*.5:-Math.PI*.5;
     g.position.x=(x+end)*.5;g.scale.z=Math.max(.01,Math.abs(length));g.scale.y=.45+Math.abs(length)*.093;
     drops.position.set(x,0,-l.row);drops.rotation.y=.3*Math.sin(t*19);
     g.visible=drops.visible=shadow.visible=a.active;
   }
   if(l.type==='bin')g.rotation.z=.128*Math.sin(t*8.9);
   if(l.type==='ranger')g.position.y+=.062*Math.abs(Math.sin(t*11));
 }
}
export function sleeper(parent){
 const b=new Batch();
 b.orb(0x963c27,0,0,0,1.24,.26,.826);
 b.orb(0xd2976a,.376,.124,.082,.54,.26,.553);
 b.orb(0x337f83,-.083,.15,0,.953,.53,.741);
 for(let i=0;i<5;i++)b.orb(i===4?gold:0x479b99,-.423+i*.151,.161,0,.163,.47+.054*Math.sin(i),.741);
 const blanket=mesh(b,0,0,0,parent);
 return (x,z,t,awake=0)=>{
   blanket.position.set(x+awake*.121,.201+.041*Math.abs(Math.sin(t*8))*awake,z);
   blanket.scale.y=1+.053*Math.sin(t*2.3)+.19*awake;blanket.rotation.z=.047*awake
 }
}
export function pat(parent){
 let b=new Batch();
 b.bar(0xf0b187,[.086,.07,0],[.617,.777,-.129],.205);
 b.orb(0xf0b187,.102,.094,-.005,.232,.229,.213);
 b.orb(0x357370,.439,.494,-.072,.361,.227,.354,0,0,-.658);
 b.bar(0x428585,[.415,.456,-.068],[1.619,1.802,-.32],.333);
 b.orb(0xe9a477,0,.04,0,.421,.143,.318,0,0,.21);
 for(let j=0;j<4;j++){
   let z=(j-1.5)*.069;
   b.bar(0xf4b68b,[-.076,.037,z],[-.292,-.042,z],.069);
   b.orb(0xefac87,-.284,-.044,z,.084,.082,.075);
 }
 b.orb(0xf4b58a,.038,.008,.145,.213,.103,.123);
 return mesh(b,0,0,0,parent);
}
