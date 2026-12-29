/* Shared first visit and repair joke for the Sacred Forge. */
const YuzuBlacksmithStory = (() => {
  const title = 'The Sacred Forge';
  const assetPath = 'assets/blacksmith/';
  function introduction(name) {
    return { title: 'An Unexpected Reunion', assetPath, scenes: [
      { image: 'forge.webp', dialogue: [
        ['Blacksmith', 'Well, well! Look who finally decided to visit!'],
        ['Koharu', 'DADDY!']
      ] },
      { image: 'reunion.webp', dialogue: [
        ['Blacksmith', "Haha! Easy, sweetheart! The forge is still hot!"],
        ['Koharu', 'Did you miss me? Did you? Did you?!'],
        ['Blacksmith', 'Every single day, my little blossom. And who might your new friend be?'],
        ['Koharu', "That's " + (name || 'Traveler') + '! We are protecting the Sacred Yuzu Tree together!'],
        ['Blacksmith', 'Is that so? Anyone who takes care of my precious daughter is always welcome at my forge.'],
        ['Koharu', "Daddy, you're the best!"]
      ] },
      { image: 'workbench.webp', dialogue: [
        ['Blacksmith', "Now then, young adventurer. Let's see what we can make for you."]
      ] }
    ] };
  }
  function repair() {
    return { title: 'A Father’s Warning', assetPath, scenes: [
      { image: 'forge.webp', dialogue: [
        ['Blacksmith', 'Repair your weapons, you say?'],
        ['Blacksmith', "You're spending quite a lot of time with my daughter, aren't you?"],
        ['Blacksmith', 'You know what that means. No repairs. Fix them yourself!'],
        ['Koharu', 'Daddy! Behave yourself!']
      ] }
    ] };
  }
  return { title, introduction, repair };
})();
