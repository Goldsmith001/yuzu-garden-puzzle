// Load last in battle2.html, after the existing story scripts.
(() => {
  'use strict';
  const preview = document.body.hasAttribute('data-blade-preview');
  const intro = document.getElementById('bossIntro');
  let player = 'Ren';
  if (!preview) {
    try {
      const journal = JSON.parse(localStorage.getItem('yuzuyuGardenJournal')) || {};
      if (journal.shigureHP === 0 || journal.shigureVictorySeen ||
          journal.shigureIntroSeen) return;
      player = sessionStorage.getItem('yuzuyuPlayerName') || 'Protector';
    } catch (error) {
      console.error('Cannot read Shigure story progress', error);
      return;
    }
  }
  const pages = [
    'Shigure is still my friend... even now.\n\nI cannot bring myself to raise any blade against him.',
    'Please, ' + player + '... take this sword.\n\nIt has been by my side for longer than I can remember.',
    'I entrust it to you now.\n\nUse it to free him from the darkness that has consumed his heart.',
    ''
  ];
  const box = document.createElement('dialog');
  box.id = 'entrustedBlade';
  box.setAttribute('aria-label', 'The Entrusted Blade');
  box.innerHTML = `
  <style>
  #entrustedBlade{position:fixed;inset:0;margin:auto;padding:0;border:0;width:min(100vw,177.77778dvh);height:auto;max-width:none;max-height:none;aspect-ratio:16/9;background:#071423;color:#ffefcf;overflow:hidden;container-type:size;font-family:Georgia,serif}
  #entrustedBlade::backdrop{background:#030912}
  #entrustedBlade img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .55s}
  #entrustedBlade img.on{opacity:1}
  #entrustedBlade header{position:absolute;top:3%;left:0;padding:1% 4% 1% 2%;background:linear-gradient(90deg,#091326ed 70%,transparent);font-size:2cqw;letter-spacing:.04em}
  #entrustedBlade section{position:absolute;bottom:3%;left:4%;right:4%;padding:1.5% 2.5%;background:linear-gradient(100deg,#081424fa,#121931eb);border:1px solid #c5a367;border-radius:1cqw;text-align:left;box-shadow:0 3px 22px #0007}
  #entrustedBlade strong{color:#ffd591;font-size:2.1cqw}
  #entrustedBlade p{white-space:pre-line;font:1.85cqw/1.26 Georgia,serif;color:#fff4e4;margin:.5cqw 0 0;max-width:79%;overflow-wrap:anywhere;max-height:17cqw;overflow:auto}
  #entrustedBlade button{position:absolute;inset:auto 6% 6% auto;cursor:pointer;font: bold 1.65cqw Georgia,serif;padding:.8cqw 1.5cqw;border:1px solid #ffe4ae;border-radius:.6cqw;background:linear-gradient(#ffe8b7,#daaa62);color:#382214;box-shadow:0 2px 9px #0007}
  #entrustedBlade button:hover{filter:brightness(1.12)}
  #entrustedBlade .skip{top:3%;right:3%;bottom:auto;background:#091326cb;color:#ffe4ae;font-weight:normal}
  #entrustedBlade [hidden]{display:none}
  @media(prefers-reduced-motion:reduce){#entrustedBlade img{transition:none}}
  </style>
  <img class="on" alt="Yuzuyu offers you a sheathed katana decorated with yuzu blossoms." src="assets/dungeon2/yuzuyu-katana.webp">
  <img alt="You stand beside Yuzuyu, facing Shigure." src="assets/dungeon2/facing-shigure.webp">
  <header>The Entrusted Blade</header>
  <section><strong>Yuzuyu</strong><p aria-live="polite"></p></section>
  <button type="button" class="skip">Skip</button>
  <button type="button" autofocus>Continue ▸</button>`;
  const [first, second] = box.querySelectorAll('img');
  const [skip, next] = box.querySelectorAll('button');
  let index = 0;
  function render() {
    const last = index === pages.length - 1;
    first.classList.toggle('on', !last);
    second.classList.toggle('on', last);
    first.setAttribute('aria-hidden', String(last));
    second.setAttribute('aria-hidden', String(!last));
    box.querySelector('p').textContent = pages[index];
    box.querySelector('section').hidden = box.querySelector('header').hidden = skip.hidden = last;
    next.textContent = last ? 'Begin Battle' : 'Continue ▸';
  }
  function finish() {
    if (preview) { index = 0; render(); next.focus(); return; }
    try {
      const key = "yuzuyuGardenJournal";
      const journal = JSON.parse(localStorage.getItem(key));
      if (!journal || typeof journal !== "object" || Array.isArray(journal)) throw new Error("Missing journal");
      journal.shigureIntroSeen = true;
      localStorage.setItem(key, JSON.stringify(journal));
    } catch (error) {
      console.warn("Could not save Shigure intro. It may play again.", error);
    }
    box.close();
    box.remove();
  }
  skip.onclick = finish;
  next.onclick = () => { if (index === pages.length - 1) finish(); else { index++; render(); } };
  box.oncancel = event => { event.preventDefault(); finish(); };
  function show() {
    document.body.append(box);
    render();
    box.showModal();
  }
  if (preview || !intro?.open) show();
})();
