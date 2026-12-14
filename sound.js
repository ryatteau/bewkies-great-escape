// Use the same synthesizer for live play and the offline film mix.
import {seedRandom} from './courses.js';
export function band(ctx){
 const mix=ctx.createGain(),voice=ctx.createGain();voice.connect(mix);mix.connect(ctx.destination);
 mix.gain.value=.81;
 const rnd=seedRandom(607),noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
 let data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=rnd()*2-1;
 function play(key,{beat=0,index=0}={},when=ctx.currentTime){
   function note(f,d,a,o=0,to=f,type='sine',channel=mix){
    let t=o+when,g=ctx.createGain(),s;
    if(type==='noise'){
     s=ctx.createBufferSource();s.buffer=noise;s.loop=true;
     const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=f;
     filter.frequency.exponentialRampToValueAtTime(to,t+d);filter.Q.value=2.8;
     s.connect(filter).connect(g)
    }else{
      s=ctx.createOscillator();s.type=type;
      s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(to,t+d);s.connect(g)
    }
    g.connect(channel);g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(a,t+.009);
    g.gain.exponentialRampToValueAtTime(.00001,t+d);
    s.start(t);s.stop(t+d+.01)
   }
   function pluck(f,vol=.058,delay=0){
     note(f,.59,vol,delay,f*.998,'triangle');note(f*2.001,.27,vol*.64,delay+.006);note(f*3.004,.16,vol*.4,delay+.001)
   }
   if(key==='music'){
     const chord=[[196,293.66,392,493.88,587,784],[165,247,330,392,494,659],[131,196,262,330,392,523],[147,220,294,370,440,587]][(beat>>3)%4];
     if(beat%4===0)pluck(chord[0],.058);
     if(beat%8!==7)pluck(chord[[2,4,3,5,1,3,4,5][beat%8]],.032);
     if(beat%4===2)note(1887,.144,.018,0,811,'noise')
   }else if(key==='bark'){
     for(let d of [0,.269]){note(364,.282,.109,d,107,'triangle');note(916,.23,.133,d,233,'noise');note(252,.226,.08,d,117)}
   }else if(key==='huff'){
     voice.gain.cancelScheduledValues(when);voice.gain.setValueAtTime(1,when);
     note(223,.226,.05,.341,52,'noise',voice);note(433,.237,.071,.522,181,'noise',voice);
     note(513,.507,.036,.74,1229,'triangle',voice);note(1050,.36,.023,.936,399,'triangle',voice)
   }else if(key==='cancelHuff')voice.gain.setValueAtTime(0,when);
   else if(key==='snore'||key==='snort'||key==='pant'){
     let f=key==='pant'?873:214,d=key==='snore'?.913:.254;
     note(f,d,.136,0,f*2,'noise');note(91,d,.041,0,143,'triangle');
     if(key==='snore')for(let i=0;i<10;i++)note(95+i*3,.121,.03,i*.053,68,'triangle')
   }else if(key==='squeak'||key==='family'){
     note(837,.166,.075,0,1781,'triangle');note(1553,.201,.092,.078,526,'triangle')
   }else if(key==='bell'||key==='save'){
    note(1433,.743,.076);note(2031,.514,.035,.091)
   }else if(key==='start'){
     pluck([392,587,331,523,698,440,294][index]);note(index===1?871:431,.29,.048,.186,666,'noise')
   }else if(key==='win'||key==='choose'||key==='gate'||key==='climb'){
    [392,494,587,784,988,1175].forEach((v,j)=>pluck(v,.071,.077*j))
   }else if(key==='special'||key==='shortcut'){[659,988,1318].forEach((f,j)=>pluck(f,.07,.075*j))}
   else if(key==='tap'||key==='paw'){note(key==='tap'?684:148,.13,.067,0,75);note(1517,.099,.044,.04,287,'noise')}
   else if(key==='whistle'||key==='throw')note(742,.284,.067,0,1463);
   else if(key==='oops'){note(365,.365,.1,0,119,'triangle');note(167,.243,.093,.122,86)}
   else if(key==='next')pluck(523);
   else note(key==='engine'?205:1531,.38,.087,0,241,'noise')
 }
 return {play,mix}
}
export class Sound{
 unlock(){
  if(!window.AudioContext)return;
  if(!this.ctx){this.ctx=new AudioContext();this.band=band(this.ctx)}
  if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
 }
 volume(on){if(this.band)this.band.mix.gain.value=on?.81:0}
 play(...args){this.band?.play(...args)}
}
export async function mixFilm(events,seconds){
 const hz=44100,ctx=new OfflineAudioContext(1,seconds*hz,hz),score=band(ctx);
 for(let [e,d,t] of events)score.play(e,d,t);
 const pcm=(await ctx.startRendering()).getChannelData(0);
 const bytes=new ArrayBuffer(44+pcm.length*2),v=new DataView(bytes);
 const u=(at,val)=>v.setUint32(at,val,true),word=(at,val)=>v.setUint16(at,val,true);
 const put=(at,s)=>[...s].forEach((c,j)=>v.setUint8(at+j,c.charCodeAt(0)));
 put(0,'RIFF');u(4,bytes.byteLength-8);put(8,'WAVEfmt ');u(16,16);word(20,1);word(22,1);
 u(24,hz);u(28,hz*2);word(32,2);word(34,16);put(36,'data');u(40,bytes.byteLength-44);
 pcm.forEach((sample,i)=>v.setInt16(44+i*2,Math.tanh(sample*2.9)*31900,true));return bytes
}
