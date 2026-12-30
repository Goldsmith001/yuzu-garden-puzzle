// Reusable post-victory search panel for Dungeon V and the final journey.
const YuzuEndgameSearch = (() => {
  'use strict';
  const crystals={5:500,6:600,7:750,8:1000,9:1250};
  function mount(dungeon,refresh) {
    const panel=document.createElement('section');
    panel.className='endgame-search-panel';panel.hidden=true;
    const message=document.createElement('p');message.setAttribute('aria-live','polite');
    const start=document.createElement('button');start.type='button';start.textContent='Search the Dungeon';
    const lights=document.createElement('div');lights.className='endgame-search-lights';lights.hidden=true;
    panel.append(message,start,lights);
    document.getElementById('explorationLights').after(panel);
    const dialog=document.createElement('dialog');dialog.className='endgame-search-reward';dialog.setAttribute('aria-label','Search complete');
    const heading=document.createElement('h2');heading.textContent='Search Complete!';
    const note=document.createElement('p');
    const image=document.createElement('img');image.alt='The remains of a fallen adventurer';image.hidden=true;
    const list=document.createElement('ul');
    const error=document.createElement('p');error.setAttribute('role','alert');error.hidden=true;
    const close=document.createElement('button');close.type='button';close.textContent='Continue';
    dialog.append(heading,note,image,list,error,close);document.body.appendChild(dialog);
    let selecting=false,buttons=new Map(),lastMessage='';
    function read(){return JSON.parse(localStorage.getItem('yuzuyuGardenJournal')||'{}')||{};}
    function setMessage(s){if(message.textContent!==s)message.textContent=s;}
    function format(ms){const n=Math.ceil(Math.max(0,ms)/1000);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');}
    function showReward(r){
      if(dialog.open||document.querySelector('dialog[open]'))return;
      list.replaceChildren();image.hidden=true;image.onload=null;image.onerror=null;
      note.textContent='Rewards have been added to your inventory.';
      function row(label,color){const li=document.createElement('li');li.textContent=label;if(color)li.style.color=color;list.appendChild(li);}
      if(r.crystals)row('💎 +'+r.crystals.toLocaleString('en-US')+' Sacred Crystals','#91ddf5');
      for(const [grade,count] of Object.entries(r.mushrooms||{})){
        const item=YuzuItems.mushrooms[grade];if(count>0&&item)row('🍄 +'+count+' '+item.name,item.color);
      }
      for(const [n,count] of Object.entries(r.seals||{})){
        const seal=YuzuGuardianSeals.seals[n];if(count>0&&seal)row('📜 +'+count+' '+seal.name,'#e9a45e');
      }
      if(r.mirrorFound)row('🪞 Sacred Mirror Fragment discovered!','#f8e3a5');
      if (r.blackPearlFound) row('⚫ Black Pearl discovered!', '#d4b8ff');
      if(r.fallenWeapon&&YuzuItems.grades[r.fallenWeapon]){
        const item=YuzuItems.grades[r.fallenWeapon];
        row('⚔️ '+item.weapon+' · '+item.uses+' uses',item.color);
        note.textContent='A fallen adventurer was discovered. Their weapon can still serve our cause.';
        const n=r.fallenScene===2?2:1,base='assets/dungeon/fallen-adventurer/';
        const paths=[base+(n===2?'pilgrim':'knight')+'.webp',base+n+'.webp',base+'fallen-adventurer-'+n+'.webp',base+'scene-'+n+'.webp'];
        let index=0;
        image.onload=()=>{image.hidden=false;};
        image.onerror=()=>{if(++index<paths.length)image.src=paths[index];else image.hidden=true;};
        image.src=paths[0];
      }
      for(const drop of YuzuRanged.lootRows(r.rangedLoot)){
        const item=YuzuRanged.ammo(drop.type,drop.grade);
        row(item.icon+' +'+drop.count+' '+item.name,item.color);
      }
      if(r.fallenBow){
        const bow=YuzuRanged.bow(r.fallenBow);
        if(bow){
          row(bow.icon+' '+bow.name+' · +'+bow.bonus+' arrow damage · Permanent',bow.color);
          note.textContent='The Fallen Archer — Koharu: May your soul find peace. Your bow will help us protect those who remain.';
          image.onload=()=>{image.hidden=false;};image.onerror=()=>{image.hidden=true;};
          image.src='assets/dungeon/fallen-adventurer/archer.webp';
        }
      }
      if(r.lastWillFound)row('📜 The Last Will — a sealed letter of the Radiant Order.','#f6d69d');
      error.hidden=true;dialog.showModal();
    }
    start.addEventListener('click',()=>{
      try{
        const s=YuzuExploration.getStatus(dungeon);
        if(!s.searchAvailable||s.searchActive||s.searchReward)return;
        if(s.rabbitRescued&&!s.crystalIntroSeen)YuzuExploration.finishCrystalIntro(dungeon);
        else if(!s.searchIntroSeen)YuzuExploration.finishSearchIntro(dungeon);
        selecting=true;lastMessage='';refresh();
      }catch(e){console.error('Search:',e);lastMessage='Could not open the search.';setMessage(lastMessage);}
    });
    for(const [type,light] of Object.entries(YuzuItems.lightSources)){
      const button=document.createElement('button');button.type='button';
      button.addEventListener('click',()=>{
        if(!selecting)return;
        try{
          const err=YuzuExploration.startSearch(type,dungeon);
          if(!err){selecting=false;lastMessage='';}else lastMessage=err;
          refresh();
        }catch(e){console.error('Search:',e);lastMessage='Could not start the search.';setMessage(lastMessage);}
      });
      lights.appendChild(button);buttons.set(type,button);
    }
    close.addEventListener('click',()=>{
      try{
        if(!YuzuExploration.dismissSearchReward(dungeon)&&YuzuExploration.getStatus(dungeon).searchReward)throw Error('Reward notification not saved');
        dialog.close();refresh();
      }catch(e){console.error(e);error.textContent='Could not save your search notification. Please try again.';error.hidden=false;}
    });
    dialog.addEventListener('cancel',e=>e.preventDefault());
    function render(won,journal,status){
      if(won && YuzuExploration.openLastWill(status)) return;
      panel.hidden=!won||!status||(!status.searchAvailable&&!status.searchActive&&!status.searchReward);
      if(panel.hidden){selecting=false;return;}
      if(status.searchActive||status.searchReward||!status.searchAvailable){selecting=false;lastMessage='';}
      start.hidden=selecting||status.searchActive||!!status.searchReward||!status.searchAvailable;
      lights.hidden=!selecting||status.searchActive||!!status.searchReward;
      setMessage(status.searchActive?'Searching the ruins: '+format(status.searchRemainingMs):
        status.searchReward?'Search complete — review your rewards.':
        lastMessage|| (selecting?'Select a light source to search the ruins.':
          journal.rabbitRescued?'Search for '+crystals[dungeon].toLocaleString('en-US')+' Sacred Crystals and '+dungeon+' mushrooms per checkpoint.':
          'Search for mushrooms and forgotten treasures.'));
      const j=read();
      for(const [type,button] of buttons){
        const light=YuzuItems.lightSources[type],count=Number.isSafeInteger(j.lights?.[type])?Math.max(0,j.lights[type]):0;
        const text=light.icon+' '+light.name+' · '+light.minutes+' min · ×'+count;
        if(button.textContent!==text)button.textContent=text;
        button.disabled=!selecting||status.searchActive||!!status.searchReward||count<1;
      }
      if(status.searchReward)showReward(status.searchReward);
    }
    return {render};
  }
  return {mount};
})();
