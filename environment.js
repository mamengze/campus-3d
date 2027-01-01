// Common environment contract for the model adapter, renderer and offline gallery.
// Colours are sRGB hexadecimal. Key vectors are in the campus coordinate system.
(function(root){
 'use strict';
 const source={
   pin:'ca252a790a8c7003f6a1d235b0e9073b98df7d8f56ec825c2815422834016cfd',
   module:'e1bfc0f69f5cd746f342fe77d93eb9e97c7926ac76d811949c86e66bdc314f3d',
   reference:'09 / 509',near:64,far:1300,
   camera:{realEye:[-58.8402575271668,214.9571143305372,400.26862973248774],
    quat:[-0.3267535774438735,-0.09328672261262196,-0.03242764630496613,0.9399351758323264],
    fov:47.55317042589379,aspect:16/9}, seed:4085
 };
 const clock={latitude:38.304,longitude:116.838,storageKey:'campus-environment-clock-v1',
  seasonByMonth:['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'],
  dayAltitude:6,nightAltitude:-6};
 const seasons={
  spring:{label:'春',weights:[1,0,0,0],spread:.9,height:.96,alpha:.373,blossom:1,snow:0,canal:[.042,.202,.222],
   fill:0xffedf2,leaves:0xff8cbb,glow:0xd3edff,ground:0xefccac,fog:0xb0d8d2,
   keyScale:[1,1,1],nightTint:[1.12,.96,1.02],energy:[1,1.06,1.12]},
  summer:{label:'夏',weights:[0,1,0,0],spread:1.137,height:1.04,alpha:.225,blossom:0,snow:0,canal:[.013,.144,.203],
   fill:0xceebff,leaves:0x64ac4f,glow:0xb4dfff,ground:0xe2e8ba,fog:0x8bc1dd,
   keyScale:[.92,.94,1.13],nightTint:[.913,1.043,1.04],energy:[.98,1.02,1.06]},
  autumn:{label:'秋',weights:[0,0,1,0],spread:1,height:1,alpha:.283,blossom:0,snow:0,canal:[.024,.14,.185],
   fill:0xffd5bb,leaves:0xff8831,glow:0xabceff,ground:0xefad7b,fog:0xd7c4a2,
   keyScale:[1.04,1.08,1],nightTint:[1.08,1,.91],energy:[1,1.02,1.07]},
  winter:{label:'冬',weights:[0,0,0,1],spread:0,height:.93,alpha:.99,blossom:0,snow:1,canal:[.035,.092,.155],
   fill:0xb3d5ff,leaves:0x8fb2d1,glow:0xb5d8ff,ground:0xb3c7dc,fog:0xb8cce3,
   keyScale:[.89,.95,1],nightTint:[1,1,1],energy:[.98,.97,1]}
 };
 const periods={
  day:{label:'白天',index:0,sun:[-.78,1.09,.46],key:0xfff1dc,power:3.54,hemi:.88,rim:.246,fog:.00051,
   environment:.258,warm:.12,shade:.89,night:0,dusk:0,clock:0,lamp:0,sky:0xcadff5,haze:0xb6d5eb},
  dusk:{label:'傍晚',index:1,sun:[-1,.279,.47],key:0xffab58,power:4.25,hemi:.57,rim:.20,fog:.00065,
   environment:.144,warm:.97,shade:.94,night:.04,dusk:1,clock:4.88,lamp:.72,sky:0xb7b8f2,haze:0xf1a172},
  night:{label:'夜晚',index:2,sun:[.58,.82,-.66],key:0xaccbff,power:.337,hemi:.254,rim:.11,fog:.00103,
   environment:.057,warm:.04,shade:.75,night:1,dusk:0,clock:8,lamp:1,sky:0x7092f8,haze:0x1f395e}
 };
 // Seasonal changes in the sun path and bounce light; the moon and evening
 // key direction stay consistent across all 4 readings.
 const daylight={spring:[-.77,.86,.48],summer:[-.72,1.38,.49],autumn:[-.88,.73,.58],winter:[-.98,.55,.35]};
 const lampGroups={north:1,park:1,water:1,bridge:1,sports:1,paths:1,avenue:1,arch:1};
 const resolve=(season,period)=>{
   if(!Object.hasOwn(seasons,season)||!Object.hasOwn(periods,period))throw new RangeError('Unknown campus environment');
   const leaf=seasons[season],time=periods[period];
   return {id:season+'-'+period,season,period,leaf,time,sun:period==='day'?daylight[season]:time.sun,
     power:time.power*leaf.keyScale[time.index],exposure:leaf.energy[time.index],snow:leaf.snow,
     preservePose:true};
 };
 const list=Object.keys(seasons).flatMap(s=>Object.keys(periods).map(p=>s+'-'+p));
 const api={version:'campus-environment-1',source,clock,seasons,periods,lampGroups,list,resolve};
 function freeze(x){if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x)}}
 freeze(api);root.CampusEnvironment=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
