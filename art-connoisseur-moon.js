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
    #artMoonHotspot:focus-visible{background:rgba(255,235,170,.15);outline:none}
    #wolfDenHub .wolf-hub-header,#wolfDenHub .wolf-hub-panel{position:relative;z-index:2}
  `;
  document.head.append(style);
  hub.append(moon);
  moon.addEventListener('click',()=>{
    if(!hub.hidden)window.parent.postMessage(
      {type:'yuzu-art-connoisseur-open'},location.origin);
  });

  function layout(){
    if(hub.hidden){moon.hidden=true;return;}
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
    const x=X.center,y=Y.center;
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
