(() => {
  'use strict';
  const G=YuzuPersonalGarden,$=id=>document.getElementById(id);
  let choices=[], busy=false;
  function updateQuote(){
    const o=choices.find(o=>o.id===$('offering').value),q=Number($('quantity').value);
    const remaining=G.MAX-G.normalize(G.read().personalGarden).growth;
    const max=o?Math.min(o.count,Math.ceil(remaining/o.rate)):0;
    $('quantity').max=String(max);
    $('offerButton').disabled=!o||!Number.isSafeInteger(q)||q<1||q>max;
    $('offerButton').textContent=o?'Offer · +'+Math.min(remaining,o.rate*(Number.isSafeInteger(q)&&q>0?q:0))+' Growth':'Offer';
  }
  function render(){
    const j=G.read();
    if(!G.unlocked(j)){location.replace('garden.html');return;}
    const s=G.normalize(j.personalGarden),stage=G.stage(s);
    $('stage').textContent=stage.name;
    $('growth').value=s.growth;
    $('growthText').textContent=s.growth+' / '+G.MAX+' Growth'+(s.planted&&s.growth<G.MAX?' · Next stage: '+stage.next:'');
    $('seed').hidden=s.planted;$('care').hidden=!s.planted;
    const complete=s.growth===G.MAX;
    $('balance').textContent='Sacred Crystals: '+(j.sacredCrystals||0).toLocaleString('en-US');
    $('water').disabled=complete||s.wateredOn>=G.day();
    $('water').textContent=complete?'Fully grown':s.wateredOn>=G.day()?'Watered today':'Water the tree · +5 Growth';
    $('offerForm').hidden=complete;
    if(complete)return;
    const selected=$('offering').value;
    choices=G.offerings(j).filter(o=>o.count>0);
    $('offering').replaceChildren();
    for(const o of choices){const option=document.createElement('option');option.value=o.id;option.textContent=o.name+' ×'+o.count+' · +'+o.rate+' Growth';$('offering').append(option);}
    if(choices.some(o=>o.id===selected))$('offering').value=selected;
    $('quantity').value='1';updateQuote();
  }
  function perform(id,quantity){
    if(busy)return;busy=true;
    try{$('status').textContent=G.perform(id,quantity);render();}
    catch(e){$('status').textContent=e.message;try{render();}catch{}}
    finally{busy=false;}
  }
  $('plant').addEventListener('click',()=>perform('plant',1));
  $('water').addEventListener('click',()=>perform('water',1));
  $('offering').addEventListener('change',()=>{$('quantity').value='1';updateQuote();});
  $('quantity').addEventListener('input',updateQuote);
  $('offerForm').addEventListener('submit',e=>{e.preventDefault();perform($('offering').value,Number($('quantity').value));});
  window.addEventListener('storage',()=>{try{render();}catch(e){$('status').textContent=e.message;}});
  try{render();}catch(e){$('status').textContent=e.message;}
})();
