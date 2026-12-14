import {initWorld} from './world.js';
import {Neighborhood} from './neighborhood.js';
import {runners,rig} from './motion.js';
import {crew} from './roster.js';
import {captions} from './courses.js';
import {Game} from './game.js';
import {memory} from './save.js';
import {Sound} from './sound.js';
import {Input,bind,controls} from './input.js';
import {hud} from './hud.js';

const canvas=document.querySelector('#view'),ctx=canvas.getContext('2d',{alpha:false});
const photo=async file=>{const p=new Image();p.src='./assets/'+file;await p.decode();return p};
for(const p of crew){
 p.line=captions[p.id];
 if(p.id==='pup'){p.name='Draco';p.role='The chaser'}
 if(p.id==='kiki')p.name='Kiki';
}
const [world,animals,yard,crossing,map]=await Promise.all([initWorld(),runners(),photo('yard.png'),photo('crossing.png'),photo('loop.svg'),document.fonts.load('56px Lilita'),document.fonts.load('850 26px Nunito')]);
rig(world.pets.find(p=>p.entry.id==='bewkie'));
const hood=new Neighborhood(world,animals);
document.querySelector('#loading').style.display='none';
const draw=hud(canvas,world,hood,{yard,crossing,map});
{
 document.title='Bewkie’s Great Escape';
 const sound=new Sound(),game=new Game(memory(),matchMedia('(prefers-reduced-motion: reduce)').matches,(...args)=>sound.play(...args));
 const input=new Input(game,()=>sound.unlock()),bar=document.querySelector('#controls'),read=document.querySelector('#read');
 canvas.setAttribute('aria-label','Bewkie’s Great Escape. Press H for controls. Use arrow keys to move, Space for an ability and Esc to pause.');
 let stamp=0,ratio=1,serial=-1;
 function size(){
  ratio=Math.min(devicePixelRatio||1,2.2,Math.sqrt(1966080/(innerWidth*innerHeight)));
  canvas.width=Math.round(innerWidth*ratio);canvas.height=Math.round(innerHeight*ratio)
 }
 size();addEventListener('resize',size);
 bind(input,canvas,bar,on=>{stamp=0;sound.volume(on&&!game.s.muted)});
 function frame(t){
   let dt=stamp?Math.min(.096,(t-stamp)/1000):0;stamp=t;
   let controller=Array.from(navigator.getGamepads?.()||[]).find(a=>a?.connected&&a.mapping==='standard');
   input.tick(dt,controller);game.update(dt);sound.volume(game.active&&!game.s.muted);
   if(game.active||serial!==game.serial){
    const hit=draw(game,dt,ratio);controls(bar,hit,ratio);
    const status=game.page==='crew'?('Meet the crew. '+crew[game.s.i].name+'. '+crew[game.s.i].line):game.page==='run'?game.run.c.name+'. '+game.run.guidance(game.touch):game.page;
    if(read.textContent!==status)read.textContent=status;
    serial=game.serial
   }
   requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame);
}
