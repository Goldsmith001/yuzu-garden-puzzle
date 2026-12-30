// Confirm transactions inside the game instead of using browser chrome.
const YuzuDevilConfirm = (() => {
  'use strict';
  let dialog, heading, message, cancel, accept, pending, observer;
  const keys = new Set(['yuzuyuGardenJournal', 'yuzuyuTreeHP']);
  function settle(result) {
    if (!pending) return;
    const resolve = pending;
    pending = null;
    observer?.disconnect();
    observer = null;
    if (dialog.open) dialog.close();
    resolve(result);
  }
  function create() {
    dialog = document.createElement('dialog');
    dialog.id = 'devilConfirmDialog';
    dialog.setAttribute('aria-labelledby', 'devilConfirmTitle');
    dialog.setAttribute('aria-describedby', 'devilConfirmMessage');
    heading = document.createElement('h2');
    heading.id = 'devilConfirmTitle';
    message = document.createElement('p');
    message.id = 'devilConfirmMessage';
    const actions = document.createElement('div');
    actions.className = 'devil-confirm-actions';
    cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.textContent = 'Cancel';
    cancel.autofocus = true;
    accept = document.createElement('button');
    accept.type = 'button';
    accept.id = 'devilConfirmAccept';
    actions.append(cancel, accept);
    dialog.append(heading, message, actions);
    document.body.appendChild(dialog);
    cancel.addEventListener('click', () => settle(false));
    accept.addEventListener('click', () => settle(!document.hidden && hostVisible()));
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      settle(false);
    });
    dialog.addEventListener('close', () => {
      if (!dialog.open) settle(false);
    });
  }
  function hosts() {
    const found = [];
    let win = window;
    try {
      while (win !== win.parent) {
        const frame = win.frameElement;
        if (!frame) break;
        const panel = frame.closest('#devilShopPanel');
        const host = frame.closest('dialog');
        if (panel) found.push(panel);
        if (host) found.push(host);
        win = win.parent;
      }
    } catch (_) { /* A standalone or cross-origin embedding is also allowed. */ }
    const pawn = document.getElementById('pawnDialog');
    if (pawn?.open) found.push(pawn);
    return found;
  }
  let activeHosts = [];
  function hostVisible() {
    return activeHosts.every(el => el.isConnected && !el.hidden && !el.inert &&
      (el.tagName === 'DIALOG' ? el.open : el.classList.contains('open')));
  }
  function ask(text, options = {}) {
    if (pending || document.hidden) return Promise.resolve(false);
    return new Promise(resolve => {
      try {
        if (!dialog) create();
        activeHosts = hosts();
        if (!hostVisible() || typeof dialog.showModal !== 'function') {
          resolve(false);
          return;
        }
        heading.textContent = options.title || "Akuma’s Bargain";
        message.textContent = String(text);
        accept.textContent = options.accept || 'Confirm';
        pending = resolve;
        dialog.showModal();
        cancel.focus({ preventScroll: true });
        if (typeof MutationObserver !== 'undefined') {
          observer = new MutationObserver(() => {
            if (!hostVisible()) settle(false);
          });
          for (const host of activeHosts) observer.observe(host, {
            attributes: true, attributeFilter: ['class', 'open', 'hidden', 'inert']
          });
        }
      } catch (error) {
        console.warn('Could not open shop confirmation:', error);
        if (pending) settle(false);
        else resolve(false);
      }
    });
  }
  window.addEventListener('pagehide', () => settle(false));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) settle(false);
  });
  // A different frame/tab may alter the quote while the warning is open.
  // Never apply a trade based on a stale inventory snapshot.
  window.addEventListener('storage', event => {
    if (event.key === null || keys.has(event.key)) settle(false);
  });
  return { ask };
})();
