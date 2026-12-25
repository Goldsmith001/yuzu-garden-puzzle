(() => {
  'use strict';
  const button = document.getElementById('toggleDevilShop');
  const panel = document.getElementById('devilShopPanel');
  const frame = document.getElementById('devilShopFrame');
  if (!button || !panel || !frame) return;
  function setOpen(open) {
    if (open && !frame.hasAttribute('src')) {
      frame.src = frame.dataset.src;
    }
    panel.classList.toggle('open', open);
    panel.inert = !open;
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? "😈 Devil's Shop ▲" : "😈 Devil's Shop ▼";
  }
  button.addEventListener('click', () => {
    setOpen(!panel.classList.contains('open'));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && panel.classList.contains('open')) {
      setOpen(false);
      button.focus();
    }
  });
})();
