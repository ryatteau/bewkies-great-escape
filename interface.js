import {crew,ease,bump,clamp,mix,FLOW,END,GROUP,performanceFor} from './roster.js';
const ink='#102c40',cream='#fff9e7',gold='#ffbd37',jade='#157059',white='#fffef5';
const tau=Math.PI*2;
const symbols={
 pause:'M-6 -10 V10 M6 -10 V10',up:'M-10 5 L0 -5 L10 5',down:'M-10 -5 L0 5 L10 -5',
 prev:'M5 -10 L-5 0 L5 10',next:'M-5 -10 L5 0 L-5 10',close:'M-8 -8 L8 8 M8 -8 L-8 8',
 check:'M-11 0 L-4 7 L11 -9', back:'M-1 -9 L-11 1 L-1 11 M-10 1 H12',
 bolt:'M1 -14 L-10 2 H-1 L-4 14 L11 -4 H2 L7 -14 Z',
 eye:'M-14 0 Q0 -18 14 0 Q0 18 -14 0 Z M-4.5 0 A4.5 4.5 0 1 0 4.5 0 A4.5 4.5 0 1 0 -4.5 0 Z',
 acorn:'M-9 -2 Q-8 9 0 13 Q8 9 9 -2 Z M-11 -2 Q-11 -10 0 -10 Q11 -10 11 -2 Z M0 -10 L2 -14',
 trail:'M-10 11 C-17 -2 6 4 1 -6 Q0 -10 -6 -9 M6 -12 L12 -11 L11 -5 M12 -11 L5 -4',
 sound:'M-12 -4 H-7 L0 -10 V10 L-7 4 H-12 Z M5 -5 Q10 0 5 5 M9 -9 Q18 0 9 9',
 mute:'M-13 -4 H-8 L-1 -10 V10 L-8 4 H-13 Z M5 -4 L13 4 M13 -4 L5 4',
 game:'M-6 -8 Q-12 -8 -13 -2 L-15 6 Q-15 13 -9 9 L-5 5 H5 L9 9 Q15 13 15 6 L13 -2 Q12 -8 6 -8 Z M-10 -1 H-4 M-7 -4 V2 M5 0 H5.2 M9 -3 H9.2',
 spin:'M-10 -6 Q-19 -1 -11 4 Q0 10 11 4 Q19 -1 10 -6 M-2 3 L3 6 L-2 11',
 skip:'M-10 -9 L2 0 L-10 9 Z M8 -9 V9'
};
const paths={};
export function layout(w,h) {
 const phone=w/h<1.19, W=phone?440:1600,H=900;
 const k=Math.min(w/W,h/H),dx=(w-k*W)/2,dy=(h-k*H)/2;
 return {phone,k,dx,dy,W,H};
}
export function brush(c){
 function box(x,y,w,h,r,col,stroke,n=4){
  c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);c.fillStyle=col;c.fill();
  if(stroke){c.lineWidth=n;c.strokeStyle=stroke;c.stroke()}
 }
 function dot(x,y,r,col,border,width){box(x,y,r*2,r*2,r,col,border,width)}
 function line(x,y,x2,y2,col,n){
   c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=n;c.stroke();
 }
 function label(s,x,y,size,col=ink,weight=0,border,thick,max=3000,align='center'){
   c.font=weight?weight+' '+size+'px Nunito':size+'px Lilita';c.textAlign=align;c.textBaseline='middle';
   if(border){c.lineWidth=thick;c.strokeStyle=border;c.strokeText(s,x,y,max)}
   c.fillStyle=col;c.fillText(s,x,y,max);
 }
 function words(s,x,y,width,size,spacing){
   c.font='750 '+size+'px Nunito';let rows=[],row='';
   for(let a of s.split(' ')){
    if(row&&c.measureText(row+' '+a).width>width){rows.push(row);row=''}
    row+=row?' '+a:a;
   }rows.push(row);
   rows.forEach((l,i)=>label(l,x,y+(i-(rows.length-1)/2)*spacing,size,'#334951',750));
 }
 function icon(id,x,y,size,color,n=2.7){
   c.save();c.translate(x,y);c.scale(size/28,size/28);
   if(id==='paw'){
     c.fillStyle=color;
     for(let [x,y,w,h,r] of [[-11,-3,3.4,4.8,-.45],[-4,-9,3.5,5,-.17],[4,-9,3.5,5,.17],[11,-3,3.4,4.8,.45]]){
       c.beginPath();c.ellipse(x,y,w,h,r,0,tau);c.fill();
     }
     c.fill(new Path2D('M-10 9 C-12 6 -6 -1 0 -1 C6 -1 12 6 10 9 C8 14 3 10 0 11 C-3 10 -8 14 -10 9'));
   }else{
    paths[id]??=new Path2D(symbols[id]);
    c.strokeStyle=c.fillStyle=color;c.lineWidth=n;
    if(id==='bolt')c.fill(paths[id]);else c.stroke(paths[id]);
   }
   c.restore();
 }
 function logo(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.067);
  for(const [dy,col,stroke,n] of [[5,ink,cream,21],[7,ink,ink,14],[0,cream,ink,13]]){
    label('Bewkie’s',-5,-18+dy,79,col,0,stroke,n);
    label('GREAT ESCAPE',2,34+dy,44,dy?ink:gold,0,stroke,n);
  }
  c.save();c.translate(141,-51);c.rotate(.31);dot(0,0,24,gold,ink,6);icon('paw',0,0,31,ink);c.restore();
  c.restore();
 }
 function title(text,x,y,size,fill=cream,max){
   label(text,x,y+5,size,ink,0,ink,size*.162,max);
   label(text,x,y,size,fill,0,ink,size*.123,max);
 }
 return {box,dot,line,label,words,icon,logo,title};
}

