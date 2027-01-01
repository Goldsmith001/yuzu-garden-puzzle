/* Sacred Yuzu Garden: fullscreen-only layout bridge V3 (parent index.html). */
(() => {
  'use strict';
  const ID = 'yuzu-fullscreen-combat-layout';
  const ATTR = 'data-yuzu-fs-layout';
  if (document.getElementById(ID)) return;
  const overlay = document.getElementById('gardenOverlay');
  const frame = document.getElementById('gardenFrame');
  if (!overlay || !frame) return;
  const parentStyle = document.createElement('style');
  parentStyle.id = ID;
  parentStyle.textContent = `
    #gardenOverlay[data-yuzu-fs-layout][open] {
      position:fixed !important; inset:0 auto auto 0 !important;
      margin:0 !important; padding:0 !important; border:0 !important;
      box-sizing:border-box !important; width:var(--yfs-w) !important; height:var(--yfs-h) !important;
      max-width:none !important; max-height:none !important; min-width:0 !important; min-height:0 !important;
      transform:none !important; overflow:hidden !important;
    }
    #gardenOverlay[data-yuzu-fs-layout][open] > #gardenFrame {
      display:block !important; position:absolute !important; inset:0 !important;
      width:100% !important; height:100% !important; min-width:0 !important; min-height:0 !important;
      max-width:none !important; max-height:none !important; margin:0 !important; border:0 !important;
      transform:none !important; pointer-events:auto !important;
    }
  `;
  document.head.appendChild(parentStyle);

  // Deliberately scoped to fullscreen child documents. The strong geometry
  // declarations win over older mobile patches and dynamically inserted UI CSS.
  const childCSS = `
    html[data-yuzu-fs-layout], html[data-yuzu-fs-layout] body {
      box-sizing:border-box; width:var(--yfs-w) !important; height:var(--yfs-h) !important;
      min-width:0 !important; min-height:0 !important; max-width:none !important; max-height:none !important;
      margin:0 !important; padding:0 !important; overflow:hidden !important;
      touch-action:auto !important;
    }
    html[data-yuzu-fs-layout] body {display:flex !important; align-items:center !important; justify-content:center !important;}
    html[data-yuzu-fs-layout=dojo] main.dojo {
      position:relative !important; display:block !important; box-sizing:border-box;
      width:100% !important; height:100% !important; min-height:0 !important; max-height:none !important;
      max-width:none !important; margin:0 !important; padding:0 !important; overflow:hidden !important;
      transform:none !important; translate:none !important; rotate:none !important; scale:none !important;
    }
    html[data-yuzu-fs-layout=dojo] .dojo > .dojo-visual {
      position:absolute !important; inset:0 !important; display:block !important;
      width:100% !important; height:100% !important; min-height:0 !important; max-width:none !important;
      margin:0 !important; padding:0 !important; overflow:hidden !important;
      transform:none !important; translate:none !important; rotate:none !important; scale:none !important;
    }
    html[data-yuzu-fs-layout=dojo] .dojo-art-slot {
      position:absolute !important; inset:0 !important; display:block !important;
      width:100% !important; height:100% !important; min-height:0 !important;
      margin:0 !important; padding:0 !important;
      transform:none !important; translate:none !important; rotate:none !important; scale:none !important;
      container-type:normal !important; overflow:hidden !important;
    }
    html[data-yuzu-fs-layout=dojo] .dojo-stage {
      /* Place the real stage once, without grid alignment or any legacy
         translate(-50%,-50%) centering. The hit target stays inside it. */
      position:absolute !important; inset:var(--yfs-art-y) auto auto var(--yfs-art-x) !important;
      width:var(--yfs-art-w) !important; height:var(--yfs-art-h) !important;
      min-width:0 !important; min-height:0 !important; max-height:none !important; max-width:none !important;
      margin:0 !important; padding:0 !important; box-sizing:border-box !important; aspect-ratio:1672/941;
      transform:none !important; translate:none !important; rotate:none !important; scale:none !important;
      background-size:contain !important; background-position:center !important; background-repeat:no-repeat !important;
    }
    html[data-yuzu-fs-layout=dojo] .dojo-heading {
      position:absolute !important; inset:0 12% auto 12% !important; width:auto !important;
      padding:3px 4px 6px !important; z-index:1; pointer-events:none;
    }
    html[data-yuzu-fs-layout=dojo] .dojo-heading h1 {font-size:clamp(16px,calc(var(--yfs-h)*.05),30px);margin:0 0 2px;line-height:1.12;}
    html[data-yuzu-fs-layout=dojo] .dojo-heading p {font-size:clamp(11px,calc(var(--yfs-h)*.032),18px);margin:0;line-height:1.15;}
    html[data-yuzu-fs-layout=dojo] .dojo-hud {
      position:absolute !important; inset:auto auto 7px 7px !important; z-index:2;
      width:min(30%,310px) !important; max-width:none !important; height:auto !important;
      max-height:55% !important; min-height:0 !important; overflow-y:auto !important;
      margin:0 !important; padding:5px !important; pointer-events:auto !important;
      background:#211b24ed; border:1px solid #b69a62; border-radius:8px;
      font-size:clamp(11px,calc(var(--yfs-h)*.032),16px);
    }
    html[data-yuzu-fs-layout=dojo] .dojo-hud .dojo-health {width:100%;height:18px;}
    html[data-yuzu-fs-layout=dojo] .dojo > .dojo-controls {
      position:absolute !important; left:auto !important; right:7px !important;
      top:var(--yfs-dojo-top) !important; bottom:7px !important; z-index:10 !important;
      display:block !important; visibility:visible !important; opacity:1 !important;
      box-sizing:border-box !important; width:min(38%,460px) !important; min-width:0 !important; max-width:none !important;
      height:auto !important; min-height:0 !important; max-height:none !important; transform:none !important;
      margin:0 !important; padding:8px 8px 16px !important;
      overflow-y:auto !important; overflow-x:hidden !important; pointer-events:auto !important;
      touch-action:pan-x pan-y !important; overscroll-behavior:contain; -webkit-overflow-scrolling:touch;
      background:#211b24f7; border:1px solid #b69a62; border-radius:9px;
      font-size:clamp(12px,calc(var(--yfs-h)*.035),17px);
    }
    html[data-yuzu-fs-layout=dojo] .dojo-controls p {margin:5px 0;line-height:1.3;}
    html[data-yuzu-fs-layout=dojo] .dojo-controls :is(h2,h3) {font-size:clamp(14px,calc(var(--yfs-h)*.04),20px);margin:6px 0;}
    html[data-yuzu-fs-layout=dojo] .dojo-controls .guardian-panel {margin:8px 0;padding:7px;}
    html[data-yuzu-fs-layout=dojo] .dojo-controls .dojo-button {max-width:100%;min-height:32px;padding:5px 8px;}
    html[data-yuzu-fs-layout=dojo] .dojo-controls .guardian-seal-selector {min-width:0;}
    html[data-yuzu-fs-layout=dojo] .dojo-controls .ys-track {touch-action:pan-x pan-y !important;}
    html[data-yuzu-fs-layout=dojo] .dojo-controls .yuzu-strip {--ys-card:clamp(76px,calc(var(--yfs-h)*.22),108px);--ys-gap:5px;}
    html[data-yuzu-fs-layout=dojo] .dojo-controls .ys-tab {font-size:10px;padding:4px 2px;}
    html[data-yuzu-fs-layout=dojo] .dojo-controls .ys-card {font-size:10px;padding:3px 2px;}
    /* In unusually narrow fullscreen, put controls below the artwork and
       allow actual document scrolling instead of trapping them off-screen. */
    html[data-yuzu-fs-layout=dojo][data-yuzu-fs-portrait], html[data-yuzu-fs-layout=dojo][data-yuzu-fs-portrait] body {
      height:auto !important; min-height:var(--yfs-h) !important; overflow-y:auto !important; display:block !important;
    }
    html[data-yuzu-fs-layout=dojo][data-yuzu-fs-portrait] main.dojo {height:auto !important;overflow:visible !important;}
    html[data-yuzu-fs-layout=dojo][data-yuzu-fs-portrait] .dojo > .dojo-visual {position:relative !important; height:var(--yfs-art-h) !important;}
    html[data-yuzu-fs-layout=dojo][data-yuzu-fs-portrait] .dojo > .dojo-controls {position:relative !important;inset:auto !important;width:calc(100% - 14px) !important;margin:7px !important;overflow:visible !important;}

    /* Main dungeon battles: grid rows cannot overlap, even when the summary
       changes height after an attack. Inventory has its own vertical scroll. */
    html[data-yuzu-fs-layout=battle] main.battle-scene {
      box-sizing:border-box !important; position:relative !important; display:grid !important;
      width:var(--yfs-art-w) !important; height:var(--yfs-art-h) !important;
      max-width:none !important; max-height:none !important; min-width:0 !important; min-height:0 !important;
      margin:0 !important; padding:var(--yfs-battle-top) 3% 6px !important;
      grid-template-columns:minmax(0,35fr) minmax(0,56fr) !important;
      grid-template-rows:minmax(0,auto) minmax(0,1fr) var(--yfs-retreat-h) !important;
      gap:5px 12px !important; overflow:hidden !important;
      align-items:stretch !important; align-content:stretch !important;
      font-size:clamp(11px,calc(var(--yfs-art-h)*.034),17px);
    }
    html[data-yuzu-fs-layout=battle] .battle-scene > .boss-title {position:absolute !important;top:2% !important;left:20% !important;right:auto !important;bottom:auto !important;width:60% !important;}
    html[data-yuzu-fs-layout=battle] .boss-title h1 {font-size:clamp(17px,calc(var(--yfs-art-h)*.056),32px);line-height:1.1;margin:0;}
    html[data-yuzu-fs-layout=battle] .boss-title p {font-size:clamp(11px,calc(var(--yfs-art-h)*.032),18px);margin:2px 0;}
    html[data-yuzu-fs-layout=battle] .battle-scene > .boss-health {position:absolute !important;top:14% !important;left:20% !important;width:60% !important;height:5% !important;}
    html[data-yuzu-fs-layout=battle] .battle-scene > :is(#rottenWarning,#divinityWarning) {position:absolute !important;top:20% !important;left:5% !important;width:90% !important;max-height:7% !important;overflow-y:auto !important;font-size:clamp(10px,calc(var(--yfs-art-h)*.028),15px);margin:0;line-height:1.15;}
    html[data-yuzu-fs-layout=battle] .battle-scene > .player-panel {
      position:relative !important; inset:auto !important; grid-column:1 !important; grid-row:1/3 !important;
      width:100% !important; height:auto !important; min-width:0 !important; min-height:0 !important; max-height:100% !important;
      align-self:end !important; margin:0 !important; overflow-y:auto !important; touch-action:pan-y !important;
    }
    html[data-yuzu-fs-layout=battle] .player-panel h2 {font-size:clamp(12px,calc(var(--yfs-art-h)*.04),20px);margin:2px 0 4px;}
    html[data-yuzu-fs-layout=battle] .battle-scene > .battle-dialogue {
      position:relative !important; inset:auto !important; grid-column:1 !important; grid-row:3 !important;
      width:100% !important; height:100% !important; min-height:0 !important; max-height:none !important;
      margin:0 !important; padding:4px 7px !important; overflow:auto !important; touch-action:pan-y !important;
    }
    html[data-yuzu-fs-layout=battle] .battle-dialogue h3 {font-size:12px;margin:0 0 2px;}
    html[data-yuzu-fs-layout=battle] .battle-dialogue p {font-size:11px;line-height:1.25;}
    html[data-yuzu-fs-layout=battle] .battle-scene > :is(#combatSummary,#battle4Summary,#battle5Summary) {
      position:relative !important; inset:auto !important; grid-column:2 !important; grid-row:1 !important;
      width:100% !important; height:auto !important; min-height:0 !important; max-height:var(--yfs-summary-h) !important;
      margin:0 !important; padding:4px 8px !important; box-sizing:border-box !important;
      font-size:clamp(10px,calc(var(--yfs-art-h)*.032),15px); line-height:1.2;
      overflow-y:auto !important; overflow-x:hidden !important; touch-action:pan-y !important;
    }
    html[data-yuzu-fs-layout=battle] .battle-scene > :is(#combatSummary,#battle4Summary,#battle5Summary) p {margin:1px 0;white-space:normal;overflow-wrap:anywhere;line-height:1.2;}
    html[data-yuzu-fs-layout=battle] .battle-scene > .battle-inventory {
      position:relative !important; inset:auto !important; grid-column:2 !important; grid-row:2 !important;
      width:100% !important; height:100% !important; min-width:0 !important; min-height:0 !important;
      max-height:none !important; max-width:none !important; margin:0 !important; padding:5px 6px !important;
      transform:none !important; box-sizing:border-box !important; overflow-y:auto !important; overflow-x:hidden !important;
      overscroll-behavior:contain; touch-action:pan-x pan-y !important; container-type:size;
    }
    html[data-yuzu-fs-layout=battle] .battle-inventory .yuzu-strip {
      --ys-gap:5px; --ys-card:clamp(68px,calc(var(--yfs-art-h)*.23),124px);
      --ys-card:clamp(68px,calc(100cqh - 48px),124px);
      width:100% !important; min-width:0 !important; gap:3px;
    }
    html[data-yuzu-fs-layout=battle] .yuzu-strip .ys-tabs {gap:3px;}
    html[data-yuzu-fs-layout=battle] .yuzu-strip .ys-tab {padding:4px 2px;min-height:26px;font-size:clamp(10px,calc(var(--yfs-art-h)*.028),14px);}
    html[data-yuzu-fs-layout=battle] .yuzu-strip .ys-line {grid-template-columns:27px minmax(0,1fr) 27px;gap:3px;}
    html[data-yuzu-fs-layout=battle] .yuzu-strip .ys-arrow {height:35px;font-size:23px;}
    html[data-yuzu-fs-layout=battle] .yuzu-strip .ys-card {padding:3px 2px;gap:2px;font-size:clamp(10px,calc(var(--yfs-art-h)*.028),13px);line-height:1.12;}
    html[data-yuzu-fs-layout=battle] .yuzu-strip .ys-icon img {max-width:27px;max-height:27px;object-fit:contain;}
    html[data-yuzu-fs-layout=battle] .yuzu-strip .ys-count {font-size:10px;margin:0;}
    html[data-yuzu-fs-layout=battle] .yuzu-strip .ys-track {touch-action:pan-x pan-y !important;}
    @supports (width:round(down,100px,30px)) {
      html[data-yuzu-fs-layout=battle] .yuzu-strip .ys-track {
        width:max(min(100%,var(--ys-card)),calc(round(down,calc(100% + var(--ys-gap)),calc(var(--ys-card) + var(--ys-gap))) - var(--ys-gap)));
        justify-self:center;
      }
    }
    html[data-yuzu-fs-layout=battle] .battle-scene > #retreatBattle {
      position:relative !important; inset:auto !important; grid-column:2 !important; grid-row:3 !important;
      justify-self:end !important; align-self:end !important; width:auto !important; height:auto !important;
      max-width:100% !important; min-height:30px !important; margin:0 !important; padding:5px 12px !important;
      font-size:clamp(11px,calc(var(--yfs-art-h)*.036),16px); z-index:2 !important;
    }
  `;

  let activeDoc = null;
  const set = (el, name, value) => { if (el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value); };
  const px = n => `${Math.round(n)}px`;
  const clear = () => {
    overlay.removeAttribute(ATTR);
    if (activeDoc) {
      activeDoc.documentElement?.removeAttribute(ATTR);
      activeDoc.documentElement?.removeAttribute('data-yuzu-fs-portrait');
      activeDoc = null;
    }
  };
  function update() {
    const fs = !!(document.fullscreenElement || document.webkitFullscreenElement || window.matchMedia('(display-mode: fullscreen)').matches);
    const vv = window.visualViewport;
    const w = Math.floor(Math.min(window.innerWidth, vv && Math.abs(vv.scale - 1) < .02 ? vv.width : window.innerWidth));
    const h = Math.floor(Math.min(window.innerHeight, vv && Math.abs(vv.scale - 1) < .02 ? vv.height : window.innerHeight));
    const mobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || navigator.maxTouchPoints > 0 || window.matchMedia('(any-pointer: coarse)').matches;
    if (!overlay.open || !fs || (!mobile && h > 640) || w < 1 || h < 1) { clear(); return; }
    let doc;
    try { doc = frame.contentDocument; } catch (_) { clear(); return; }
    if (!doc?.body || !doc.head) { clear(); return; }
    const dojo = !!(doc.querySelector('main.dojo') && doc.querySelector('.dojo-controls'));
    const battle = !!(doc.querySelector('main.battle-scene') && doc.querySelector('.battle-inventory'));
    if (!dojo && !battle) { clear(); return; }
    // Only the landscape battle layout is replaced; keep existing portrait UI.
    if (battle && w < h) { clear(); return; }
    if (activeDoc && activeDoc !== doc) clear();
    activeDoc = doc;
    const kind = dojo ? 'dojo' : 'battle';
    overlay.setAttribute(ATTR, kind);
    set(overlay,'--yfs-w',px(w)); set(overlay,'--yfs-h',px(h));
    const root = doc.documentElement;
    // Use the visible parent viewport, not child CSS vh or screen pixels.
    const ratio = dojo ? 1672/941 : 16/9;
    const artW = Math.min(w,h*ratio), artH = artW/ratio;
    set(root,'--yfs-w',px(w)); set(root,'--yfs-h',px(h));
    set(root,'--yfs-art-w',px(artW)); set(root,'--yfs-art-h',px(artH));
    set(root,'--yfs-art-x',px(Math.max(0,(w-artW)/2)));
    set(root,'--yfs-art-y',px(dojo && w < h ? 0 : Math.max(0,(h-artH)/2)));
    set(root,'--yfs-dojo-top',px(Math.max(44,Math.min(90,h*.12))));
    set(root,'--yfs-battle-top',px(Math.max(64,artH*.28,artH-400)));
    set(root,'--yfs-summary-h',px(Math.max(28,Math.min(72,artH*.13))));
    set(root,'--yfs-retreat-h',px(Math.max(34,Math.min(62,artH*.12))));
    if (!doc.getElementById(ID)) {
      const style = doc.createElement('style'); style.id = ID; style.textContent = childCSS; doc.head.appendChild(style);
    }
    root.setAttribute(ATTR,kind);
    if (dojo && w < h) root.setAttribute('data-yuzu-fs-portrait',''); else root.removeAttribute('data-yuzu-fs-portrait');
  }
  let raf = 0, timers = [];
  function schedule() {
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); });
  }
  function settle() {
    schedule(); timers.forEach(clearTimeout);
    timers = [100,350,900].map(ms => setTimeout(schedule,ms));
  }
  document.addEventListener('fullscreenchange',settle);
  document.addEventListener('webkitfullscreenchange',settle);
  window.addEventListener('resize',schedule);
  window.addEventListener('orientationchange',settle);
  window.visualViewport?.addEventListener('resize',schedule);
  frame.addEventListener('load',settle);
  new MutationObserver(settle).observe(overlay,{attributes:true,attributeFilter:['open']});
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(schedule).observe(frame);
  settle();
})();
