/* Graveyard — The Seventh Death. Load before game.js. */
const YuzuGraveyard = (() => {
  'use strict';
  const KEY = 'yuzuyuGardenJournal';
  const ROOT = 'assets/story/graveyard/';
  const MAX = 1000000, STEP = 7;
  const count = v => Number.isSafeInteger(v) && v >= 0 ? Math.min(MAX,v) : 0;
  const validId = v => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
  function normalize(v) {
    const deaths = count(v?.deaths);
    return { deaths, seen: Math.floor(Math.min(deaths,count(v?.seen))/STEP)*STEP,
      id: validId(v?.id) ? v.id : null };
  }
  function newId() {
    try { if(typeof crypto.randomUUID==='function')return crypto.randomUUID();
      const b=crypto.getRandomValues(new Uint8Array(16));b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;
      const h=Array.from(b,v=>v.toString(16).padStart(2,'0')).join('');return [h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-');
    } catch (_) { return null; }
  }
  function recordDefeat(before,next) {
    const prev = normalize(before?.graveyard);
    if (!Number.isSafeInteger(before?.playerHP) || before.playerHP <= 0 || next?.playerHP !== 0) return false;
    next.graveyard = { ...prev, deaths: Math.min(MAX,prev.deaths+1), id:prev.id||newId() };
    return true;
  }
  // Preserve the already committed counter if an engine repeats a stale combat journal.
  function preserve(before,next) {
    const prev=normalize(before?.graveyard), incoming=normalize(next?.graveyard);
    if(next && (prev.deaths>incoming.deaths || (prev.id && prev.deaths===incoming.deaths && (!incoming.id || (prev.id===incoming.id && prev.seen>incoming.seen))))) next.graveyard=prev;
  }
  const bossKeys=['bossHP','shigureHP','kagariHP','rottenOneHP','evilYuzuyuHP'];
  const bossCount = j => bossKeys.filter(k=>j?.[k]===0).length+
    [6,7,8,9].filter(n=>j?.finaleBosses?.[n]?.hp===0).length;
  function bestRecords(j) {
    const best={};
    for (const [k,r] of Object.entries(j?.personalPuzzleRecords||{})) {
      if(!/^[345]:[^\x00-\x1f]{1,260}\.(?:webp|png|jpe?g)$/i.test(k) || !Number.isSafeInteger(r?.moves)||r.moves<1||!Number.isSafeInteger(r?.seconds)||r.seconds<0)continue;
      const size=Number(k[0]);const a={size,seconds:r.seconds,moves:r.moves,picture:k.slice(2)};
      if(!best[size]||a.seconds<best[size].seconds||(a.seconds===best[size].seconds&&a.moves<best[size].moves))best[size]=a;
    }
    return best;
  }
  function time(s){return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
  function ordinal(n){const k=n%100;return n+((k>=11&&k<=13)?'th':({1:'st',2:'nd',3:'rd'}[n%10]||'th'));}
  function title(n){return n>=100?'Immortal Customer':n>=49?'Grimm’s Regular':n>=21?'Frequent Visitor':n>=14?'Familiar Face':'Unexpected Guest';}
  function remarks(j,milestone) {
    const puzzles=count(j?.puzzles), bosses=bossCount(j), wolves=Math.min(100,count(j?.wolfDen?.defeated));
    const losses=count(j?.devilShop?.wagerStats?.losses), best=bestRecords(j);
    const round=Math.max(0,Math.floor(milestone/STEP)-1);
    const puzzleLine=puzzles<10?'Perhaps you should spend more time solving puzzles and less time visiting me.':puzzles>100?'Quite impressive. Your mind seems considerably stronger than your body.':'Not bad. You are making progress one puzzle at a time.';
    const records=Object.values(best).map(r=>{
      const joke=r.size===3&&r.seconds<30?'That was quick! Almost as quick as your last death.':
        r.size===5&&r.seconds<180?'Remarkable. Even I don’t have that kind of patience.':
        'Keep that up. A little patience can save you a trip here.';
      return `Your best ${r.size} × ${r.size} time is ${time(r.seconds)}, with a personal move record of ${r.moves} for that same puzzle. ${joke}`;
    });
    const adventure=[
      `Sacred Depths: ${bosses}/9 guardians defeated. `+(bosses===0?'You haven’t defeated a single guardian? What exactly are you doing down there?':bosses===9?'You’ve defeated the Overlord, yet somehow you’re sitting here with me.':'One guardian at a time. Try not to meet me between every one.'),
      ...(wolves>0?[`Wolves defeated: ${wolves}/100. `+(wolves===100?'Remind me never to get a dog.':'Are you absolutely sure you want to go back into that den?')]:[]),
      ...(losses>20?[`Lost wagers: ${losses}. Ah, Akuma. Another satisfied customer, I see.`]:[])
    ];
    return [`Puzzles completed: ${puzzles}. ${puzzleLine}`,
      records.length?records[round%records.length]:'No personal puzzle records yet? Even eternity has a clock.',
      adventure[round%adventure.length]];
  }
  function pages(j,milestone,name) {
    return [
      ['missing-mushrooms','Grimm Reaper','Where are our mushrooms? There seem to be fewer of them every day!'],
      ['missing-mushrooms','Skeleton','Some fox spirit keeps taking them.'],
      ['missing-mushrooms','Grimm Reaper','Wait... did you just say somebody is making Yuzuyu work so hard for their sake? She must feel terrible about that!'],
      ['missing-mushrooms','Skeleton','So her name is Yuzuyu...'],
      ['missing-mushrooms','Grimm Reaper','Anyway, who’s the visitor this time?'],
      ['death-ledger','Skeleton',`Let’s see... Ah, here we are. It’s the ${ordinal(milestone)} time I’ve been killed. My name is ${name}.`],
      ['death-ledger','Grimm Reaper','I’ll speak with you personally. Let’s see what you’ve accomplished in the world of the living.'],
      ...remarks(j,milestone).map(line=>['death-ledger','Grimm Reaper',line]),
      ['grimms-decision','Skeleton','Should I prepare his usual room?'],
      ['grimms-decision','Grimm Reaper',milestone>=100?'At this point, I should probably give you your own room here.':'Not yet.'],
      ['grimms-decision','Grimm Reaper',`Listen, ${name}, eternity is a terribly long time. Go back and enjoy your life while you still have one. And please, stop making Yuzuyu collect so many mushrooms. She’s exhausted!`]
    ];
  }
  function read(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(_){return {};}}
  function nickname(){try{return String(YuzuMainMenu.nickname()||'Traveler').trim().slice(0,32)||'Traveler';}catch(_){return 'Traveler';}}
  function pending(j){const s=normalize(j?.graveyard), n=Math.floor(s.deaths/STEP)*STEP;return n>s.seen?n:0;}
  function write(j){
    const oldValue=localStorage.getItem(KEY),newValue=JSON.stringify(j);
    localStorage.setItem(KEY,newValue);
    // Refresh game.js's in-memory journal, including before export.
    window.dispatchEvent(new StorageEvent('storage',{key:KEY,oldValue,newValue,storageArea:localStorage,url:location.href}));
  }
  let dialog,art,speaker,line,step,next,skip,story=null,index=0,activeMilestone=0,activeId=null,notice=null;
  function el(tag,txt){const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n;}
  function button(txt,fn){const n=el('button',txt);n.type='button';n.addEventListener('click',fn);return n;}
  function mountDialog(){
    if(dialog)return;
    dialog=el('dialog');dialog.id='graveyardDialog';dialog.setAttribute('aria-labelledby','graveyardTitle');
    const heading=el('header'),h=el('h2','The Book of Deaths');h.id='graveyardTitle';step=el('span');heading.append(h,step);
    art=el('img');art.alt='Grimm Reaper and the Skeleton in the moonlit graveyard';
    const words=el('section');speaker=el('strong');line=el('p');line.setAttribute('aria-live','polite');notice=el('small');notice.hidden=true;
    const nav=el('footer');skip=button('Skip Story',finish);next=button('Next',()=>{if(index+1>=story.length)finish();else{index++;render();}});nav.append(skip,next);
    words.append(speaker,line,notice,nav);dialog.append(heading,art,words);document.body.append(dialog);
    dialog.addEventListener('cancel',e=>{e.preventDefault();finish();});
  }
  function render(){const [img,who,what]=story[index];const src=ROOT+img+'.webp';if(art.getAttribute('src')!==src)art.src=src;speaker.textContent=who;line.textContent=what;step.textContent=(index+1)+' / '+story.length;next.textContent=index===story.length-1?'Continue Your Journey':'Next';notice.hidden=true;}
  function open(j=read(), milestone=pending(j)){
    if(!milestone)return false;mountDialog();if(dialog.open)return false;
    story=pages(j,milestone,nickname());activeMilestone=milestone;activeId=normalize(j.graveyard).id;index=0;render();
    try {dialog.showModal();return true;}catch(e){console.warn('Graveyard scene could not open.',e);return false;}
  }
  function finish(){
    try{
      const j=read(),s=normalize(j.graveyard);
      if(s.id===activeId&&s.deaths>=activeMilestone&&s.seen<activeMilestone){j.graveyard={...s,seen:activeMilestone};write(j);}
    }catch(e){notice.textContent='Could not save your visit. Try again.';notice.hidden=false;return;}
    dialog.close();refreshPersonal();
  }
  function afterDefeat(){
    refreshPersonal();
    const j=read();if(!pending(j))return;
    // Kindness always has priority; wait for its close event.
    const gift=document.getElementById('yuzuyuKindnessDialog');
    if(gift?.open){gift.addEventListener('close',()=>setTimeout(()=>open(),0),{once:true});}
    else open(j);
  }
  let statText,visit,localText,publish,list,globalStatus,book,ranking,refresh;
  const client=()=>typeof supabaseClient!=='undefined'?supabaseClient:null;
  function refreshPersonal(){
    const j=read(),s=normalize(j.graveyard);
    if(statText)statText.textContent=`Deaths: ${s.deaths.toLocaleString()} · ${s.deaths?title(s.deaths):'No visits recorded'}`;
    if(visit)visit.hidden=!pending(j);
    if(localText)localText.textContent=`Your recorded deaths: ${s.deaths.toLocaleString()}`;
    if(publish)publish.disabled=!s.deaths||!s.id||publishing;
  }
  let request=0,publishing=false;
  async function loadRanks(){
    if(!list)return;const id=++request;list.replaceChildren();globalStatus.textContent='Loading the ledger…';
    try{
      const db=client();if(!db)throw Error('offline');
      const {data,error}=await db.rpc('yuzu_death_rankings');if(error)throw error;
      if(id!==request)return;
      globalStatus.textContent=data?.length?'Community records (self-reported).':'The ledger is still empty.';
      for(const row of Array.isArray(data)?data:[]){
        const d=count(row.deaths), li=el('li');li.append(el('span',String(row.player_name||'Traveler')),el('strong',d.toLocaleString()),el('small',title(d)));list.append(li);
      }
    }catch(e){if(id===request)globalStatus.textContent='Online Book of Deaths unavailable. Your local record is safe.';}
  }
  async function publishRecord(){
    const s=normalize(read().graveyard);if(!s.id||!s.deaths||publishing)return;
    if(!client()){globalStatus.textContent='Online Book of Deaths unavailable. Your local record is safe.';return;}
    publishing=true;publish.disabled=true;globalStatus.textContent='Recording your visit…';
    try{const {error}=await client().rpc('yuzu_publish_deaths',{p_id:s.id,p_name:nickname(),p_deaths:s.deaths});if(error)throw error;await loadRanks();}
    catch(e){globalStatus.textContent='Could not publish. Your local record is safe.';}
    finally{publishing=false;refreshPersonal();}
  }
  function mount(){
    if(document.getElementById('graveyardStats'))return;
    const stats=document.getElementById('journal-statistics');ranking=document.getElementById('journal-rankings');
    if(!stats||!ranking)return;
    const box=el('section');box.id='graveyardStats';statText=el('p');visit=button('Continue Graveyard Story',()=>open());box.append(el('h3','Book of Deaths'),statText,visit);stats.append(box);
    const switcher=el('div');switcher.id='graveyardRankingTabs';
    const puzzleTab=button('Puzzle Rankings',()=>select(false)),deathTab=button('Book of Deaths',()=>select(true));switcher.append(puzzleTab,deathTab);ranking.prepend(switcher);
    book=el('section');book.id='graveyardRankings';book.hidden=true;localText=el('p');publish=button('Publish My Record',publishRecord);refresh=button('Refresh',loadRanks);
    globalStatus=el('p');globalStatus.setAttribute('role','status');list=el('ol');book.append(el('h3','The Book of Deaths'),localText,publish,refresh,globalStatus,list);ranking.append(book);
    function select(death){book.hidden=!death;ranking.classList.toggle('graveyard-book-active',death);puzzleTab.setAttribute('aria-pressed',String(!death));deathTab.setAttribute('aria-pressed',String(death));refreshPersonal();if(death)loadRanks();}
    refreshPersonal();select(false);
    const journal=document.getElementById('gardenJournal');
    if(journal) new MutationObserver(refreshPersonal).observe(journal,{attributes:true,attributeFilter:['open']});
    window.addEventListener('storage',e=>{if(e.key===KEY)refreshPersonal();});
  }
  if(typeof document!=='undefined'){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
  }
  return {normalize,recordDefeat,preserve,afterDefeat,remarks,pages,bestRecords,pending,ordinal,title,bossCount};
})();
