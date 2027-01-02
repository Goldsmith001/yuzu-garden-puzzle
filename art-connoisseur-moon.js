/* Invisible hotspot on the full moon in Wolf's Den entrance.webp. */
(() => {
  'use strict';
  if(window.parent===window)return;
  const hub=document.getElementById('wolfDenHub');
  const header=hub?.querySelector('.wolf-hub-header');
  if(!hub||!header||document.getElementById('artMoonHotspot'))return;
  const moon=document.createElement('button');
  moon.type='button';moon.id='artMoonHotspot';
  moon.setAttribute('aria-label','Investigate the moonlit manor');
  moon.title='Investigate the moonlit manor';
  const fallback=document.createElement('button');
  fallback.type='button';fallback.id='artMoonFallback';
  fallback.textContent='☾';fallback.setAttribute('aria-label',moon.getAttribute('aria-label'));
  fallback.title=moon.title;fallback.hidden=true;
  const style=document.createElement('style');style.textContent=`
    #wolfDenHub{position:relative}
    #artMoonHotspot{position:absolute;z-index:2;display:block;padding:0;border:0;border-radius:50%;background:transparent;cursor:pointer;touch-action:manipulation}
    #artMoonHotspot[hidden],#artMoonFallback[hidden]{display:none}
    #artMoonHotspot:focus-visible{outline:2px solid #ffe4a0;box-shadow:0 0 12px #fff3bd}
    #artMoonFallback{min-width:40px;min-height:36px;margin-top:3px;border:1px solid #ba9966;border-radius:50%;background:#272131;color:#ffe7ab;font:22px Georgia,serif;cursor:pointer}
  `;document.head.append(style);hub.append(moon);header.append(fallback);
  function open(){if(!hub.hidden)window.parent.postMessage({type:'yuzu-art-connoisseur-open'},location.origin);}
  moon.addEventListener('click',open);fallback.addEventListener('click',open);
  function layout(){
    if(hub.hidden)return;
    const w=hub.clientWidth,h=hub.clientHeight;
    if(!w||!h)return;
    // The existing entrance artwork is 1672 × 941, center/cover.
    const scale=Math.max(w/1672,h/941);
    const x=(w-1672*scale)/2+504*scale,y=(h-941*scale)/2+80*scale;
    const r=Math.max(22,56*scale);
    const hb=hub.getBoundingClientRect(),hr=header.getBoundingClientRect();
    const overlap=x+r>hr.left-hb.left&&x-r<hr.right-hb.left&&y+r>hr.top-hb.top&&y-r<hr.bottom-hb.top;
    const visible=x-r>=0&&y-r>=0&&x+r<=w&&y+r<=h&&!overlap;
    moon.hidden=!visible;fallback.hidden=visible;
    if(visible){moon.style.left=(x-r)+'px';moon.style.top=(y-r)+'px';moon.style.width=moon.style.height=(r*2)+'px';}
  }
  window.addEventListener('resize',layout);
  new MutationObserver(layout).observe(hub,{attributes:true,attributeFilter:['hidden']});
  if(typeof ResizeObserver==='function')new ResizeObserver(layout).observe(hub);
  layout();
})();
