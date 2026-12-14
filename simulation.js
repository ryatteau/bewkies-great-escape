import {courses,valid,directions,laneAt,N} from './courses.js';
import {clamp,ease} from './roster.js';
export const DT=1/120,STEP=28*DT,PROTECTION=1.5;
export const face={up:Math.PI,left:-Math.PI/2,right:Math.PI/2,down:0};
export const mod=(x,n)=>((x%n)+n)%n;

// Relative swept boxes. Only the contact patches count. Resolve both axes on the same time interval.
export function swept(x0,y0,x1,y1,w,h){
 let lo=0,hi=1;
 for(const [a,b,r] of [[x0,x1,w],[y0,y1,h]]){
  if(Math.abs(b-a)<1e-9){if(Math.abs(a)>r)return false;continue}
  let i=(-r-a)/(b-a),j=(r-a)/(b-a);
  lo=Math.max(lo,Math.min(i,j));hi=Math.min(hi,Math.max(i,j));
 }
 return lo<=hi;
}
export function contact(l,t0,t1,x,r,u,v){
 if(Math.min(r,v)>l.row+.54||Math.max(r,v)<l.row-.54)return false;
 const a=laneAt(l,t0),b=laneAt(l,t1);
 if(!a.active&&!b.active||a.cycle!==b.cycle)return false;
 return swept(x-a.x,r-l.row,u-b.x,v-l.row,l.width+.176,l.depth+.17);
}
export function opening(l,time,x,scale=1){
 // Find a continuous gap with time for both the entry and departure steps.
 for(let j=0;j<=140;j++){
  const wait=j*.05;
  let ok=true;
  for(let z=0;z<=12;z++){
    const obj=laneAt(l,time+(wait+z*.05)*scale);
    if(obj.active&&Math.abs(obj.x-x)<l.width+.23){ok=false;break}
  }
  if(ok)return wait;
 }
 return null;
}
export class Run{
 constructor(level,id,relaxed=false,emit=()=>{},huffed=false){
  this.level=level;this.c=courses[level];this.id=id;this.emit=emit;
  this.relaxed=relaxed;this.huffed=huffed;
  this.status='ready';this.lives=3;this.misses=0;this.clock=0;this.time=0;this.acc=0;this.age=0;
  this.x=0;this.r=0;this.last=[0,0];this.best=0;this.heading='up';this.yaw=face.up;
  this.toys=new Set();this.charge=true;this.lastCharge=0;this.move=null;this.buffer=null;
  this.hint='';this.until=0;this.shield=0;this.path=[];this.tracker=null;this.launched=false;
  this.lure=null;this.scout=null;this.passage=false;this.react=null;this.flash=-9;this.beat=-9;
  this.family=null;this.lastWarn={};this.stepN=0;this.distance=0;this.entry=0;
 }
 get speed(){return this.relaxed?.62:1}
 get alive(){return this.status==='ready'||this.status==='play'}
 get ribbons(){return 1+(this.toys.size===3?2:0)+(!this.misses?4:0)}
 get safe(){return this.c.safe.includes(this.r)&&!this.move}
 say(text,d=1.6){this.hint=text;this.until=this.time+d}
 event(type,details={}){this.emit(type,details,this.time)}
 phase(v){this.status=v;this.age=0;this.buffer=null}
 interact(dir){
  if(!this.alive||!directions[dir])return false;
  if(this.move){if(!this.buffer)this.buffer=dir;return true}
  return this.begin(dir,false);
 }
 begin(dir,dash){
  let [dx,dr]=directions[dir],c=this.c;
  this.heading=dir;
  let [gx,gr,exit]=c.pass;
  const tunnel=this.passage&&this.x===gx&&gr===this.r&&dir==='up';
  let n=tunnel?exit-gr:0;
  if(!tunnel)for(let i=1;i<=(dash?2:1);i++){
    if(!valid(c,this.x+dx*i,this.r+dr*i))break;
    n=i;
  }
  if(!n){this.say(this.r===c.finish-1&&dir==='up'?'Line up with the gate':'Try another direction',.84);return false}
  if(this.status==='ready')this.phase('play');
  this.move={x:this.x,r:this.r,dx,dr,n,dash,tunnel,dir,dur:tunnel?.23*n:dash?.158*n:STEP,age:0,progress:0,start:this.yaw};
  if(tunnel)this.event('shortcut');
  return true;
 }
 special(){
  if(!this.charge||!this.alive||this.move)return false;
  if(this.id==='bewkie'){
    if(!this.begin(this.heading,true))return false;
    this.say('Zoomies!',.6);
  }else if(this.id==='kiki'){
    const lane=this.c.lanes.find(l=>l.row>this.r);
    if(!lane){this.say('No more crossings ahead');return false}
    this.scout={row:lane.row,until:this.time+7};
    this.say('Watch for the green paw',1.5);
  }else if(this.id==='chester'){
    if(this.r>=this.c.finish-1||this.lure?.until>this.time){this.say('No one to distract here');return false}
    if(this.status==='ready')this.phase('play');
    this.lure={x:this.x,r:this.r,target:this.x>0?-3.1:3.1,start:this.time,until:this.time+2};
    this.say('Follow the acorn!',1.25);
    if(!this.tracker)this.callChase(true);
  }else{
    if(this.r>this.c.pass[1]||this.passage){this.say(this.passage?'Follow the golden pawprints':'The garden path is behind you');return false}
    this.passage=true;this.say('Follow the golden pawprints',2.5);
  }
  this.charge=false;this.flash=this.time;this.event('special',{pet:this.id});return true;
 }
 forecast(){
   if(!this.scout||this.scout.until<=this.time||this.r>=this.scout.row)return null;
   const l=this.c.lanes.find(a=>a.row===this.scout.row);
   return {r:l.row,x:Math.round(this.x),wait:opening(l,this.clock,Math.round(this.x),this.speed)};
 }
 callChase(decoy=false){
   if(this.id==='pup'||this.tracker)return;
   const useDog=['post','chase'].includes(this.c.theme);
   this.launched=true;
   this.tracker={x:this.x,r:Math.max(0,this.r-1.5),mode:decoy?'follow':'warn',age:0,yaw:Math.PI,
    dog:useDog,skid:0,dist:0,delay:1.08};
   if(!decoy){
     this.event(useDog?'bark':'rustle');
     this.say(useDog?'Draco is on your trail!':'Here comes the pack!',1.75);
   }
 }
 track(dt,oldX,oldR){
   const d=this.tracker;
   if(!d)return;
   d.age+=dt;
   if(d.mode==='warn'&&d.age<1.24)return;
   if(d.mode==='warn'){d.mode='follow';d.age=0}
   const before=[d.x,d.r],lure=this.lure?.until>this.time;
   const aim=this.path.find(v=>v[0]>=this.time-d.delay)||[0,this.x,this.r];
   const tx=lure?this.lure.target:aim[1],tr=lure?this.lure.r:aim[2];
   const vx=tx-d.x,vr=tr-d.r,dist=Math.hypot(vx,vr);
   if(d.mode==='skid'){
    const coast=Math.max(0,1-d.age/.5)*dt*3.9;
    d.x=clamp(d.x+coast*Math.sin(d.yaw),-3.3,3.3);d.r+=coast*-Math.cos(d.yaw);
    if(d.age>1.04){d.mode='follow';d.age=0;d.delay=.92}
   }else{
    if(dist>.05){
     d.yaw=Math.atan2(vx,-vr);
     const step=Math.min(1,dt*(lure?4.8:2.65)*this.speed/dist);
     d.x+=vx*step;d.r+=vr*step;
    }
    if(lure||Math.abs(this.x-d.x)>.78&&Math.abs(this.r-d.r)<.73){
     if(!lure||dist<.55){d.mode='skid';d.age=0;this.event('skid')}
    }
   }
   d.dist+=Math.hypot(d.x-before[0],d.r-before[1]);
   if(this.safe||this.c.safe.includes(Math.round(this.r))||lure||d.mode!=='follow'||d.age<.5||this.shield>0||this.move?.tunnel)return;
   if(swept(oldX-before[0],oldR-before[1],this.x-d.x,this.r-d.r,.31,.34))this.catch('trail');
 }
 catch(reason){
  if(!this.alive||this.shield>0||this.move?.tunnel||this.safe)return;
  this.misses++;if(!this.relaxed)this.lives--;
  this.move=null;this.tracker=null;this.path=[];this.launched=false;
  this.phase('recover');this.event('oops',{reason});this.scout=this.lure=null;
  this.tantrum=this.misses>=2&&!this.huffed&&this.id==='bewkie';
  if(this.tantrum){this.huffed=true;this.event('huff')}
 }
 recover(){
   [this.x,this.r]=this.last;this.yaw=Math.PI;this.heading='up';this.shield=PROTECTION;
   this.hint='';this.phase(this.lives<=0?'retry':'play');
   if(this.alive)this.say('Safe again',.85);
 }
 pickup(){
  this.c.toys.forEach(([x,r],j)=>{
   if(this.toys.has(j)||Math.abs(x-this.x)>.24||Math.abs(r-this.r)>.24)return;
   this.toys.add(j);this.beat=this.time;this.event('squeak');this.react={t:this.time,x,r};
  });
 }
 arrive(){
  const c=this.c;
  if(this.r>this.best)this.best=this.r;
  if(c.checks.includes(this.r)&&this.r>=this.last[1])this.last=[this.x,this.r];
  if(c.checks.includes(this.r)&&this.r>this.lastCharge){
   this.charge=true;this.lastCharge=this.r;this.event('save');this.flash=this.time;
  }
  if(this.r===c.finish){
   this.phase('finished');this.event('gate');return;
  }
  if(this.r===c.finish-1&&!this.gate){this.gate=this.time;this.event('squeak');this.react={t:this.time}}
  if(!this.launched&&this.r>=c.trail-1&&['post','park','chase'].includes(c.theme))this.callChase();
  if(!this.family&&this.r>=({alley:5,town:7,chase:6,park:4,home:12}[c.theme]??999)){
   this.family={at:this.time,kind:c.theme,r:this.r,x:this.x};this.event('family',{theme:c.theme});
   if(c.theme==='chase'&&this.id!=='pup')this.lure={x:this.x,r:this.r,target:this.x>0?-3:3,start:this.time,until:this.time+2};
  }
 }
 tick(){
  this.time+=DT;this.age+=DT;
  if(this.status==='recover'){
    if(this.age>(this.tantrum?1.45:.53))this.recover();
    return;
  }
  if(!this.alive)return;
  this.shield=Math.max(0,this.shield-DT);
  const prev=this.clock;
  this.clock+=DT*this.speed;
  if(!this.move&&this.buffer){const b=this.buffer;this.buffer=null;this.interact(b)}
  let a=this.x,b=this.r,m=this.move;
  if(m){
    m.age+=DT;
    const q=clamp(m.age/m.dur),f=.59*q+.41*ease(0,1,q);
    this.distance+=(f-m.progress)*m.n;
    m.progress=f;
    this.x=m.x+m.dx*f*m.n;this.r=m.r+m.dr*f*m.n;
    this.yaw=m.start+(mod(face[m.dir]-m.start+Math.PI,2*Math.PI)-Math.PI)*ease(0,.46,q);
    if(!m.stepped&&q>.43){m.stepped=true;this.event('paw')}
  }
  for(const l of this.c.lanes){
   if(Math.abs(l.row-this.r)>3.3)continue;
   const obj=laneAt(l,this.clock);
   if(this.lastWarn[l.row]!==obj.cycle&&Math.abs(obj.x)>3.4&&Math.abs(obj.x)<=5.62&&obj.dir*obj.x<0&&obj.wait<.46){
     this.lastWarn[l.row]=obj.cycle;this.event(l.sound);
   }
   if(!m?.tunnel&&this.shield<=0&&contact(l,prev,this.clock,a,b,this.x,this.r)){this.catch(l.type);return}
  }
  if(this.status!=='play')return;
  if(this.path.length===0||this.path.at(-1)[0]<=this.time-.05){
    this.path.push([this.time,this.x,this.r]);if(this.path.length>38)this.path.shift();
  }
  this.track(DT,a,b);
  if(!this.alive)return;
  this.pickup();
  if(m&&m.age+1e-9>=m.dur){
    this.x=m.x+m.dx*m.n;this.r=m.r+m.dr*m.n;this.move=null;this.heading=m.dir;this.stepN++;
    this.arrive();
  }
 }
 update(seconds){
   this.acc+=seconds;
   while(this.acc+1e-10>=DT){this.acc-=DT;this.tick()}
 }
 guidance(touch=false){
   const c=this.c,p=this.id;
   if(this.status==='recover')return this.tantrum?'Stamp, huff, squeal!':'Whoops!';
   if(this.hint&&this.until>this.time)return this.hint;
   if(this.r>=c.finish-1)return this.x===0?(this.level===N-1?'Up the porch steps!':'Through the gate!'):'Head for the middle';
   if(this.status==='ready'){
     if(this.level===0)return touch?'Swipe up to catch the ball':'Move up to catch the ball';
     return p==='pup'?'Catch up to Bewkie!':p==='bewkie'?'Find the gate':'Help Bewkie get home';
   }
   if(this.level===0){
     if(this.best<2)return 'Wait for a gap in the spray';
     if(this.best<5)return 'Watch for the bicycle';
     if(this.best<7)return 'Go around the hedge';
   }
   return '';
 }
}
