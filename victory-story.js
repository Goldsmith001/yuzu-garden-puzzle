// The Four Calamities — Gakuro victory

const GakuroVictoryStory = [

  {
    scene: 1,
    chapter: 'The Fall of Gakuro',
    speaker: 'Gakuro',
    text: `How… can such fragile faith overcome centuries of darkness…?`
  },

  {
    scene: 1,
    chapter: 'The Fall of Gakuro',
    speaker: 'Yuzuyu',
    text: `Because faith is not something you can simply destroy.

Even when everything is lost, someone can choose to believe again.`
  },

  {
    scene: 2,
    chapter: 'A Fading Guardian',
    speaker: 'Koharu',
    text: `Yuzuyu! What's happening to you?!`
  },

  {
    scene: 2,
    chapter: 'A Fading Guardian',
    speaker: 'Yuzuyu',
    text: `I'm sorry… It seems I've exhausted the spiritual power you gathered for me.

The Sacred Yuzu Tree is still too weak to sustain my physical form.

Until its life is fully restored, I cannot leave these sacred grounds.`
  },

  {
    scene: 2,
    chapter: 'A Fading Guardian',
    speaker: 'Koharu',
    text: `Then… you're still bound to the tree?`
  },

  {
    scene: 2,
    chapter: 'A Fading Guardian',
    speaker: 'Yuzuyu',
    text: `Yes. For now, I am nothing more than its wandering spirit.`
  },

  {
    scene: 3,
    chapter: 'A Promise of Restoration',
    speaker: 'Koharu',
    text: `Look, {playerName}! The sacred tree is responding!

Your efforts were not in vain. We have taken another step toward bringing our guardian back.`
  },

  {
    scene: 3,
    chapter: 'A Promise of Restoration',
    speaker: 'Yuzuyu',
    text: `Three Calamities still remain. As long as their corruption poisons the roots, I will never be truly free.

But every meditation, every blessing and every victory brings me closer to returning.`
  },

  {
    scene: 3,
    chapter: 'A Promise of Restoration',
    speaker: 'Yuzuyu',
    text: `One day, I want to walk through our town again. To see its people smiling… and to protect them, just as I once did.`
  },

  {
    scene: 3,
    chapter: 'A Promise of Restoration',
    speaker: 'Koharu',
    text: `Then that is our promise.

We will restore the sacred tree, defeat the remaining Calamities and bring you home.`
  },

  {
    scene: 3,
    chapter: 'A Promise of Restoration',
    speaker: 'Yuzuyu',
    text: `Thank you… I'll be waiting in our garden.`
  }

].map(page => ({
  ...page,
  image: `./assets/dungeon/victory-scene-${page.scene}.webp`
}));
