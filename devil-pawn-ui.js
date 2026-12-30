(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const dialog = $('pawnDialog'), list = $('pawnList'), status = $('pawnStatus');
  const format = n => n.toLocaleString('en-US');
  let mode = 'sell';
  function node(tag,className,content) {
    const el = document.createElement(tag);
    if(className) el.className = className;
    if(content !== undefined) el.textContent = content;
    return el;
  }
  function render() {
    list.replaceChildren();
    $('pawnSellTab').setAttribute('aria-pressed',String(mode==='sell'));
    $('pawnBuyTab').setAttribute('aria-pressed',String(mode==='buy'));
    let journal;
    try { journal=YuzuDevilPawn.read(); } catch(error) {
      status.textContent='The Garden Journal is unavailable.';
      return;
    }
    const balance = Number.isSafeInteger(journal.sacredCrystals) && journal.sacredCrystals>=0?journal.sacredCrystals:0;
    $('pawnBalance').textContent='💎 Sacred Crystals: '+format(balance);
    let capacity=$('pawnCapacity');
    if (!capacity) {
      capacity=node('div','pawn-capacity');
      capacity.id='pawnCapacity';
      $('pawnBalance').after(capacity);
    }
    capacity.textContent='Buyback stock: '+YuzuDevilPawn.stockCount(journal)+' / '+YuzuDevilPawn.CAPACITY+' · Oldest items are resold first.';
    capacity.style.fontSize='12px';
    capacity.style.color='#f0c98e';
    const buy=mode==='buy', category=$('pawnCategory').value;
    const rows=YuzuDevilPawn.collect(journal,buy).filter(x=>category==='all'||x.type===category);
    if(!rows.length) {
      list.append(node('p','pawn-empty',buy?'Nothing to buy back in this category.':'No items available to sell in this category.'));
      return;
    }
    for(const row of rows) {
      const unit=buy?row.buyPrice:row.price;
      const limit=Math.min(row.count,buy?Math.min(YuzuDevilPawn.space(journal,row),Math.floor(balance/unit)):Math.floor((Number.MAX_SAFE_INTEGER-balance)/unit));
      const card=node('article','pawn-item');
      const info=node('div','pawn-info');
      const name=node('strong','',row.icon+' '+row.name);
      if(row.rarity) name.style.color=YuzuItems.grades[row.rarity]?.color || '';
      info.append(name);
      const details=[(buy?'Pawned: ':'Owned: ')+format(row.count)];
      if(row.type==='weapons') {
        details.push(YuzuEnchantments.weaponDamage({grade:row.key,coating:row.coating})+' DMG',row.uses+'/'+row.maxUses+' uses');
        const coating=YuzuEnchantments.describe(row.coating);
        if(coating) details.push(coating.label);
      }
      info.append(node('small','',details.join(' · ')));
      info.append(node('small','pawn-price',format(unit)+' crystals each'+(buy?' · +50% buyback':'')));
      const controls=node('div','pawn-controls');
      const qty=node('input'); qty.type='number'; qty.min='1'; qty.max=String(Math.max(1,limit)); qty.step='1';
      qty.value='1'; qty.disabled=limit<1; qty.setAttribute('aria-label','Quantity of '+row.name);
      const button=node('button'); button.type='button';
      function update(){
        const n=Number(qty.value);
        const valid=Number.isSafeInteger(n)&&n>=1&&n<=limit;
        button.disabled=!valid;
        button.textContent=limit<1?(buy?'Cannot buy back':'Cannot sell'):(buy?'Buy · ':'Sell · ')+format(valid?n*unit:unit);
      }
      qty.addEventListener('input',update); update();
      button.addEventListener('click',async()=>{
        const n=Number(qty.value), action=buy?'Buy back':'Sell';
        if(!Number.isSafeInteger(n)||n<1||n>limit) return;
        const retired=buy?0:YuzuDevilPawn.retirementCount(journal,n);
        const warning=retired?'\n\nAkuma will resell '+format(retired)+' oldest pawned item(s). They cannot be bought back.':'';
        if(!await YuzuDevilConfirm.ask(action+' '+n+' × '+row.name+' for '+format(n*unit)+' Sacred Crystals?'+warning,{title:"Akuma’s Pawnshop",accept:action})) return;
        const result=YuzuDevilPawn.trade(buy?"buy":"sell",row.id,n,retired);
        status.textContent=result.success?'Akuma: A pleasure doing business. '+(buy?'−':'+')+format(result.total)+' crystals.':result.message;
        if(result.success && result.retired)
          status.textContent+=' My other customers have claimed '+format(result.retired)+' item(s). They are gone for good.';
        render();
        if(result.success) {
          window.dispatchEvent(new StorageEvent('storage',{key:'yuzuyuGardenJournal',newValue:JSON.stringify(result.journal),storageArea:localStorage,url:location.href}));
        }
      });
      controls.append(qty,button); card.append(info,controls); list.append(card);
    }
  }
  $('openPawn').addEventListener('click',()=>{
    mode='sell'; $('pawnCategory').value='all'; status.textContent=''; render();
    if(!dialog.open) dialog.showModal();
  });
  $('closePawn').addEventListener('click',()=>dialog.close());
  $('pawnSellTab').addEventListener('click',()=>{mode='sell';status.textContent='';render();});
  $('pawnBuyTab').addEventListener('click',()=>{mode='buy';status.textContent='';render();});
  $('pawnCategory').addEventListener('change',render);
  window.addEventListener('storage',e=>{if(dialog.open&&e.key==='yuzuyuGardenJournal') render();});
})();
