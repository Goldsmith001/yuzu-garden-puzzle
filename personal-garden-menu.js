(() => {
  'use strict';
  const button=document.createElement('button');
  button.id='enterPersonalGarden';button.type='button';button.textContent='🌱 Your Sacred Garden';button.hidden=true;
  Object.assign(button.style,{position:'fixed',top:'12px',left:'12px',zIndex:'5',padding:'10px 16px',background:'#71512f',color:'#fff1c8',border:'1px solid #e8c78b',borderRadius:'8px',font:'bold 15px Georgia, serif',cursor:'pointer',maxWidth:'44vw'});
  document.body.appendChild(button);
  function refresh(){try{button.hidden=!YuzuPersonalGarden.unlocked(YuzuPersonalGarden.read());}catch{button.hidden=true;}}
  button.addEventListener('click',()=>{refresh();if(!button.hidden)location.href='personal-garden.html';});
  window.addEventListener('storage',refresh);
  window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===window.parent&&e.data?.type==='refreshGarden')refresh();});
  refresh();
})();
