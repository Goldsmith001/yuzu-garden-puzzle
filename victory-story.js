// The Four Calamities — Gakuro victory
const GakuroVictoryStory = [
  {
    scene: 1,
    chapter: 'The Fall of Gakuro',
    speaker: 'Gakuro',
    text: `I tasted that promise the day you left, Protector.

Year after year, you forgot a little more. There was hardly a breath of it left.

How did you find your way back?`
  },
  {
    scene: 1,
    chapter: 'The Fall of Gakuro',
    speaker: 'Koharu',
    text: `I wrote a letter.`
  },
  {
    scene: 1,
    chapter: 'The Fall of Gakuro',
    speaker: 'Yuzuyu',
    text: `You knew every promise that slipped from someone’s memory, Gakuro.

Did you ever wonder who might still remember the other half?`
  },
  {
    scene: 2,
    chapter: 'A Fading Guardian',
    speaker: 'Koharu',
    text: `Yuzuyu? Your hands…

I can see the roots right through them!`
  },
  {
    scene: 2,
    chapter: 'A Fading Guardian',
    speaker: 'Yuzuyu',
    text: `I used the last of the strength you gathered for me. I’ll have to return to the tree soon.

Oh, I’d hoped I could walk home with you both.`
  },
  {
    scene: 2,
    chapter: 'A Fading Guardian',
    speaker: 'Koharu',
    text: `What would you have done first, if you could?`
  },
  {
    scene: 2,
    chapter: 'A Fading Guardian',
    speaker: 'Yuzuyu',
    text: `Followed the road down to the sea. There used to be a little house at the bend.

Even on the coldest nights, you could smell rice cooking all the way up the hill.`
  },
  {
    scene: 3,
    chapter: 'A Promise of Restoration',
    speaker: 'Koharu',
    text: `Look, {playerName}! There’s a golden light moving through the roots.

And here, caught between them… the Talisman of Awakening!`
  },
  {
    scene: 3,
    chapter: 'A Promise of Restoration',
    speaker: 'Yuzuyu',
    text: `Three Calamities still cling to the roots. Until we free the tree and restore its strength, my spirit must stay here.

You’ll know I’m near when you catch the scent of yuzu blossoms.`
  },
  {
    scene: 3,
    chapter: 'A Promise of Restoration',
    speaker: 'Koharu',
    text: `Then we’ll bring supper up the hill. I’ll make the rice.

{playerName}, will you take the first watch with me?`
  },
  {
    scene: 3,
    chapter: 'A Promise of Restoration',
    speaker: 'Koharu',
    text: `You can close your eyes tonight, Yuzuyu.

We’ll keep watch.`
  },
  {
    scene: 3,
    chapter: 'A Promise of Restoration',
    speaker: 'Yuzuyu',
    text: `So that’s what it felt like to hear those words.

Thank you… both of you.`
  }
].map(page => ({
  ...page,
  image: `./assets/dungeon/victory-scene-${page.scene}.webp`
}));
