(() => {
  'use strict';
  const scene = document.querySelector('.garden-scene');
  if (!scene || document.getElementById('meetBlacksmith')) return;
  const button = document.createElement('button');
  button.id = 'meetBlacksmith';
  button.type = 'button';
  button.title = 'Talk to Koharu';
  button.setAttribute('aria-label', 'Talk to Koharu');
  scene.append(button);
  const dialog = document.createElement('dialog');
  dialog.id = 'blacksmithInvitation';
  dialog.setAttribute('aria-labelledby', 'blacksmithInvitationTitle');
  dialog.innerHTML = '<h2 id="blacksmithInvitationTitle">Koharu</h2><p>You know, there is a wonderful blacksmith in our village.</p><p>Would you like me to introduce you?</p><div class="forge-invitation-actions"><button type="button" id="visitBlacksmith">Visit the Blacksmith</button><button type="button" id="laterBlacksmith">Maybe later</button></div>';
  document.body.append(dialog);
  button.addEventListener('click', () => { if (!dialog.open) dialog.showModal(); });
  dialog.querySelector('#laterBlacksmith').addEventListener('click', () => dialog.close());
  dialog.querySelector('#visitBlacksmith').addEventListener('click', () => {
    window.location.href = 'blacksmith.html';
  });
})();
