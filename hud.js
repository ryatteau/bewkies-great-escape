import {brush,screen} from './interface.js';
import {crew,clamp,ease} from './roster.js';
import {courses,laneAt} from './courses.js';
import {selectorPose} from './motion.js';
const ink='#102c40',cream='#fff9e7',gold='#ffbf37',jade='#146950',coral='#df6044',night='#102c40e8';
const labels=['Finish','All toys','Clean run'];
const tips=['Race to the garden gate','Loop around the tire swing','Try the gap by the bench','Follow the tennis balls','Turn at the striped awning','Look behind the picnic table','Find the brick porch'];
export function hud(canvas,world,hood,plates){
 const c=canvas.getContext('2d'),picker=screen(canvas,world,plates),{box,line,dot,label,icon,title}=brush(c);
 function draw(g,dt,ratio=1){
   const {s,run:r,page:p,progress:j}=g,w=g.w=canvas.width,h=g.h=canvas.height;
   const u=Math.max(ratio,Math.min(w/470,h/774,ratio*1.44)),W=w/u,mid=W*.5,phone=W<660;let H=h/u;
   let hit=[],menu=[];
   c.setTransform(1,0,0,1,0,0);c.lineJoin=c.lineCap='round';c.globalAlpha=1;
   const hitBox=(id,text,x,y,a,b,rad=22)=>hit.push({id,text,x:(x-a/2)*u,y:(y-b/2)*u,w:a*u,h:b*u,r:rad*u});
   const button=(id,text,x,y,a=220,b=49,col=cream,ic='',nav=true)=>{
     const lit=s.hover===id||nav&&menu.length===g.focus,down=s.held===id?3:0;
     if(nav)menu.push(id);
     hitBox(id,text,x,y,a,b);
     const fill=lit?gold:col,fg=fill===ink||fill===jade||fill===night?cream:ink;
     box(x,y+3,a,b,Math.min(b/2,23),ink,ink,2.5);
     box(x,y+down,a,b,Math.min(b/2,23),fill,lit?'#fff1ac':fg===ink?ink:cream,lit?3:2);
     if(ic)icon(ic,x+(a===b?0:17-a/2+6),y+down,b*.48,fg,3.25);
     if(!ic||a!==b)label(text,x+(ic?12:0),y+down+1,phone?18:21,fg,0,null,0,a-(ic?48:23));
   };
   const round=(id,name,x,y,ic)=>button(id,name,x,y,46,46,night,ic,false);
   const tag=(txt,x,y,fg=cream,bg=night,max=299,size=16)=>{
     let len=Math.min(max,txt.length*size*.55+28);box(x,y,len,32,16,bg);
     label(txt,x,y+1,size,fg,900,null,0,len-17)
   };
   function warnings(){
    if(hood.lift<.65)return;
    const project=(x,y,r)=>hood.project(x,y,r).map(v=>v/u);
    for(const l of r.c.lanes){
     let a=laneAt(l,r.clock),water=l.type==='water',cast=l.type==='ball',d=a.dir;
     let x=water&&!a.active?3.57*d:clamp(a.x+d*(l.width+.46),-3.69,3.69);
     const [sx,sy]=project(x,.14,l.row);
     if(sy>H-33||sy<70||l.row<r.r-1.3)continue;
     const outside=a.x*d<-3.34,signal=outside||!a.active;
     if((signal||water||l.type==='ranger')&&!(a.x*d>3.7&&a.active)){
      let left=clamp(sx,18,W-18),sz=signal?12:8;
      dot(left,sy,sz,signal?gold:ink,ink,2);icon(d<0?'prev':'next',left,sy,sz*1.25,signal?ink:cream,4);
      if(signal&&Math.abs(r.r-l.row)<3.8){
        const text=cast?'Throw':l.type==='ranger'?'Patrol':l.cue;
        tag(text,clamp(left+d*51,47,W-47),sy-11,cream,night,88,13)
      }
     }
     if((cast||l.type==='bin'||l.type==='ranger')&&signal){
       for(let i=-3;i<=3;i+=.5){
        const [x,y]=project(i,.064,l.row);dot(x,y,2.6,cast?'#ffe872':'#6c4637aa')
       }
     }
    }
    if(r.id==='pup'&&r.passage){
     let [x,start,end]=r.c.pass;
     for(let row=start;row<=end;row+=.52){
      const [X,Y]=project(x,.422,row);
      dot(X,Y,10,ink);icon('paw',X,Y,14,gold)
     }
    }
    const scout=r.forecast();
    if(scout){
      let [x,y]=project(scout.x,.51,scout.r);
      dot(x,y,23,scout.wait?ink:jade,cream,3);
      if(scout.wait)label(scout.wait.toFixed(1),x,y,20,gold);else icon('paw',x,y,24,cream)
    }
    let d=r.tracker;
    if(d){
      for(let i=1;i<4;i++){
       let [x,y]=project(d.x-Math.sin(d.yaw)*i*.3+(i%2)*.126,.14,d.r+Math.cos(d.yaw)*i*.3);
       icon('paw',x,y,15,'#663e2aac')
      }
      if(d.mode==='warn'||!d.dog){
        const [x,y]=project(d.x,.31,d.r);
        dot(x,Math.min(y,H-100),17,coral,ink,2);icon('paw',x,Math.min(y,H-100),22,cream)
      }
    }
    if(r.shield>0||r.move?.dash){
      let [x,y]=project(r.x,.06,r.r);c.beginPath();c.ellipse(x,y,31,14,0,0,Math.PI*2);c.strokeStyle=cream;c.lineWidth=3;c.stroke()
    }
    if(r.gate){
      let [x,y]=project(0,1.09,r.c.finish);
      if(y>75){dot(x,y,15,jade,cream,2);icon('check',x,y,18,cream)}
    }
   }
   function runHud(){
    warnings();
    g.playerScreen=hood.project(r.x,.31,r.r).map(value=>value/ratio);
    let bw=Math.min(284,W-137),cy=39;
    box(12+bw/2,cy,bw,60,20,night,cream,2);
    dot(37,cy,18,gold);label(''+(r.level+1),37,cy+1,23);
    label(r.c.name,65,cy-10,phone?17:20,cream,0,null,0,bw-64,'left');
    if(j.relaxed)label('Relaxed',93,cy+12,14,gold,900);
    else for(let v=0;v<3;v++)icon('paw',74+v*20,cy+11,15,v<r.lives?gold:'#728389');
    line(134,cy+4,134,cy+16,'#c6c9bc',1);
    for(let v=0;v<3;v++){
     dot(153+v*18,cy+11,6,r.toys.has(v)?gold:ink,cream,1.5);
     if(r.toys.has(v))icon('check',153+v*18,cy+11,10,ink,4)
    }
    round('sound',s.muted?'Sound on':'Mute',W-91,36,s.muted?'mute':'sound');
    round('pause','Pause',W-36,36,'pause');
    const touch=g.touch||phone;
    if(touch){
     let x=89,y=H-95;
     for(let [id,a,b,ic] of [['up',0,-51,'up'],['down',0,51,'down'],['left',-51,0,'prev'],['right',51,0,'next']]){
       button(id,'Move '+id,x+a,y+b,49,49,night,ic,false)
     }
    }
    let pet=crew[s.i],cx=touch?W-83:W-129,cy2=H-(touch?74:45);
    if(touch){
      dot(cx,cy2+4,34,ink);dot(cx,cy2,34,r.charge?gold:night,cream,3);
      icon(pet.symbol,cx,cy2,36,r.charge?ink:cream);hitBox('special',pet.ability,cx,cy2,77,78);
      label(r.charge?pet.ability:'Next safe patch',cx,H-21,16,cream,0,ink,4,146)
    }else button('special',(r.charge?pet.ability+'    ·    Space':'Next safe patch'),cx,cy2,220,51,r.charge?gold:night,pet.symbol,false);
    const message=r.guidance(touch);
    if(message&&hood.lift>.5){
     let y=touch?H-202:H-46;
     tag(message,mid,y,cream,night,W-18,phone?16:18)
    }
    if(r.status==='recover'&&r.tantrum)button('skip','Skip',mid,113,115,45,cream,'skip',false);
   }
   function badges(bits,y){
    labels.forEach((text,i)=>{
     const x=mid+(i-1)*Math.min(113,(W-45)/3),won=!!(bits&(1<<i));
     for(let side of [-1,1])line(x,y+13,x+side*8,y+30,won?coral:'#cfc6ae',9);
     dot(x,y,21,won?gold:'#e2d8be',won?ink:'#bdb59d',2);
     icon(won?'paw':'close',x,y,22,won?ink:'#b3a990');label(text,x,y+49,15,ink,940)
    })
   }
   function panel(name,height,narrow=412){
    const mw=Math.min(narrow,W-20),mh=Math.min(H-12,height);
    box(mid,H/2,mw,mh,32,cream,ink,4);
    const y=(H-mh)/2;
    label(name,mid,y+42,phone?32:38,ink,0,null,0,mw-27);
    return y
   }
   function panels(){
    box(mid,H*.5,W+2,H+2,0,'#0c2536a8');
    let buttonW=Math.min(305,W-67);
    const rows=(y,arr,step=59)=>arr.forEach(([a,b,ic],i)=>button(a,b,mid,y+i*step,buttonW,47,i?cream:jade,ic));
    if(p==='help'){
      let y=panel('Controls',584,564);
      const data=[['Move','Click / swipe / WASD / ↑','Stick / D-pad'],['Look','Drag or J / L','Right stick'],['Choose','Enter','A'],['Ability','Space','A'],['Pet Bewkie','P or tap','LB'],['Route','R','RB'],['Pause','Esc','Start / B'],['Skip','Space','Start'],['Sound','M','Y'],['Help','?','X']];
      let d=Math.min(W-42,498);
      data.forEach(([l,b,a],i)=>{
       const yy=y+89+i*34;
       label(l,mid-d*.49,yy,phone?13:17,ink,960,null,0,d*.246,'left');
       label(b,mid,yy,phone?13:17,ink,780,null,0,d*.435);
       label(a,mid+d*.493,yy,phone?13:17,jade,950,null,0,d*.27,'right')
      });
      button('back','Back',mid,y+525,buttonW);button('motion',s.reduce?'Motion reduced':'Full motion',mid,y+460,buttonW,48,cream,'spin')
    }else if(p==='pause'){
      let y=panel('Taking a break',543);
      label(r.c.name,mid,y+83,20,jade,900);
      rows(y+130,[['resume','Resume','next'],['again','Restart stage'],['route','Neighborhood','trail'],['crew','Change pet','paw'],['relax',j.relaxed?'Relaxed  ·  Unlimited':'Classic  ·  Three chances'],['sound',s.muted?'Turn sound on':'Mute sound',s.muted?'mute':'sound'],['help','Controls & motion','game']])
    }else if(p==='reset'){
      let y=panel('Reset the route?',317);
      label('This clears all ribbons and stage unlocks.',mid,y+104,16,ink,820,null,0,W-54);
      rows(y+177,[['back','Keep my progress'],['erase','Reset progress']])
    }else if(p==='route'){
      const wide=W>887;
      if(g.showMap){
       let y=panel('Dogwood Walk',491,678),size=Math.min(588,W-40);
       c.drawImage(plates.map,mid-size/2,y+234-size*.297,size,size*.594);
       button('map','Back to stops',mid,y+436,259,46,cream,'back');return
      }
      let y=panel('The neighborhood',623,wide?1010:479),cx=wide?mid+259:mid;
      if(wide)c.drawImage(plates.map,mid-482,y+123,520,309);
      label('Choose a stop to start a fresh run',cx,y+81,16,jade,870);
      for(let [i,course] of courses.entries()){
        let xx=cx,yy=y+120+i*53,a=Math.min(wide?419:404,W-44),locked=i>j.unlock;
        if(!locked){
         const id='stop'+i;hitBox(id,course.name,xx,yy,a,45);
         box(xx,yy,a,45,15,g.focus===menu.length||s.hover===id?gold:'#f4e8c9',ink,2);menu.push(id)
        }else box(xx,yy,a,45,15,'#e2dccc');
        dot(xx-a/2+24,yy,15,locked?'#9b9e91':course.color);
        label(String(i+1),xx-a/2+24,yy,17,cream);
        label(course.name,xx-a/2+48,yy,phone?16:19,locked?'#585f59':ink,0,null,0,a-119,'left');
        for(let b=0;b<3;b++)dot(xx+a/2-51+16*b,yy,5,j.stars[i]&(1<<b)?jade:cream,locked?'#abac9c':ink,1.4)
      }
      button('continue','Continue  ·  '+(j.unlock+1),cx,y+506,Math.min(W-68,315),48,jade,'next');
      button('back','Back',cx-101,y+572,90,46,cream);
      button('map','Map',cx,y+572,90,46,cream);
      button('reset','Reset',cx+101,y+572,90,46);
      if(wide){
        label(tips[Number(menu[g.focus]?.slice(4))]||'Follow the gates back home',mid-224,y+477,22,jade);
        button('relax',j.relaxed?'Relaxed mode':'Classic mode',mid-225,y+550,231,47,cream)
      }
    }else if(p==='retry'){
     let y=panel('One more try?',354);
     label(r.c.name,mid,y+104,23,jade);
     rows(y+164,[['again','Retry stage'],['relax',j.relaxed?'Relaxed mode':'Try unlimited chances'],['crew','Back to crew']])
    }else if(p==='clear'||p==='results'){
      let end=p==='results',y=panel(end?'Everyone’s home!':'Stage complete!',end?599:520);
      label(r.c.name,mid,y+92,23,jade);badges(r.ribbons,y+146);
      let count=j.stars.reduce((a,b)=>a+[1,2,4].filter(bit=>b&bit).length,0);
      label(count+' / 21 ribbons',mid,y+238,17,jade,890);
      rows(y+290,end?[['again','Play again','next'],['ending','Replay ending'],['extra','One more visitor'],['route','Neighborhood','trail'],['crew','Change pet']]:
        [['nextStage','Next  ·  '+courses[r.level+1].name,'next'],['route','Neighborhood','trail'],['again','Replay stage'],['crew','Change pet']]);
    }
   }
   if(!r){
    s.apply=(pet,t,intro)=>selectorPose(pet,t,s.t-g.hug,intro);
    hit=picker(s);
   }else{
     hood.render(c,g,dt);
     if(!g.ending&&r.time<.176&&!s.reduce){
       c.globalAlpha=.47*(1-ease(.002,.169,r.time));
       let im=r.level?plates.crossing:plates.yard,scale=Math.max(w/im.width,h/im.height);
       c.drawImage(im,(w-im.width*scale)/2,(h-im.height*scale)/2,im.width*scale,im.height*scale);c.globalAlpha=1
     }
   }
   c.save();c.scale(u,u);
   if(p==='run')runHud();
   else if(p==='ending'){
     if(!g.movie)button('skip',g.ending.after?'Back':'Skip',W-67,40,101,44,night,'skip',false);
   }else if(p!=='crew'){
    hit=[];
    const compact=H<629;
    if(compact){
     const d=Math.min(1,(H-10)/630);c.translate(mid,H/2);c.scale(d,d);c.translate(-mid,-315);
     const old=H;H=630;panels();H=old;
     hit=hit.map(b=>({...b,x:w/2+(b.x-w/2)*d,y:h/2+(b.y-u*315)*d,w:b.w*d,h:b.h*d}));
    }else panels()
   }
   g.menus=menu;c.restore();return hit
 }
 return draw
}
