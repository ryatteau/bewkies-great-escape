// One entry per companion. Scale is relative to Bewkie. Angles are radians.
// head gives the natural counter-turn toward the viewer after the body's yaw.
export const crew = [
 {id:'bewkie', name:'Bewkie', role:'The runaway', ability:'Zoomies', color:'#ffb83d', asset:'bewkie.bin',
  line:'A burst of speed carries her across the street in a flash.', move:'bow', symbol:'bolt',
  stature:1, display:1, yaw:.75, head:-.48, tilt:-.065, ears:.76, pace:1.7, seed:2},
 {id:'kiki',name:'Kiki',role:'The lookout',ability:'Rooftop relay',color:'#61cbb5',asset:'kiki.bin',
  line:'She spots an opening from above and signals when it’s safe to cross.',move:'signal',symbol:'eye',
  stature:.82,display:.903,yaw:.82,head:-.63,tilt:.05,ears:.871,pace:1.95,seed:4},
 {id:'chester',name:'Chester',role:'The decoy',ability:'Paw pause',color:'#ff8956',asset:'chester.bin',
  line:'One tap sends an acorn rolling and draws the chase away.',move:'tap',symbol:'acorn',
  stature:.858,display:.92,yaw:.775,head:-.5,tilt:-.035,ears:.871,pace:1.76,seed:7},
 {id:'pup',name:'Draco',role:'The chaser',ability:'Shortcut sniff',color:'#92c8ef',asset:'pup.bin',
  line:'Two quick sniffs reveal a shortcut through a garden gate.',move:'sniff',symbol:'trail',
  stature:1.259,display:1.087,yaw:.48,head:-.088,tilt:.034,ears:.87,pace:1.5,seed:11}
];
export const FLOW={intro:3,slot:5,moveStart:1.1,moveDuration:2.95,crossing:4,hold:3,recipient:'Friends'};
export const GROUP=FLOW.intro+crew.length*FLOW.slot, END=GROUP+FLOW.crossing, DURATION=END+FLOW.hold;
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function ease(a,b,t){let u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
export const mix=(a,b,t)=>a+(b-a)*t;
export const bump=(t,a,b,c,d)=>ease(a,b,t)*(1-ease(c,d,t));
export const pulse=(t,center,w)=>Math.exp(-(((t-center)/w)**2));
export function performanceFor(p,time,t=-1,reduce=false){
 const T=reduce?0:time, active=t>=0&&!reduce;
 const r={turn:p.head+.048*Math.sin(T*.91+p.seed),nod:(p.move==='tap'||p.move==='signal'?-.19:-.102)+.024*Math.sin(T*1.45+.65),
  tilt:p.tilt+.025*Math.cos(T*1.4),breath:Math.sin(T*p.pace),ear:.025*Math.sin(T*3)+.108*pulse((T+p.seed)%4.82,3,.095),
  blink:reduce?0:pulse((T+.22*p.seed)%4.39,2.44,.072),tail:Math.sin(T*1.02+p.seed)*.16,bow:0,
  frontL:0,frontR:0,stride:0,travel:0,reach:0,acorn:0,gate:0};
 if(!active)return r;
 let v=bump(t,0,.36,2.65,2.95);
 if(p.move==='bow'){
   r.turn+=.59*bump(t,0,.28,.57,1.35);
   r.tilt+=.24*bump(t,.1,.36,.55,.98);
   r.bow=bump(t,.42,.96,1.24,1.59);
   r.nod+=r.bow*.29-.27*bump(t,0,.34,.5,.73);
   r.ear+=.23*bump(t,0,.26,.61,.94);
   let p1=bump(t,1.28,1.55,1.64,1.83),p2=bump(t,1.67,1.91,2.0,2.22);
   r.frontL=.123*p1;r.frontR=.115*p2;
   r.stride=.116*(p1-p2);r.travel=.23*ease(1.33,2.13,t)-.23*ease(2.22,2.94,t);
   r.nod+=.055*Math.sin(16*t)*bump(t,1.3,1.46,2.3,2.72);
   r.tilt-=.15*bump(t,2.1,2.41,2.61,2.94);
 }else if(p.move==='signal'){
   r.turn+=v*(.74*bump(t,0,.42,.63,1.27)-.29*bump(t,.8,1.19,1.65,2.38));
   r.tail+=.66*Math.sin((t-.22)*4.8)*v;
   r.frontR=.184*bump(t,1.15,1.68,2.04,2.49);
   r.reach=.159*bump(t,1.2,1.62,2.02,2.51);
   r.nod-=.14*bump(t,1.22,1.6,2,2.5);r.ear+=.119*Math.sin(t*8)*v;
 }else if(p.move==='tap'){
   r.acorn=v;
   r.nod+=.46*bump(t,.06,.46,1.53,1.97);
   r.turn+=.29*bump(t,.04,.48,1.29,2.03)-.32*bump(t,1.82,2.13,2.61,2.95);
   r.frontL=.149*bump(t,.44,.83,.95,1.29)+.07*pulse(t,1.49,.19);
   r.reach=.207*bump(t,.83,1.18,1.32,1.81);r.tilt+=.287*bump(t,1.78,2.25,2.57,2.92);
 }else{
   let sniff=pulse(t,.51,.158)+pulse(t,1.05,.165);
   r.nod+=.315*sniff+.12*bump(t,.16,.4,1.15,1.6);
   r.turn-=.62*bump(t,1.23,1.84,2.45,2.94);r.tilt-=.157*bump(t,1.36,1.9,2.29,2.87);
   r.gate=bump(t,1.45,2.29,2.8,3.3);r.ear+=.126*sniff;
 }
 return r;
}
