// Inventory shows health and crystals. Boss progress belongs to Statistics.
const YuzuEndgameJournal = (() => {
  'use strict';
  function defeated(j) {
    return ['bossHP','shigureHP','kagariHP','rottenOneHP','evilYuzuyuHP'].filter(key=>j[key]===0).length+
      [6,7,8,9].filter(n=>j.finaleBosses?.[n]?.hp===0).length;
  }
  // Actual Sacred Tree HP is stored separately from lifetime journal.hp.
  function renderTreeHealth() {
    const section = document.getElementById('journalCrystalSection');
    if (!section || !section.parentNode || typeof YuzuTree === 'undefined') return;
    let treeSection = document.getElementById('journalTreeHealthSection');
    if (!treeSection) {
      treeSection = document.createElement('div');
      treeSection.id = 'journalTreeHealthSection';
      treeSection.style.cssText = 'margin:18px 0 20px;text-align:center;';
      const label = document.createElement('div');
      label.id = 'journalTreeHealthText';
      label.style.cssText = 'font-weight:bold;font-size:1.05rem;color:#48622c;margin-bottom:6px;line-height:1.3;';
      const track = document.createElement('div');
      track.id = 'journalTreeHealthTrack';
      track.style.cssText = 'height:18px;box-sizing:border-box;border:1px solid #b8bd78;border-radius:999px;background:#dcd4b9;overflow:hidden;width:100%;';
      track.setAttribute('role','progressbar');
      track.setAttribute('aria-label','Sacred Yuzu Tree health');
      track.setAttribute('aria-valuemin','0');
      const fill = document.createElement('div');
      fill.id = 'journalTreeHealthFill';
      fill.style.cssText = 'height:100%;width:0%;border-radius:999px;background:linear-gradient(180deg,#c7d687,#648c43);transition:width .2s ease;';
      track.appendChild(fill);
      treeSection.append(label,track);
      section.parentNode.insertBefore(treeSection,section);
    }
    const max = YuzuTree.MAX_TOTAL_HP;
    const hp = Math.max(0, Math.min(max,YuzuTree.readHP()));
    document.getElementById('journalTreeHealthText').textContent =
      '🌳 Sacred Yuzu Tree — '+hp.toLocaleString('en-US')+' / '+max.toLocaleString('en-US')+' HP';
    document.getElementById('journalTreeHealthFill').style.width = (hp/max*100)+'%';
    const track = document.getElementById('journalTreeHealthTrack');
    track.setAttribute('aria-valuemax',String(max));
    track.setAttribute('aria-valuenow',String(hp));
  }
  window.addEventListener('storage',event=>{
    if(event.storageArea===localStorage && event.key==='yuzuyuTreeHP') renderTreeHealth();
  });
  const earlyBosses = [
    { roman:'I', name:'Gakuro', hp:1000, key:'bossHP', victory:'bossVictorySeen' },
    { roman:'II', name:'Shigure', hp:2000, key:'shigureHP', victory:'shigureVictorySeen' },
    { roman:'III', name:'Kagari', hp:3000, key:'kagariHP', victory:'kagariVictorySeen' },
    { roman:'IV', name:'The Rotten One', hp:4000, key:'rottenOneHP', victory:'rottenOneVictorySeen' },
    { roman:'V', name:'Fallen Divinity', hp:5000, key:'evilYuzuyuHP', victory:'evilYuzuyuVictorySeen' }
  ];

  // Read only: do not settle exploration or grant checkpoint rewards here.
  function dungeonStats(j, treeLevel, now=Date.now()) {
    return Array.from({length:9},(_,index)=>{
      const n=index+1;
      const b=n<=5?earlyBosses[index]:YuzuFinale.bosses[n];
      const saved=n<=5?j[b.key]:j.finaleBosses?.[n]?.hp;
      const hp=Number.isSafeInteger(saved)&&saved>=0?Math.min(b.hp,saved):b.hp;
      const seen=n<=5?j[b.victory]===true:j.finaleBosses?.[n]?.victorySeen===true;
      const done=hp===0;
      const gate=n<=6&&j[n===1?'dungeonGateUnlocked':'dungeon'+n+'GateUnlocked']===true;
      const available=n<=4?treeLevel>=n:
        n===5?treeLevel>=4&&j.barrierRestored===true&&j.rottenOneHP===0&&j.rottenOneVictorySeen===true:
        YuzuFinale.available(j,n);
      const total=YuzuExploration.getTotalTime(n);
      const state=total?YuzuExploration.normalize(j[n===1?'exploration':'dungeon'+n+'Exploration'],n):null;
      const elapsed=state?.startedAt&&state?.endsAt?Math.max(0,Math.min(now,state.endsAt)-state.startedAt):0;
      const remaining=total?Math.max(0,state.remainingMs-elapsed):0;
      const percentage=total?Math.floor(Math.max(0,Math.min(100,(1-remaining/total)*100))):null;
      // Preserve previously earned victories and progress even after Tree HP is sacrificed.
      const known=done||gate||available||(Number.isSafeInteger(saved)&&hp<b.hp)||
        (n>=6&&j.finaleBosses?.[n]?.introSeen===true);
      let status;
      if(done)status=n>=4&&!seen?'✓ Defeated — finish victory story':'✓ '+(n<=4?'Guardian purified':n===5?'Divinity restored':n===9?'Story complete':'Enemy defeated');
      else if(!available)status=known?'🔒 Currently locked':'🔒 Undiscovered';
      else if(total&&!gate)status='🔒 Gate sealed';
      else if(total&&remaining>0)status='Exploration in progress';
      else if(n===4&&j.sacredBubble!==true)status='Sacred Bubble required';
      else status='Battle available';
      return {n,roman:b.roman,name:b.name,known,hp,maxHP:b.hp,status,total,percentage,done};
    });
  }

  function renderDungeonStats(j) {
    const list=document.getElementById('journalDungeonStats');
    if(!list)return;
    const rows=dungeonStats(j,YuzuTree.getProgress().level);
    list.replaceChildren();
    for(const row of rows) {
      const card=document.createElement('div');
      card.className='dungeon-stat-card'+(!row.known?' locked':'');
      const title=document.createElement('strong');
      title.textContent='Dungeon '+row.roman+(row.known?' — '+row.name:'');
      const status=document.createElement('p');status.textContent=row.status;
      card.append(title,status);
      if(row.known) {
        const detail=document.createElement('small');
        detail.textContent=row.total?'Exploration: '+row.percentage+'% · '+row.total/60000+' min':'No exploration required';
        card.appendChild(detail);
        if(row.total) {
          const track=document.createElement('div');track.className='dungeon-stat-track';
          track.setAttribute('role','progressbar');track.setAttribute('aria-label','Dungeon '+row.roman+' exploration');
          track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');
          track.setAttribute('aria-valuenow',String(row.percentage));
          const fill=document.createElement('div');fill.style.width=row.percentage+'%';track.appendChild(fill);card.appendChild(track);
        }
        const hp=document.createElement('small');hp.textContent='Boss HP: '+row.hp.toLocaleString('en-US')+' / '+row.maxHP.toLocaleString('en-US');
        card.appendChild(hp);
      }
      list.appendChild(card);
    }
  }

  function renderCampaign(j) {
    const list = document.getElementById('journalDungeonStats');
    const page = document.getElementById('journal-statistics');
    if (!page) return;
    let section = document.getElementById('journalCampaignSection');
    if (!section) {
      section = document.createElement('div');
      section.id = 'journalCampaignSection';
      section.style.cssText = 'margin:16px 0 20px;text-align:center;';
      const label = document.createElement('div');
      label.id = 'journalCampaignText';
      label.style.cssText = 'font-weight:bold;font-size:1.05rem;color:#48622c;margin-bottom:6px;line-height:1.3;';
      const track = document.createElement('div');
      track.id = 'journalCampaignTrack';
      track.style.cssText = 'height:18px;box-sizing:border-box;border:1px solid #b8bd78;border-radius:999px;background:#dcd4b9;overflow:hidden;width:100%;';
      track.setAttribute('role','progressbar');
      track.setAttribute('aria-label','Sacred Depths campaign progress');
      track.setAttribute('aria-valuemin','0');
      track.setAttribute('aria-valuemax','9');
      const fill = document.createElement('div');
      fill.id = 'journalCampaignFill';
      fill.style.cssText = 'height:100%;width:0%;border-radius:999px;background:linear-gradient(180deg,#a6ca70,#638e43);transition:width .2s ease;';
      track.appendChild(fill);
      section.append(label,track);
      if (list && list.parentNode) list.parentNode.insertBefore(section,list);
      else page.appendChild(section);
    }
    const count = defeated(j);
    document.getElementById('journalCampaignText').textContent =
      '⚔ Sacred Depths — '+count+' / 9 bosses defeated';
    document.getElementById('journalCampaignFill').style.width = (count/9*100)+'%';
    document.getElementById('journalCampaignTrack').setAttribute('aria-valuenow',String(count));
  }
  function render(j) {
    const $=id=>document.getElementById(id);
    renderTreeHealth();
    renderCampaign(j);
    const crystals=Number.isSafeInteger(j.sacredCrystals)&&j.sacredCrystals>=0?j.sacredCrystals:0;
    const restored=j.barrierRestored===true;
    const health=$('journalPlayerHealth'),section=$('journalCrystalSection'),label=$('journalCrystalText'),fill=$('journalCrystalFill');
    if(health)health.style.color='#49632d';
    if(!section||!label||!fill)return;
    section.hidden=!j.rabbitRescued&&!restored;
    label.style.color='#355c73';
    label.style.whiteSpace='normal';
    label.textContent=restored
      ? '💎 Sacred Crystals: '+crystals.toLocaleString('en-US')
      : 'Sacred Crystals — '+crystals.toLocaleString('en-US')+' / 40,000';
    fill.style.width=(Math.min(100,crystals/40000*100))+'%';
    fill.style.background='';
    const track=fill.parentElement;
    if(track){
      track.hidden=restored;
      track.style.display=restored?'none':'';
      track.setAttribute('role','progressbar');
      track.setAttribute('aria-label','Sacred Crystal progress');
      track.setAttribute('aria-valuemin','0');
      track.setAttribute('aria-valuemax','40000');
      track.setAttribute('aria-valuenow',String(Math.min(crystals,40000)));
    }
  }
  return {render,defeated,renderTreeHealth,renderCampaign,renderDungeonStats,dungeonStats};
})();
