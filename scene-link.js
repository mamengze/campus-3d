// One selection for every camera. The movie gets a temporary winter-night view.
(()=>{
'use strict';
const env=CampusEnvironment, clock=CampusClock.create(), root=document.documentElement;
const listeners=new Set(), night={season:'winter',period:'night'};
let saved=false;
try {
 const item=JSON.parse(localStorage.getItem(env.clock.storageKey));
 saved=!!item&&(item.auto===true||env.list.includes(item.season+'-'+item.period));
} catch {}
let hold=false,until=0,fade=null;
const get=()=>hold?{...night,auto:clock.get().auto}:clock.get();
let emitted='';
function sync(){
 const s=get(), id=s.season+'-'+s.period;
 if(emitted===id+':'+s.auto)return;
 emitted=id+':'+s.auto;
 root.dataset.sceneryTarget=id;
 root.dataset.sceneryAuto=String(s.auto);
 listeners.forEach(fn=>fn(s));
}
clock.subscribe(sync);
function cancel(){clearTimeout(until);until=0;hold=false}
function release(){cancel();sync()}
function select(q){
 const curr=get();saved=true;cancel();
 clock.select({season:q.season??curr.season,period:q.period??curr.period});sync();
}
function setAuto(value){
 const curr=get();saved=true;cancel();
 if(value)clock.setAuto(true);
 else clock.select(curr);
 sync();
}
function subscribe(fn){listeners.add(fn);fn(get());return ()=>listeners.delete(fn)}
function clear(){
 if(!fade)return;
 const f=fade;fade=null;f.parentElement?.remove();f.width=f.height=1;
}
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
function blend(canvas,paintLast){
 clear();
 if(document.hidden||reduce.matches||!canvas.offsetHeight||!canvas.animate||
     document.getElementById('film09')?.open||document.getElementById('hello20')?.open||
     document.getElementById('f09fade'))return null;
 // Redraw the cached post-process target once, even with preserveDrawingBuffer=false.
 paintLast();
 const still=document.createElement('canvas');
 still.setAttribute('aria-hidden','true');
 const scale=Math.min(1,(matchMedia('(pointer:coarse)').matches?864:1440)/Math.max(1,canvas.width,canvas.height));
 still.width=Math.max(1,Math.round(canvas.width*scale));still.height=Math.max(1,Math.round(canvas.height*scale));
 const ctx=still.getContext('2d',{alpha:false});
 if(!ctx)return null;
 ctx.drawImage(canvas,0,0,still.width,still.height);
 return ()=>{
   clear();fade=still;
   const layer=document.createElement('div');
   layer.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden';
   layer.setAttribute('aria-hidden','true');still.style.pointerEvents='none';
   layer.append(still);canvas.after(layer);
   const anim=layer.animate([{opacity:1},{opacity:0}],{duration:520,easing:'ease-in-out',fill:'forwards'});
   const done=()=>{if(fade===still)clear();layer.remove()};
   anim.onfinish=anim.oncancel=done;
 };
}
for(const e of ['pointerdown','wheel','keydown','resize','pagehide'])window.addEventListener(e,clear,{capture:true,passive:true});
const controller=Object.freeze({get,subscribe,select,setAuto});
window.sceneLink=Object.freeze({
 controller,blend,
 begin(play,returning){
  clear();cancel();hold=!!play&&!returning;sync();
 },
 finish(ended){
  if(!hold)return;
  if(ended&&!saved){select(night);return}
  if(!ended||clock.get().season+'-'+clock.get().period==='winter-night')return release();
  // Honour an existing preference only once the visible cut has finished.
  // Manual input during this interval takes precedence.
  clearTimeout(until);until=setTimeout(release,1250);
 }
});
})();