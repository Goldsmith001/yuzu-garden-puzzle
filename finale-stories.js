// Final journey's original visual novel encounters and endings.
const YuzuFinaleStories = (() => {
  const page=(speaker,text,image)=>({speaker,text,image});
  const intro={
    6:[
      page('Koharu','Did you hear that? It sounds like thousands of bones rattling at once!'),
      page('Yuzuyu','The dead have been dragged from their graves by the Lich King. They are soldiers of a war long since forgotten.'),
      page('Koharu','Thousands? Please tell me you are exaggerating!'),
      page('Yuzuyu','My power has returned. Stand with me, {playerName}. We shall release them from their chains.'),
      page('Narrator','The graveyard erupts as the Skeleton Army rises in formation, barring the path to its master.')
    ],
    7:[
      page('The Lich King','You have scattered my army, goddess. But death itself obeys my command.'),
      page('Yuzuyu','Those souls deserve peace. You have bound them in service to your master for far too long.'),
      page('The Lich King','Peace? Their lives were forgotten. I have given them a purpose that will outlast your foolish sacred tree.'),
      page('Koharu','They are not your puppets! Let them rest!'),
      page('Yuzuyu','Your reign over the dead ends here. {playerName}, let the dawn reach even this place.'),
      page('Narrator','The Lich King raises his staff. Thousands of restless souls swirl around his throne.')
    ],
    8:[
      page('The Crimson Sovereign','Magnificent. A goddess reborn has entered my kingdom. I wonder how beautiful you would be beneath my spell.'),
      page('Yuzuyu','You twist the hearts of the living and call it devotion. Your throne is built on stolen wills.'),
      page('The Crimson Sovereign','Freedom is an illusion. Every heart longs to belong to someone. And yours shall belong to the Overlord.'),
      page('Koharu','Yuzuyu, do not listen to him!'),
      page('Yuzuyu','He cannot command a heart that chooses its own path. The power of our bonds is beyond his reach.'),
      page('Narrator','Crimson threads spread from the Sovereign’s hands. Countless shadowed figures kneel beneath the red moon.'),
      page('Yuzuyu','{playerName}, together we shall cut every last thread.')
    ],
    9:[
      page('Narrator','The last gate opens onto an endless void. The darkness that once poisoned the Sacred Yuzu Tree gathers into a single immense figure.'),
      page('The Overlord','So the little goddess has recovered what I took from her. You have destroyed my guardians, my servants, and my armies.'),
      page('Yuzuyu','They were never yours. You corrupted the Calamities, stole my divinity, and robbed the living and the dead of their peace.'),
      page('The Overlord','And yet, darkness remains. Every fear, every sorrow, every lonely heart will always belong to me.'),
      page('Koharu','No! We may be afraid sometimes, but we have each other. You will never take that away from us.'),
      page('Yuzuyu','You mistook kindness for weakness. The person standing beside me has restored an entire sacred tree, one small act of devotion at a time.'),
      page('Yuzuyu','{playerName}, this is our final battle. Let us bring the light of dawn to this darkness.'),
      page('The Overlord','Then witness the true face of the abyss. I shall extinguish your precious light forever!'),
      page('Yuzuyu','Divine Flame — Blade of the Eternal Dawn! No more running. No more sorrow. Your reign ends today.')
    ]
  };
  const victory={
    6:[
      page('Koharu','We did it! But... why are they glowing?','assets/dungeon6/victory-scene-1.webp'),
      page('Yuzuyu','Their souls are finally free.','assets/dungeon6/victory-scene-1.webp'),
      page('Yuzuyu','Rest now, brave warriors. Your battle is over.','assets/dungeon6/victory-scene-2.webp'),
      page('Koharu',"Look! They're saluting us!",'assets/dungeon6/victory-scene-2.webp'),
      page('Yuzuyu','Their master awaits us beyond those gates.','assets/dungeon6/victory-scene-3.webp'),
      page('Koharu','The Lich King?','assets/dungeon6/victory-scene-3.webp'),
      page('Yuzuyu','Indeed. Prepare yourself, {playerName}. Our journey is not over yet.','assets/dungeon6/victory-scene-3.webp')
    ],
    7:[
      page('The Lich King','Impossible... My immortality...','assets/dungeon7/victory-scene-1.webp'),
      page('Yuzuyu','Even eternity must come to an end.','assets/dungeon7/victory-scene-1.webp'),
      page('Narrator',"The Lich King's crown crumbles as countless imprisoned souls escape into the golden light.",'assets/dungeon7/victory-scene-2.webp'),
      page('Koharu',"It's beautiful, Yuzuyu!",'assets/dungeon7/victory-scene-2.webp'),
      page('Yuzuyu','At last, they can rest in peace.','assets/dungeon7/victory-scene-2.webp'),
      page('Narrator','Beyond the cathedral, an enormous crimson moon hangs above a sinister castle.','assets/dungeon7/victory-scene-3.webp'),
      page('Koharu','I have a bad feeling about that place...','assets/dungeon7/victory-scene-3.webp'),
      page('Yuzuyu','The Crimson Sovereign awaits.\n\nCome, {playerName}. Only two enemies remain.','assets/dungeon7/victory-scene-3.webp')
    ],
    8:[
      page('Narrator','The Crimson Sovereign falls to his knees. His crimson aura begins to fade.','assets/dungeon8/victory-scene-1.webp'),
      page('The Crimson Sovereign','How?! I have consumed the life force of thousands! I cannot be defeated!','assets/dungeon8/victory-scene-1.webp'),
      page('Yuzuyu','Stolen power will never surpass true strength.','assets/dungeon8/victory-scene-1.webp'),
      page('Narrator','Yuzuyu raises her divine sword. The crimson moon shatters, breaking the Sovereign’s spell.','assets/dungeon8/victory-scene-2.webp'),
      page('Koharu','The moon! Yuzuyu, look!','assets/dungeon8/victory-scene-2.webp'),
      page('Yuzuyu','His curse is broken. Those under his control are finally free.','assets/dungeon8/victory-scene-2.webp'),
      page('Koharu','Does that mean only the Overlord remains?','assets/dungeon8/victory-scene-2.webp'),
      page('Narrator','An enormous black gate stands before them. Dark energy pours through its cracks, while Yuzuyu’s golden flames grow brighter.','assets/dungeon8/victory-scene-3.webp'),
      page('Yuzuyu','I can feel his presence. He knows we are here.','assets/dungeon8/victory-scene-3.webp'),
      page('Koharu',"I've never felt anything so terrifying...",'assets/dungeon8/victory-scene-3.webp'),
      page('Yuzuyu','Stay close to me, Koharu.','assets/dungeon8/victory-scene-3.webp'),
      page('Yuzuyu','{playerName}, everything we have accomplished has led us to this moment.\n\nLet us end this. Together.','assets/dungeon8/victory-scene-3.webp')
    ],
    9:[
      page('Narrator','The Overlord’s enormous sword shatters. Cracks spread across his armor.','assets/dungeon9/victory-scene-1.webp'),
      page('The Overlord','Impossible... How could a mere mortal bring me to my knees?!','assets/dungeon9/victory-scene-1.webp'),
      page('Yuzuyu','A single mortal accomplished what even I could not.\n\n{playerName} restored my strength, awakened the Sacred Tree, and brought hope back to this world.','assets/dungeon9/victory-scene-1.webp'),
      page('The Overlord','I am eternal! You cannot destroy darkness!','assets/dungeon9/victory-scene-1.webp'),
      page('Yuzuyu','Perhaps not. But your reign ends here.','assets/dungeon9/victory-scene-1.webp'),
      page('Yuzuyu','By the power of the Sacred Yuzu Tree...\n\nDivine Flame — Blade of the Eternal Dawn!','assets/dungeon9/victory-scene-2.webp'),
      page('Narrator','A wave of golden fire tears through the abyss. The Overlord dissolves into the light, and the darkness finally disappears.','assets/dungeon9/victory-scene-2.webp'),
      page('Narrator','The Sacred Yuzu Tree shines beneath the morning sun. The garden is peaceful once more.','assets/dungeon9/victory-scene-3.webp'),
      page('Koharu','We did it! We really did it!','assets/dungeon9/victory-scene-3.webp'),
      page('Yuzuyu',"Yes, Koharu. We're finally home.",'assets/dungeon9/victory-scene-3.webp'),
      page('Yuzuyu','{playerName}, do you remember our first little puzzle?\n\nLook how far we’ve come.\n\nThank you for never giving up on us.','assets/dungeon9/epilogue.webp'),
      page('Koharu',"And don't forget to visit! We still have so many adventures waiting for us!",'assets/dungeon9/epilogue.webp'),
      page('Yuzuyu','This garden will always be your home, my dear friend.','assets/dungeon9/epilogue.webp'),
      page('Yuzuyu','You have saved our village… perhaps even the entire world. Yet every Guardian must have a sacred tree of their own.','assets/dungeon9/epilogue.webp'),
      page('Yuzuyu','Here, take this Sacred Yuzu Seed, {playerName}. Nurture it with the same devotion you have shown mine. From this day forward, you are a Guardian.','assets/dungeon9/epilogue.webp'),
      page('Narrator','The End — and a new beginning.','assets/dungeon9/epilogue.webp')
    ]
  };
  return {intro,victory};
})();
