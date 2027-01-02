/* Art Connoisseur Under the Moon — 200 unique portrait fragments. */
const YuzuArtMaster = (() => {
  'use strict';
  const KEY='yuzuyuGardenJournal',TOTAL=200,COLS=10,ROWS=20;
  const ROOT='assets/story/art-connoisseur/';
  function normalize(saved) {
    const pieces=Array.isArray(saved?.pieces)
      ? [...new Set(saved.pieces.filter(n=>Number.isSafeInteger(n)&&n>=0&&n<TOTAL))] : [];
    const placed=Number.isSafeInteger(saved?.placed)?Math.max(0,Math.min(pieces.length,saved.placed)):0;
    return {pieces,placed};
  }
  function collect(journal,random=Math.random) {
    const state=normalize(journal.artConnoisseur);
    if(state.pieces.length===TOTAL)return null;
    const used=new Set(state.pieces);
    const available=Array.from({length:TOTAL},(_,i)=>i).filter(i=>!used.has(i));
    const r=Number(random());const n=Number.isFinite(r)?Math.max(0,Math.min(available.length-1,Math.floor(r*available.length))):0;
    const piece=available[n];state.pieces.push(piece);
    journal.artConnoisseur=state;
    return {piece,count:state.pieces.length,total:TOTAL};
  }
  function read(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(_){return {};}}
  function status(){return normalize(read().artConnoisseur);}
  const el=(tag,txt)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n;};
  let card,dialog,ctx,canvas,progress,description,portrait,room,close,revision=0;
  function refresh(){
    if(!card)return;
    const state=status(),n=state.pieces.length;
    card.querySelector('progress').value=n;
    card.querySelector('.art-status').textContent=n+' / '+TOTAL+' fragments collected'+(n>state.placed?' · '+(n-state.placed)+' ready to restore':'');
    card.querySelector('.art-title').hidden=state.placed!==TOTAL;
  }
  function showReward(reward){
    const target=document.getElementById('completionTitle');if(!target)return;
    let n=document.getElementById('artFragmentReward');
    if(!n){n=el('p');n.id='artFragmentReward';target.insertAdjacentElement('afterend',n);}
    n.hidden=!reward;
    n.textContent=reward?'Portrait fragment +1 · '+reward.count+' / '+TOTAL:'';
    refresh();
  }
  function mount(){
    if(card)return;const collection=document.getElementById('journal-collection');if(!collection)return;
    card=el('section');card.id='artConnoisseurCard';
    const title=el('h3','Art Connoisseur Under the Moon'),p=el('p');p.className='art-status';
    const meter=el('progress');meter.max=TOTAL;meter.setAttribute('aria-label','Portrait fragments collected');
    const unlocked=el('p','Title earned: Art Master');unlocked.className='art-title';
    const button=el('button','Visit the Gallery');button.type='button';button.addEventListener('click',open);
    card.append(title,p,meter,unlocked,button);collection.prepend(card);
    const journal=document.getElementById('gardenJournal');
    if(journal) new MutationObserver(refresh).observe(journal,{attributes:true,attributeFilter:['open']});
    window.addEventListener('storage',e=>{if(e.key===KEY)refresh();});
    refresh();
  }
  function makeDialog(){
    if(dialog)return;
    dialog=el('dialog');dialog.id='artConnoisseurDialog';dialog.setAttribute('aria-labelledby','artRoomTitle');
    const header=el('header'),h=el('h2','Art Connoisseur Under the Moon');h.id='artRoomTitle';
    close=el('button','Return to Journal');close.type='button';close.addEventListener('click',()=>dialog.close());
    header.append(h,close);
    const stage=el('div');stage.className='art-room-stage';
    room=el('img');room.className='art-room-image';room.alt='A moonlit art gallery with an ornate golden frame';room.src=ROOT+'room.webp';
    canvas=el('canvas');canvas.width=800;canvas.height=1000;canvas.setAttribute('aria-label','Restored portrait of Norimaki Yuzuyu');
    stage.append(room,canvas);
    progress=el('p');progress.className='art-room-progress';progress.setAttribute('role','status');
    description=el('p');description.className='art-room-dialogue';
    dialog.append(header,stage,progress,description);document.body.append(dialog);
    ctx=canvas.getContext('2d');
    dialog.addEventListener('close',()=>{revision++;refresh();});
    dialog.addEventListener('cancel',e=>{e.preventDefault();dialog.close();});
  }
  function drawPiece(img,n){
    const x=n%COLS,y=Math.floor(n/COLS);
    const w=canvas.width/COLS,h=canvas.height/ROWS;
    const ratio=canvas.width/canvas.height,iw=img.naturalWidth,ih=img.naturalHeight;
    const cropW=Math.min(iw,ih*ratio),cropH=Math.min(ih,iw/ratio);
    const sx=(iw-cropW)/2,sy=(ih-cropH)/2;
    ctx.drawImage(img,sx+x*cropW/COLS,sy+y*cropH/ROWS,cropW/COLS,cropH/ROWS,x*w,y*h,w,h);
  }
  function persistPlaced(snapshot) {
    const j=read(),s=normalize(j.artConnoisseur);
    if(s.pieces.length<snapshot.pieces.length || snapshot.pieces.some((n,i)=>s.pieces[i]!==n))return false;
    const placed=Math.max(s.placed,snapshot.pieces.length);
    if(placed===s.placed)return true;
    j.artConnoisseur={...s,placed};
    try {
      const oldValue=localStorage.getItem(KEY),newValue=JSON.stringify(j);
      localStorage.setItem(KEY,newValue);
      window.dispatchEvent(new StorageEvent('storage',{key:KEY,oldValue,newValue,storageArea:localStorage,url:location.href}));
      return true;
    } catch (e) {console.warn('Could not save artwork restoration.',e);return false;}
  }
  function setText(n,restoring=false){
    progress.textContent=n+' / '+TOTAL+' fragments restored';
    description.textContent=n===TOTAL?'Art Connoisseur: At last, my masterpiece is complete. You have earned the title Art Master!':
      restoring?'Art Connoisseur: Wonderful! Let us put these fragments where they belong.':
      n===0?'Art Connoisseur: My portrait is incomplete. Bring me the fragments you discover as you complete puzzles.':
      'Art Connoisseur: The portrait is taking shape. Keep searching for its missing fragments.';
  }
  function beginRestore(img,snapshot,run){
    if(run!==revision||!dialog.open)return;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for(const n of snapshot.pieces.slice(0,snapshot.placed))drawPiece(img,n);
    let at=snapshot.placed;
    setText(at,at<snapshot.pieces.length);
    const reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    const batch=reduce?snapshot.pieces.length:Math.max(1,Math.ceil((snapshot.pieces.length-at)/30));
    function tick(){
      if(run!==revision||!dialog.open)return;
      const end=Math.min(snapshot.pieces.length,at+batch);
      while(at<end)drawPiece(img,snapshot.pieces[at++]);
      setText(at,at<snapshot.pieces.length);
      if(at<snapshot.pieces.length){setTimeout(tick,55);return;}
      if(!persistPlaced(snapshot))description.textContent='Restoration could not be saved. Your collected fragments are safe; visit again to retry.';
      refresh();
    }
    tick();
  }
  function open(){
    makeDialog();if(dialog.open)return;
    const run=++revision,snapshot=status();
    ctx.clearRect(0,0,canvas.width,canvas.height);
    setText(snapshot.placed);
    try{dialog.showModal();}catch(e){console.warn('Gallery could not open.',e);return;}
    if(!snapshot.pieces.length)return;
    if(!portrait){
      portrait=new Image();portrait.src=ROOT+'portrait.webp';
    }
    if(portrait.complete&&portrait.naturalWidth){beginRestore(portrait,snapshot,run);return;}
    progress.textContent='Loading portrait…';
    portrait.onload=()=>beginRestore(portrait,snapshot,run);
    portrait.onerror=()=>{if(run===revision){description.textContent='Could not load the portrait. Your fragments are safe.';portrait=null;}};
  }
  if(typeof document!=='undefined'){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
  }
  return {normalize,collect,showReward,refresh,TOTAL};
})();
