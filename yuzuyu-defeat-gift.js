/* Yuzuyu's Kindness — one consolation gift at the moment of combat defeat. */
(() => {
  'use strict';
  const KEY = 'yuzuyuGardenJournal';
  const frame = document.getElementById('gardenFrame');
  const overlay = document.getElementById('gardenOverlay');
  if (!frame || !overlay || document.getElementById('yuzuyuKindnessStyle')) return;
  const art = 'assets/story/yuzuyu-kindness/comfort.webp';
  const pages = /^(?:battle(?:[2-9])?|finale-battle|dojo|forest|wolf-den(?:-combat)?|puppeteer)\.html$/i;
  const cap = Number.MAX_SAFE_INTEGER;
  const positiveHP = j => Number.isSafeInteger(j?.playerHP) && j.playerHP > 0;
  const count = v => Number.isSafeInteger(v) && v >= 0 ? v : 0;
  const pick = (items, random) => items[Math.min(items.length-1,Math.max(0,Math.floor(random()*items.length)))];
  const model = () => typeof YuzuPondFishing !== 'undefined' ? YuzuPondFishing : null;
  const mushroomModel = () => typeof YuzuItems !== 'undefined' ? YuzuItems : null;
  function gift(before,next,random=Math.random) {
    if (!positiveHP(before) || next?.playerHP !== 0) return null;
    const pond = model();
    const state = pond?.normalize(next.pondFishing);
    const fish = state ? Object.entries(pond.fish).filter(([id,item])=>item.grade==='common'&&count(state.counts[id])<cap) : [];
    const mushrooms = mushroomModel();
    const canMushroom = count(next.mushrooms?.common)<99;
    // Decide the category first; fall back to the other if its inventory is full.
    const wantsFish = random()<.5;
    if (fish.length && (wantsFish || !canMushroom)) {
      const [id,item] = pick(fish,random);
      state.counts[id] = count(state.counts[id])+1;
      if (!state.discovered.includes(id)) state.discovered.push(id);
      // A gift is not a fishing session: leave lastDate, lastCatch and caughtTotals alone.
      next.pondFishing = {...next.pondFishing,...state};
      return {type:'fish',id,name:item.name,image:item.image};
    }
    if (canMushroom) {
      next.mushrooms = {...next.mushrooms,common:count(next.mushrooms?.common)+1};
      return {type:'mushroom',id:'common',name:mushrooms?.mushrooms?.common?.name||'Woodland Mushroom',image:'assets/items/mushrooms/common.webp'};
    }
    return {type:'full',name:'Your inventory is full.'};
  }
  const style = document.createElement('style');
  style.id = 'yuzuyuKindnessStyle';
  style.textContent = `
    #yuzuyuKindnessDialog{box-sizing:border-box;width:min(1080px,94vw);max-width:94vw;max-height:92vh;max-height:92dvh;margin:auto;padding:0;overflow:auto;overscroll-behavior:contain;background:#211b24;color:#fff4df;border:1px solid #d5b278;border-radius:12px;font-family:Georgia,serif;box-shadow:0 12px 40px #0009;touch-action:pan-y}
    #yuzuyuKindnessDialog::backdrop{background:#0e1018d9}
    #yuzuyuKindnessDialog .yk-layout{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:center;gap:12px;padding:12px}
    #yuzuyuKindnessDialog .yk-art{display:block;width:100%;height:auto;max-height:76vh;max-height:76dvh;object-fit:contain;aspect-ratio:16/9;border-radius:7px;background:#30262a}
    #yuzuyuKindnessDialog .yk-content{min-width:0;padding:7px;display:grid;gap:10px}
    #yuzuyuKindnessDialog h2{color:#f9dda5;font-size:clamp(18px,2.4vw,27px);margin:0;line-height:1.15}
    #yuzuyuKindnessDialog .yk-speaker{color:#eec58a;font-size:clamp(14px,1.8vw,20px);font-weight:bold}
    #yuzuyuKindnessDialog .yk-text{font-size:clamp(13px,1.6vw,18px);line-height:1.45;margin:0;overflow-wrap:anywhere}
    #yuzuyuKindnessDialog .yk-reward{display:flex;align-items:center;gap:9px;padding:9px;border:1px solid #9c8056;border-radius:7px;background:#382d32;color:#f8dfaf;font-size:clamp(12px,1.5vw,16px)}
    #yuzuyuKindnessDialog .yk-reward img{width:44px;height:44px;object-fit:contain;flex:none}
    #yuzuyuKindnessDialog .yk-reward img[hidden]{display:none}
    #yuzuyuKindnessDialog .yk-close{justify-self:end;min-height:36px;font:inherit;color:#fff4df;background:#695036;border:1px solid #d4b377;border-radius:7px;padding:6px 16px;cursor:pointer}
    @media(orientation:portrait){#yuzuyuKindnessDialog .yk-layout{grid-template-columns:1fr}#yuzuyuKindnessDialog .yk-art{max-height:40dvh}#yuzuyuKindnessDialog .yk-content{padding:0 4px 4px}}
    @media(orientation:landscape) and (max-height:600px){#yuzuyuKindnessDialog .yk-layout{gap:7px;padding:7px}#yuzuyuKindnessDialog .yk-content{gap:5px;padding:4px}#yuzuyuKindnessDialog .yk-reward{padding:5px}#yuzuyuKindnessDialog .yk-reward img{width:30px;height:30px}#yuzuyuKindnessDialog .yk-text{font-size:13px;line-height:1.3}#yuzuyuKindnessDialog .yk-close{min-height:30px;padding:4px 10px}}
  `;
  document.head.append(style);
  const dialog=document.createElement('dialog');
  dialog.id='yuzuyuKindnessDialog';dialog.setAttribute('aria-labelledby','ykTitle');
  dialog.innerHTML=`<div class="yk-layout"><img class="yk-art" alt="Yuzuyu offering a gift beneath the Sacred Tree"><section class="yk-content"><h2 id="ykTitle">Yuzuyu's Kindness</h2><strong class="yk-speaker">Yuzuyu</strong><p class="yk-text"></p><div class="yk-reward"><img alt=""><strong></strong></div><button class="yk-close" type="button">Continue Your Journey</button></section></div>`;
  const q = s=>dialog.querySelector(s);
  q('.yk-art').src=art;
  document.body.append(dialog);
  const queue=[];
  const nickname=()=>{try{return (typeof YuzuMainMenu!=='undefined'&&YuzuMainMenu.nickname())||'Traveler';}catch{return 'Traveler';}};
  function show() {
    if(dialog.open||!queue.length)return;
    const reward=queue.shift(), name=nickname();
    q('.yk-text').textContent=reward.type==='full'
      ? `Don't give up, ${name}. Rest a little. I am always here for you.`
      : `Don't give up, ${name}. You have done well. Here, a little gift from me. Rest for a while, and try again when you are ready.`;
    const icon=q('.yk-reward img');icon.hidden=!reward.image;
    if(reward.image)icon.src=reward.image;else icon.removeAttribute('src');
    q('.yk-reward strong').textContent=reward.type==='full'?reward.name:`Received: ${reward.name} ×1`;
    try{dialog.showModal();}catch(e){try{dialog.show();}catch(_){console.warn('Yuzuyu gift was saved; scene could not open.',e);}}
  }
  q('.yk-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>setTimeout(show,0));
  // The battle engines all commit their journal to localStorage. Intercept
  // only this key, only in the same-origin combat iframe, and insert the
  // reward BEFORE the original synchronous write. No second save or race.
  const installed=new WeakSet();
  function attach() {
    try {
      const child=frame.contentWindow, url=new URL(child.location.href);
      if(url.origin!==location.origin||!pages.test(url.pathname.split('/').pop()))return;
      const proto=child.Storage.prototype;
      if(installed.has(proto))return;
      const storage=child.localStorage, original=proto.setItem;
      if(typeof original!=='function')return;
      let previousLoss=null;
      function wrapped(key,value) {
        if(this!==storage||key!==KEY||typeof value!=='string')return Reflect.apply(original,this,arguments);
        let before, next, reward, raw, changed = false, counted = false;
        try {
          raw=storage.getItem(KEY);before=JSON.parse(raw||'{}');next=JSON.parse(value);
          // If the exact same stale defeat write is repeated immediately,
          // preserve the already committed gift without awarding it twice.
          if(previousLoss&&raw===previousLoss.committed&&value===previousLoss.unrewarded)return Reflect.apply(original,this,[key,raw]);
          if (typeof YuzuGraveyard !== 'undefined') {
            const previousState=next?.graveyard;
            YuzuGraveyard.preserve(before,next);
            changed=previousState!==next?.graveyard;
            counted=YuzuGraveyard.recordDefeat(before,next);
            changed=changed||counted;
          }
          reward=gift(before,next);
        } catch (_) {return Reflect.apply(original,this,arguments);}
        if(!reward&&!changed)return Reflect.apply(original,this,arguments);
        const committed=JSON.stringify(next);
        // If storage throws, do not show an unsaved gift.
        const result=Reflect.apply(original,this,[key,committed]);
        if(reward) {
          previousLoss={unrewarded:value,committed};
          queue.push(reward);
        }
        if(reward||counted)setTimeout(()=>{
          if(reward)show();
          if(counted)YuzuGraveyard.afterDefeat();
        },0);
        return result;
      }
      Object.defineProperty(proto,'setItem',{...Object.getOwnPropertyDescriptor(proto,'setItem'),value:wrapped});
      installed.add(proto);
    } catch (e) {console.warn('Yuzuyu defeat gift could not attach to this battle.',e);}
  }
  frame.addEventListener('load',attach);
  // If the iframe already loaded while the main script was loading.
  attach();
})();
