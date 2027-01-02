/* Art Connoisseur Under the Moon — 200 unique portrait fragments. */
const YuzuArtMaster = (() => {
  'use strict';
  const KEY='yuzuyuGardenJournal',TOTAL=200,COLS=10,ROWS=20;
  const ROOT='assets/story/art-connoisseur/';
  const TITLE='Art Connoisseur Under the Moon';
  const SCENES=[
    ['Narrator','At the edge of the forest, the traveler meets up with Koharu again. Together, they notice a light beyond the moonlit trees.','manor.webp'],
    ['Koharu',"Look, {playerName}! There's a light beyond those trees. I remember hearing about an eccentric art collector who lives somewhere around here. Perhaps he has seen Granny. Let’s ask him.",'manor.webp'],
    ['Art Connoisseur',"Visitors? At this hour? Forgive my manners, but something terrible has happened! Please, come inside. You must see this for yourselves.",'gallery-meeting.webp'],
    ['Art Connoisseur',"She's missing... How is that possible? Do you believe in magic? I certainly didn't... until tonight. Such beauty! She was right here. Where could she be now? Was that even a painting? That must be it! She simply walked out of the picture frame! Nobody was ever permitted to remain in this room for longer than thirty minutes.",'gallery-meeting.webp'],
    ['Koharu',"You know, {playerName}, Yuzuyu does like to joke around.",'gallery-meeting.webp'],
    ['Art Connoisseur',"Everyone was attending dinner. When the clock struck midnight, we returned to admire her once more. Yet the frame was empty. Where could she possibly have gone? That was the only portrait of her ever painted!",'room.webp'],
    ['Koharu',"We should be heading back, {playerName}. It was a pleasure meeting you.",'gallery-meeting.webp'],
    ['Art Connoisseur',"She was always here... Surely she will return. I fear what punishment awaits me for failing to protect her.",'gallery-meeting.webp'],
    ['Narrator',"As Koharu and the traveler leave the gallery, a tiny fragment of painted canvas catches the moonlight.",'fragment.webp'],
    ['Koharu',"Oh? What's this, {playerName}? Perhaps our journey isn't quite finished yet...",'fragment.webp']
  ];
  function storyPages(){return SCENES.map(([speaker,text,image])=>({title:TITLE,speaker,text,image:ROOT+image}));}
  function player(){try{return sessionStorage.getItem('yuzuyuPlayerName')||(typeof YuzuMainMenu!=='undefined'&&YuzuMainMenu.nickname())||'Traveler';}catch{return 'Traveler';}}
  function write(j){
    try{
      const oldValue=localStorage.getItem(KEY),newValue=JSON.stringify(j);
      localStorage.setItem(KEY,newValue);
      window.dispatchEvent(new StorageEvent('storage',{key:KEY,oldValue,newValue,storageArea:localStorage,url:location.href}));
      return true;
    }catch(e){console.warn('Could not save artwork progress.',e);return false;}
  }
  function normalize(saved) {
    const pieces=Array.isArray(saved?.pieces)
      ? [...new Set(saved.pieces.filter(n=>Number.isSafeInteger(n)&&n>=0&&n<TOTAL))] : [];
    const placed=Number.isSafeInteger(saved?.placed)?Math.max(0,Math.min(pieces.length,saved.placed)):0;
    return {pieces,placed,introSeen:saved?.introSeen===true};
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
  let card,dialog,ctx,canvas,fx,fxCtx,frameGlow,wink,progress,description,portrait,room,close,revision=0,raf=0,endingTimers=[];
  function refresh(){
    if(!card)return;
    const state=status(),n=state.pieces.length;
    card.querySelector('progress').value=n;
    card.querySelector('.art-status').textContent=n+' / '+TOTAL+' fragments collected'+(n>state.placed?' · '+(n-state.placed)+' ready to restore':'');
    card.querySelector('.art-title').hidden=state.placed!==TOTAL||!state.introSeen;
    card.querySelector('button').hidden=!state.introSeen;
    card.querySelector('.art-clue').hidden=state.introSeen;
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
    const button=el('button','Visit the Gallery');button.type='button';button.addEventListener('click',()=>{if(status().introSeen)open('Journal');});
    const clue=el('p','Look for the moon in the Wolf’s Den.');clue.className='art-clue';
    card.append(title,p,meter,unlocked,button,clue);collection.prepend(card);
    const journal=document.getElementById('gardenJournal');
    if(journal) new MutationObserver(refresh).observe(journal,{attributes:true,attributeFilter:['open']});
    window.addEventListener('storage',e=>{if(e.key===KEY)refresh();});
    refresh();
  }
  function makeDialog(){
    if(dialog)return;
    dialog=el('dialog');dialog.id='artConnoisseurDialog';dialog.setAttribute('aria-labelledby','artRoomTitle');
    const header=el('header'),h=el('h2','Art Connoisseur Under the Moon');h.id='artRoomTitle';
    close=el('button','Return');close.type='button';close.addEventListener('click',()=>dialog.close());
    header.append(h,close);
    const stage=el('div');stage.className='art-room-stage';
    room=el('img');room.className='art-room-image';room.alt='A moonlit art gallery with an ornate golden frame';room.src=ROOT+'room.webp';
    canvas=el('canvas');canvas.width=800;canvas.height=1000;canvas.setAttribute('aria-label','Restored portrait of Norimaki Yuzuyu');
    fx=el('canvas');fx.className='art-fragment-fx';fx.width=800;fx.height=1000;fx.setAttribute('aria-hidden','true');
    frameGlow=el('div');frameGlow.className='art-frame-glow';frameGlow.setAttribute('aria-hidden','true');
    wink=el('img');wink.className='art-wink';wink.alt='';wink.hidden=true;
    stage.append(room,canvas,fx,wink,frameGlow);
    progress=el('p');progress.className='art-room-progress';progress.setAttribute('role','status');
    description=el('p');description.className='art-room-dialogue';
    dialog.append(header,stage,progress,description);document.body.append(dialog);
    ctx=canvas.getContext('2d');fxCtx=fx.getContext('2d');
    dialog.addEventListener('close',()=>{revision++;clearAnimation();refresh();});
    dialog.addEventListener('cancel',e=>{e.preventDefault();dialog.close();});
  }
  function drawPiece(img,n,target=ctx,dx,dy){
    const x=n%COLS,y=Math.floor(n/COLS);
    const w=canvas.width/COLS,h=canvas.height/ROWS;
    const ratio=canvas.width/canvas.height,iw=img.naturalWidth,ih=img.naturalHeight;
    const cropW=Math.min(iw,ih*ratio),cropH=Math.min(ih,iw/ratio);
    const sx=(iw-cropW)/2,sy=(ih-cropH)/2;
    target.drawImage(img,sx+x*cropW/COLS,sy+y*cropH/ROWS,cropW/COLS,cropH/ROWS,dx??x*w,dy??y*h,w,h);
  }
  function persistPlaced(snapshot) {
    const j=read(),s=normalize(j.artConnoisseur);
    if(s.pieces.length<snapshot.pieces.length || snapshot.pieces.some((n,i)=>s.pieces[i]!==n))return false;
    const placed=Math.max(s.placed,snapshot.pieces.length);
    if(placed===s.placed)return true;
    j.artConnoisseur={...s,placed};
    return write(j);
  }
  const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clearAnimation(){
    if(raf)cancelAnimationFrame(raf);raf=0;
    for(const timer of endingTimers)clearTimeout(timer);endingTimers=[];
    fxCtx?.clearRect(0,0,800,1000);
    if(frameGlow)frameGlow.classList.remove('celebrate');
    if(wink)wink.hidden=true;
  }
  function setText(n,restoring=false){
    progress.textContent=n+' / '+TOTAL+' fragments restored';
    description.textContent=n===TOTAL?'Art Connoisseur: At last, my masterpiece is complete. You have earned the title Art Master!':
      n>=150?'Art Connoisseur: Just look at her! I could swear those eyes are watching me...':
      n>=100?'Art Connoisseur: Halfway there! That familiar beauty is returning.':
      n>=50?'Art Connoisseur: Remarkable! The colors are coming back to life.':
      restoring?'Art Connoisseur: Wonderful! Let us put these fragments where they belong.':
      n===0?'Art Connoisseur: My portrait is incomplete. Bring me the fragments you discover as you complete puzzles.':
      'Art Connoisseur: The portrait is taking shape. Keep searching for its missing fragments.';
  }
  function celebrate(run){
    const punchline=()=>{
      if(run!==revision||!dialog.open)return;
      description.textContent='Art Connoisseur: SHE MOVED! YOU SAW THAT TOO, DIDN’T YOU?!\nKoharu: I told you, '+player()+'. Yuzuyu likes to joke around.\nTitle earned: Art Master';
    };
    if(reduced()||document.hidden){punchline();return;}
    frameGlow.classList.add('celebrate');
    // Preload on opening the room; never delay completion for the wink image.
    endingTimers.push(setTimeout(()=>{
      if(run!==revision||!dialog.open)return;
      if(wink.complete&&wink.naturalWidth)wink.hidden=false;
      punchline();
    },650));
    endingTimers.push(setTimeout(()=>{if(run===revision){wink.hidden=true;frameGlow.classList.remove('celebrate');}},1250));
  }
  function beginRestore(img,snapshot,run){
    if(run!==revision||!dialog.open)return;
    clearAnimation();
    ctx.clearRect(0,0,800,1000);
    for(const n of snapshot.pieces.slice(0,snapshot.placed))drawPiece(img,n);
    let at=snapshot.placed;
    setText(at,at<snapshot.pieces.length);
    const pending=snapshot.pieces.slice(at);
    if(!pending.length){if(at===TOTAL)celebrate(run);return;}
    function finish(){
      if(run!==revision||!dialog.open)return;
      while(at<snapshot.pieces.length)drawPiece(img,snapshot.pieces[at++]);
      fxCtx?.clearRect(0,0,800,1000);
      setText(at);
      if(!persistPlaced(snapshot)){
        description.textContent='Restoration could not be saved. Your collected fragments are safe; visit again to retry.';
      }else if(at===TOTAL&&snapshot.placed<TOTAL)celebrate(run);
      refresh();
    }
    if(reduced()||document.hidden||!fxCtx){finish();return;}
    const stagger=pending.length===1?0:Math.min(110,1850/(pending.length-1)),flight=520;
    const start=performance.now();
    function tick(now){
      raf=0;if(run!==revision||!dialog.open)return;
      const elapsed=now-start;
      if(document.hidden||elapsed>=stagger*(pending.length-1)+flight+280){finish();return;}
      fxCtx.clearRect(0,0,800,1000);
      let count=at;
      while(at<snapshot.pieces.length&&elapsed>=(at-snapshot.placed)*stagger+flight){
        drawPiece(img,snapshot.pieces[at++]);
      }
      if(count!==at)setText(at,at<snapshot.pieces.length);
      fxCtx.save();
      for(let i=0;i<pending.length;i++){
        const n=pending[i],t=(elapsed-i*stagger)/flight;
        if(t<0||t>1.5)continue;
        const x=n%COLS*80,y=Math.floor(n/COLS)*50;
        if(t<1){
          const q=1-Math.pow(1-t,3),sx=i%2?720:0,sy=i%3===0?0:950;
          fxCtx.globalAlpha=Math.min(1,t*5+.2);
          fxCtx.shadowColor='#ffe4a0';fxCtx.shadowBlur=10;
          drawPiece(img,n,fxCtx,sx+(x-sx)*q,sy+(y-sy)*q);
        }else{
          const glow=1-(t-1)*2;fxCtx.shadowBlur=6;fxCtx.shadowColor='#ffdb75';
          fxCtx.globalAlpha=glow;
          fxCtx.fillStyle='#ffedaf';
          for(let k=0;k<4;k++){
            const angle=k*Math.PI/2+i,dist=12+(t-1)*45;
            fxCtx.beginPath();fxCtx.arc(x+40+Math.cos(angle)*dist,y+25+Math.sin(angle)*dist,2.4,0,Math.PI*2);fxCtx.fill();
          }
        }
      }
      fxCtx.restore();
      raf=requestAnimationFrame(tick);
    }
    raf=requestAnimationFrame(tick);
  }
  function open(from='Wolf’s Den'){
    if(!status().introSeen){if(from!=='Journal')openIntro();return;}
    makeDialog();if(dialog.open||intro?.open)return;
    close.textContent='Return to '+from;
    const run=++revision,snapshot=status();
    clearAnimation();
    if(snapshot.pieces.length===TOTAL&&!wink.getAttribute('src'))wink.src=ROOT+'portrait-wink.webp';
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
  let intro=null,sceneIndex=0;
  function openIntro(){
    if(intro?.open||dialog?.open)return;
    if(!intro){
      intro=el('dialog');intro.id='artConnoisseurIntro';intro.setAttribute('aria-labelledby','artIntroTitle');
      const heading=el('h2',TITLE);heading.id='artIntroTitle';
      const img=el('img');img.className='art-intro-cg';img.alt='';
      const words=el('section');words.className='art-intro-words';
      const speaker=el('strong'),line=el('p'),indicator=el('small'),error=el('p');error.setAttribute('role','alert');
      const nav=el('nav'),skip=el('button','Skip Story'),next=el('button','Next');
      skip.type=next.type='button';
      function render(){
        const [who,txt,src]=SCENES[sceneIndex];
        speaker.textContent=who;line.textContent=txt.replaceAll('{playerName}',()=>player());
        if(img.getAttribute('src')!==ROOT+src)img.src=ROOT+src;
        indicator.textContent=(sceneIndex+1)+' / '+SCENES.length;
        next.textContent=sceneIndex===SCENES.length-1?'Visit the Gallery':'Next';
      }
      function finish(){
        const j=read();j.artConnoisseur={...normalize(j.artConnoisseur),introSeen:true};
        if(!write(j)){error.textContent='Could not save the story. Please try again.';return;}
        intro.close();refresh();open('Wolf’s Den');
      }
      next.addEventListener('click',()=>{if(sceneIndex===SCENES.length-1)finish();else{sceneIndex++;render();}});
      skip.addEventListener('click',finish);
      nav.append(skip,indicator,next);words.append(speaker,line,error,nav);intro.append(heading,img,words);
      intro.addEventListener('cancel',e=>{e.preventDefault();intro.close();});
      intro.render=render;
      document.body.append(intro);
    }
    sceneIndex=0;intro.querySelector('[role=alert]').textContent='';intro.render();intro.showModal();
  }
  function moonMessage(e){
    const frame=document.getElementById('gardenFrame'),overlay=document.getElementById('gardenOverlay');
    if(e.data?.type!=='yuzu-art-connoisseur-open'||e.origin!==location.origin||!overlay?.open||!frame||e.source!==frame.contentWindow)return;
    try{
      if(!frame.contentWindow.location.pathname.endsWith('/wolf-den.html')||frame.contentDocument.getElementById('wolfDenHub')?.hidden!==false)return;
    }catch{return;}
    open('Wolf’s Den');
  }
  if(typeof document!=='undefined'){
    window.addEventListener('message',moonMessage);
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
  }
  return {normalize,collect,showReward,refresh,storyPages,TOTAL};
})();
