/* Penguin Emperor — purely visual completion celebration.
   Reads the existing save; does not award items or mutate progress. */
const YuzuPenguinFinale = (() => {
 'use strict';
 const JOURNAL='yuzuyuGardenJournal',PROGRESS='yuzuyuGardenLevelProgress';
 // All three board sizes are required for every gallery image.
 const ALL_SIZES=true;
 const sizes=[3,4,5];
 const bossHP=['bossHP','shigureHP','kagariHP','rottenOneHP','evilYuzuyuHP'];
 const bossSeen=['bossVictorySeen','shigureVictorySeen','kagariVictorySeen','rottenOneVictorySeen','evilYuzuyuVictorySeen'];
 const art='assets/story/penguin-emperor/celebration.webp';
 function manifestNames(data){
  return Array.isArray(data?.files)?[...new Set(data.files.filter(n=>typeof n==='string'&&/\.(jpe?g|png|webp)$/i.test(n)))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true,sensitivity:'base'})):[];
 }
 function count(v,max){return Number.isSafeInteger(v)?Math.min(max,Math.max(0,v)):0;}
 function inspect(j={},progress={},names=[],fishIds=[],allSizes=ALL_SIZES){
  const checks=[];
  const add=(name,got,max)=>checks.push({name,got,max,done:max>0&&got===max});
  const flag=(name,v)=>add(name,v===true?1:0,1);
  const pictures=new Set(Array.isArray(j.illustrations)?j.illustrations:[]);
  const records=j.personalPuzzleRecords||{};
  const recorded=(size,name)=>{const r=records[size+':'+name];return Number.isSafeInteger(r?.moves)&&r.moves>0&&Number.isSafeInteger(r?.seconds)&&r.seconds>=0;};
  if(allSizes){
   const solved=sizes.reduce((total,size)=>total+names.filter((name,i)=>i<count(progress[size],names.length)||recorded(size,name)).length,0);
   add('Puzzles on all three difficulties',solved,names.length*3);
  }else{
   const max=Math.max(...sizes.map(s=>count(progress[s],names.length)));
   add('Gallery illustrations',names.filter((name,i)=>i<max||pictures.has(name)||sizes.some(s=>recorded(s,name))).length,names.length);
  }
  let bosses=bossHP.filter((key,i)=>j[key]===0&&j[bossSeen[i]]===true).length;
  for(let n=6;n<=9;n++)if(j.finaleBosses?.[n]?.hp===0&&j.finaleBosses[n].victorySeen===true)bosses++;
  add('Sacred Depths',bosses,9);
  flag('Sacred Barrier restored',j.barrierRestored);
  add('Wolf’s Den',count(j.wolfDen?.defeated,100),100);
  flag('Granny rescued',j.wolfDen?.defeated===100&&j.wolfDen?.robinHood?.phase==='complete'&&['combat','peaceful'].includes(j.wolfDen?.robinHood?.outcome));
  add('Food for Winter',count(j.wolfDen?.farmer?.delivered,10),10);
  flag('The Lost Companion',j.rabbitRescued);
  const seen=new Set(Array.isArray(j.duckStorySeen)?j.duckStorySeen:[]);
  add('Koharu and the Haunted Duck',[1,2,3,4,5].filter(n=>seen.has(n)).length,5);
  add('The Shining Knight',[j.dojoTraining?.knightSeen,j.knightChapter2Seen,j.pondFishing?.knightChapter3Seen].filter(v=>v===true).length,3);
  flag('Altar of the Fish King',j.sacredBubble);
  const fish=j.pondFishing||{};
  const discovered=new Set(Array.isArray(fish.discovered)?fish.discovered:[]);
  for(const id of fishIds)if(fish.caughtTotals?.[id]>0||!Array.isArray(fish.discovered)&&(fish.counts?.[id]>0||fish.lastCatch?.includes(id)))discovered.add(id);
  add('Fish Encyclopedia',fishIds.filter(id=>discovered.has(id)).length,fishIds.length);
  flag('The Blacksmith’s Debt',j.devilShop?.blackPearlQuest?.completed);
  flag('The Last Will',j.lastWillSeen);
  flag('Koharu and the Midnight Puppet',j.dojoTraining?.puppeteer?.phase==='complete');
  const portrait=j.artConnoisseur||{};
  const unique=new Set(Array.isArray(portrait.pieces)?portrait.pieces.filter(n=>Number.isSafeInteger(n)&&n>=0&&n<200):[]);
  add('Art Connoisseur Under the Moon',portrait.introSeen===true?Math.min(unique.size,count(portrait.placed,200)):0,200);
  return {checks,complete:checks.every(x=>x.done),done:checks.filter(x=>x.done).length,total:checks.length};
 }
 let manifest=null;
 function isReady(){
  const fishIds=typeof YuzuPondFishing!=='undefined'?Object.keys(YuzuPondFishing.fish||{}):[];
  return !!manifest?.length&&inspect(read(JOURNAL),read(PROGRESS),manifest,fishIds).complete;
 }
 function storyPages(){return [{title:'100% Complete!',speaker:'The Penguin Emperor',image:art,text:'By the authority of the Imperial Penguin Court, I hereby congratulate you, {playerName}! You restored the Sacred Yuzu Tree, conquered every challenge and brought hope back to this land. Your journey is complete. There are no more tasks today. Take a bow, Guardian — you earned it!'}];}
 function read(key){try{return JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{return {};}}
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 async function mount(){
  const stats=document.getElementById('journal-statistics'),journal=document.getElementById('gardenJournal');
  if(!stats||!journal||document.getElementById('penguinFinaleCard'))return;
  const section=el('section');section.id='penguinFinaleCard';
  const heading=el('h3','','Grand Finale');
  const label=el('p','','Checking completion…');
  const progress=el('progress');progress.setAttribute('aria-label','Grand Finale milestones');
  const details=el('details');details.append(el('summary','','Completion requirements'));
  const list=el('ul');details.append(list);
  const button=el('button','','Celebrate 100% completion');button.type='button';button.hidden=true;
  section.append(heading,label,progress,details,button);stats.append(section);
  const dialog=el('dialog');dialog.id='penguinFinaleDialog';dialog.setAttribute('aria-labelledby','penguinFinaleTitle');
  const title=el('h2','','100% Complete!');title.id='penguinFinaleTitle';
  const cg=el('img');cg.alt='The Penguin Emperor celebrates with Koharu and Yuzuyu beneath the Sacred Tree.';
  const words=el('div','penguin-words'),speaker=el('strong','','The Penguin Emperor'),line=el('p');
  const finish=el('button','','Return to Journal');finish.type='button';
  words.append(speaker,line,finish);
  dialog.append(title,cg,words);document.body.append(dialog);
  const style=el('style');style.textContent=`
   #penguinFinaleCard{margin:18px 0;padding:12px;border:1px solid #c7ac65;border-radius:10px;background:#fff2c9;color:#574325;text-align:center}
   #penguinFinaleCard h3{margin:0 0 6px}#penguinFinaleCard p{margin:6px 0}
   #penguinFinaleCard progress{width:100%;height:17px;accent-color:#779d46}
   #penguinFinaleCard details{text-align:left;margin:8px 0}#penguinFinaleCard ul{list-style:none;padding:0;margin:6px 0}
   #penguinFinaleCard li{display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #dcc99e;font-size:13px}
   #penguinFinaleCard button,#penguinFinaleDialog button{font:inherit;border:1px solid #ad8c4a;background:linear-gradient(#ffe5a0,#d6a957);color:#472c15;border-radius:8px;padding:10px 18px;font-weight:bold;cursor:pointer;min-height:40px}
   #penguinFinaleCard [hidden]{display:none}
   #penguinFinaleDialog{box-sizing:border-box;width:min(1040px,96vw);max-width:96vw;max-height:94dvh;padding:12px;background:#201b17;color:#fff4d8;border:2px solid #d6ad61;border-radius:12px;overflow:auto;text-align:center}
   #penguinFinaleDialog::backdrop{background:#100c08dc}
   #penguinFinaleDialog h2{margin:0 0 8px;font-size:clamp(20px,4vw,36px);color:#ffe6a3}
   #penguinFinaleDialog img{width:100%;max-height:57dvh;object-fit:contain;display:block;border-radius:8px;background:#16120f}
   #penguinFinaleDialog .penguin-words{padding:10px 12px;color:#ffe9bc}#penguinFinaleDialog p{margin:5px auto 10px;line-height:1.4;max-width:66ch}
   @media (orientation:landscape) and (max-height:600px){
    #penguinFinaleDialog{display:none;padding:7px;grid-template-columns:1.2fr 1fr;gap:8px;align-items:center;font-size:13px}
    #penguinFinaleDialog[open]{display:grid}#penguinFinaleDialog h2{grid-column:1/-1;margin:0;font-size:20px}
    #penguinFinaleDialog img{max-height:77dvh}#penguinFinaleDialog .penguin-words{padding:3px}
   }
   @media (prefers-reduced-motion:no-preference){#penguinFinaleDialog[open] img{animation:penguin-glow .65s ease-out}@keyframes penguin-glow{from{opacity:.35}to{opacity:1}}}
  `;document.head.append(style);
  let names=null,lastReady=false;
  function refresh(){
   if(!names?.length){label.textContent='Gallery data unavailable. Reopen the Journal to retry.';button.hidden=true;return;}
   const fishIds=typeof YuzuPondFishing!=='undefined'?Object.keys(YuzuPondFishing.fish||{}):[];
   const state=inspect(read(JOURNAL),read(PROGRESS),names,fishIds);
   progress.max=state.total;progress.value=state.done;
   label.textContent=state.complete?'All milestones complete!':state.done+' / '+state.total+' milestones completed';
   list.replaceChildren(...state.checks.map(x=>{
    const row=el('li');row.append(el('span','',x.name),el('strong','',x.done?'✓':x.max?x.got+' / '+x.max:'Unavailable'));return row;
   }));
   button.hidden=!state.complete;
   if(lastReady!==state.complete){lastReady=state.complete;window.dispatchEvent(new Event('yuzu-penguin-ready'));}
   return state;
  }
  let loading=false;
  async function loadNames(){
   if(loading||names?.length)return;
   loading=true;
   try{const response=await fetch('./pictures.json',{cache:'no-cache'});if(!response.ok)throw Error('Gallery unavailable');names=manifestNames(await response.json());manifest=names;}
   catch(e){names=null;manifest=null;}
   finally{loading=false;refresh();}
  }
  function update(){if(journal.open){if(names?.length)refresh();else loadNames();}}
  new MutationObserver(update).observe(journal,{attributes:true,attributeFilter:['open']});
  journal.addEventListener('click',()=>setTimeout(update,0));
  window.addEventListener('storage',e=>{if(e.key===JOURNAL||e.key===PROGRESS)update();});
  button.addEventListener('click',()=>{
   if(!refresh()?.complete||dialog.open)return;
   let name='Traveler';
   try{name=(typeof YuzuMainMenu!=='undefined'&&YuzuMainMenu.nickname())||sessionStorage.getItem('yuzuyuPlayerName')||read('yuzuyuMainMenuProfile').name||name;}catch{}
   line.textContent=storyPages()[0].text.replaceAll('{playerName}',()=>name);
   if(!cg.getAttribute('src'))cg.src=art;
   dialog.showModal();
  });
  finish.addEventListener('click',()=>dialog.close());
  update();
 }
 return {manifestNames,inspect,mount,isReady,storyPages};
})();
if(typeof document!=='undefined'){
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',YuzuPenguinFinale.mount,{once:true});
 else YuzuPenguinFinale.mount();
}
