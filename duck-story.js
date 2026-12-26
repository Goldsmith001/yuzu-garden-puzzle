// Koharu and the Haunted Duck
// Visual Novel Story Engine

const YuzuDuckStory = (() => {

  const ASSET_PATH = 'assets/story/haunted-duck/';

  const chapters = {

    1: {

      title: 'The Midnight Quack',

      requiredPuzzles: 9,

      journalTitle:
        'Haunted Duck I — The Midnight Quack',

      scenes: [

        // =====================================
        // SCENE 1 — A MOMENT OF PEACE
        // =====================================

        {
          image: '01-peaceful-bath.webp',

          dialogue: [

            ['Narrator',
              'The shrine had finally fallen silent.'],

            ['Narrator',
              'The last visitors had returned home, the lanterns had been lit, and the moon hung peacefully above the cherry blossom trees.'],

            ['Narrator',
              'After spending the entire day sweeping the shrine grounds, Koharu could finally enjoy a moment to herself.'],

            ['Koharu',
              'Ahhhhh… This must be what heaven feels like.'],

            ['Narrator',
              'She closed her eyes and sank a little deeper into the warm water.'],

            ['Koharu',
              'No broken seals. No mysterious spirits. No ancient curses. Just me and a lovely warm bath.'],

            ['Narrator',
              'For once, everything seemed perfect.'],

            ['???',
              'Scratch… scratch… scratch…'],

            ['Narrator',
              'Koharu opened one eye.'],

            ['Koharu',
              '…Probably a mouse.'],

            ['Narrator',
              'She closed her eyes again.'],

            ['???',
              'Scratch… scratch… BUMP!'],

            ['Koharu',
              'A very large mouse?'],

            ['Narrator',
              'Silence returned. Then, from somewhere beyond the wooden door, came a strange, almost mournful cry.'],

            ['???',
              'Quaaaaaaaack…'],

            ['Narrator',
              'Koharu slowly opened both eyes.'],

            ['Koharu',
              '…Excuse me?']

          ]
        },

        // =====================================
        // SCENE 2 — THE MYSTERIOUS SHADOW
        // =====================================

        {
          image: '02-mysterious-shadow.webp',

          dialogue: [

            ['Narrator',
              'The lantern beside the bath suddenly flickered.'],

            ['Narrator',
              'Koharu quickly climbed out of the bath and put on her yukata.'],

            ['???',
              'Tap… tap… tap…'],

            ['Narrator',
              'Something was walking along the corridor. Something that apparently had no respect for personal privacy.'],

            ['Koharu',
              'Yuzuyu? Is that you?'],

            ['Narrator',
              'No answer.'],

            ['Koharu',
              'If this is some kind of joke, I am not laughing.'],

            ['Narrator',
              'A strange silhouette appeared behind the paper door.'],

            ['Narrator',
              'It had an enormous head, a long beak and what appeared to be two enormous wings.'],

            ['Narrator',
              "Koharu's heart nearly stopped."],

            ['Koharu',
              'A bird spirit?! Here?!'],

            ['Narrator',
              "She desperately tried to remember her grandmother's teachings."] ,

            ['Grandmother’s memory',
              'Never show fear before an evil spirit.'],

            ['Grandmother’s memory',
              'Remain calm and maintain your dignity.'],

            ['Grandmother’s memory',
              'Trust in the protection of the sacred gods.'],

            ['Koharu',
              'Grandmother… you never mentioned anything about haunted bathhouses!'],

            ['Narrator',
              'The shadow moved closer.'],

            ['???',
              'QUAAAAACK!'],

            ['Koharu',
              'Eeeeeek!']

          ]
        },

        // =====================================
        // SCENE 3 — THE BRAVE SHRINE MAIDEN
        // =====================================

        {
          image: '03-brave-koharu.webp',

          dialogue: [

            ['Narrator',
              'Koharu searched desperately for something she could use to defend herself.'],

            ['Koharu',
              'A sacred talisman?'],

            ['Narrator',
              'No.'],

            ['Koharu',
              'A purification wand?'],

            ['Narrator',
              'Also no.'],

            ['Koharu',
              'A wooden washing bucket?'],

            ['Narrator',
              'Perfect.'],

            ['Narrator',
              'She raised the bucket above her shoulder.'],

            ['Koharu',
              'Very well, evil spirit! You have chosen the wrong shrine maiden!'],

            ['Narrator',
              'Her hands were trembling.'],

            ['Koharu',
              'I am Koharu, guardian of this sacred shrine!'],

            ['Narrator',
              'The corridor remained silent.'],

            ['Koharu',
              'Protector of the Sacred Yuzu Tree!'],

            ['Narrator',
              'Still nothing.'],

            ['Koharu',
              'And… and I would greatly appreciate it if you went somewhere else!'],

            ['???',
              'THUMP!'],

            ['Narrator',
              'Koharu jumped.'],

            ['Koharu',
              'That was a tactical retreat! Not fear!'],

            ['Narrator',
              'Taking a deep breath, she reached for the wooden door.'],

            ['Koharu',
              'On the count of three…'],

            ['Koharu',
              'One…'],

            ['Koharu',
              'Two…'],

            ['???',
              'BANG!'],

            ['Narrator',
              'The door slid open.'],

            ['Koharu',
              'KYAAAAAAAA!']

          ]
        },

        // =====================================
        // SCENE 4 — THE FEATHERED DEMON
        // =====================================

        {
          image: '04-duck-reveal.webp',

          dialogue: [

            ['Narrator',
              'Koharu swung her bucket wildly through the air. Then she stopped.'],

            ['Narrator',
              'Standing in the middle of the corridor was a small white duck.'],

            ['Narrator',
              'It stared at her. She stared at it.'],

            ['Duck',
              'Quack.'],

            ['Narrator',
              'A long, uncomfortable silence followed.'],

            ['Koharu',
              '…A duck?'],

            ['Duck',
              'Quack.'],

            ['Koharu',
              'You mean to tell me that I nearly performed an emergency exorcism… because of a DUCK?!'],

            ['Narrator',
              'The duck tilted its head. Koharu lowered her bucket and sighed.'],

            ['Koharu',
              "Please don't tell anyone about this."],

            ['Narrator',
              'The duck waddled closer.'],

            ['Koharu',
              "You're actually rather cute, aren't you?"],

            ['Narrator',
              'For a moment, Koharu smiled.'],

            ['Narrator',
              'Perhaps the little creature had simply lost its way. Perhaps it was hungry. Perhaps it needed a friend.'],

            ['Narrator',
              'The duck looked at Koharu. Then at her pink towel. Then back at Koharu.'],

            ['Koharu',
              "…Don't even think about it."],

            ['Narrator',
              'The duck grabbed the towel.'],

            ['Koharu',
              'NO!']

          ]
        },

        // =====================================
        // SCENE 5 — THE GREAT MIDNIGHT CHASE
        // =====================================

        {
          image: '05-great-escape.webp',

          dialogue: [

            ['Narrator',
              'The duck raced out of the bathhouse, proudly carrying its stolen treasure.'],

            ['Koharu',
              'GET BACK HERE!'],

            ['Narrator',
              'It ran past the stone lanterns. It ran beneath the cherry blossom trees.'],

            ['Narrator',
              'It ran straight through a freshly swept pile of leaves.'],

            ['Koharu',
              'I SPENT TWO HOURS CLEANING THAT!'],

            ['Narrator',
              'The duck showed no remorse.'],

            ['Duck',
              'Quack! Quack! Quack!'],

            ['Koharu',
              'BY THE POWER OF THE SACRED YUZU TREE, I COMMAND YOU TO RETURN MY TOWEL!'],

            ['Narrator',
              'Unfortunately, the duck appeared to be immune to divine authority.'],

            ['Narrator',
              'After several exhausting laps around the shrine, Koharu finally stopped.'],

            ['Narrator',
              'The little thief disappeared into the forest.'],

            ['Koharu',
              'Wonderful. Absolutely wonderful.'],

            ['Narrator',
              'She looked toward the moon.'],

            ['Koharu',
              "Yuzuyu, if you're watching this… not a single word."],

            ['Narrator',
              'She turned and began walking back toward the bathhouse.'],

            ['Narrator',
              'Then something strange happened.'],

            ['???',
              'Quaaaaaaaack…'],

            ['Narrator',
              'Another cry answered from the opposite direction.'],

            ['???',
              'Quaaaaaaaack…'],

            ['Narrator',
              'And then another. Koharu stopped walking.'],

            ['Koharu',
              "…There's more than one?"],

            ['Narrator',
              'The lanterns flickered. Somewhere in the darkness, something rustled.'],

            ['Koharu',
              'Nope.'],

            ['Narrator',
              'She hurried inside and locked the door.'],

            ['Koharu',
              'The shrine is officially closed until morning.'],

            ['Narrator',
              "And so ended Koharu's first encounter with the mysterious feathered menace."],

            ['Narrator',
              'But the legend of the Haunted Duck had only just begun…'],

                       ['Narrator',
              'To be continued…']

          ]
        }

      ]
    },

    // =====================================
    // CHAPTER II — THE QUACKING CURSE
    // =====================================
    2: {

      title: 'The Quacking Curse',

      requiredPuzzles: 18,

      journalTitle:
        'Haunted Duck II — The Quacking Curse',

      scenes: [

        // SCENE 1 — FOOTSTEPS ON THE CEILING

        {
          image: 'chapter-2/01-footsteps-on-ceiling.webp',

          dialogue: [

            ['Narrator',
              'Several nights had passed since the mysterious bathhouse incident.'],

            ['Narrator',
              'Koharu had almost managed to convince herself that everything had been a perfectly ordinary misunderstanding.'],

            ['Narrator',
              'Almost.'],

            ['Narrator',
              'Wrapped in her warm blanket, she slept peacefully in her bedroom.'],

            ['???',
              'Tap… tap… tap…'],

            ['Narrator',
              'Koharu slowly opened her eyes.'],

            ['Koharu',
              'Please be rain…'],

            ['???',
              'Tap… tap… tap…'],

            ['Narrator',
              'The sound was coming from the ceiling.'],

            ['Narrator',
              'She reached for her bedside lantern.'],

            ['Narrator',
              'Tiny, wet, webbed footprints stretched across the wooden ceiling.'],

            ['Koharu',
              '…No.'],

            ['Narrator',
              'Another footprint appeared.'],

            ['Koharu',
              'Absolutely not.'],

            ['Narrator',
              'Another.'],

            ['Koharu',
              "Ducks cannot walk on ceilings! That's a very important rule of nature!"],

            ['Narrator',
              'The footsteps stopped directly above her bed.'],

            ['Narrator',
              'A single drop of water landed on her forehead.'],

            ['???',
              'Quack.'],

            ['Narrator',
              'Koharu pulled the blanket over her head.'],

            ['Koharu',
              'If I cannot see it, it cannot see me.'],

            ['???',
              'Quack.'],

            ['Koharu',
              'That is NOT an invitation!'],

            ['Narrator',
              'She remained beneath her blanket until sunrise.'],

            ['Narrator',
              'For the first time in generations, the shrine morning prayers were delayed because its shrine maiden was afraid to leave her bed.']

          ]
        },

        // SCENE 2 — THE FORGOTTEN POND

        {
          image: 'chapter-2/02-forgotten-pond.webp',

          dialogue: [

            ['Narrator',
              'The following morning, Koharu stepped outside, exhausted after a nearly sleepless night.'],

            ['Narrator',
              'The warm sunlight and gentle breeze were a welcome change from the horrors of the previous evening.'],

            ['Narrator',
              'As she looked toward the Sacred Yuzu Tree, she suddenly remembered something.'],

            ['Koharu',
              'Come to think of it… when was the last time I visited the pond?'],

            ['Narrator',
              'Ever since she had begun restoring the Sacred Yuzu Tree, her days had been consumed by shrine duties, prayers and caring for the garden.'],

            ['Narrator',
              'She had almost forgotten about the little pond hidden beyond the shrine grounds.'],

            ['Koharu',
              'Grandmother used to take me there when I was little.'],

            ['Koharu',
              "I wonder if it's still as beautiful as I remember…"],

            ['Koharu',
              'A peaceful morning by the pond sounds wonderful. Especially after last night.'],

            ['Narrator',
              'Feeling a little more cheerful, Koharu followed the old forest path toward the pond.'],

            ['Narrator',
              'However, as she approached the water, her smile slowly faded.'],

            ['Narrator',
              'Something was different.'],

            ['Narrator',
              'The pond was much shallower than she remembered. Stones that had once been submerged were now exposed.'],

            ['Koharu',
              "That's strange…"],

            ['Koharu',
              'I remember it being much deeper than this.'],

            ['Narrator',
              'There had been no unusual shortage of rain, and the surrounding forest appeared healthy.'],

            ['Koharu',
              'What could have caused this?'],

            ['Koharu',
              "I've been so busy caring for the Sacred Yuzu Tree that I haven't visited this place in ages…"],

            ['Koharu',
              "I'm sorry. I should have come sooner."]

          ]
        },

        // SCENE 3 — THE POLLUTED POND

        {
          image: 'chapter-2/03-polluted-pond.webp',

          dialogue: [

            ['Narrator',
              'As Koharu walked around the pond, she noticed something hidden among the bushes.'],

            ['Narrator',
              'An empty bottle.'],

            ['Narrator',
              'A little further away, she discovered discarded cans, plastic bags and piles of rubbish scattered along the shore.'],

            ['Koharu',
              'What in the world…?'],

            ['Narrator',
              'Some of the waste had even fallen into the water.'],

            ['Koharu',
              'Someone has been using this beautiful place as a rubbish dump!'],

            ['Narrator',
              'She clenched her fists.'],

            ['Koharu',
              'Honestly! The forest is not your personal rubbish bin!'],

            ['Narrator',
              'She remembered how her grandmother had taught her to respect nature and protect the sacred grounds.'],

            ['Koharu',
              "I can't leave it like this."],

            ['Narrator',
              'She rolled up her sleeves.'],

            ['Koharu',
              'Well… there goes my peaceful morning.'],

            ['Koharu',
              'This might take a while. Perhaps a Sacred Yuzu Fruit could give me some extra energy?']

          ]
        }

      ]
    },

    // =====================================
    // CHAPTER II — POND EVENT CONTINUATION
    // =====================================

    pondComplete: {

      title: 'The Quacking Curse',

      requiredPuzzles: 18,

      journalTitle:
        'Haunted Duck II — The Restored Pond',

      scenes: [

        {
          image: 'chapter-2/04-cleaned-pond.webp',

          dialogue: [

            ['Narrator',
              'After a great deal of hard work, the last piece of rubbish had finally been removed.'],

            ['Narrator',
              'The forest pond was clean once again.'],

            ['Koharu',
              'Phew! Finally!'],

            ['Narrator',
              'Koharu wiped the sweat from her forehead and smiled proudly.'],

            ['Koharu',
              'There you are. Much better!'],

            ['Narrator',
              'The sunlight danced across the clear water, and the gentle sounds of the forest returned.'],

            ['Koharu',
              'Grandmother would be happy to see this.'],

            ['Narrator',
              'However, despite her efforts, the water level remained unusually low.'],

            ['Koharu',
              'The rubbish is gone… but where has all the water disappeared to?'],

            ['Narrator',
              'Koharu gazed thoughtfully across the pond.'],

            ['Koharu',
              'There must be something else going on here.'],

            ['Narrator',
              'The mystery of the forgotten pond remained unsolved.'],

           ['Koharu', 'I should investigate before the rest of the water disappears.']

          ]
        }

      ]
    }

  };

  // =====================================
  // VISUAL NOVEL ENGINE
  // =====================================

 chapters.pondInvestigation = {
  title: 'The Mystery of the Vanishing Water',
  requiredPuzzles: 18,
  journalTitle: 'Haunted Duck II — The Investigation',

  scenes: [
    {
      image: 'chapter-2/05-vanishing-water.webp',

      dialogue: [
        ['Narrator', 'Koharu kneels beside the freshly cleaned pond. Something is still terribly wrong.'],

        ['Koharu', 'That is strange... I could have sworn the water was a little higher when I arrived.'],

        ['Narrator', 'Koharu places a small stone at the water’s edge. Several minutes later, the stone is completely dry.'],

        ['Koharu', 'It is disappearing right in front of me!'],

        ['Narrator', 'A faint current pulls fallen leaves toward the far side of the pond.'],

        ['Koharu', 'Perhaps there is an underground passage... or an old drainage channel?'],

        ['???', 'Quack.'],

        ['Koharu', 'No. Not you again.'],

        ['Narrator', 'She turns around. Nothing is there.'],

        ['Koharu', 'I refuse to believe that a duck is drinking an entire pond.'],

        ['Koharu', 'I should gather my things and investigate the surrounding forest.'],

        ['Narrator', 'With a lantern and a small notebook, Koharu prepares to uncover the mystery.']
      ]
    }
  ]
};


chapters.investigationComplete = {
  title: 'The Forgotten Waterway',
  requiredPuzzles: 18,
  journalTitle: 'Haunted Duck II — The Forgotten Waterway',

  scenes: [
    {
      image: 'chapter-2/06-forgotten-waterway.webp',

      dialogue: [
        ['Narrator', 'After following the mysterious current, Koharu discovers an ancient stone waterway hidden beneath tangled roots and moss.'],

        ['Koharu', 'So this is where all the water has been going!'],

        ['Narrator', 'She brushes moss away from a weathered stone marker.'],

        ['Koharu', 'These markings... Grandmother had something similar in one of her old manuscripts.'],

        ['Narrator', 'Beside the opening, several wet, webbed footprints lead into the darkness.'],

        ['Koharu', 'Oh, you have got to be kidding me.'],

        ['???', 'Quaaaaack...'],

        ['Narrator', 'The distant sound echoes from somewhere deep underground.'],

        ['Koharu', 'Wonderful. A haunted underground duck sanctuary. Exactly what this shrine needed.'],

        ['Narrator', 'Koharu slowly takes a step backwards.'],

        ['Koharu', 'I am going home to find Grandmother’s manuscript.'],

        ['Koharu', 'Preferably before whatever lives down there decides to come out.'],

        ['Narrator', 'Deep within the forgotten waterway, something stirs.'],

        ['Narrator', 'To be continued...']
      ]
    }
  ]
};
  // CHAPTER III — THE FEATHERED CONSPIRACY

chapters[3] = {

  title: 'The Feathered Conspiracy',

  requiredPuzzles: 27,

  journalTitle:
    'Haunted Duck III — The Feathered Conspiracy',

  scenes: [

    // SCENE 1 — THE FORBIDDEN SANCTUARY

    {
      image: 'chapter-3/01-forbidden-sanctuary.webp',

      dialogue: [

        ['Narrator',
          'The passage beneath the forgotten pond led Koharu to a sanctuary untouched for generations.'],

        ['Koharu',
          'These markings... I have seen something like them in Grandmother’s old books.'],

        ['Narrator',
          'She held her lantern closer to the inscription and carefully translated the ancient words.'],

        ['Koharu',
          'Whosoever enters this place uninvited shall surrender their human form until the guardian grants forgiveness.'],

        ['Koharu',
          'Well. That sounds unnecessarily specific.'],

        ['Duck',
          '...Quack.'],

        ['Narrator',
          'Behind her, the duck suddenly became very interested in a nearby wall.'],

        ['Koharu',
          'Why do I feel like you know something about this?']

      ]
    },

    // SCENE 2 — THE GODDESS OF THE WATERS

    {
      image: 'chapter-3/02-yuzuyu-mural.webp',

      dialogue: [

        ['Narrator',
          'Beyond the inscription stood an elaborate mural depicting a guardian surrounded by waves and golden blossoms.'],

        ['Koharu',
          'Lady Yuzuyu! So this sanctuary belonged to her.'],

        ['Narrator',
          'The glowing spring in the painting flowed beneath the shrine, nourishing the roots of the Sacred Yuzu Tree.'],

        ['Koharu',
          'If the tree has lost its power, perhaps the spring has too. That would explain why the pond is drying up.'],

        ['Koharu',
          'There is another inscription here... Curiosity is a virtue. Foolishness is not.'],

        ['Narrator',
          'Beside the sacred writing was a rather unflattering carving of a duck.'],

        ['Koharu',
          'Wait a minute. That looks exactly like you.'],

        ['Duck',
          'QUACK!'],

        ['Narrator',
          'The duck attempted to leave with what remained of his dignity.'],

        ['Koharu',
          'Oh no. You are coming with me. I know where to look for answers now.']

      ]
    },

    // SCENE 3 — GRANDMOTHER'S DIARY

    {
      image: 'chapter-3/03-grandmothers-diary.webp',

      dialogue: [

        ['Narrator',
          'Back at the shrine, Koharu searched through a dusty chest of her grandmother’s belongings.'],

        ['Narrator',
          'At the bottom lay an old diary, tied shut with a faded red ribbon.'],

        ['Koharu',
          'Grandmother... what secrets were you keeping?'],

        ['Diary',
          'When I was young, my childhood friend Haruto was the handsomest fool in our village.'],

        ['Diary',
          'He possessed the confidence of a prince and the wisdom of a turnip.'],

        ['Koharu',
          'Grandmother, you really did not hold back, did you?'],

        ['Diary',
          'One summer, Haruto became fascinated by a beautiful woman who often visited the sacred pond.'],

        ['Diary',
          'I warned him that the grove was sacred, but he insisted that destiny had brought them together.'],

        ['Koharu',
          'Oh, Haruto. Please tell me you listened.'],

        ['Narrator',
          'She turned the page. He had not.']

      ]
    },

    // SCENE 4 — A FOOLISH YOUNG MAN

    {
      image: 'chapter-3/04-haruto-flashback.webp',

      dialogue: [

        ['Diary',
          'The woman he pursued was none other than Lady Yuzuyu, the guardian of our town.'],

        ['Diary',
          'She had shown him kindness once, and he foolishly mistook that kindness for an invitation to follow her.'],

        ['Diary',
          'Haruto ignored the warnings and entered her private sanctuary.'],

        ['Narrator',
          'The next few lines had been crossed out so thoroughly that Koharu could barely make out a single word.'],

        ['Koharu',
          'What on earth did you do?'],

        ['Diary',
          'The guardian decided that a lesson in humility was long overdue.'],

        ['Diary',
          'She turned him into a duck, promising to restore his human form when he had learned to respect others.'],

        ['Diary',
          'But as the villagers lost their faith, Lady Yuzuyu appeared less and less frequently.'],

        ['Diary',
          'The Sacred Tree weakened, and the promise was never fulfilled.'],

        ['Koharu',
          'So that is why you have been trying to get my attention. The spring is disappearing, and you are afraid your last connection to her will disappear with it.']

      ]
    },

    // SCENE 5 — AN UNFINISHED PROMISE

    {
      image: 'chapter-3/05-unfinished-promise.webp',

      dialogue: [

        ['Narrator',
          'That evening, Koharu sat on the shrine veranda with the diary open on her lap.'],

        ['Diary',
          'If my granddaughter should ever read these words, I hope she will find a way to restore our guardian and help my foolish old friend.'],

        ['Koharu',
          'You waited all these years, Haruto?'],

        ['Duck',
          '...Quack.'],

        ['Koharu',
          'All right. I promise I will do everything I can to awaken Lady Yuzuyu and help you.'],

        ['Narrator',
          'The duck lowered his head, as though offering a small bow of gratitude.'],

        ['Koharu',
          'However, we need to establish one important rule.'],

        ['Koharu',
          'If I ever catch you near my bathroom again, I will ask her to turn you into a potato.'],

        ['Haruto',
          'QUACK?!'],

        ['Narrator',
          'Somewhere in the garden, a lantern flickered. For a moment, Koharu almost thought she heard someone laughing.'],

        ['Narrator',
          'To be continued...']

      ]
    }

  ]
};
  let currentChapter = null;
  // =============================================
// CHAPTER IV — THE GODDESS'S UNFINISHED PROMISE
// =============================================

chapters[4] = {

  title: "The Goddess's Unfinished Promise",

  requiredPuzzles: 36,

  journalTitle:
    "Haunted Duck IV — The Goddess's Unfinished Promise",

  scenes: [

    // SCENE 1 — THE CHAMBER OF FORGOTTEN REFLECTIONS

    {
      image: 'chapter-4/01-mirror-chamber.webp',

      dialogue: [

        ['Narrator',
          'After discovering the mysterious mirror fragment within the dungeons, Koharu returned to the forgotten underground sanctuary.'],

        ['Narrator',
          'As she approached the ancient mural, the fragment began to glow. The stone wall became transparent, revealing a magnificent chamber filled with golden mirrors.'],

        ['Koharu',
          'This was hidden here all this time?'],

        ['Narrator',
          'Each mirror reflected a different season. Some revealed gardens in full bloom, while others showed unfamiliar places beneath starlit skies.'],

        ['Narrator',
          'Yet none of them reflected the chamber itself.'],

        ['Koharu',
          "These aren't ordinary mirrors. They're preserving memories..."],

        ['Narrator',
          'Haruto waddled past her, carefully avoiding his own reflection.'],

        ['Koharu',
          'You seem remarkably nervous for someone who has spent centuries terrorizing innocent shrine maidens.'],

        ['Haruto',
          '...Quack.'],

        ['Narrator',
          "The fragment suddenly rose from Koharu's hands."]

      ]
    },

    // SCENE 2 — THE WORLD BEYOND THE REFLECTION

    {
      image: 'chapter-4/02-inverted-sanctuary.webp',

      dialogue: [

        ['Narrator',
          'A golden light swept across the chamber.'],

        ['Narrator',
          'The world turned upside down.'],

        ['Narrator',
          'A shrine hung from the ceiling, streams flowed above their heads, and cherry blossoms drifted upward rather than falling.'],

        ['Koharu',
          'Haruto... are we upside down, or is everything else upside down?'],

        ['Haruto',
          'Quack!'],

        ['Koharu',
          'Wonderful. Even gravity has abandoned me.'],

        ['Narrator',
          'At the center of the chamber, an enormous mirror began displaying a living image of the Sacred Yuzu Garden.'],

        ['Narrator',
          'But something was different. The Sacred Tree was enormous, its branches overflowing with golden fruit.'],

        ['Narrator',
          'And beneath it stood a familiar, much younger goddess.'],

        ['Koharu',
          'Is that... Yuzuyu?'],

        ['Narrator',
          'The reflection drew them into the past.']

      ]
    },

    // SCENE 3 — WHEN THE GODDESS WALKED AMONG US

    {
      image: 'chapter-4/03-goddess-of-spring.webp',

      dialogue: [

        ['Narrator',
          "Centuries ago, the coastal town flourished under Yuzuyu's protection."],

        ['Narrator',
          'Villagers visited the garden every morning, bringing flowers, fruit and prayers of gratitude.'],

        ['Narrator',
          'Children gathered around the young goddess, listening to stories and receiving her blessings.'],

        ['Yuzuyu',
          "Now, now! There's enough fruit for everyone."],

        ['Narrator',
          'An elderly villager bowed before her.'],

        ['Villager',
          'May your sacred branches bloom forever.'],

        ['Yuzuyu',
          "Then promise me you'll take good care of them, even when I'm not here."],

        ['Narrator',
          'Watching the memory, Koharu smiled.'],

        ['Koharu',
          'Grandmother was right. This garden really was the heart of our town.'],

        ['Narrator',
          'The reflection changed again.'],

        ['Narrator',
          'Many years passed. Yuzuyu had grown into the elegant guardian Koharu recognized from the old mural.'],

        ['Narrator',
          'And a certain young man had begun causing trouble.']

      ]
    },

    // SCENE 4 — HARUTO'S GREAT MISTAKE

    {
      image: 'chapter-4/04-harutos-curse.webp',

      dialogue: [

        ['Narrator',
          'Haruto had heard rumors of a divine mirror capable of revealing true beauty.'],

        ['Narrator',
          'Naturally, he believed it could make him the most handsome man in the entire kingdom.'],

        ['Narrator',
          'Ignoring the warnings carved into the sanctuary entrance, he ventured inside.'],

        ['Haruto',
          'Magnificent! Even my reflection looks better in here!'],

        ['Yuzuyu',
          'Haruto.'],

        ['Narrator',
          'He froze.'],

        ['Yuzuyu',
          'How many times must I tell you that this sanctuary is forbidden?'],

        ['Haruto',
          'In my defense, the lighting here is exceptional.'],

        ['Narrator',
          'Yuzuyu sighed.'],

        ['Yuzuyu',
          "The Sacred Mirror doesn't grant beauty. It reveals what lies within your heart."],

        ['Haruto',
          'And what does mine reveal?'],

        ['Yuzuyu',
          'An astonishing amount of nonsense.'],

        ['Narrator',
          'Golden light surrounded his body.'],

        ['Haruto',
          'Wait! Surely we can discuss—QUACK?!'],

        ['Yuzuyu',
          'Oh. Much quieter already.'],

        ['Narrator',
          'Koharu burst into laughter.'],

        ['Koharu',
          "So that's how it happened! You ridiculous little narcissist!"],

        ['Narrator',
          'Haruto turned away in embarrassment.']

      ]
    },

    // SCENE 5 — THE FORGOTTEN PROMISE

    {
      image: 'chapter-4/05-forgotten-promise.webp',

      dialogue: [

        ['Narrator',
          'The next memory was different.'],

        ['Narrator',
          'The garden was quiet. The Sacred Tree was weakening, and the once-busy shrine stood almost deserted.'],

        ['Narrator',
          'Yuzuyu knelt beside Haruto.'],

        ['Yuzuyu',
          "I'm afraid I may not have much time left."],

        ['Narrator',
          'The duck moved closer to her.'],

        ['Yuzuyu',
          'I never intended for you to remain like this forever.'],

        ['Yuzuyu',
          'When you learn to cherish something other than yourself, come and find me.'],

        ['Narrator',
          'She gently touched his head.'],

        ['Yuzuyu',
          'And if I am no longer here, trust the final reflection of the Sacred Mirror. It will show you where to go.'],

        ['Narrator',
          'The goddess slowly faded from the memory.'],

        ['Narrator',
          'Haruto remained beneath the tree, waiting for someone who never returned.'],

        ['Narrator',
          'Koharu looked down at him.'],

        ['Koharu',
          'All those years... you were waiting for her?'],

        ['Narrator',
          "For once, Haruto didn't quack."]

      ]
    },

    // SCENE 6 — THE ISLAND OF THE FIRST DAWN

    {
      image: 'chapter-4/06-island-of-the-first-dawn.webp',

      dialogue: [

        ['Narrator',
          'The chamber returned to silence.'],

        ['Narrator',
          'An ancient parchment emerged from the final mirror. Golden light traced a path from the Sacred Yuzu Garden, through the coastal town and across the sea.'],

        ['Narrator',
          'At the end of the route lay a forgotten island.'],

        ['Koharu',
          'The Island of the First Dawn...'],

        ['Koharu',
          'Grandmother used to tell me stories about this place. I thought it was only a legend.'],

        ['Narrator',
          'Haruto began quacking excitedly.'],

        ['Koharu',
          "You recognize it, don't you?"],

        ['Narrator',
          'He nodded.'],

        ['Koharu',
          "Well, it appears we're going on a little journey."],

        ['Narrator',
          'She studied the vast stretch of water separating the town from the island.'],

        ['Koharu',
          "Although I sincerely hope you're not expecting me to swim."],

        ['Haruto',
          'Quack!'],

        ['Koharu',
          'And no, I am absolutely not riding on your back.'],

        ['Narrator',
          'Carefully folding the ancient map, Koharu smiled.'],
      
        ['Koharu',
          "Come on, Haruto. Your story isn't over yet."],

        ['Narrator',
          'To be continued — Chapter V: The Great Honey Heist.']

      ]
    }

  ]

};
  let sceneIndex = 0;
  let dialogueIndex = 0;
  let onComplete = null;
    // Inside YuzuDuckStory, immediately above function getChapter(...)
  chapters[5] = {
    title: 'The Great Honey Heist',
    journalTitle: 'Haunted Duck V — The Great Honey Heist',
    requiredPuzzles: 0,
    scenes: [
      {
        image: 'chapter-5/01-return.webp',
        dialogue: [
          ['Narrator', 'Three days after his 365th mushroom, Haruto came waddling up the shrine steps at sunset.'],
          ['Koharu', 'Haruto! Where have you been? I’ve been looking everywhere for you!'],
          ['Narrator', 'He shook the mud off his tail and turned sideways so she could admire the little glass jar tied to his back.'],
          ['Koharu', 'Honey? You went all that way for honey?'],
          ['Haruto', 'Quack!'],
          ['Koharu', 'Wait. I know that seal. It belongs to the old monk at the mountain temple.'],
          ['Koharu', 'Haruto… did he give you this?'],
          ['Narrator', 'Haruto closed his eyes and took a deep, satisfied breath.'],
          ['Koharu', 'That’s what I thought.']
        ]
      },
      {
        image: 'chapter-5/02-feather.webp',
        dialogue: [
          ['Narrator', 'Meanwhile, high in the mountains…'],
          ['Old Monk', 'Now, where did I put my Divine Honey?'],
          ['Narrator', 'The old monk rolled up his illustrated scroll and turned to the altar.'],
          ['Narrator', 'In the dust where the jar had stood for generations lay a single white feather.'],
          ['Old Monk', '…'],
          ['Old Monk', 'THAT DAMN DUCK!']
        ]
      },
      {
        image: 'chapter-5/03-resonance.webp',
        dialogue: [
          ['Koharu', 'We’re taking this straight back. And you’re going to apologize. I don’t care how many quacks it takes.'],
          ['Narrator', 'As Koharu untied the last knot, a thread of golden light curled around her wrist.'],
          ['Koharu', 'Look at your sword!'],
          ['Narrator', 'The blossoms on Yuzuyu’s scabbard lit up one by one. Inside the jar, tiny white petals turned slowly in the honey.'],
          ['Koharu', 'You knew this would happen, didn’t you?'],
          ['Haruto', 'Quack!'],
          ['Narrator', 'He hopped down from the veranda and headed for the old forest path. Every few steps, he turned to make sure you were following.']
        ]
      },
      {
        image: 'chapter-5/04-divine-honey.webp',
        dialogue: [
          ['Narrator', 'The last of the water had vanished. Haruto led you past the old shoreline to a crack in the middle of the dry lakebed.'],
          ['Narrator', 'He tapped the earth with his bill, then pointed at the jar and the sword.'],
          ['Koharu', 'You want me to pour it on the blade?'],
          ['Haruto', 'Quack! Quack!'],
          ['Koharu', 'You’re surprisingly demanding for someone who just committed a crime.'],
          ['Narrator', 'You drew the sacred blade and held it steady. Koharu tilted the jar. A golden ribbon of honey spilled onto the steel.'],
          ['Narrator', 'The last drop slipped into the engraving. Light ran from the flower on the guard all the way to the tip.'],
          ['Koharu', 'There! Where he’s pecking! Strike the ground!']
        ]
      },
      {
        image: 'chapter-5/05-spring.webp',
        dialogue: [
          ['Narrator', 'You took the hilt in both hands and drove the blade into the cracked earth.'],
          ['Narrator', 'For a moment, nothing happened.'],
          ['Koharu', 'Perhaps we should have asked Yuzuyu first…'],
          ['Narrator', 'A deep rumble rolled beneath your feet. Haruto spread his wings.'],
          ['Haruto', 'QUA—'],
          ['Narrator', 'A column of water burst from the ground, lifting Haruto clean into the air. The first wave knocked you and Koharu off your feet.'],
          ['Narrator', 'Water raced through the cracks. The shoreline crept back toward the willow trees.'],
          ['Koharu', 'We did it! Haruto, look! The lake is filling up!'],
          ['Koharu', 'Haruto…?']
        ]
      },
      {
        image: 'chapter-5/06-human.webp',
        dialogue: [
          ['Narrator', 'Where the little white duck had landed, a young man sat in the shallows. A familiar red scarf hung loosely around his neck.'],
          ['Narrator', 'He opened his hands and watched the spring water run between his fingers. Then he closed them and did it again.'],
          ['Haruto', 'My hands…'],
          ['Haruto', 'That was my voice.'],
          ['Koharu', 'H-Haruto?!'],
          ['Narrator', 'A single white feather touched the water and dissolved into golden light. The waters of the sacred spring had finally broken his curse.'],
          ['Haruto', 'She remembered… Lady Yuzuyu remembered her promise.'],
          ['Koharu', 'Grandmother wanted so badly to see you like this. She asked me to help you, right there on the last page of her diary.'],
          ['Haruto', 'She used to say she’d know me anywhere. Even with feathers.'],
          ['Koharu', 'You idiot… Now you’ve got me crying too.'],
          ['Haruto', 'You look so much like her when she was young.'],
          ['Haruto', 'You even have the same terrible temper.'],
          ['Koharu', 'EXCUSE ME?!']
        ]
      },
      {
        image: 'chapter-5/07-quack.webp',
        dialogue: [
          ['Haruto', 'Koharu, there’s something I’ve wanted to say to you for a very long time.'],
          ['Koharu', 'Go on.'],
          ['Haruto', 'I’m terribly sorry about the towel.'],
          ['Koharu', '…'],
          ['Haruto', 'Quack?'],
          ['Koharu', 'YOU CAN SPEAK NOW! DON’T YOU DARE QUACK AT ME!'],
          ['Narrator', 'Koharu sent a splash of water straight into his face. This time, the sound that came back across the lake was laughter.']
        ]
      }
    ]
  };


  function getChapter(chapterNumber) {
    return chapters[chapterNumber] || null;
  }

  function getCurrentFrame() {

    if (!currentChapter) return null;

    const scene =
      currentChapter.scenes[sceneIndex];

    const dialogue =
      scene.dialogue[dialogueIndex];

    const isLast =
      sceneIndex === currentChapter.scenes.length - 1 &&
      dialogueIndex === scene.dialogue.length - 1;

    return {

      title: currentChapter.title,

    image: (currentChapter.assetPath ?? ASSET_PATH) + scene.image,

      speaker: dialogue[0],

      text: dialogue[1],

      scene: sceneIndex + 1,

      totalScenes: currentChapter.scenes.length,

      isLast

    };
  }

function start(chapterNumber = 1, callback = null) {

  const chapter =
    chapterNumber &&
    typeof chapterNumber === 'object'
      ? chapterNumber
      : getChapter(chapterNumber);

    if (!chapter) return null;

    currentChapter = chapter;
    sceneIndex = 0;
    dialogueIndex = 0;
    onComplete = callback;

    return getCurrentFrame();
  }

  function finish() {

    if (!currentChapter) return;

    const completedChapter = currentChapter;
    const callback = onComplete;

    currentChapter = null;
    sceneIndex = 0;
    dialogueIndex = 0;
    onComplete = null;

    if (typeof callback === 'function') {
      callback(completedChapter);
    }
  }

  function next() {

    if (!currentChapter) return null;

    const scene =
      currentChapter.scenes[sceneIndex];

    dialogueIndex++;

    if (dialogueIndex >= scene.dialogue.length) {

      dialogueIndex = 0;
      sceneIndex++;

      if (sceneIndex >= currentChapter.scenes.length) {

        finish();

        return null;
      }
    }

    return getCurrentFrame();
  }

  function skip() {
    finish();
  }

  function isActive() {
    return currentChapter !== null;
  }

  return {

    getChapter,
    getCurrentFrame,
    start,
    next,
    skip,
    isActive

  };

})();
// =====================================
// VISUAL NOVEL INTERFACE CONTROLLER
// =====================================

