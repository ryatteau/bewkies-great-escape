import {crew,FLOW,GROUP,END,clamp} from './roster.js';

export function story(t){
 const state={t,film:true,orbit:0,i:0,mode:'intro',elapsed:t,action:-1};
 if(t<FLOW.intro)return state;
 if(t>=GROUP)return {...state,mode:t>=END?'end':'cross',elapsed:t>=END?t-END:t-GROUP};
 let i=Math.floor((t-FLOW.intro)/FLOW.slot),elapsed=t-FLOW.intro-i*FLOW.slot;
 let action=elapsed-FLOW.moveStart;
 return {...state,i,mode:action>=0?'chosen':'pick',action,elapsed,confirmed:action>=0?crew[i].id:null};
}

const last='bewkie.pick.v1';
export class Carousel{
 constructor(memory,reduce=false,fx=()=>{}){
  this.memory=memory;this.fx=fx;
  let confirmed=memory.getItem(last);
  const motion=memory.getItem('bewkie.motion');
  if(motion!==null)reduce=motion==='reduced';
  this.remember=Math.max(0,crew.findIndex(p=>p.id===confirmed));
  this.s={i:0,t:0,elapsed:0,mode:'intro',action:-1,orbit:0,elev:0,confirmed,help:false,muted:memory.getItem('bewkie.mute')==='yes',reduce};
  this.awake=true;this.ui=0;this.pad=null;this.press=[];this.unlocked=false;
  if(reduce)this.skip();
 }
 phase(mode){let s=this.s;s.mode=mode;s.elapsed=0;s.action=-1;s.direction=1;this.ui++}
 cue(event){if(this.unlocked&&!this.s.muted)this.fx(event,this.s.i)}
 skip(){let s=this.s;this.phase('pick');s.i=this.remember;s.orbit=s.elev=0}
 browse(index,d){
  this.phase('pick');Object.assign(this.s,{i:(index+crew.length)%crew.length,orbit:0,elev:0,direction:d});this.cue('next')
 }
 invoke(id){
   let s=this.s;this.unlocked=true;
   if(s.mode==='intro'){this.skip();this.cue('bell');if(id==='skip'||id==='choose'||id==='back')return}
   if(id==='sound'){
     s.muted=!s.muted;this.memory.setItem('bewkie.mute',s.muted?'yes':'no');this.cue('next');this.ui++;return;
   }
   if(id==='help'||id==='close'||(id==='back'&&s.help)){s.help=!s.help;this.ui++;return}
   if(id==='motion'){s.reduce=!s.reduce;this.memory.setItem('bewkie.motion',s.reduce?'reduced':'full');this.ui++;return}
   if(s.help)return;
   if(id==='back'){this.skip();return}
   if(s.mode==='lift')return;
   if(id==='prev'||id==='next'){let d=id==='prev'?-1:1;this.browse(s.i+d,d)}
   if(id.startsWith('pet'))this.browse(Number(id.slice(3)),Number(id.slice(3))<s.i?-1:1);
   if(id==='choose'&&s.mode==='pick'){
     s.confirmed=crew[s.i].id;this.remember=s.i;this.memory.setItem(last,s.confirmed);
     this.phase('chosen');s.action=0;this.cue('choose');
   }
 }
 rotate(x,y=0){
   let s=this.s;
   if(s.mode!=='pick'||s.help||!this.awake)return;
   s.orbit=(s.orbit+x)%(2*Math.PI);s.elev=clamp(s.elev+y,-.12,.26);
 }
 blur(){this.awake=false;this.pad=null;this.press=[];this.s.held=this.s.hover=null;this.unlocked=false}
 focus(){this.awake=true}
 tick(dt){
   if(!this.awake||this.s.help)return;
   let s=this.s,old=s.elapsed;
   s.t+=dt;s.elapsed+=dt;
   if(s.mode==='intro'){
    if(old<1.13&&s.elapsed>=1.13)this.cue('bell');
    if(s.elapsed>=FLOW.intro)this.skip();
   }else if(s.mode==='chosen'){
    let next=s.elapsed;
    if(s.reduce){if(next>.48)this.phase('lift');return}
    if(Math.abs(s.orbit)>.001)s.orbit*=Math.exp(-dt*8);
    s.elev*=Math.exp(-dt*8);
    s.action=next;
    const count=crew[s.i].move;
    let beats={bow:[1.61,1.98],signal:[2.46],tap:[1.26,1.52],sniff:[.51,1.05]}[count]||[];
    if(beats.some(v=>old<v&&next>=v))this.cue(count);
    if(next>=FLOW.moveDuration+.22){s.orbit=s.elev=0;this.phase('lift')}
   }
 }
 poll(pad,dt){
   if(!pad||!pad.connected||!this.awake){this.pad=null;this.press=[];return}
   const dead=v=>Math.abs(v)>.19?(v-Math.sign(v)*.19)/.81:0;
   let sticks=pad.axes,btn=i=>!!pad.buttons[i]?.pressed;
   let dir=btn(14)||sticks[0]<-.61?-1:btn(15)||sticks[0]>.61?1:0;
   let controls=[0,1,2,3,9],press=controls.map(btn);
   if(this.pad!==pad.index){this.pad=pad.index;this.ready=false;this.dir=0;this.repeat=0}
   if(!this.ready){this.ready=!(press.some(Boolean)||dir||dead(sticks[2])||dead(sticks[3]));return}
   let acts=['choose','back','help','sound','skip'];
   press.forEach((v,i)=>{if(v&&!this.press[i])this.invoke(acts[i])});this.press=press;
   if(dir!==this.dir)this.repeat=0;
   this.repeat-=dt;
   if(dir&&this.repeat<=0){this.invoke(dir<0?'prev':'next');this.repeat=dir===this.dir?.31:.48}
   this.dir=dir;
   this.rotate(dead(sticks[2])*dt*3.33,dead(sticks[3])*dt*.82);
 }
}
