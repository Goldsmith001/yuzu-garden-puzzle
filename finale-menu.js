// Four final dungeon cards, preserving the existing five and barrier card.
(() => {
  'use strict';
  const F=YuzuFinale,list=document.querySelector('.dungeon-selection-list');
  if(!list||document.getElementById('selectDungeon6'))return;
  const cards=new Map();
  list.style.maxHeight='min(65dvh, 680px)';
  list.style.overflowY='auto';
  for(const [id,b] of Object.entries(F.bosses)){
    const n=Number(id), card=document.createElement('button');
    card.id='selectDungeon'+n;card.className='dungeon-selection-card';card.type='button';card.disabled=true;
    const image=document.createElement('img');image.src=b.artwork;image.alt=b.name;
    const info=document.createElement('div'),title=document.createElement('strong'),name=document.createElement('span'),desc=document.createElement('small'),status=document.createElement('span');
    title.textContent='Dungeon '+b.roman;name.textContent=b.title;
    desc.textContent=n===6?'5 min · '+b.name:b.name+' · No exploration timer';
    status.id='dungeon'+n+'Status';
    Object.assign(status.style,{gridColumn:'2 / -1',fontSize:'0.9rem',color:'#b9c9a2',lineHeight:'1.3',textAlign:'left'});
    info.append(title,name,desc);card.append(image,info,status);
    list.appendChild(card);cards.set(n,{card,status});
    card.addEventListener('click',()=>{refresh();if(!card.disabled)window.location.href=F.route('dungeon',n);});
  }
  function refresh(){
    try{
      const j=F.read();
      for(const [n,{card,status}] of cards){
        const enabled=F.available(j,n);card.disabled=!enabled;
        status.textContent=!enabled?(n===6?'🔒 Defeat the Fallen Divinity':'🔒 Defeat '+F.bosses[n-1].name):
          F.completed(j,n)?(n===9?'✓ Story complete — Search available':'✓ Enemy defeated — Search available'):j.finaleBosses?.[n]?.introSeen?'Battle available':'Available';
      }
      if(F.completed(j,9)&&F.available(j,9)){
        const dialogue=document.getElementById('koharuDialogue');
        if(dialogue)dialogue.textContent='We did it! The Overlord is gone, the Sacred Yuzu Tree is safe, and our garden is at peace. Thank you for everything!';
      }
    }catch(e){console.error('Finale menu:',e);for(const {card,status} of cards.values()){card.disabled=true;status.textContent='Could not load progress';}}
  }
  document.getElementById('enterDungeon')?.addEventListener('click',refresh);
  window.addEventListener('storage',refresh);
  window.addEventListener('message',event=>{if(event.origin===window.location.origin&&event.source===window.parent&&event.data?.type==='refreshGarden')refresh();});
  refresh();
})();
