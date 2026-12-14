import {Carousel} from './control.js';
import {Run} from './simulation.js';
import {Journal} from './save.js';
import {crew} from './roster.js';
import {directions,N} from './courses.js';
export class Game{
 constructor(store,reduced=false,fx=()=>{}){
   this.fx=fx;this.menu=new Carousel(store,reduced,e=>this.cue(e));this.s=this.menu.s;
   this.progress=new Journal(store);this.page='crew';this.back='crew';this.serial=0;this.clock=0;
   this.focus=0;this.look=[0,0];this.hug=-10;this.menus=[];this.huffed=new Set();this.active=true;
   this.s.apply=null;this.beat=0;this.nextBeat=0;this.showMap=false;
 }
 get id(){return crew[this.s.i].id}
 cue(e,values={}){if(this.active&&!this.s.muted)this.fx(e,values)}
 phase(page){
  this.page=page;this.serial++;this.focus=0;this.age=0;this.menus=[];this.look=[0,0];this.s.hover=this.s.held=null;
  if(this.run)this.run.buffer=null;
 }
 start(index=this.progress.unlock){
   this.ending=null;this.phase('run');
   this.run=new Run(index,this.id,this.progress.relaxed,(name,detail)=>{
    if(name==='huff')this.huffed.add(index);
    this.cue(name,detail)
   },this.huffed.has(index));
   this.cue('start',{index});
 }
 crew(){
   this.phase('crew');this.run=null;this.ending=null;this.hug=-10;this.menu.skip()
 }
 finale(after=false){
  this.phase('ending');this.ending={t:after?7.6:0,after};this.nextBeat=0;
 }
 result(){this.phase('results');this.ending={t:7.44,after:false};this.cue('win')}
 pause(){if(this.page==='run')this.phase('pause')}
 blur(){this.active=false;this.menu.blur();this.pause();this.look=[0,0];this.serial++}
 wake(){this.active=true;this.menu.focus();this.serial++}
 move(which){
   if(this.page==='crew'){
     if(which==='left'||which==='right')this.action(which==='left'?'prev':'next');
   }else if(this.page==='run')this.run.interact(which);
   else if(this.menus.length){
     let n=this.menus.length;
     this.focus=(n+this.focus+(['up','left'].includes(which)?-1:1))%n;this.cue('next')
   }
 }
 action(a){
   if(!a||!this.active)return;
   const p=this.page,r=this.run,s=this.s,j=this.progress;
   this.menu.unlocked=true;
   if(a in directions){this.move(a);return}
   if(a==='sound'){this.menu.invoke('sound');return}
   if(p==='ending'){
     if(['ok','back','skip','pause','special'].includes(a))this.result();
     return
   }
   if(a==='ok'||a==='special'){
     if(a==='special'&&p==='crew'&&s.mode==='pick')return;
     if(p==='crew')a=s.mode==='intro'?'skip':'choose';
     else if(p==='run'){
       if(r.status==='recover'){r.recover();this.fx('cancelHuff');return}
       if(r.alive)r.special();return
     }else a=this.menus[this.focus];
   }
   if(a==='help'){
    if(p==='help')a='back';
    else{this.helpBack=p==='run'?'pause':p;this.phase('help');return}
   }
   if(a==='motion'){this.menu.invoke('motion');return}
   if(a==='route'&&['pause','crew','clear','results'].includes(p)){
     this.back=p;this.showMap=false;this.phase('route');this.focus=j.unlock;return
   }
   if(p==='crew'){
    if(a==='hug'){
      if(this.id==='bewkie'&&s.mode==='pick'&&s.t-this.hug>.42){this.hug=s.t;this.cue('snort')}
      return
    }
    if(a==='pause')a='skip';
    if(s.mode==='chosen'&&(a==='skip'||a==='choose')){this.start();return}
    if(s.mode==='chosen'&&!['back','skip'].includes(a))return;
    this.hug=-10;const old=s.mode;this.menu.invoke(a);
    if(s.mode!==old)this.serial++;
    return
   }
   if(p==='route'&&(a==='map'||this.showMap&&['back','pause'].includes(a))){
     this.showMap=!this.showMap;this.phase('route');return
   }
   if(a==='back'||a==='pause'){
    if(p==='run')this.pause();
    else if(p==='pause')this.phase('run');
    else if(p==='help')this.phase(this.helpBack);
    else if(p==='route')this.phase(this.back);
    else if(p==='reset')this.phase('route');
    else this.crew();
    return
   }
   if(a==='crew'){this.crew();return}
   if(a==='relax'){
    j.relaxed=!j.relaxed;j.write();if(r)r.relaxed=j.relaxed;this.cue('next');return
   }
   if(a==='reset'&&p==='route'){this.phase('reset');return}
   if(a==='erase'&&p==='reset'){j.reset();this.crew();return}
   if(a==='continue'){this.start(j.unlock);return}
   if(p==='route'&&a?.startsWith('stop')){
     const i=Number(a.slice(4));if(Number.isInteger(i)&&i>=0&&i<=j.unlock)this.start(i);
     return
   }
   if(a==='resume'&&p==='pause')this.phase('run');
   if(a==='again')this.start(p==='results'?0:r.level);
   if(a==='nextStage'&&p==='clear')this.start(r.level+1);
   if(a==='ending'&&p==='results')this.finale();
   if(a==='extra'&&p==='results')this.finale(true);
   if(a==='skip'&&p==='run'&&r.status==='recover'){r.recover();this.fx('cancelHuff')}
 }
 update(dt){
   if(!this.active)return;
   this.clock+=dt;this.age=(this.age||0)+dt;
   if(this.page==='crew'){
    const s=this.s,mode=s.mode,old=s.elapsed;
    this.menu.tick(dt);
    if(mode==='intro'&&old<.24&&s.elapsed>=.24)this.cue('tap');
    if(s.mode!==mode)this.serial++;
    if(s.mode==='lift')this.start()
   }else if(this.page==='run'){
    const r=this.run;r.update(dt);
    if(r.status==='retry')this.phase('retry');
    if(r.status==='finished'&&!r.recorded){this.progress.finish(r.level,r.ribbons);r.recorded=true}
    if(r.status==='finished'&&r.age>=.31){
      if(r.level===N-1)this.finale();
      else{this.phase('clear');this.cue('win')}
    }
   }else if(this.page==='ending'){
    const e=this.ending,prev=e.t;e.t+=dt;
    if(!e.after){
      for(let [t,key] of [[.01,'climb'],[.36,'pant'],[.669,'pant'],[.969,'pant'],[3.59,'snore'],[5.14,'snort']])if(prev<t&&t<=e.t)this.cue(key);
      if(e.t>=7.44)this.result()
    }
   }
   if((this.page==='run'||this.page==='crew'&&this.menu.unlocked)&&this.clock>=this.nextBeat){
     this.cue('music',{beat:this.beat++,level:this.run?.level||0});this.nextBeat=this.clock+.216;
   }
 }
}
