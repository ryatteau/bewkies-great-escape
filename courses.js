// Positive rows lead away from the camera. One tile is one unit in the scene.
export const directions={up:[0,1],left:[-1,0],down:[0,-1],right:[1,0]};
export const types={
 water:{width:.41,depth:.22,cue:'Sprinkler',sound:'splash'},
 bike:{width:.58,depth:.19,cue:'Bicycle',sound:'bell'},
 scooter:{width:.51,depth:.19,cue:'Scooter',sound:'wheel'},
 bin:{width:.37,depth:.32,cue:'Bin',sound:'rumble'},
 ball:{width:.31,depth:.29,cue:'Tennis ball',sound:'throw'},
 car:{width:.96,depth:.31,cue:'Car',sound:'engine'},
 van:{width:1.06,depth:.33,cue:'Van',sound:'engine'},
 ranger:{width:.39,depth:.22,cue:'Catcher',sound:'whistle'}
};
function lane(row,type,speed,offset=0,gap=12){
 return {row,type,speed,offset,gap,...types[type]};
}
function course(name,landmark,finish,color,lanes,blocks,toys,pass,theme,trail){
 const danger=lanes.map(a=>a.row);
 const safe=Array.from({length:finish+1},(_,r)=>r).filter(r=>!danger.includes(r));
 const checks=safe.filter(r=>r===0||danger.includes(r-1));
 // Every marker is on a safe lawn. Obstacles are on safe strips only.
 return {name,landmark,finish,color,lanes,blocks,toys,pass,theme,safe,checks,trail};
}
export const courses=[
 course('The Great Breakout','Brick ranch',10,'#26775d',[
  lane(2,'water',2.32,1),lane(5,'bike',-2.92,2.28),lane(8,'water',-2.58,3.55)],
  [[-3,4],[-2,4],[2,4],[3,4],[-1,7],[0,7],[3,7]],
  [[0,1],[2,3],[-2,9]],[2,3,6],'yard',5),
 course('Suburban Chaos','Tire swing bungalow',12,'#327ba2',[
  lane(2,'bike',2.68),lane(3,'scooter',-3.76,2.3),lane(6,'bike',-2.97,4),
  lane(8,'scooter',4.02,3),lane(9,'bike',2.67,1.74)],
  [[0,4],[1,4],[-3,5],[3,5],[1,7],[-2,7],[-1,10],[0,10]],[[2,1],[-3,7],[2,10]],[-3,4,7],'post',2),
 course('Cat Alley','Blue cottage',13,'#a46137',[
  lane(2,'bin',-3.14,.12),lane(4,'bin',3.2,2),lane(7,'scooter',-3.3,2),
  lane(9,'bin',3.5,1.15),lane(10,'bike',-2.88,3)],
  [[-3,3],[-2,3],[0,3],[1,3],[3,3],[-3,6],[-1,6],[0,6],[1,6],[2,6],[-2,8],[1,8],[0,11]],
  [[2,3],[-2,6],[-1,11]],[-1,5,8],'alley',4),
 course('The Dog Park','Dogwood Field',12,'#287651',[
  lane(2,'ball',3.24,1),lane(3,'ball',-3.68,2.42),lane(5,'ball',4.1),
  lane(7,'ball',-3.75,2.27),lane(8,'ball',3.51,2),lane(10,'ball',-4.02,1.5)],
  [[-2,4],[2,4],[-1,6],[0,6],[3,6],[1,9]],[[3,4],[-3,6],[2,9]],[-3,4,6],'park',2),
 course('Main Street','Buttercup Bakery',14,'#a34c35',[
  lane(2,'car',3.56,1.3),lane(3,'van',-3.22,.36),lane(5,'car',-3.97,2.3),lane(6,'car',3.23,2.62),
  lane(9,'bike',-3.48,0),lane(10,'car',3.67,1.1),lane(12,'van',-3.24,2)],
  [[0,4],[1,4],[-2,7],[-1,7],[3,8],[0,11],[-3,11]],[[2,4],[-3,8],[2,11]],[2,4,7],'town',5),
 course('The Dog Catcher','Hedges & red farmhouse',13,'#725d88',[
  lane(2,'ranger',2.98,2.2),lane(4,'bike',-3.4,.72),lane(5,'ranger',3.16,1.24),
  lane(7,'bin',-3.55,3),lane(9,'ranger',-3.51,1.07),lane(10,'scooter',4.08,.27)],
  [[-3,3],[0,3],[1,3],[-2,6],[-1,6],[2,6],[0,8],[2,8],[-1,11],[1,11]],
  [[-2,3],[3,6],[2,11]],[-2,3,8],'chase',4),
 course('Home Sweet Home','Sunset porch',14,'#bd6030',[
  lane(2,'water',-2.63,2),lane(3,'bike',3.15,1),lane(5,'scooter',-4.07,2),
  lane(7,'car',3.23,.52),lane(8,'van',-3.14,2.26),lane(10,'water',2.86,3.5),lane(11,'bike',-3.27,3)],
  [[-3,4],[1,4],[0,4],[-2,6],[2,6],[0,9],[1,9],[-3,12],[3,12]],
  [[2,4],[-1,9],[1,12]],[-1,4,6],'home',7)
];
export const N=courses.length;
export const valid=(c,x,r,open=false)=>Math.abs(x)<=3&&r>=0&&r<=c.finish&&
 (r!==c.finish||x===0)&&!c.blocks.some(([a,b])=>a===x&&b===r&&!(open&&x===c.pass[0]&&r===c.pass[1]+1));
export function seedRandom(seed){
 let a=seed|0;
 return ()=>{a=(Math.imul(1664525,a)+1013904223)>>>0;return a/4294967296};
}
export const captions={
 bewkie:'Dash up to two spaces in the direction you face.',
 kiki:'See when the next lane opens for a safe crossing.',
 chester:'Roll an acorn to draw a pursuer away for two seconds.',
 pup:'Sniff out a hidden path through the garden.'
};
export function laneAt(l,time){
 // A lane wraps outside the playable rectangle. No collision is swept across a wrap.
 const s=Math.abs(l.speed),dir=Math.sign(l.speed),a=time+l.offset;
 if(l.type==='water'){
  const reach=4.45,travel=2*reach/s,rest=1.58,half=travel+rest;
  const part=Math.floor(a/half),u=a%half,d=dir*(part%2?-1:1);
  return {x:d*(-reach+s*Math.min(travel,u)),dir:d,active:u<travel,wait:Math.max(0,half-u),cycle:part};
 }
 const delay=({bin:1.6,ranger:1.3,ball:.77})[l.type]||0,period=l.gap/s+delay;
 const u=a%period,cycle=Math.floor(a/period),v=Math.max(0,u-delay),sign=l.type==='ranger'&&cycle%2?-dir:dir;
 return {x:sign*(v*s-l.gap/2),dir:sign,active:u>=delay,wait:Math.max(0,delay-u),cycle};
}
