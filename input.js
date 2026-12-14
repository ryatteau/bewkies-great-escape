import {directions} from './courses.js';
import {layout} from './interface.js';
const keys={arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',w:'up',s:'down',a:'left',d:'right',enter:'ok',escape:'back',' ':'special',m:'sound','?':'help',h:'help',p:'hug',r:'route'};
export class Input{
 constructor(game,unlock=()=>{}){this.g=game;this.unlock=unlock;this.index=null;this.clear()}
 clear(){
  this.held=null;this.wait=0;this.ready=false;this.pressed=[];this.pointer=null;this.keys=new Set();this.serial=this.g.serial;
  this.g.s.held=null;this.g.look=[0,0]
 }
 send(a){
   if(!a||!this.g.active)return;
   this.unlock();this.g.menu.unlocked=true;
   this.g.action(a);
   if(this.serial!==this.g.serial)this.clear()
 }
 hold(dir,source){
   if(!directions[dir]||this.held===dir&&this.source===source)return;
   this.held=dir;this.source=source;this.wait=.342;this.send(dir)
 }
 release(source){if(this.source===source)this.held=null}
 key(k,down=true){
   k=k.toLowerCase();let a=keys[k];if(!a&&!['j','l'].includes(k))return false;
   if(!down){this.keys.delete(k);if(this.held===a)this.release('keys');return true}
   if(this.keys.has(k))return true;
   this.keys.add(k);if(directions[a])this.hold(a,'keys');else this.send(a);return true
 }
 swipe(dx,dy){this.send(Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy>0?'down':'up')}
 disconnect(){if(this.index!==null){this.index=null;this.g.pause();this.clear()}}
 tick(dt,pad=null){
   const g=this.g;if(!g.active)return;
   if(g.serial!==this.serial)this.clear();
   if(!pad?.connected)this.disconnect();
   else{
     if(this.index!==pad.index){this.clear();this.index=pad.index}
     let down=i=>!!pad.buttons[i]?.pressed,v=pad.axes,dead=x=>Math.abs(x)>.19?(x-.19*Math.sign(x))/.81:0;
     let d=down(12)?'up':down(13)?'down':down(14)?'left':down(15)?'right':null;
     if(!d&&Math.max(Math.abs(v[0]),Math.abs(v[1]))>.53)d=Math.abs(v[0])>Math.abs(v[1])?v[0]<0?'left':'right':v[1]<0?'up':'down';
     let buttons=[0,1,2,3,9,4,5],press=buttons.map(down),acts=['ok','back','help','sound','pause','hug','route'];
     if(!this.ready){this.ready=!(d||press.some(Boolean)||v.slice(0,4).some(dead));return}
     for(let i=0;i<press.length;i++)if(press[i]&&!this.pressed[i]){
       this.pressed=press;this.send(acts[i]);return
     }
     this.pressed=press;
     if(d)this.hold(d,'pad');else this.release('pad');
     const x=dead(v[2]),y=dead(v[3]);
     if(g.page==='crew')g.menu.rotate(x*dt*3.2,y*dt*.84);
     else if(g.page==='run')g.look=[x,y]
   }
   const j=Number(this.keys.has('l'))-Number(this.keys.has('j'));
   if(g.page==='crew'&&j)g.menu.rotate(j*dt*2.71);
   if(g.page==='run'&&!pad&&this.pointer===null)g.look=[j,0];
   if(this.held&&(this.wait-=dt)<=0){
     this.send(this.held);this.wait=g.page==='run'?.231:.311
   }
 }
}
export function bind(input,canvas,bar,focus){
 const main=canvas.parentElement,g=input.g,action=e=>e.target.closest?.('button')?.dataset.action;
 const pointer=e=>input.pointer?.id===e.pointerId;
 main.addEventListener('pointerdown',e=>{
   if(e.isPrimary===false||e.button!==0)return;
   let a=action(e);input.unlock();g.menu.unlocked=true;g.touch=e.pointerType==='touch';
   g.s.held=a;input.pointer={id:e.pointerId,a,x:e.clientX,y:e.clientY,xx:e.clientX,yy:e.clientY};
   if(e.isTrusted)e.target.setPointerCapture(e.pointerId);
   if(directions[a])input.hold(a,'screen')
 });
 main.addEventListener('pointermove',e=>{
   g.s.hover=action(e);if(!pointer(e))return;
   const p=input.pointer;
   if(!p.a&&g.page==='crew')g.menu.rotate((e.clientX-p.xx)*.011,(e.clientY-p.yy)*.002);
   if(!p.a&&g.page==='run'&&e.pointerType==='mouse')g.look=[Math.tanh((e.clientX-p.x)/114),Math.tanh((e.clientY-p.y)/138)];
   p.xx=e.clientX;p.yy=e.clientY
 });
 main.addEventListener('pointerup',e=>{
   if(!pointer(e))return;
   const {a,x,y}=input.pointer,dx=e.clientX-x,dy=e.clientY-y,shift=Math.hypot(dx,dy);
   input.pointer=null;input.release('screen');g.s.held=null;g.look=[0,0];
   if(g.page==='crew'&&g.s.mode==='intro')input.send('skip');
   else if(a?.startsWith('pet')&&Math.abs(dx)>25)input.send(dx<0?'next':'prev');
   else if(!a&&g.page==='run'&&shift>22&&e.pointerType!=='mouse')input.swipe(dx,dy);
   else if(shift<22){
    if(a&&!directions[a])input.send(a);
    if(!a&&g.page==='run'&&e.pointerType==='mouse'&&g.playerScreen){
      const [px,py]=g.playerScreen;
      if(Math.hypot(x-px,y-py)>15)input.swipe(x-px,y-py)
    }
    if(!a&&g.page==='crew'){
      const {phone,k,dx,dy}=layout(innerWidth,innerHeight);
      if(Math.hypot(((x-dx)/k-(phone?220:478))/(phone?131:298),((y-dy)/k-(phone?209:344))/(phone?139:278))<1)input.send('hug')
    }
   }
 });
 main.addEventListener('pointercancel',()=>input.clear());
 bar.addEventListener('click',e=>{if(e.detail===0)input.send(action(e))});
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(action(e)&&['Enter',' '].includes(e.key))return;
  if(e.repeat){if(keys[e.key.toLowerCase()])e.preventDefault();return}
  if(input.key(e.key)){e.preventDefault();document.activeElement?.blur()}
 });
 addEventListener('keyup',e=>input.key(e.key,false));
 const blur=()=>{g.blur();input.clear();focus(false)},wake=()=>{if(!document.hidden){g.wake();input.clear();focus(true)}};
 addEventListener('blur',blur);addEventListener('focus',wake);
 document.addEventListener('visibilitychange',()=>document.hidden?blur():document.hasFocus()&&wake());
 addEventListener('gamepaddisconnected',e=>{if(input.index===e.gamepad.index)input.disconnect()})
}
export function controls(bar,hit,scale){
 const existing=new Map(Array.from(bar.children,b=>[b.dataset.action,b]));
 for(let {x,y,w,h,id,text,r} of hit){
   let b=existing.get(id);
   if(!b){b=document.createElement('button');b.dataset.action=id;bar.appendChild(b)}
   existing.delete(id);b.setAttribute('aria-label',text);
   let width=Math.max(44,w/scale),height=Math.max(44,h/scale);
   const css='left:'+((x+w/2)/scale-width/2)+'px;top:'+((y+h/2)/scale-height/2)+'px;width:'+width+'px;height:'+height+'px;border-radius:'+r/scale+'px';
   if(css!==b.dataset.box){b.style.cssText=css;b.dataset.box=css}
 }
 for(let b of existing.values())b.remove()
}
