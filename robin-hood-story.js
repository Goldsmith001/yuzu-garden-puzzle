/* Wolf's Den — Encounter 101: story data only.
   This module never spends crystals, grants items, changes HP, or writes a save.
   Future encounter engine must validate and commit the selected outcome. */
const YuzuRobinHoodStory = (() => {
  'use strict';
  const ROOT='assets/wolf-den/robin-hood/';
  const BOSS=Object.freeze({
    fullHP:2000,reducedHP:1500,peacePrice:5000,goldenReward:2000,bowName:"Robin Hood's Legacy",bowDamageBonus:10
  });
  const scene=(title,speaker,text,file)=>({title,speaker,text,image:ROOT+file});
  const intro=(paidGoldenWolf=false)=>[
    scene('The Man in Wolf’s Fur','Narrator','Deep within the forest, a man dressed in wolf fur awaits {playerName}. A magnificent bow rests beside him.','robin-hood.webp'),
    scene('The Man in Wolf’s Fur','Robin Hood','A hundred wolves, {playerName}… You really are something.','robin-hood.webp'),
    scene('The Man in Wolf’s Fur','{playerName}','Where is Granny?','robin-hood.webp'),
    scene('The Man in Wolf’s Fur','Robin Hood','She’s safe. I never intended to harm her. She was merely bait to lure the farmers into the forest.','robin-hood.webp'),
    scene('The Man in Wolf’s Fur','Robin Hood','Winter is coming, and my wolves are starving. I have no desire to kill people. All I wanted was their pigs and chickens.','robin-hood.webp'),
    scene('The Man in Wolf’s Fur','{playerName}','So kidnapping an old woman was your brilliant plan?','robin-hood.webp'),
    scene('The Man in Wolf’s Fur','Robin Hood','Well… it sounded better when I thought of it.','robin-hood.webp'),
    ...(paidGoldenWolf===true?[
      scene('The Golden Wolf’s Loyalty','Robin Hood','Wait a moment. My Golden Wolves told me about you. A human who offered them Sacred Crystals instead of drawing a weapon.','robin-hood.webp'),
      scene('The Golden Wolf’s Loyalty','Robin Hood','Perhaps we can come to an agreement after all. Give me 5,000 Sacred Crystals. Enough to purchase food for the pack and survive the winter.','robin-hood.webp'),
      scene('The Golden Wolf’s Loyalty','Robin Hood','I’ll release your Granny, and the farmers will have nothing more to fear from us.','robin-hood.webp')
    ]:[
      scene('The Challenge','Robin Hood','Very well, {playerName}. If you want Granny back, you’ll have to defeat me.','robin-hood.webp')
    ])
  ];
  const choices=(paidGoldenWolf=false)=>paidGoldenWolf===true?
    [{id:'peace',label:'Pay 5,000 Sacred Crystals',cost:BOSS.peacePrice},{id:'fight',label:'Draw your weapon',cost:0}]:
    [{id:'fight',label:'Draw your weapon',cost:0}];
  function ending({peaceful=false,paidGoldenWolf=false}={}){
    if(peaceful===true&&paidGoldenWolf!==true)throw new Error('The peaceful ending requires the Golden Wolf bargain.');
    const pages=peaceful===true?[
      scene('Peace Beneath the Moon','Robin Hood','You really are a strange human. Very well. A promise is a promise. Before you leave, I have something for you.','peaceful-gift.webp'),
      scene('Peace Beneath the Moon','Narrator','Robin Hood hands {playerName} his magnificent bow.','peaceful-gift.webp'),
      scene('Peace Beneath the Moon','Robin Hood','This bow has served me for many years. I believe it will serve you better. Besides, perhaps it’s time I learned how to raise chickens instead of stealing them.','peaceful-gift.webp'),
      scene('Robin Hood’s Legacy','Narrator','Unique reward: Robin Hood’s Legacy — permanent +10 arrow damage.','peaceful-gift.webp')
    ]:[
      scene('The New Wolf King','Narrator','Robin Hood falls to his knees, his broken pride hurting more than his wounds.','defeat.webp'),
      scene('The New Wolf King','Robin Hood','Defeated in my own forest… A hundred wolves, and now their king. How embarrassing. Take Granny and go. The forest belongs to you now.','defeat.webp'),
      scene('The New Wolf King','{playerName}','I don’t want your forest. Just leave the farmers alone.','defeat.webp'),
      scene('The New Wolf King','Robin Hood','You defeat an entire kingdom and refuse to rule it? What a ridiculous person…','defeat.webp'),
      scene('The New Wolf King','Narrator','Robin Hood begins to laugh. Title obtained: The Wolf King.','defeat.webp'),
      ...(paidGoldenWolf===true?[
        scene('A Friend Remembered','Narrator','A Golden Wolf emerges from the shadows, carrying Robin Hood’s bow.','golden-gift.webp'),
        scene('A Friend Remembered','Robin Hood','Even my own wolves are choosing you now? Very well. Keep it. They haven’t forgotten your kindness. Neither will I.','golden-gift.webp'),
        scene('Robin Hood’s Legacy','Narrator','Unique reward: Robin Hood’s Legacy — permanent +10 arrow damage.','golden-gift.webp')
      ]:[])
    ];
    // The Golden Wolf returns twice the original payment on either eligible ending.
    if(paidGoldenWolf===true){
      const giftCG=peaceful===true?'peaceful-gift.webp':'golden-gift.webp';
      pages.push(
        scene('A Golden Friend','Narrator','The Golden Wolf approaches {playerName} with a small pouch of Sacred Crystals.',giftCG),
        scene('A Golden Friend','Robin Hood','He remembers the thousand crystals you gave him. Look at that! Two thousand in return. Not a bad bargain, eh?',giftCG),
        scene('A Golden Friend','Narrator','The Golden Wolf’s gift: +2,000 Sacred Crystals.',giftCG)
      );
    }
    pages.push(
      scene('Granny’s Return','Narrator','The sun rises above the forest. Koharu is waiting at the entrance.','granny-rescue.webp'),
      scene('Granny’s Return','Koharu','{playerName}! You’re finally back! Granny! Are you hurt?','granny-rescue.webp'),
      scene('Granny’s Return','Granny','Oh, I’m perfectly fine, dear. Although that young man really needs to learn how to cook.','granny-rescue.webp'),
      scene('Granny’s Return','Koharu','You were kidnapped by a kingdom of wolves, and you’re complaining about the food?!','granny-rescue.webp'),
      scene('Granny’s Return','Granny','Of course. At my age, a good meal is important. Now, shall we go home?','granny-rescue.webp'),
      scene('The Wolf’s Den — Completed','Narrator','The three slowly leave the forest as the morning sunlight falls upon the trees. Even beneath the darkest trees, kindness can find its way.','granny-rescue.webp')
    );
    return pages;
  }
  function plan({peaceful=false,paidGoldenWolf=false}={}){
    if(peaceful===true&&paidGoldenWolf!==true)throw new Error('Peace requires the Golden Wolf bargain.');
    return {complete:true,ending:peaceful===true?'peaceful':'combat',
      bow:paidGoldenWolf===true,wolfKing:peaceful!==true,
      crystalCost:peaceful===true?BOSS.peacePrice:0,
      crystalReward:paidGoldenWolf===true?BOSS.goldenReward:0};
  }
  function bossHP(paidGoldenWolf=false){return paidGoldenWolf===true?BOSS.reducedHP:BOSS.fullHP;}
  return Object.freeze({BOSS,intro,choices,ending,plan,bossHP});
})();
