// Shigure victory — Dungeon II
(() => {
  'use strict';
  const key = 'yuzuyuGardenJournal';
  const $ = id => document.getElementById(id);
  const dialog = $('bossIntro');
  const scene = $('bossStoryScene');
  const text = $('bossStoryText');
  const next = $('shigureStoryNext');
  const skip = $('shigureStorySkip');
  const pages = [];
  function chapter(image, title, lines) {
    for (const [speaker, line] of lines) pages.push({ image, title, speaker, line });
  }

  chapter('victory-scene-1.webp', 'The Guardian’s Last Strike', [
    ['Yuzuyu', 'Forgive me, Shigure. You have carried this burden for far too long.'],
    ['Yuzuyu', '{playerName}… Now!\nLet the sacred blade release him from the darkness!']
  ]);

  chapter('victory-scene-2.webp', 'The Purified Sanctuary', [
    ['Shigure', 'My lady… Is it truly you?\nI waited for your return. But as the centuries passed, I forgot what I was meant to protect.'],
    ['Yuzuyu', 'You have not failed me, old friend. Your long vigil is over.\nThe sacred waters shall flow freely once again.'],
    ['Koharu', 'Wait… I know that sound.\n{playerName}, do you remember the little lake beyond our village?']
  ]);

  chapter('shigure-lake.webp', 'The Star That Fell From Heaven', [
    ['Koharu', 'We used to spend whole afternoons fishing there. Sometimes we’d hear a bell ringing deep under the water.'],
    ['Koharu', 'Grandmother told me the lake wasn’t always there. Long before our ancestors settled here, a great star fell from the heavens.'],
    ['Koharu', 'It struck the earth so hard it shook the mountains. Over time, the crater filled with crystal-clear water.'],
    ['Koharu', 'Even in the worst droughts, that lake never dried up. Grandmother called it a gift from the heavens.'],
    ['Yuzuyu', 'It was.'],
    ['Koharu', 'Then… the star that fell from the sky…'],
    ['Yuzuyu', 'Was Shigure.'],
    ['Shigure', 'I still remember the stars… How beautiful they were before I fell.'],
    ['Koharu', 'All those years we spent fishing there… Were you watching over us?'],
    ['Shigure', 'Two little children beneath the willow tree…\nOne of you was terribly impatient. You frightened away every fish in the lake.'],
    ['Koharu', 'H-Hey! That was {playerName}!'],
    ['Shigure', 'Heh… Perhaps my memories have not entirely abandoned me.']
  ]);

  chapter('victory-scene-2.webp', 'The Remaining Calamities', [
    ['Koharu', 'Yuzuyu… how did you ever become friends with Shigure? Our ancestors lived in fear of the Four Calamities for centuries.'],
    ['Yuzuyu', 'Imagine standing on that shore, Koharu, and seeing a dragon rise out of the water. What could one human do against a creature his size?'],
    ['Yuzuyu', 'I could stay and talk to him. Most people would have run. And by the time the tale reached the next village, I imagine he’d eaten half the fishermen.'],
    ['Shigure', 'I was rather fond of the fishermen.'],
    ['Yuzuyu', 'Sometimes, legends are far more frightening than reality.'],
    ['Koharu', 'Then were the stories Grandmother told me wrong?'],
    ['Yuzuyu', 'Not entirely. Shigure was dangerous, as you’ve seen for yourself. And he was my friend.'],
    ['Shigure', 'The harm I did was real, Koharu. I wish I could put it all down to a storyteller’s imagination.'],
    ['Koharu', 'What about the two Calamities that remain? Do you know where we can find them?'],
    ['Shigure', 'One sleeps beneath a mountain where even the earth itself burns.'],
    ['Yuzuyu', 'Kagari…'],
    ['Shigure', 'So you remember her as well. Please, my lady… if there’s anything left of who she once was, save her.'],
    ['Yuzuyu', 'I will, old friend. And the other?'],
    ['Shigure', 'Forgive me. Even before darkness clouded my mind, I could no longer sense its presence.']
  ]);

  chapter('victory-scene-3.webp', 'The Blessing of Sacred Bloom', [
    ['Shigure', 'Before you leave, my lady… take this. I have kept it safe throughout all these centuries.'],
    ['Yuzuyu', 'The Talisman of Sacred Bloom… So it was here all along.\nWith this blessing, the Sacred Yuzu Tree may finally blossom once more.'],
    ['Shigure', 'May its branches once again shelter those who call this land home.']
  ]);

  chapter('yuzuyu-katana.webp', 'The Entrusted Blade', [
    ['Yuzuyu', '{playerName}… I want you to keep the sword I entrusted to you.'],
    ['Koharu', 'But isn’t that your sacred blade?'],
    ['Yuzuyu', 'It is. And someday, when the time is right, I shall tell you its story.\nUntil then, please take good care of it.']
  ]);

  chapter('victory-scene-2.webp', 'A Childhood Memory', [
    ['Shigure', 'And should you ever find yourself missing those peaceful afternoons by the lake… come visit me again.'],
    ['Koharu', 'We will! I promise! And this time, I’ll catch a bigger fish than {playerName}!'],
    ['Shigure', 'I shall look forward to it.']
  ]);

  chapter('victory-scene-3.webp', 'Beneath the Shrine', [
    ['Koharu', 'Wait… Yuzuyu, there’s something I’ve been meaning to ask you.\nIf you’re bound to the Sacred Tree, how are you standing here with us?'],
    ['Yuzuyu', 'Hehe… Have you forgotten where we are, Koharu?'],
    ['Koharu', 'Beneath the shrine…?'],
    ['Yuzuyu', 'And what lies beneath a tree?'],
    ['Koharu', 'Its roots!'],
    ['Yuzuyu', 'Precisely. The sacred roots stretch much farther than you might imagine. Through them, I can manifest a small part of my spirit.'],
    ['Yuzuyu', 'Although maintaining this form is rather exhausting…'],
    ['Yuzuyu', 'Koharu, {playerName}… Go home and rest. It’s been a long and difficult battle. Come and see me again once you’ve recovered.'],
    ['Koharu', 'Alright! But next time, we’re bringing supper!'],
    ['Yuzuyu', 'With a little yuzu peel, I hope?']
  ]);

  chapter('victory-scene-3.webp', 'Victory Rewards', [['Sacred Yuzu Tree', '']]);

  let index = 0;
  let player = '';
  let rewards = '';
  let active = false;
  const read = () => JSON.parse(localStorage.getItem(key)) || {};

  function render() {
    const page = pages[index];
    const last = index === pages.length - 1;
    scene.style.backgroundImage = 'url("assets/dungeon2/' + page.image + '")';
    $('bossStorySpeaker').textContent = page.speaker;
    $('bossStoryChapter').textContent = page.title;
    text.textContent = last ? rewards : page.line.replace(/\{playerName\}/g, () => player);
    next.textContent = last ? 'Finish' : 'Continue';
    text.parentElement.scrollTop = 0;
  }

  function finish() {
    if (!active) return;
    try {
      const journal = read();
      if (journal.shigureHP !== 0) throw new Error('Save changed during victory.');
      journal.shigureVictorySeen = true;
      localStorage.setItem(key, JSON.stringify(journal));
      active = false;
      dialog.close();
    } catch (error) {
      console.error('Shigure story save error:', error);
      text.textContent = 'Could not save story progress. Please try again.';
      next.textContent = 'Retry';
      index = pages.length - 1;
    }
  }

  function openStory() {
    if (active || dialog.open) return;
    try {
      if (read().shigureHP !== 0) return;
      const hp = ShigureReward.claim();
      const journal = read();
      if (journal.shigureVictorySeen) return;
      player = sessionStorage.getItem('yuzuyuPlayerName') || 'Protector';
      const lines = ['🌳 +' + hp + ' Sacred Tree HP'];
      if (journal.bloomTalisman) lines.push('🌸 Talisman of Sacred Bloom obtained!');
      if (journal.yuzuyuBlade?.obtained) {
        lines.push('⚔️ Sacred Blade of Yuzuyu — ' + (journal.yuzuyuBlade.awakened ? 'Awakened' : 'Dormant'));
      }
      lines.push('🔓 Dungeon II searches unlocked!');
      if (journal.bossHP === 0 && journal.kagariHP !== 0) lines.push('Calamities defeated — 2 / 4');
      rewards = lines.join('\n');
      index = 0;
      render();
      dialog.showModal();
      active = true;
    } catch (error) {
      console.error('Shigure victory error:', error);
      if ($('battleDialogue')) $('battleDialogue').textContent =
        'Could not load or save victory rewards. Please reload the battle to try again.';
    }
  }
  next.addEventListener('click', () => {
    if (!active) return;
    if (index === pages.length - 1) return finish();
    index++;
    render();
  });
  skip.addEventListener('click', finish);
  dialog.addEventListener('cancel', event => { if (active) event.preventDefault(); });
  window.addEventListener('shigureVictory', openStory);
  openStory();
})();
