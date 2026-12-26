// First visit to the Sacred Yuzu Shrine
const shrineStoryPages = [
  {
    chapter: 'Shrine I — The Forgotten Shrine',
    speaker: 'Narrator',
    image: 'assets/intro/Shinre entrence/shrine-1.webp',
    text: `Koharu led you through the quiet streets to the heart of the village. At the foot of the broken tree, she knelt and brushed the leaves from its roots.

“Shh… Be still for a moment, {playerName}. Can you feel it? There’s still a little warmth here.”

She drew a silk bundle from her sleeve. Inside lay a single golden yuzu.`
  },
  {
    chapter: 'Shrine II — The Ceremony of the Sacred Fruit',
    speaker: 'Koharu',
    image: 'assets/intro/Shinre entrence/shrine-promise.webp',
    text: `I’m glad we didn’t eat them all when we were little.

Grandmother saved this one for the day our village would need a new Protector. Before she died, she entrusted it to me.

Do you remember what we promised each other beneath these branches?

If you still wish to keep that promise, kneel beside me and hold the fruit close to your heart.`
  },
  {
    chapter: 'Shrine III — The Protector’s Oath',
    speaker: 'Koharu',
    image: 'assets/intro/Shinre entrence/shrine-promise.webp',
    text: `Close your eyes and repeat after me.

“From the earth, I receive life.
From the branches, I receive shelter.
From the fruit, I receive strength.

As you have watched over us for generations,
so shall I watch over you.
Until your branches blossom once more,
I shall be your protector.”

Now, {playerName}… take a bite.`
  },
  {
    chapter: 'Shrine IV — A Golden Blessing',
    speaker: 'Narrator',
    image: 'assets/intro/Shinre entrence/shrine-battle-v2.webp',
    text: `The first taste was sweet. Then came the gentle bitterness of the peel.

Warmth spread through your chest. The wind fell still. One by one, tiny sparks of golden light rose from beneath the roots.

For a moment, you heard a voice as faint as a whisper.

“After all these years… someone still remembers me.”`
  },
  {
    chapter: 'Shrine V — A New Protector',
    speaker: 'Koharu',
    image: 'assets/intro/Shinre entrence/shrine-1.webp',
    text: `You heard her too, didn’t you? Yuzuyu has accepted your oath!

Every puzzle you solve is an act of meditation. Each one returns a little strength to the Sacred Yuzu Tree.

The seals beneath the shrine are weakening. We’ll need Yuzuyu’s blessings to face what waits below.

But today, you kept your promise.

Welcome home, {playerName}. Welcome home, Protector of the Sacred Yuzu Tree.`
  }
];

// Both loadJournal and save import use the same chapter names.
// Keep unknown entries for the existing import validator to check.
function migrateShrineChapters(journal) {
  if (!Array.isArray(journal?.chapters)) return;
  const titles = new Map([
    ['Shrine II — The Crumbling Seals', shrineStoryPages[1].chapter],
    ['Shrine III — The Blessings of Yuzuyu', shrineStoryPages[2].chapter],
    ['Shrine IV — Our Childhood Promise', shrineStoryPages[3].chapter]
  ]);
  const chapters = journal.chapters.map(title => titles.get(title) ?? title);
  if (journal.shrineIntroSeen === true) {
    chapters.push(...shrineStoryPages.map(page => page.chapter));
  }
  journal.chapters = [...new Set(chapters)];
}
