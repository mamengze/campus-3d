// Hand-built Huracán study for the local campus demo. Coordinates [right, up, front].
// No manufacturer files, third party meshes, decals, or brand emblems are used.
window.createHuracan=T=>{
 const root=new T.Group();root.name='Huracán · 自制试车 R01';
 const paint=(color,metalness=.22,roughness=.38)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide,flatShading:true});
 const lit=c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide});
 const gold=paint(0xffb800,.12,.24),yellow=paint(0xffce15,.14,.27),edge=paint(0xe68402,.25,.28),black=paint(0x141a24,.22),dark=paint(0x060b11,.14),fin=paint(0x29313d,.34),glass=paint(0x183147,.34,.21),sky=paint(0x406079,.28,.16),silver=paint(0xb0bcc5,.42),iron=paint(0x5a626b,.46),red=lit(0xff3927),light=lit(0xf2fcff),brake=lit(0x8f1919),rubber=paint(0x171b20,.04,.89);
 const pools=new Map(),v=(x,y,f)=>[x,y,-f];
 function face(mat,...ps){let arr=pools.get(mat);if(!arr)pools.set(mat,arr=[]);for(let j=2;j<ps.length;j++)arr.push(...v(...ps[0]),...v(...ps[j-1]),...v(...ps[j]))}
 function mesh(g,m,parent=root){let o=new T.Mesh(g,m);parent.add(o);return o}
 function box(x,y,f,w,h,d,m,parent=root){let obj=mesh(new T.BoxGeometry(w,h,d),m,parent);obj.position.set(x,y,-f);return obj}
 // Stations along the sill, belt, shoulder, greenhouse and roof. Wheel openings follow the tyre.
 const stations=[[-2.19,.868,.61,.77,.69,.75],[-2.12,.945,.69,.80,.79,.82],[-1.94,.978,.72,.855,.82,.845],[-1.65,.999,.765,.87,.85,.858],[-1.32,1,.79,.90,.87,.89],[-1.04,.986,.777,.89,.88,.91],[-.75,.944,.724,.86,.855,.89],[-.38,.924,.67,.83,.809,.827],[.28,.908,.635,.806,.76,.79],[.78,.93,.64,.777,.693,.676],[1.04,.974,.72,.81,.647,.632],[1.31,.981,.724,.791,.61,.596],[1.64,.955,.666,.726,.557,.52],[1.9,.916,.585,.611,.526,.489],[2.13,.827,.515,.528,.48,.446],[2.23,.676,.433,.462,.437,.423]];
 function belt(f){let k=stations.findIndex(q=>q[0]>=f);if(k<1)return stations[k<0?stations.length-1:0];let a=stations[k-1],b=stations[k];return a.map((n,i)=>n+(b[i]-n)*(f-a[0])/(b[0]-a[0]))}
 const axles=[-1.32,1.30],cuts=stations.map(a=>a[0]);for(let mid of axles)for(let i=0;i<=20;i++)cuts.push(mid+.399*Math.cos(i*Math.PI/20));cuts.sort((a,b)=>a-b);
 for(let side of [-1,1]){
  const P=(x,y,f)=>[side*x,y,f],Q=(mat,...pts)=>face(mat,...pts.map(a=>P(...a)));
  function slice(f){let [,w,b,t,hood,m]=belt(f),d=Math.min(...axles.map(n=>Math.abs(f-n))),arch=d<.39901,lo=arch?.34+Math.sqrt(Math.max(0,.399**2-d*d)):.135;let r=arch?w:w-.083;
   return [P(r,lo,f),P(w,Math.max(lo+.012,b,.766-.58*(f-1.28)**2),f),P(w*.942,t,f),P(w*.715,Math.max(hood,.753-.62*(f-1.24)**2),f),P(0,Math.max(m,.699-.56*(f-1.17)**2),f)]}
  for(let i=1;i<cuts.length;i++){let a=slice(cuts[i-1]),b=slice(cuts[i]);for(let k=0;k<4;k++)face([gold,yellow,gold,yellow][k],a[k],b[k],b[k+1],a[k+1]);face(dark,a[0],b[0],P(0,.139,cuts[i]),P(0,.139,cuts[i-1]))}
  for(let mid of axles)for(let j=0;j<22;j++){
   let arc=(i,r)=>{let t=i/22*Math.PI,f=mid+r*Math.cos(t);return P(belt(f)[1]+.008,.34+Math.sin(t)*r,f)};
   face(edge,arc(j,.393),arc(j+1,.393),arc(j+1,.419),arc(j,.419));face(dark,arc(j,.393),arc(j+1,.393),P(.665,.33,mid))}
  // Cabin with small rear quarters, roof rails, mirrors and raked front glass.
  Q(black,[.86,.755,.81],[.679,1.128,.138],[.617,1.167,-.569],[.762,.857,-1.42],[.86,.78,-.79]);
  Q(glass,[.871,.782,.738],[.685,1.102,.105],[.636,1.132,-.446],[.785,.844,-.788]);
  Q(sky,[.872,.79,.75],[.692,1.087,.085],[.731,1.012,.075],[.843,.80,.58]);
  Q(glass,[.839,.791,.865],[.651,1.143,.122],[0,1.17,.192],[0,.746,.97]);
  Q(black,[.86,.753,.93],[.841,.806,.855],[0,.76,.97],[0,.705,1.05]);
  Q(yellow,[.853,.801,.842],[.688,1.137,.12],[.645,1.168,.111],[.833,.795,.894]);
  Q(yellow,[.648,1.17,.117],[0,1.192,.195],[0,1.197,-.562],[.627,1.173,-.58]);
  Q(gold,[.625,1.178,-.574],[.735,.894,-1.68],[.82,.87,-1.49],[.756,.896,-.934]);
  Q(glass,[0,1.17,-.565],[.595,1.152,-.58],[.672,.9,-1.553],[0,.939,-1.553]);
  Q(black,[.966,.178,-.925],[.99,.109,-.97],[.941,.108,.983],[.901,.165,.902]);
  Q(edge,[.928,.18,-.88],[.964,.236,-.819],[.97,.156,.91]);
  Q(dark,[.944,.219,-.791],[.983,.674,-.941],[.949,.604,-.489]);
  Q(gold,[.96,.229,-.764],[.963,.553,-.462],[.938,.625,.81]);
  Q(fin,[.933,.69,-.59],[.936,.704,-.564],[.928,.683,-.385],[.928,.664,-.388]);
  box(side*.92,.834,.54,.24,.031,.038,black).rotation.z=side*.31;box(side*1.043,.884,.548,.135,.076,.169,gold).rotation.y=side*.25;box(side*1.043,.88,.464,.119,.047,.009,glass);
  // Deep front intakes and bifurcated running lamps.
  Q(gold,[0,.423,2.231],[.68,.462,2.232],[.912,.417,2.039],[.85,.137,2.091],[0,.126,2.212]);
  Q(dark,[.18,.16,2.239],[.43,.371,2.242],[.86,.4,2.138],[.793,.135,2.149]);
  Q(black,[0,.152,2.246],[0,.26,2.236],[.231,.245,2.243],[.145,.146,2.248]);
  Q(black,[.38,.491,2.151],[.784,.535,2.094],[.892,.684,1.699],[.574,.586,1.932]);
  Q(light,[.434,.515,2.133],[.769,.559,2.063],[.843,.652,1.817],[.744,.583,2.01]);
  Q(light,[.628,.548,2.057],[.595,.597,1.937],[.675,.567,2.039]);
  Q(black,[0,.102,2.257],[.901,.097,2.153],[.942,.147,2.038],[0,.143,2.231]);
  // Rear fascia, blade lights, diffuser and four exhaust tips.
  Q(gold,[0,.803,-2.171],[.877,.8,-2.15],[.971,.677,-2.122],[.941,.243,-2.117],[0,.194,-2.192]);
  Q(black,[0,.751,-2.212],[.923,.753,-2.176],[.89,.551,-2.193],[0,.573,-2.248]);
  Q(dark,[0,.547,-2.255],[.913,.523,-2.213],[.84,.349,-2.228],[0,.337,-2.26]);
  Q(edge,[.881,.364,-2.22],[.932,.531,-2.208],[.968,.637,-2.128],[.938,.271,-2.149],[.716,.203,-2.232]);
  Q(black,[0,.327,-2.261],[.864,.349,-2.235],[.772,.101,-2.232],[0,.128,-2.257]);
  Q(red,[.302,.683,-2.241],[.892,.72,-2.206],[.87,.671,-2.217],[.381,.641,-2.249]);
  for(let x of [.45,.596,.742])Q(red,[x,.681,-2.247],[x+.051,.687,-2.245],[x+.14,.599,-2.244],[x+.094,.602,-2.244]);
  for(let i=0;i<6;i++)box(side*(.086+i*.143),.441,-2.248,.008,.148,.019,fin).rotation.z=side*.38;
  for(let x of [.58,.761]){
   let tip=mesh(new T.CylinderGeometry(.086,.088,.157,18),silver);tip.rotation.x=Math.PI/2;tip.position.set(side*x,.274,2.224);
   let hole=mesh(new T.CylinderGeometry(.067,.063,.018,18),dark);hole.rotation.x=Math.PI/2;hole.position.set(side*x,.274,2.3)}
  for(let i=0;i<3;i++)box(side*(.08+.14*i),.208,-2.248,.018,.186,.14,fin);
 }
 for(let i=0;i<6;i++){let f=-.72-.15*i;box(0,1.168-.041*i,f,1.19+.024*i,.032,.114,black).rotation.x=-.24}
 box(0,.854,-1.964,1.68,.04,.135,black);box(0,.561,-2.264,.5,.027,.017,brake);box(0,.661,-2.251,.288,.026,.013,silver);box(0,.414,-2.279,.405,.109,.019,fin);
 box(0,.135,.023,1.48,.08,4.18,dark);
 for(let [mat,coords] of pools){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.computeVertexNormals();mesh(g,mat)}
 const wheels=[];
 for(let f of axles)for(let side of [-1,1]){
  let pivot=new T.Group(),hub=new T.Group();root.add(pivot);pivot.add(hub);pivot.position.set(.846*side,.346,-f);wheels.push({pivot,hub,f});
  function disk(r,w,x,m){let o=mesh(new T.CylinderGeometry(r,r,w,32),m,hub);o.rotation.z=Math.PI/2;o.position.x=x*side;return o}
  disk(.344,.253,0,rubber);disk(.266,.022,.124,black);disk(.207,.02,.14,iron);disk(.081,.033,.162,black);disk(.033,.035,.168,gold);
  const ring=mesh(new T.TorusGeometry(.244,.013,6,36),silver,hub);ring.rotation.y=Math.PI/2;ring.position.x=side*.154;
  for(let n=0;n<5;n++){let a=n*Math.PI*.4;for(let tilt of [-.22,.22]){let blade=box(.16*side,.144*Math.cos(a+tilt/2),-.144*Math.sin(a+tilt/2),.024,.201,.027,fin,hub);blade.rotation.x=a+tilt}}
 }
 // Contact shade is independent of the host's static shadow map.
 const cv=document.createElement('canvas');cv.width=cv.height=128;let ctx=cv.getContext('2d'),grad=ctx.createRadialGradient(64,64,20,64,64,64);grad.addColorStop(0,'#030913e0');grad.addColorStop(.6,'#070f19a9');grad.addColorStop(1,'#07112100');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 let shade=mesh(new T.PlaneGeometry(3.32,6.48),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}));shade.rotation.x=-Math.PI/2;shade.position.y=.009;
 return {root,pose(turn,spin,stop){brake.color.setHex(stop?0xff3522:0x7c1714);for(let {pivot,hub,f} of wheels){if(f>0)pivot.rotation.y=-turn;hub.rotation.x=-spin}}};
};
