// The red-leaf tree is the hidden entrance to the Guardian's Garden.
(() => {
  'use strict';
  if (document.getElementById('enterPersonalGarden')) return;
  const button = document.createElement('button');
  button.id = 'enterPersonalGarden';
  button.type = 'button';
  button.setAttribute('aria-label', 'Enter your Sacred Garden');
  button.title = 'Enter your Sacred Garden';
  button.hidden = true;
  Object.assign(button.style, {
    position: 'fixed', display: 'none', zIndex: '5',
    padding: '0', margin: '0', border: '0', background: 'transparent',
    boxShadow: 'none', cursor: 'pointer',
    // Follow the red maple trunk, avoiding the lantern and nearby rabbit.
    clipPath: 'polygon(1% 0%, 96% 0%, 88% 18%, 63% 36%, 45% 60%, 43% 79%, 78% 100%, 0% 100%, 0% 68%, 23% 43%, 43% 20%)'
  });
  document.body.appendChild(button);

  // The garden is painted on the body using a 1920 × 1080 background.
  // Map artwork coordinates using the actual CSS background sizing/position,
  // rather than the viewport alone (which may have black sidebars).
  const RATIO = 1920 / 1080;
  function length(value, base) {
    if (value?.endsWith('%')) return parseFloat(value) * base / 100;
    if (value?.endsWith('px')) return parseFloat(value);
    return null;
  }
  function offset(value, free) {
    if (value === 'left' || value === 'top') return 0;
    if (value === 'right' || value === 'bottom') return free;
    if (value === 'center') return free / 2;
    return length(value, free) ?? free / 2;
  }
  function align() {
    const css = getComputedStyle(document.body);
    const fixed = css.backgroundAttachment === 'fixed';
    const root = getComputedStyle(document.documentElement);
    const propagated = root.backgroundImage === 'none' &&
      (root.backgroundColor === 'rgba(0, 0, 0, 0)' || root.backgroundColor === 'transparent');
    const rect = document.body.getBoundingClientRect();
    const viewport = fixed || propagated;
    const w = viewport ? document.documentElement.clientWidth : rect.width;
    const h = viewport && fixed ? window.innerHeight :
      viewport ? Math.max(window.innerHeight, rect.height) : rect.height;
    const x = viewport ? 0 : rect.left, y = viewport ? (fixed ? 0 : -window.scrollY) : rect.top;
    const [a,b='auto'] = css.backgroundSize.split(',')[0].trim().split(/\s+/);
    let iw, ih;
    if (a === 'contain' || a === 'cover') {
      iw = a === 'contain' ? Math.min(w,h*RATIO) : Math.max(w,h*RATIO);
      ih = iw/RATIO;
    } else {
      iw = length(a,w); ih = length(b,h);
      if (iw === null && ih === null) { iw=1920; ih=1080; }
      else if (iw === null) iw=ih*RATIO;
      else if (ih === null) ih=iw/RATIO;
    }
    const bx=x+offset(css.backgroundPositionX.split(',')[0].trim(),w-iw);
    const by=y+offset(css.backgroundPositionY.split(',')[0].trim(),h-ih);
    // Relative coordinates from level-4-barrier-wide.webp.
    Object.assign(button.style, {
      left: (bx+iw*0.004)+'px', top: (by+ih*0.014)+'px',
      width: (iw*0.158)+'px', height: (ih*0.505)+'px'
    });
  }
  function refresh() {
    let enabled=false;
    try { enabled=YuzuPersonalGarden.unlocked(YuzuPersonalGarden.read()); } catch {}
    button.hidden=!enabled;
    button.style.display=enabled?'block':'none';
    if(enabled)align();
  }
  button.addEventListener('focus',()=>{button.style.background='rgba(255,215,120,.16)';});
  button.addEventListener('blur',()=>{button.style.background='transparent';});
  button.addEventListener('click',()=>{refresh();if(!button.hidden)location.href='personal-garden.html';});
  window.addEventListener('resize',()=>{if(!button.hidden)align();});
  window.addEventListener('storage',refresh);
  window.addEventListener('message',e=>{
    if(e.origin===location.origin && e.source===window.parent && e.data?.type==='refreshGarden')refresh();
  });
  refresh();
})();
