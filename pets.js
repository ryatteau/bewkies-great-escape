import * as T from './vendor/three.module.min.js';
import {performanceFor,clamp,ease} from './roster.js';

const vertex=`
attribute vec4 pigment;
attribute float part;
uniform mat3 headR;
uniform vec3 head,eyeA,eyeB;
uniform float brow,blink,breath,fold,tail,bow,reach,stride,tip,kind;
uniform vec2 lifts;
varying vec3 N,P,C,modelPt;
varying float shade,id,strand,blinkVal;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){
 vec3 p=position,n=normal;
 id=mod(part,10.);strand=step(9.5,part);
 blinkVal=blink;
 C=pigment.rgb;
 shade=pigment.a;
 modelPt=p;
 if(id==3.){
   float t=smoothstep(.42,1.34,-p.z);
   p.x+=tail*t*.66; p.y+=t*(.06+.17*abs(tail));p.z+=t*tail*tail*.18;
   n.xz=rot(tail*t)*n.xz;
 }else if(id>0.5){
   if(id==2.){
     float e=fold*smoothstep(brow-.01,brow+.18,p.y+step(2.5,kind)*.16);
     float signx=sign(p.x);
     vec2 center=vec2(.112*signx,brow);
     p.xy=rot(e*signx)*(p.xy-center)+center;
     n.xy=rot(e*signx)*n.xy;
     p.z+=e*.09;
   }
   if(id==4.||id==5.){
     vec3 e=p.x<0.?eyeA:eyeB;
     p.y=mix(p.y,e.y-.002,blink*.985);
     p.z-=blink*.004;
   }
   p=head+headR*(p-head); n=headR*n;
   p.y+=breath*.004;
   p.y-=bow*.234;p.z+=bow*.076;
 }else{
   float chest=smoothstep(-.39,.16,p.z);
   float lungs=smoothstep(.16,.43,p.y)*(.45+.55*chest);
   p.x*=1.+.014*breath*lungs;
   p.y+=.006*breath*lungs;
   float front=smoothstep(-.055,.108,p.z);
   float limb=(1.-smoothstep(.09,.504,p.y));
   float L=step(p.x,0.);
   float raise=mix(lifts.y,lifts.x,L);
   float wave=front*limb;
   p.y+=raise*wave;
   p.z+=(mix(-stride,stride,L)+reach*(kind>1.5?L:1.-L))*wave;
   p.y+=.64*mix(lifts.x,lifts.y,L)*(1.-front)*limb*step(kind,.5);
   p.z-=mix(-stride,stride,L)*(1.-front)*limb*.59;
   float shoulder=smoothstep(.075,.453,p.y)*chest;
   p.y-=bow*.221*shoulder;
   p.z+=bow*(.078*shoulder+.126*front*(1.-smoothstep(.02,.245,p.y)));
 }
 vec4 q=modelViewMatrix*vec4(p,1.);
 P=q.xyz;
 N=normalize(normalMatrix*n);
 gl_Position=projectionMatrix*q;
}`;
const fragment=`
varying vec3 N,P,C,modelPt;
varying float shade,id,strand,blinkVal;
uniform float kind;
uniform vec3 eyeA,eyeB;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
 vec3 n=normalize(N);if(n.z<-.02)n=-n;
 vec3 sun=normalize(vec3(-.63,.82,.47));
 vec3 rim=normalize(vec3(-.88,.53,-.52));
 float edge=pow(max(0.,1.-abs(n.z)),3.);
 float key=dot(n,sun);
 float back=max(dot(n,rim),0.);
 vec3 p=modelPt*645.;
 float dust=hash(floor(vec2(p.x+.27*p.z,p.y+.67*p.z)));
 float grain=dust-.49;
 vec3 diffuse=vec3(.685,.7,.748)+max(key+.16,0.)*vec3(.358,.305,.211)+back*vec3(.25,.18,.124);
 vec3 value=C*diffuse*(.44+.56*shade);
 value+=edge*vec3(.066,.073,.086)*shade;
 value+=pow(back,3.)*vec3(.45,.321,.143)*(.55+.45*dust);
 value+=.025*pow(max(0.,dot(n,normalize(sun+vec3(0,0,1)))),9.);
 value*=1.+grain*.142;
 if(id==4.){
    float hi=dot(n,normalize(vec3(-.265,.31,.922)));
    float fill=dot(n,normalize(vec3(.32,.155,.944)));
    value=C*(1.04+.29*n.y)+vec3(.04,.058,.07)*smoothstep(-.15,.47,n.y);
    if(kind>2.5){
       float blue=smoothstep(.012,.068,C.b-C.r);
       value+=vec3(.054,.114,.132)*blue;
       vec3 center=modelPt.x<0.?eyeA:eyeB;
       vec2 uv=(modelPt.xy-center.xy+vec2(.0,.001))/vec2(modelPt.x<0.?.0138:.0175,.015);
       float pupil=1.-smoothstep(.306,.487,length(uv));
       value=mix(value,vec3(.028,.043,.046),pupil*.87);
       value+=vec3(.79,.83,.88)*(1.-smoothstep(.066,.207,length(uv-vec2(-.243,.231))));
    }
    value+=vec3(.97,.94,.833)*smoothstep(.989,.996,hi)+vec3(.6,.67,.75)*smoothstep(.995,.999,fill);
    value+=vec3(.065,.056,.029)*pow(max(hi,0.),24.);
    value=mix(value,vec3(.058,.034,.026),blinkVal);
 }else if(id==6.){
    value+=.128*pow(max(0.,dot(n,normalize(sun+vec3(0,0,1)))),13.)+.032*grain;
 }
 if(id==7. && kind>.5)value=mix(C,vec3(.99,.956,.858),.72);
 if(strand>.5){
    value=C*vec3(1.,.958,.926)*(.858+grain*.24)+vec3(.06,.052,.02)*back;
    value*=.892+.215*max(0.,key);
 }
 value*=mix(.61,1.,smoothstep(.0,.067,modelPt.y));
 gl_FragColor=vec4(value,strand>.5?.338:1.);
}`;
const u=value=>({value});
export async function buildPet(entry,index){
 const response=await fetch('./assets/'+entry.asset);
 if(!response.ok)throw new Error(entry.name+' model missing');
 const buf=await response.arrayBuffer(),meta=JSON.parse(new TextDecoder().decode(buf.slice(0,2048))),m=meta.count+meta.lines;
 if(buf.byteLength!==2048+16*m+meta.idx*4||meta.id!==entry.id)throw Error('Bad asset '+entry.asset);
 let g=new T.BufferGeometry(),P=new Float32Array(m*3),A=new Int8Array(m*3),K=new Uint8Array(m*4),M=new Uint8Array(m);
 let xy=new Int16Array(buf,2048,8*m),bytes=new Uint8Array(buf,2048,m*16);
 for(let i=0;i<m;i++){
   for(let k=0;k<3;k++){P[i*3+k]=xy[i*8+k]/15500;A[i*3+k]=bytes[i*16+6+k];K[i*4+k]=bytes[i*16+10+k]}
   M[i]=bytes[i*16+9];K[4*i+3]=bytes[i*16+13];
 }
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(A,3,true));
 g.setAttribute('part',new T.BufferAttribute(M,1));g.setAttribute('pigment',new T.BufferAttribute(K,4,true));
 g.setIndex(new T.BufferAttribute(new Uint32Array(buf,2048+16*m,meta.idx),1));
 const uniforms={headR:u(new T.Matrix3()),head:u(new T.Vector3(...meta.head)),eyeA:u(new T.Vector3(...meta.eyes[0])),eyeB:u(new T.Vector3(...meta.eyes[1])),brow:u(entry.ears),lifts:u(new T.Vector2()),kind:u(index)};
 for(let x of ['blink','breath','fold','tail','bow','reach','stride','tip'])uniforms[x]=u(0);
 const base={uniforms,vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,toneMapped:false};
 const skin=new T.Mesh(g,new T.ShaderMaterial(base));
 const hairGeo=new T.BufferGeometry();
 for(const n in g.attributes)hairGeo.setAttribute(n,g.attributes[n]);
 hairGeo.setDrawRange(meta.count,meta.lines);
 const strands=new T.LineSegments(hairGeo,new T.ShaderMaterial({...base,transparent:true,depthWrite:false}));
 skin.frustumCulled=strands.frustumCulled=false;
 const actor=new T.Group();actor.add(skin,strands);
 const mat=new T.Matrix4(),rot=new T.Euler(0,0,0,'YXZ');
 function pose(r){
   mat.makeRotationFromEuler(rot.set(r.nod,r.turn,r.tilt,'YXZ'));
   uniforms.headR.value.setFromMatrix4(mat);
   uniforms.fold.value=r.ear;
   for(let k of ['blink','breath','tail','bow','reach','stride'])uniforms[k].value=r[k];
   uniforms.lifts.value.set(r.frontL,r.frontR);
 }
 pose(performanceFor(entry,0,-1,true));
 return {entry,meta,actor,pose,skin,strands};
}
export function makeStage(){
 // Planks cut from one disk with growth rings, individual seams, bevel and rolled brass bands.
 const g=new T.Group();
 const top=new T.ShaderMaterial({vertexShader:`
 varying vec3 p;
 void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec3 p;
 float rand(vec2 st){return fract(sin(dot(st,vec2(14.47,47.33)))*12564.314);}
 float noise(vec2 q){vec2 a=floor(q),b=fract(q);b=b*b*(3.-2.*b);return mix(mix(rand(a),rand(a+vec2(1,0)),b.x),mix(rand(a+vec2(0,1)),rand(a+vec2(1)),b.x),b.y);}
 void main(){
 vec2 q=mat2(.96,.28,-.28,.96)*p.xz;
 float board=floor((q.y+.038)*4.62);
 float seam=abs(fract((q.y+.038)*4.62)-.5);
 vec2 z=vec2(q.x,q.y+board*1.52);
 float swirl=noise(z*vec2(2.,6.))*.024;
 float wide=noise(vec2(q.x*1.6,19.*(z.y+swirl)));
 float grain=noise(vec2(q.x*6.,117.*(z.y+swirl)))+.5*noise(z*vec2(26.,248.));
 vec3 wood=mix(vec3(.48,.235,.115),vec3(.962,.715,.408),.18+.25*rand(vec2(board,2))+.16*grain+.38*wide);
 float span=.52*fwidth(q.y)*4.62;
 wood*=1.-.45*smoothstep(.471-span,.501+span,seam);
 wood*=1.-.18*smoothstep(.952,.972,length(q));
 if(p.y<-.0002){
    wood=mix(vec3(.34,.166,.087),vec3(.68,.384,.168),.27+.31*noise(vec2(q.x*8.,p.y*275.))+.138*sin(190.*p.y)+.088*grain);
    wood*=1.-.15*smoothstep(.491,.5,seam);
 }
 gl_FragColor=vec4(wood*(1.-.09*q.x),1.);
 }`});
 const disc=new T.Mesh(new T.CylinderGeometry(.965,.963,.102,144),top);disc.geometry.translate(0,-.051,0);g.add(disc);
 for(let [h,r,rad,col] of [[-.011,.957,.014,0xe6ad66],[-.065,.963,.004,0xf4bc60],[-.099,.959,.013,0x673514]]){
   let ring=new T.Mesh(new T.TorusGeometry(r,rad,8,144),new T.MeshStandardMaterial({color:col,roughness:.59}));
   ring.rotation.x=Math.PI/2;ring.position.y=h;g.add(ring);
 }
 return g;
}
let shadeTex;
export function shadow(scaleX,scaleZ,amount){
 if(!shadeTex){
  let c=document.createElement('canvas');c.width=c.height=128;let x=c.getContext('2d'),gr=x.createRadialGradient(64,64,0,64,64,64);
  for(const [p,a] of [[0,1],[.441,.78],[.77,.235],[1,0]])gr.addColorStop(p,'rgba(22,13,8,'+a+')');
  x.fillStyle=gr;x.fillRect(0,0,128,128);shadeTex=new T.CanvasTexture(c);shadeTex.colorSpace=T.SRGBColorSpace;
 }
 const s=new T.Mesh(new T.PlaneGeometry(scaleX,scaleZ),new T.MeshBasicMaterial({map:shadeTex,transparent:true,opacity:amount,depthWrite:false}));
 s.rotation.x=-Math.PI/2;s.renderOrder=-5;return s;
}
export function contacts(pet){
 const g=new T.Group();let under=shadow(.91,1.61,.47);
 under.position.set(.036,.001,-.03);g.add(under);
 if(pet.entry.id==='pup'){under.scale.y=.82;let hip=shadow(.62,.59,.74);hip.position.set(0,.003,-.165);g.add(hip)}
 const cast=shadow(.84,1.4,.26);cast.position.set(.187,.0018,.023);g.add(cast);
 const paws=pet.meta.paws.map(([x,y,z])=>{let s=shadow(.231,.315,.85);s.position.set(x,.003,z);g.add(s);return s});
 pet.actor.add(g);
 pet.contact=(r)=>{paws.forEach((s,j)=>{
 const [x,y,z]=pet.meta.paws[j];let front=z>.10;
 let lift=front?(x<0?r.frontL:r.frontR):0;
 s.position.z=z+(front?(.13*r.bow+(lift>0?r.reach:0)+(x<0?1:-1)*r.stride):0);
 s.material.opacity=.85*(1-clamp(5*lift,0,.81));
 })};
 return g;
}
