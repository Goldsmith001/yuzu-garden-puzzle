// The crystal goal becomes campaign progress after the one-time barrier purchase.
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
  function render(j) {
    const $=id=>document.getElementById(id);
    renderTreeHealth();
    const crystals=Number.isSafeInteger(j.sacredCrystals)&&j.sacredCrystals>=0?j.sacredCrystals:0;
    const restored=j.barrierRestored===true;
    const count=defeated(j);
    const health=$('journalPlayerHealth'),section=$('journalCrystalSection'),label=$('journalCrystalText'),fill=$('journalCrystalFill');
    if(health)health.style.color='#49632d';
    section.hidden=!j.rabbitRescued&&!restored;
    label.style.color='#355c73';
    label.style.whiteSpace='pre-line';
    label.textContent=restored
      ? '💎 Sacred Crystals: '+crystals.toLocaleString('en-US')+'\n⚔ Sacred Depths — '+count+' / 9 bosses defeated'
      : 'Sacred Crystals — '+crystals.toLocaleString('en-US')+' / 40,000';
    fill.style.width=(restored?count/9*100:Math.min(100,crystals/40000*100))+'%';
    fill.style.background=restored?'linear-gradient(#a6ca70, #638e43)':'';
    const track=fill.parentElement;
    if(track){
      track.setAttribute('role','progressbar');
      track.setAttribute('aria-label',restored?'Sacred Depths campaign progress':'Sacred Crystal progress');
      track.setAttribute('aria-valuemin','0');
      track.setAttribute('aria-valuemax',restored?'9':'40000');
      track.setAttribute('aria-valuenow',String(restored?count:Math.min(crystals,40000)));
    }
  }
  return {render,defeated,renderTreeHealth};
})();