const YuzuDuckStoryUI = (() => {

  const dialog = document.getElementById('duckStoryDialog');
  const title = document.getElementById('duckStoryTitle');
  const scene = document.getElementById('duckStoryScene');
  const image = document.getElementById('duckStoryImage');
  const speaker = document.getElementById('duckStorySpeaker');
  const text = document.getElementById('duckStoryText');
  const nextButton = document.getElementById('duckStoryNext');
  const skipButton = document.getElementById('duckStorySkip');

  let previousImage = '';

  function render(frame) {

    if (!frame) return;

    title.textContent = frame.title;

    scene.textContent =
      `Scene ${frame.scene} / ${frame.totalScenes}`;

    speaker.textContent = frame.speaker;

    text.textContent = frame.text;

    if (previousImage !== frame.image) {

      image.classList.remove('scene-transition');

      image.src = frame.image;

      image.alt =
        `${frame.title} — Scene ${frame.scene}`;

      void image.offsetWidth;

      image.classList.add('scene-transition');

      previousImage = frame.image;
    }

    nextButton.textContent =
      frame.isLast ? 'Finish ✓' : 'Next ▸';
  }

  function open(chapterNumber = 1, callback = null) {

    if (!dialog || dialog.open) return false;

    previousImage = '';

    const frame = YuzuDuckStory.start(
      chapterNumber,
      () => {

        dialog.close();

        previousImage = '';

        if (typeof callback === 'function') {
          callback();
        }
      }
    );

    if (!frame) return false;

    render(frame);

    dialog.showModal();

    return true;
  }

  function advance() {

    const frame = YuzuDuckStory.next();

    if (frame) {
      render(frame);
    }
  }

  function skip() {

    const confirmed = window.confirm(
      'Skip this chapter?'
    );

    if (confirmed) {
      YuzuDuckStory.skip();
    }
  }

  nextButton?.addEventListener('click', advance);

  skipButton?.addEventListener('click', skip);

  dialog?.addEventListener('cancel', event => {

    event.preventDefault();

    skip();
  });

  return {
    open
  };

})();
