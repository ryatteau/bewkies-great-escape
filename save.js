import {N} from './courses.js';
export const key='bewkie.road.v1';
export function memory(prefix=''){
 const copy=new Map();
 return {getItem(k){if(copy.has(k))return copy.get(k);try{return localStorage.getItem(prefix+k)}catch{return null}},
  setItem(k,v){copy.set(k,v);try{localStorage.setItem(prefix+k,v)}catch{}}};
}
export class Journal{
 constructor(store){
   this.store=store;
   let data;
   try{data=JSON.parse(store.getItem(key)||'{}')}catch{}
   if(data?.version!==1)data={};
   this.relaxed=data.relaxed===true;
   this.stars=Array.from({length:N},(_,n)=>{
      const v=data.ribbons?.[n];
      return Number.isInteger(v)&&v>=0&&v<8?v:0;
   });
   this.unlock=0;
   while(this.unlock<N-1&&(this.stars[this.unlock]&1))this.unlock++;
 }
 get done(){return this.unlock===N-1&&!!(this.stars[N-1]&1)}
 write(){try{this.store.setItem(key,JSON.stringify({version:1,relaxed:this.relaxed,ribbons:this.stars}))}catch{}}
 finish(i,bits){
   if(i>this.unlock||i<0)return;
   this.stars[i]|=1|(bits&6);this.unlock=Math.min(N-1,Math.max(i+1,this.unlock));this.write()
 }
 reset(){this.stars.fill(0);this.unlock=0;this.write()}
}
