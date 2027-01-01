/* One control travels with the current campus surface. The viewer owns its clock. */
(() => {
  'use strict';
  const by=id=>document.getElementById(id);
  let mounted=null;
  const icon=(path,kind='')=>'<svg class="'+kind+'" aria-hidden="true" viewBox="0 0 24 24">'+path+'</svg>';
  const icons={
    day:icon('<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'),
    dusk:icon('<path d="M2 16h20M6 20h12M7 16a5 5 0 0 1 10 0M12 4v3M4 8l2 2m14-2-2 2"/>'),
    night:icon('<path d="M20.6 14.1A9 9 0 0 1 10 3a9 9 0 1 0 10.6 11.1ZM17.5 3v5m-2.5-2.5h5"/>'),
    down:icon('<path d="m6 9 6 6 6-6"/>','sc-down'),
    close:icon('<path d="m6 6 12 12M18 6 6 18"/>')
  };

  window.mountScenery=function mountScenery(controller) {
    if(mounted)return mounted;
    const env=window.CampusEnvironment;
    const header=by('light')?.parentElement||document.querySelector('body>header');
    const film=by('f09top'),sky=by('f09sky');
    const body=document.body;
    const button=document.createElement('button'), panel=document.createElement('dialog');
    const abort=new AbortController();
    const listen=(el,event,handler,options={})=>el?.addEventListener(event,handler,{...options,signal:abort.signal});
    const activeKeys=[];
    let last='',tick=0,positionFrame=0,outside=false,field=null;
    button.id='sceneryOpen';
    button.type='button';
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-controls','sceneryPanel');
    button.setAttribute('aria-expanded','false');
    button.innerHTML='<span class="sc-emblem"></span><span class="sc-name"></span>'+icons.down;
    panel.id='sceneryPanel';
    panel.setAttribute('aria-labelledby','sceneryTitle');
    panel.innerHTML=[
      '<div class="sc-heading"><h2 id="sceneryTitle">校园景色</h2>',
      '<span class="sc-current" aria-live="polite" aria-atomic="true"></span>',
      '<button type="button" id="sceneryClose" title="关闭" aria-label="关闭景色面板">'+icons.close+'</button></div>',
      '<div class="sc-seasons" role="group" aria-label="季节"></div>',
      '<div class="sc-periods" role="group" aria-label="时段"></div>',
      '<div class="sc-auto">',
      '<button id="sceneryFollow" type="button" role="switch" aria-checked="false" aria-label="跟随现实时间" aria-describedby="sceneryHint">',
      '<span class="sc-toggle" aria-hidden="true"></span><span>跟随现实时间</span><span class="sc-state"></span>',
      '<time id="sceneryTime"></time></button>',
      '<p id="sceneryHint">按沧州的季节和日照切换，清晨也用傍晚光影。手动选景会关闭跟随。</p></div>'
    ].join('');
    body.append(panel);
    const find=s=>panel.querySelector(s);
    function add(name,values){
      const group=find(name==='season'?'.sc-seasons':'.sc-periods');
      for(const [value,meta] of Object.entries(values)){
        const b=document.createElement('button');
        b.type='button';
        b.dataset[name]=value;
        if(name==='period')b.innerHTML=icons[value]||'';
        b.append(meta.label);
        if(name==='season')b.setAttribute('aria-label',meta.label+'季');
        b.onclick=()=>controller.select({[name]:value});
        group.append(b);activeKeys.push({b,name,value})
      }
    }
    add('season',env.seasons);add('period',env.periods);
    function refresh(state=controller.get()){
      if(button.disabled)return;
      const {season,period,auto}=state;
      const id=season+'-'+period;
      const label=env.seasons[season].label+' · '+env.periods[period].label;
      if(id!==last){
        button.querySelector('.sc-emblem').innerHTML=icons[period]||'';
        button.querySelector('.sc-name').textContent=label;
        button.dataset.current=panel.dataset.current=last=id;
        for(const {b,name,value} of activeKeys)b.setAttribute('aria-pressed',String(state[name]===value));
        find('.sc-current').textContent=label;
      }
      button.dataset.auto=String(!!auto);
      const detail='校园景色，'+label+(auto?'，跟随现实时间':'');
      button.setAttribute('aria-label',detail);button.title=detail;
      by('sceneryFollow').setAttribute('aria-checked',String(!!auto));
      find('.sc-state').textContent=auto?'开':'关';
    }
    const pad=n=>String(n).padStart(2,'0');
    function time(){
      clearTimeout(tick);
      if(!panel.open||document.hidden)return;
      const date=new Date(Date.now()+8*3600000);
      by('sceneryTime').textContent='北京时间 '+pad(date.getUTCHours())+':'+pad(date.getUTCMinutes());
      tick=setTimeout(time,60020-Date.now()%60000);
    }
    function position(){
      if(!panel.open)return;
      const rect=button.getBoundingClientRect();
      // Desktop anchors to the button. The phone sheet ignores both variables.
      panel.style.setProperty('--sc-right',Math.max(12,document.documentElement.clientWidth-rect.right)+'px');
      panel.style.setProperty('--sc-top',Math.round(rect.bottom+9)+'px');
    }
    function placeSoon(){
      cancelAnimationFrame(positionFrame);
      if(panel.open)positionFrame=requestAnimationFrame(position)
    }
    function close(){
      if(panel.open)panel.close();
      button.setAttribute('aria-expanded','false');
      clearTimeout(tick);outside=false;
    }
    function normalRoute(){
      if(body.classList.contains('in-field'))return by('field')?.querySelector('#v-top .v-actions')||header;
      if(film&&sky&&!sky.hidden&&body.classList.contains('entry09-live'))return film;
      return header;
    }
    function route(){
      const host=normalRoute();
      if(!host)return;
      if(host!==button.parentNode){
        close();
        if(host===header)host.insertBefore(button,by('find'));
        else if(host===film)host.append(button);
        else host.insertBefore(button,by('v-map'));
      }
      const currentField=by('field');
      if(currentField!==field&&currentField){
        field=currentField;
        observe.observe(field,{attributes:true,attributeFilter:['hidden','data-d24','data-mode']});
      }
      if(panel.open&&(!button.getClientRects().length||body.hasAttribute('data-w03')||document.hidden))close();
    }
    const observe=new MutationObserver(route);
    observe.observe(body,{attributes:true,attributeFilter:['class','data-space','data-w03']});
    if(sky)observe.observe(sky,{attributes:true,attributeFilter:['hidden']});
    const watchMap=new MutationObserver(()=>{if(field!==by('field'))route()});
    if(by('map'))watchMap.observe(by('map'),{childList:true});
    route();
    body.classList.add('has-scenery');
    refresh();
    const unsubscribe=controller.subscribe(refresh);

    function open(){
      if(panel.open){close();return}
      if(document.hidden||document.querySelector('dialog[open],#campus-intro')||body.dataset.w03)return;
      if(body.classList.contains('in-field'))window.dispatchEvent(new Event('pause-outdoors'));
      if(sky?.classList.contains('expanded')){
        sky.classList.remove('expanded');
        by('f09more')?.setAttribute('aria-expanded','false');
      }
      refresh();
      outside=false;
      button.setAttribute('aria-expanded','true');
      panel.showModal();position();time();
      find('.sc-seasons [aria-pressed=true]')?.focus({preventScroll:true});
    }
    // If the device fell back to the original renderer, never report a false selection.
    function fallback(){
      close();button.disabled=true;button.setAttribute('aria-label','当前设备只支持基础光影');
      button.title='当前设备只支持基础光影';
      button.textContent='基础光影';
      const hint=by('f09toast');
      if(hint&&!document.querySelector('dialog[open]')){
        const text='当前设备暂未能显示四季光影，已保留基础三维校园。';
        hint.textContent=text;hint.hidden=false;
        setTimeout(()=>{if(hint.textContent===text)hint.hidden=true},4600);
      }
    }
    listen(window,'scenery-failed',fallback);
    if(document.querySelector('#map>canvas')?.dataset.filmLook==='fallback')fallback();
    button.onclick=open;
    by('sceneryClose').onclick=close;
    by('sceneryFollow').onclick=()=>controller.setAuto(!controller.get().auto);
    listen(panel,'cancel',e=>{e.preventDefault();close()});
    listen(panel,'close',()=>{if(!panel.open)close()});
    const beyond=e=>{
      const r=panel.getBoundingClientRect();
      return e.target===panel&&(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom);
    };
    listen(panel,'pointerdown',e=>{outside=beyond(e)});
    listen(panel,'pointercancel',()=>{outside=false});
    listen(panel,'click',e=>{if(outside&&beyond(e))close();outside=false});
    // Prevent the field's window-level Esc, WASD and Space shortcuts while
    // comparing scenes. Native Tab and native button activation remain in use.
    function key(e){
      if(!panel.open&&e.target!==button)return;
      if(!panel.open&&![' ','Enter'].includes(e.key))return;
      e.stopImmediatePropagation();
      if(e.key==='Escape'&&e.type==='keydown'){
        e.preventDefault();if(!e.repeat)close()
      }
    }
    listen(window,'keydown',key,{capture:true});
    listen(window,'keyup',key,{capture:true});
    listen(window,'resize',placeSoon);
    listen(window.visualViewport,'resize',placeSoon);
    listen(window,'pagehide',close);
    listen(window,'hashchange',close);
    listen(window,'popstate',close);
    listen(document,'visibilitychange',()=>{if(document.hidden)close();else route()});
    listen(window,'campus22-phase',route);
    mounted={open,close,refresh:()=>refresh(),destroy(){
      close();observe.disconnect();watchMap.disconnect();abort.abort();
      cancelAnimationFrame(positionFrame);unsubscribe?.();
      button.remove();panel.remove();body.classList.remove('has-scenery');mounted=null;
    }};
    return mounted;
  };
})();
