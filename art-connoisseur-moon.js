/* The actual painted moon is the invisible portal. No extra button. */
(() => {
  'use strict';
  if(window.parent===window)return;
  const hub=document.getElementById('wolfDenHub');
  if(!hub||document.getElementById('artMoonHotspot'))return;

  // Coordinates in the original entrance.webp (1672 × 941).
  const art={width:1672,height:941,x:504,y:80,radius:54};
  const moon=document.createElement('button');
  moon.type='button';
  moon.id='artMoonHotspot';
  moon.setAttribute('aria-label','Investigate the moonlit manor');
  moon.hidden=true;
  const style=document.createElement('style');
  style.textContent=`
    #wolfDenHub{position:relative}
    #artMoonHotspot{
      position:absolute;z-index:1;display:block;margin:0;padding:0;
      border:0;background:transparent;box-shadow:none;
      appearance:none;-webkit-appearance:none;cursor:pointer;
      touch-action:manipulation;-webkit-tap-highlight-color:transparent;
    }
    #artMoonHotspot[hidden]{display:none}
    #artMoonHotspot:focus-visible,#artMoonHotspot:hover{
      background:radial-gradient(circle,#fffbdc70,transparent 72%);outline:none
    }
    #artMoonTransition{position:fixed;inset:0;z-index:9999;overflow:hidden;
      pointer-events:auto;background:#18131e;isolation:isolate}
    #artMoonTransition .moon-scene{position:absolute;inset:0;
      background-size:cover;background-repeat:no-repeat;
      animation:art-moon-zoom 1.05s ease-in forwards}
    #artMoonTransition .moon-flash{position:absolute;inset:0;
      background:radial-gradient(circle at var(--mx) var(--my),#fffbe6,#ffe4a0 33%,#fff5dc);
      opacity:0;animation:art-moon-flash 1.05s ease-in forwards}
    #artMoonTransition .moon-leaf{position:absolute;width:15px;height:20px;
      border-radius:70% 8% 70% 15%;background:linear-gradient(130deg,#ffcc83,#ad4148);
      box-shadow:0 0 4px #ffcd8b80;animation:art-moon-leaf .95s ease-in forwards}
    @keyframes art-moon-zoom{0%{transform:scale(1)}100%{transform:scale(2.4)}}
    @keyframes art-moon-flash{0%,34%{opacity:0}100%{opacity:1}}
    @keyframes art-moon-leaf{0%{transform:translate(0,-20px) rotate(0);opacity:0}
      15%{opacity:1}100%{transform:translate(var(--dx),170px) rotate(310deg);opacity:0}}
    #wolfDenHub .wolf-hub-header,#wolfDenHub .wolf-hub-panel{position:relative;z-index:2}
  `;
  document.head.append(style);
  hub.append(moon);
  let transition=null,timer=0,bell=null,moonX=0,moonY=0;
  const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function playBell(){
    try{
      const prefs=JSON.parse(localStorage.getItem('yuzuyuAudioSettings')||'{}');
      const slider=Number.isFinite(prefs.sfx)?Math.max(0,Math.min(100,prefs.sfx)):100;
      if(prefs.sfxOn===false||!slider||document.hidden)return;
      if(!bell)bell=new Audio('sounds/effects/moon-portal-bell.mp3');
      bell.volume=.65*slider/100;bell.currentTime=0;
      bell.play().catch(()=>{});
    }catch{}
  }
  function stopBell(){try{bell?.pause();}catch{}}
  function cleanup(){
    clearTimeout(timer);timer=0;transition?.remove();transition=null;
    moon.disabled=false;
  }
  function send(){
    if(!hub.hidden)window.parent.postMessage(
      {type:'yuzu-art-connoisseur-open'},location.origin);
    if(transition){clearTimeout(timer);timer=setTimeout(cleanup,120);}else cleanup();
  }
  moon.addEventListener('click',()=>{
    if(hub.hidden||transition)return;
    playBell();
    if(reduced()||document.hidden){send();return;}
    moon.disabled=true;
    transition=document.createElement('div');transition.id='artMoonTransition';
    transition.setAttribute('aria-hidden','true');
    const scene=document.createElement('div');scene.className='moon-scene';
    scene.style.backgroundImage=getComputedStyle(hub).backgroundImage;
    scene.style.backgroundPosition=hub.style.backgroundPosition||'center';
    const bounds=hub.getBoundingClientRect();
    const mx=(bounds.left+moonX)+'px',my=(bounds.top+moonY)+'px';
    scene.style.transformOrigin=mx+' '+my;
    transition.style.setProperty('--mx',mx);transition.style.setProperty('--my',my);
    transition.append(scene);
    for(let i=0;i<16;i++){
      const leaf=document.createElement('i');leaf.className='moon-leaf';
      leaf.style.left=(8+i*5.7)+'%';leaf.style.top=(i%4*12+4)+'%';
      leaf.style.setProperty('--dx',(i%2?-1:1)*(45+i*6)+'px');
      leaf.style.animationDelay=(i%4*45)+'ms';transition.append(leaf);
    }
    const flash=document.createElement('div');flash.className='moon-flash';transition.append(flash);
    document.body.append(transition);
    timer=setTimeout(send,1050);
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stopBell();if(transition)send();}
  });
  window.addEventListener('pagehide',()=>{stopBell();cleanup();});
  window.addEventListener('storage',e=>{if(e.key==='yuzuyuAudioSettings')stopBell();});

  function layout(){
    if(hub.hidden){moon.hidden=true;if(transition){cleanup();stopBell();}return;}
    const w=hub.clientWidth,h=hub.clientHeight;
    if(!w||!h){moon.hidden=true;return;}
    // Existing background uses center/cover. Preserve its framing unless
    // the moon would be almost or entirely off-screen.
    const scale=Math.max(w/art.width,h/art.height);
    const aw=art.width*scale,ah=art.height*scale;
    const r=art.radius*scale;
    function axis(view,rendered,center){
      const overflow=Math.max(0,rendered-view);
      const mid=center-overflow/2;
      const visible=Math.min(view,mid+r)-Math.max(0,mid-r);
      const needed=Math.min(44,view,r*2);
      if(visible>=needed||!overflow)return {position:50,center:mid};
      // When nearly cropped away, expose as much of the moon as possible.
      const inset=Math.min(view/2,r+8);
      const target=Math.max(inset,Math.min(view-inset,mid));
      const offset=Math.max(0,Math.min(overflow,center-target));
      return {position:offset/overflow*100,center:center-offset};
    }
    const X=axis(w,aw,art.x*scale),Y=axis(h,ah,art.y*scale);
    hub.style.backgroundPosition=X.position+'% '+Y.position+'%';
    const x=X.center,y=Y.center;moonX=x;moonY=y;
    const left=Math.max(0,x-r),top=Math.max(0,y-r);
    const right=Math.min(w,x+r),bottom=Math.min(h,y+r);
    if(right<=left||bottom<=top){moon.hidden=true;return;}
    Object.assign(moon.style,{
      left:left+'px',top:top+'px',width:(right-left)+'px',
      height:(bottom-top)+'px',
      clipPath:'circle('+r+'px at '+(x-left)+'px '+(y-top)+'px)'
    });
    moon.hidden=false;
  }
  window.addEventListener('resize',layout);
  document.addEventListener('fullscreenchange',layout);
  new MutationObserver(layout).observe(hub,{attributes:true,attributeFilter:['hidden']});
  if(typeof ResizeObserver==='function')new ResizeObserver(layout).observe(hub);
  layout();
})();
