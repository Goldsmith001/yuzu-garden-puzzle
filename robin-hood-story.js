/* Wolf's Den — Encounter 101: story data only.
   This module never spends crystals, grants items, changes HP, or writes a save.
   Future encounter engine must validate and commit the selected outcome. */
const YuzuRobinHoodStory = (() => {
  'use strict';
  const ROOT='assets/wolf-den/robin-hood/';
  const BOSS=Object.freeze({
    fullHP:2000,reducedHP:1500,peacePrice:5000,bowName:"Robin Hood's Legacy",bowDamageBonus:10
  });
  const scene=(title,speaker,text,file)=>({title,speaker,text,image:ROOT+file});
  const intro=(paidGoldenWolf=false)=>[
    scene('The Final Chamber','Narrator','After surviving one hundred wolves, {playerName} reached the heart of the den. A man wearing a wolf’s pelt stood beneath the ancient roots.','robin-hood.webp'),
    scene('Robin Hood in Wolf’s Fur','Robin Hood','A hundred wolves, {playerName}. You really are something. I suppose you’ve come for Granny. She’s quite safe, although she’s been complaining about my cooking all night.','robin-hood.webp'),
    scene('Robin Hood in Wolf’s Fur','Granny','And with good reason! You call that soup?','robin-hood.webp'),
    scene('The Wolf King','Robin Hood','Winter is coming. My wolves are hungry, and the villagers have little food to spare. I thought kidnapping someone might finally make them listen.','robin-hood.webp'),
    scene('The Wolf King','{playerName}','You could have simply asked for help.','robin-hood.webp'),
    scene('The Wolf King','Robin Hood','Perhaps. But who would listen to a man dressed as a wolf?','robin-hood.webp'),
    ...(paidGoldenWolf===true?[
      scene('A Debt of Kindness','Robin Hood','My Golden Wolves told me of your generosity. I know you’re different. I’ve sent some of my pack away to look for supplies, and I’ve been hunting for the others. I’m not at my strongest tonight.','robin-hood.webp'),
      scene('A Difficult Choice','Robin Hood','Give me 5,000 Sacred Crystals. Enough to purchase food for the winter, and Granny walks free. Or, if you prefer, we can settle this with a duel.','robin-hood.webp')
    ]:[
      scene('The Challenge','Robin Hood','Even my Golden Wolf couldn’t stop you. Very well, {playerName}. If you want Granny back, you’ll have to defeat me at my full strength.','robin-hood.webp')
    ])
  ];
  const choices=(paidGoldenWolf=false)=>paidGoldenWolf===true?
    [{id:'peace',label:'Offer 5,000 Sacred Crystals',cost:BOSS.peacePrice},{id:'fight',label:'Fight Robin Hood',cost:0}]:
    [{id:'fight',label:'Fight Robin Hood',cost:0}];
  function ending({peaceful=false,paidGoldenWolf=false}={}){
    if(peaceful===true&&paidGoldenWolf!==true)throw new Error('The peaceful ending requires the Golden Wolf bargain.');
    const pages=peaceful===true?[
      scene('The Promise','Robin Hood','After everything I’ve done, you’re still willing to help us? Thank you, {playerName}. Now I can buy enough food to get my wolves through the winter.','peaceful-gift.webp'),
      scene('The Promise','Granny','And no more kidnapping grandmothers. Is that understood?','peaceful-gift.webp'),
      scene('The Promise','Robin Hood','You have my word. Here, take my bow. It has been with me for years. Perhaps you’ll put it to better use than I ever did.','peaceful-gift.webp'),
      scene('Robin Hood’s Legacy','Narrator','{playerName} received Robin Hood’s Legacy, a unique bow with a permanent +10 arrow damage bonus.','peaceful-gift.webp')
    ]:[
      scene('The Fallen King','Robin Hood','Enough... You win, {playerName}. Granny is free. I should have asked for help instead of trying to frighten the village.','defeat.webp'),
      scene('The Fallen King','Granny','Good. Now promise me that this is the last time you do something so foolish.','defeat.webp'),
      scene('The Fallen King','Robin Hood','I promise. No more kidnapped grandmothers. I’ll find another way to feed my wolves.','defeat.webp'),
      ...(paidGoldenWolf===true?[
        scene('A Golden Gift','Narrator','The Golden Wolf stepped forward, carrying Robin Hood’s bow in his mouth. He laid it before {playerName} and bowed his head.','golden-gift.webp'),
        scene('A Golden Gift','Robin Hood','He remembers the kindness you showed him. Go on, take it. He’s chosen you.','golden-gift.webp'),
        scene('The New Wolf King','Narrator','The pack lowered their heads in recognition of their new king. {playerName} received Robin Hood’s Legacy (+10 arrow damage).','golden-gift.webp')
      ]:[
        scene('The New Wolf King','Narrator','The wolves lowered their heads as one. They recognized {playerName} as the new king of the den.','defeat.webp')
      ])
    ];
    pages.push(
      scene('Homeward Bound','Koharu','Granny! You’re safe! {playerName}, you really did it!','granny-rescue.webp'),
      scene('Homeward Bound','Granny','Yes, dear. Though I hope next time you come to visit me without fighting a hundred wolves first.','granny-rescue.webp'),
      scene('Homeward Bound','Koharu','Come on, {playerName}. Let’s get Granny home. I think we’ve all had enough adventure for one night.','granny-rescue.webp')
    );
    return pages;
  }
  function plan({peaceful=false,paidGoldenWolf=false}={}){
    if(peaceful===true&&paidGoldenWolf!==true)throw new Error('Peace requires the Golden Wolf bargain.');
    return {complete:true,ending:peaceful===true?'peaceful':'combat',
      bow:paidGoldenWolf===true,wolfKing:peaceful!==true,
      crystalCost:peaceful===true?BOSS.peacePrice:0};
  }
  function bossHP(paidGoldenWolf=false){return paidGoldenWolf===true?BOSS.reducedHP:BOSS.fullHP;}
  return Object.freeze({BOSS,intro,choices,ending,plan,bossHP});
})();
