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
  function debt(name) {
    return {title:'The Blacksmith’s Debt',assetPath,scenes:[{image:'forge.webp',dialogue:[
      ['Koharu','Father… why are demons so unpopular around here?'],
      ['Blacksmith','You’ve been visiting Akuma’s casino, haven’t you, '+(name||'Traveler')+'?'],
      ['Blacksmith','I used to play there myself. Before I knew it, she had put a charm on me. I couldn’t stop coming back.'],
      ['Blacksmith','Now I’m in debt. I need your help.'],
      ['Blacksmith','There is one valuable treasure that could solve all my problems. A Black Pearl. Demons absolutely adore them.'],
      ['Blacksmith','If you find one while searching the Sacred Depths, please bring it to me.'],
      ['Koharu','We’ll find one, Father. I promise!']
    ]}]};
  }
  function pearlEnding(name) {
    name=name||'Traveler';
    return {title:'A Father’s Wish',assetPath,scenes:[{image:'a-fathers-wish.webp',dialogue:[
      ['Narrator','You hand the Black Pearl to the blacksmith. He examines it in disbelief.'],
      ['Blacksmith','A Black Pearl… You actually found one! With this, I can finally settle my debt with that demon. You have my gratitude, '+name+'.'],
      [name,'Is business suffering because of the evil beneath the Sacred Yuzu Tree?'],
      ['Blacksmith','That’s part of it. But the truth is, I’m getting old.'],
      ['Blacksmith','Forging even a single sword takes nearly all my strength these days. One sword a day is all I can manage.'],
      ['Blacksmith','I suppose I could use a young apprentice again…'],
      ['Koharu','Father…'],
      ['Blacksmith','I had one once. A good lad, hardworking and full of ambition.'],
      ['Blacksmith','He ventured into the Sacred Depths one day. He never came back.'],
      ['Narrator','The blacksmith lowers his gaze for a moment.'],
      ['Blacksmith','Listen, '+name+'. Don’t you dare die on me too.'],
      ['Blacksmith','And above all… take good care of my daughter.'],
      ['Koharu','Father! You’re embarrassing me again!'],
      ['Blacksmith','Hahaha! Now get going, you two. I’ve got a sword to finish.']
    ]}]};
  }
  function infusion(name,result) {
    return {title:'The Black Pearl Infusion',assetPath,scenes:[{image:'workbench.webp',dialogue:[
      ['Blacksmith','Another Black Pearl? Well, hand me that weapon.'],
      [name||'Traveler','Thanks, Dad!'],
      ['Blacksmith','I’m not your daddy! Now stand back. I’ll show you what a real blacksmith can do.'],
      ['Narrator','The pearl’s darkness sinks into the blade. A powerful force awakens within the metal.'],
      ['Blacksmith','There. Let the evil beneath the tree taste its own power!\n\n⚫ '+result.weaponName+' — '+result.damage+' damage, '+result.uses+' uses remaining.']
    ]}]};
  }
  return { title, introduction, repair, debt, pearlEnding, infusion };
})();
