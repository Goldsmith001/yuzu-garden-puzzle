// The crystal goal becomes campaign progress after the one-time barrier purchase.
const YuzuEndgameJournal = (() => {
  'use strict';
  function defeated(j) {
    return ['bossHP','shigureHP','kagariHP','rottenOneHP','evilYuzuyuHP'].filter(key=>j[key]===0).length+
      [6,7,8,9].filter(n=>j.finaleBosses?.[n]?.hp===0).length;
  }
  function render(j) {
    const $=id=>document.getElementById(id);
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
  return {render,defeated};
})();