export function screen(canvas,world,plates){
 let last=-1,after=document.createElement('canvas'),crossfade=false;
 let c=canvas.getContext('2d',{alpha:false}),{box,dot,line,label,words,icon,logo,title}=brush(c);
 function paint(s){
  let w=canvas.width,h=canvas.height,{phone:m,k,dx,dy,W,H}=layout(w,h),mid=W/2;
  let {i,t,mode,action=-1,orbit=0,film=false,reduce=false,hover,held}=s,p=crew[i],hit=[];
  let intro=mode==='intro',pick=mode==='pick'||mode==='chosen',group=mode==='cross'||mode==='end',end=mode==='end';
  let lift=mode==='lift'?(reduce?1:ease(0,1.62,s.elapsed)):0;
  let back=mode==='cross',age=s.elapsed||0;
  let cut=back?ease(.04,.74,age):0;
  let crossing=back?cut:lift;
  if(pick&&!reduce&&s.study===undefined&&s.elapsed<.2&&last!==i&&last!==-1){
    after.width=w;after.height=h;after.getContext('2d').drawImage(canvas,0,0);crossfade=true;
  }
  last=pick&&s.study===undefined?i:-1;
  if(!pick||age>=.2||reduce)crossfade=false;
  let now=reduce?0:t;
  c.setTransform(1,0,0,1,0,0);c.lineJoin=c.lineCap='round';c.globalAlpha=1;
  function backdrop(img,zoom,opacity,drift=0){
    let d=Math.max(w/img.width,h/img.height)*zoom,bw=img.width*d,bh=img.height*d;
    c.globalAlpha=opacity;c.drawImage(img,(w-bw)/2+drift,(h-bh)/2,bw,bh);c.globalAlpha=1;
  }
  if(crossing<1)backdrop(plates.yard,1.022+(intro?.073*(1-ease(.08,2.86,age)):0),1,.005*w*Math.sin(now*.4));
  if(crossing>0)backdrop(plates.crossing,1+.14*(1-crossing)+(back?.067*(1-ease(.55,3.88,age)):0),crossing);
  let shade=c.createLinearGradient(0,h*.53,0,h);
  shade.addColorStop(0,'rgba(6,27,28,0)');shade.addColorStop(1,'rgba(5,24,30,'+(group?.19:.54)+')');
  c.fillStyle=shade;c.fillRect(0,0,w,h);
  // Pollen catches a little afternoon light along the hedge.
  if(!reduce)for(let j=1;j<31;j++){
    let u=(j*.618+now*.006)%1,v=.24+.48*((j*.38+.031*Math.sin(j+now))%1);
    dot(w*u,h*v,(1+j%3)*k,'rgba(255,247,186,'+(.22+.17*Math.sin(now*2+j))+')');
  }
  // A gate at the left of the lawn opens after the second sniff.
  let gate=p.move==='sniff'&&!group?performanceFor(p,t,action,reduce).gate:0;
  if(s.apply&&intro)gate=ease(1.19,2.26,age);
  if(s.apply&&intro||p.move==='sniff'&&(pick||mode==='lift')&&lift<1){
    let sc=m?k:Math.max(w/1600,h/900);
    c.save();c.translate(w*(intro?.77:m?.051:.103),h*.55);c.globalAlpha=1-lift;
    c.transform(sc*(1-.8*gate),sc*.22*gate,0,sc,0,0);
    for(let j of [-15,-73])box(59,j,125,11,1,'#b09d79');
    line(5,-9,109,-79,'#cab692',9);
    for(let j=0;j<7;j++){let x=18*j+4;box(x, -46,14,92,3,'#e4d8ba','#af9e83',1.6);line(x-5,-89,x,-96,'#f3e4c5',5)}
    box(102,-69,13,6,3,ink);c.restore();
  }
  let cx=m?220:478,base=m?310:565,unit=m?196:451,angle=.201+(s.elev||0);
  let chip;
  if(intro){
    cx=m?211:460;base=m?705:755;unit=m?311:602;angle=.087;
    if(age<1.8)chip={u:w*mix(m?.3:.331,1.17,clamp(age/1.8)),v:h*(.458+.006*Math.sin(age*19)),size:Math.min(.181*h,.25*w)};
  }
  if(group){
    cx=mid;
    if(back){
      base=mix(768,724,cut);unit=(m?100:266)*mix(1.43,1,cut);angle=mix(.147,.405,cut);
      if(age>.83&&age<3.17)chip={u:w*mix(-.11,1.10,clamp((age-.83)/2.33)),v:h*(.57-.038*Math.sin((age-.83)*1.33)),size:m?86*k:118*k};
    }else{base=m?588:761;unit=(m?98:353)*(1+.031*ease(.18,2.88,age));angle=.105}
  }
  if(mode==='lift'){cx=mix(cx,mid,lift);base=mix(base,m?659:741,lift);unit=mix(unit,(m?212:291)/Math.sqrt(p.stature),lift);angle=mix(angle,.397,lift)}
  if(s.study!==undefined){cx=mid;base=648;unit=509;angle=.153}
  let incoming=reduce||(!film&&mode==='chosen')?0:(s.direction||1)*(1-ease(0,.395,age));
  if(s.apply&&intro&&age<2.13)icon('acorn',w*(.39+.48*ease(.18,1.72,age)),h*(.5-.046*Math.abs(Math.sin(8*age))),31*k,'#613517',4);
  world.paint(c,{apply:s.apply,x:dx+k*cx,y:dy+k*base,unit:unit*k,pitch:angle,t:now,i,orbit,action,reduce,incoming:pick?incoming:0,
    group,back,groupTime:age,intro,chip,stage:(pick||mode==='lift'&&lift<.46)&&s.study===undefined,lift:mode==='lift'?lift:undefined,study:s.study});
  if(s.study!==undefined)return [];
  c.save();c.translate(dx,dy);c.scale(k,k);
  function target(id,text,x,y,width,height,r=30){
    if(film)return;
    hit.push({id,text,x:dx+(x-width/2)*k,y:dy+(y-height/2)*k,w:width*k,h:height*k,r:r*k});
  }
  function buttonBall(id,text,sym,x,y,r,inverse=false){
    let down=held===id?4:0,s=hover===id?1.07:1;
    target(id,text,x,y,r*2+6,r*2+6,r+3);
    c.save();c.translate(x,y+down);c.scale(s,s);
    dot(0,4-down,r,ink,ink,4);dot(0,0,r,inverse?ink:hover===id?gold:cream,inverse?cream:ink,4);
    icon(sym,0,0,r*1.03,inverse?cream:ink,sym==='game'?2.5:4.6);c.restore();
  }
  function actionButton(id,text,sym,x,y,width,height,chosen=false){
    target(id,text,x,y,width,height,height/2);
    let pressed=held===id?5:0;
    let active=hover===id,main=chosen?jade:active?'#ffd865':gold;
    box(x,y+6,width,height,height/2,ink,ink,4);
    box(x,y+pressed,width,height,height/2,main,ink,4);
    box(x,y-height*.41+pressed,width*.78,3,2,chosen?'#80cbae':'#ffe996');
    let fs=m?25:38;
    c.save();c.font=fs+'px Lilita';let sw=Math.min(c.measureText(text).width,width-1.95*fs);
    icon(sym,x-sw/2-.33*fs,y+pressed,.91*fs,chosen?cream:ink,3.7);
    label(text,x+.63*fs,y+pressed+1,fs,chosen?cream:ink,0,null,0,width-1.95*fs);c.restore();
  }
  if(intro){
    let a=ease(.87,1.27,age);
    if(a>0){c.save();c.globalAlpha=a;logo(m?220:1151,(m?204:207)-148*(1-a)+16*pulse1(age,1.29),a*(m?1.11:1.98));c.restore()}
    if(!film){
      let x=W-(m?69:118),y=m?51:69;
      box(x,y,m?100:156,m?46:61,34,ink,cream,3);
      label('Skip',x-(m?12:17),y+1,m?21:29,cream);icon('skip',x+(m?24:37),y,m?16:23,cream);
      target('skip','Skip intro',x,y,m?106:162,m?54:66);
    }
  }else if(group){
    if(back){
      c.globalAlpha=ease(.25,.82,age)*(1-ease(3.45,3.94,age));
      label('FIRST CROSSING',mid,79,m?19:31,gold,1000,ink,7);
      title('Cat Alley',mid,m?136:158,m?68:107);c.globalAlpha=1;
    }else{
      title(FLOW.recipient+', who would you pick?',mid,m?235:137,m?38:91,cream,W*.92);
    }
  }else{
    if(pick){
      logo(m?104:184,m?52:94,m?.485:.908);
      if(s.apply&&mode==='pick'){
        for(let [id,title,x] of [['route','Route',m?231:516],['hug','Pet',m?387:692]]){
         if(id==='hug'&&p.id!=='bewkie')continue;
         let y=m?id==='hug'?304:50:77,w=m?88:150,h=m?52:63;
         box(x,y+4,w,h,34,ink);box(x,y,w,h,34,hover===id?gold:cream,ink,4);
         label(title,x,y+1,m?22:30,ink);target(id,title,x,y,w,h)
        }
      }
      let ax=m?36:85,nx=m?404:872,ay=m?203:341;
      buttonBall('prev','Previous pet','prev',ax,ay,m?25:40);
      buttonBall('next','Next pet','next',nx,ay,m?25:40);
      let aX=m?mid:1242,aY=m?665:452,cw=m?394:536,ch=m?340:519;
      let top=aY-ch/2;
      c.save();c.translate(aX,aY);
      c.shadowColor='#061e2966';c.shadowBlur=27*k;c.shadowOffsetY=12*k;
      box(0,6,cw,ch,m?30:44,'#d6b989',ink,m?4:6);c.shadowColor='transparent';
      box(0,0,cw,ch,m?30:44,cream,ink,m?4:6);
      c.restore();
      let ribbonY=top+2;
      box(aX,ribbonY+4,m?226:351,m?47:71,40,ink,ink,5);
      box(aX,ribbonY,m?226:351,m?46:69,40,jade,ink,4);
      for(let a of [-1,1])dot(aX+a*(m?91:139),ribbonY,m?3:5,gold);
      label('Meet the crew',aX,ribbonY+1,m?27:40,cream);
      let shift=incoming*(m?14:22);
      c.save();c.globalAlpha=1-Math.abs(incoming)*.31;
      label(p.name,aX+shift,top+(m?64:102),m?55:83,ink,0,null,0,cw-42);
      label(p.role.toUpperCase(),aX+shift,top+(m?101:158),m?17:24,jade,1000);
      let hy=top+(m?130:200);
      line(aX-cw*.398,hy,aX-20,hy,'#e3d6b9',m?2:3);line(aX+20,hy,aX+cw*.398,hy,'#e3d6b9',m?2:3);
      icon('paw',aX,hy,m?17:23,'#b39a69');
      let abY=top+(m?170:263),fs=m?27:39;
      c.font=fs+'px Lilita';let sw=c.measureText(p.ability).width;
      let ix=aX-sw/2-(m?9:13);
      dot(ix,abY,m?19:29,p.color,ink,m?2.6:3.2);icon(p.symbol,ix,abY,m?21:32,ink);
      label(p.ability,aX+(m?15:23),abY+1,fs);
      words(p.line,aX,top+(m?221:340),cw-(m?48:83),m?19:26,m?24:32);
      c.restore();
      let chosen=mode==='chosen';
      actionButton('choose',chosen?'Chosen!':'Choose '+p.name,chosen?'check':'paw',aX,top+(m?288:443),m?327:438,m?56:84,chosen);
      // Portraits have distinct browse rings and a persistent confirmation badge.
      let rowY=m?410:779,step=m?101:174,rr=m?31:53;
      for(let [j,{entry:q,icon:pic}] of world.pets.entries()){
        let active=j===i,name='pet'+j,x=cx+(j-(crew.length-1)/2)*step,y=rowY-(active?(m?3:7):0);
        let rad=rr+(active?(m?4:7):0)+(hover===name?2:0);
        dot(x,y+3,rad+5,ink,ink,m?3:5);dot(x,y,rad+4,active?gold:cream,ink,m?3:5);
        dot(x,y,rad-(m?2:4),q.color,ink,m?1.8:2.7);
        c.save();c.clip();c.drawImage(pic,x-rad,y-rad+rad*.05,rad*2,rad*2);c.restore();
        if(active){let ty=y-rad-(m?15:22);c.beginPath();c.moveTo(x-9,ty-4);c.lineTo(x+9,ty-4);c.lineTo(x,ty+5);c.closePath();c.strokeStyle=ink;c.lineWidth=5;c.stroke();c.fillStyle=gold;c.fill()}
        if(s.confirmed===q.id){dot(x+rad*.78,y-rad*.65,rad*.33,jade,cream,3);icon('check',x+rad*.78,y-rad*.65,rad*.36,white,4)}
        label(q.name,x,rowY+(m?46:78),m?15:25,active?gold:cream,1000,ink,m?4:6,step-5);
        target(name,q.name+(active?', showing':'')+(s.confirmed===q.id?', chosen':''),x,rowY+7,step-3,m?105:161);
      }
      if(!film){
        let yy=m?875:781;
        if(!m){box(aX,yy,462,54,26,'#0a273ad9');icon('spin',aX-197,yy-1,27,cream);label('Drag to rotate    •    ←  →  to browse',aX+19,yy+1,22,cream,850)}
        else{icon('spin',mid-138,yy,21,cream,3);label('Drag to rotate   •   Swipe to browse',mid+16,yy,15,cream,900,ink,3)}
      }
    }else{
      logo(m?104:184,m?52:94,m?.485:.908);
      title('First crossing',mid,m?155:86,m?48:69);
      label('CAT ALLEY',mid,m?202:154,m?21:28,gold,1000,ink,6);
      actionButton('back','Back to crew','back',mid,m?811:831,m?260:365,m?58:73);
      label(p.name,mid,m?742:759,m?28:29,cream,1000,ink,6);
    }
    if(!film){
      buttonBall('help','Controls','game',W-(m?100:171),m?49:74,m?22:32,true);
      buttonBall('sound',s.muted?'Enable sound':'Mute sound',s.muted?'mute':'sound',W-(m?41:78),m?49:74,m?22:32,true);
    }
  }
  if(s.help){
    hit=[];box(mid,450,w/k+3,h/k+3,0,'rgba(9,32,44,.73)');
    let cw=m?402:790,ch=m?552:631,top=450-ch/2;
    box(mid,450,cw,ch,38,cream,ink,5);label('Controls',mid,top+68,m?43:58);
    buttonBall('close','Close controls','close',mid+cw/2-49,top+50,24);
    const items=[['Browse','Swipe or ← →','L stick / D-pad'],['Rotate','Drag or J / L','R stick'],['Choose','Tap or Enter','A'],['Return','Esc','B'],['Skip intro','Space','Start'],['Sound','M','Y'],['Controls','?','X']];
    let left=mid-cw*.432;
    items.forEach(([a,b,d],j)=>{let y=top+135+j*(m?45:53);label(a,left,y,m?16:24,ink,1000,null,0,cw*.23,'left');label(b,mid,y,m?15:22,ink,760,null,0,cw*.301);label(d,mid+cw*.314,y,m?15:22,jade,900,null,0,cw*.27)});
    actionButton('motion',reduce?'Motion reduced':'Full motion','spin',mid,top+ch-69,m?289:384,m?55:68);
  }
  c.restore();
  if(crossfade&&s.study===undefined){
    c.globalAlpha=1-ease(0,.193,age);c.drawImage(after,0,0);c.globalAlpha=1;
  }
  if(film){
    const wash=Math.max(...[FLOW.intro,GROUP,END].map(cut=>1-ease(0,.235,Math.abs(t-cut))));
    if(wash>0){c.fillStyle='rgba(255,248,215,'+(wash*.61)+')';c.fillRect(0,0,w,h)}
  }
  return hit;
 }
 return paint;
}
function pulse1(t,b){return Math.exp(-(((t-b)/.12)**2))}
