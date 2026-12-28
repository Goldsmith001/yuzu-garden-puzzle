// Unlock Dungeon V after restoring the sacred barrier.
(() => {
  'use strict';
  const list = document.querySelector('.dungeon-selection-list');
  if (!list || document.getElementById('selectDungeon5')) return;
  const card = document.createElement('button');
  card.id = 'selectDungeon5';
  card.className = 'dungeon-selection-card';
  card.type = 'button';
  card.disabled = true;
  const image = document.createElement('img');
  image.src = 'assets/dungeon5/entrance.webp'; image.alt = 'The Shattered Reflection';
  const info = document.createElement('div');
  const title = document.createElement('strong'); title.textContent='Dungeon V';
  const name = document.createElement('span'); name.textContent='The Shattered Reflection';
  const description = document.createElement('small'); description.textContent='150 min · Final exploration';
  info.append(title,name,description);
  const status = document.createElement('span'); status.id='dungeon5Status';
  Object.assign(status.style,{gridColumn:'2 / -1',fontSize:'0.9rem',color:'#b9c9a2',lineHeight:'1.3',textAlign:'left'});
  card.append(image,info,status);
  const placeholder = [...list.querySelectorAll('.dungeon-selection-locked')].find(el=>/Dungeon\s+V\b/i.test(el.textContent));
  if (placeholder) placeholder.replaceWith(card); else list.appendChild(card);
  function refresh() {
    try {
      const j=JSON.parse(localStorage.getItem('yuzuyuGardenJournal')||'{}')||{};
      const allowed=YuzuTree.getProgress().level>=4 && j.barrierRestored===true && j.rottenOneHP===0 && j.rottenOneVictorySeen===true;
      card.disabled=!allowed;
      status.textContent=!allowed?'🔒 Requires Sacred Barrier':j.evilYuzuyuHP===0 && j.evilYuzuyuVictorySeen===true?'✓ Divinity restored — Search available':j.evilYuzuyuIntroSeen===true?'Battle available':'Available';
    } catch(e) { card.disabled=true; status.textContent='Could not load progress'; }
  }
  card.addEventListener('click',()=>{refresh();if(!card.disabled)window.location.href='dungeon5.html';});
  document.getElementById('enterDungeon')?.addEventListener('click',refresh);
  document.addEventListener('close',event=>{if(event.target.id==='sacredBarrierDialog')refresh();},true);
  window.addEventListener('storage',refresh);
  window.addEventListener('message',event=>{if(event.origin===window.location.origin&&event.source===window.parent&&event.data?.type==='refreshGarden')refresh();});
  refresh();
})();
