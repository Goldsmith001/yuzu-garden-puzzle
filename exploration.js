// Real-time Sacred Dungeon exploration

const YuzuExploration = (() => {

  const JOURNAL_KEY = 'yuzuyuGardenJournal';

  const dungeonTimes = {
    1: 30,
    2: 60,
    3: 90,
    4: 120,
    5: 150,
    6: 5,
    7: 0,
    8: 0,
    9: 0
  };

  const CHECKPOINT_TIME = 5 * 60 * 1000;
  const RABBIT_CHANCE = 0.05;
  // One Fallen Adventurer bonus roll per completed search.
  const fallenAdventurerChances = { 1: 0.01, 2: 0.02, 3: 0.03, 4: 0.04, 5: 0.05, 6: 0.06, 7: 0.07, 8: 0.08, 9: 0.09 };

  function normalizeFallenWeapon(grade) {
    return typeof grade === 'string' && Object.hasOwn(YuzuItems.grades, grade)
      ? grade
      : null;
  }
  const crystalRewards = {
  1: 50,
  2: 100,
  3: 200,
  4: 350,
  5: 500,
  6: 600,
  7: 750,
  8: 1000,
  9: 1250
};

  function getTotalTime(dungeon = 1) {
    if (!Object.hasOwn(dungeonTimes, dungeon)) {
      throw new Error('Unknown dungeon.');
    }

    return dungeonTimes[dungeon] * 60 * 1000;
  }

  function getStateKey(dungeon) {
    return dungeon === 1
      ? 'exploration'
      : `dungeon${dungeon}Exploration`;
  }

  function getGateKey(dungeon) {
    return dungeon === 1
      ? 'dungeonGateUnlocked'
      : `dungeon${dungeon}GateUnlocked`;
  }
  function isGateUnlocked(journal, dungeon) {
    return dungeon >= 7 && dungeon <= 9
      ? isBossDefeated(journal, dungeon)
      : journal[getGateKey(dungeon)] === true;
  }
function isBossDefeated(journal, dungeon) {

  switch (dungeon) {
    case 1:
      return journal.bossHP === 0;
    case 2:
      return journal.shigureHP === 0;
    case 3:
      return journal.kagariHP === 0;
    case 4:
      return journal.rottenOneHP === 0 && journal.rottenOneVictorySeen === true;
    case 5:
      return journal.evilYuzuyuHP === 0 && journal.evilYuzuyuVictorySeen === true;
    case 6: case 7: case 8: case 9:
      return journal.finaleBosses?.[dungeon]?.hp === 0 &&
        journal.finaleBosses[dungeon].victorySeen === true;
    default:
      return false;
  }

}
function normalizeSearchReward(saved) {

  if (!saved) return null;

  const crystals = Number.isSafeInteger(saved.crystals)
    ? Math.max(0, saved.crystals)
    : 0;

  const mushrooms =
    YuzuItems.normalizeMushrooms(saved.mushrooms);

  const mirrorFound = saved.mirrorFound === true;
  const lastWillFound = saved.lastWillFound === true;
  const blackPearlFound = saved.blackPearlFound === true;
  const fallenWeapon = normalizeFallenWeapon(saved.fallenWeapon);
  const fallenBow = normalizeFallenWeapon(saved.fallenBow);
  const rangedLoot = YuzuRanged.normalizeLoot(saved.rangedLoot);
  const seals = YuzuGuardianSeals.normalize(saved.seals);

const sealTotal = Object.values(seals)
  .reduce((sum, count) => sum + count, 0);

  const mushroomTotal = Object.values(mushrooms)
    .reduce((sum, count) => sum + count, 0);
if (
  crystals === 0 &&
  mushroomTotal === 0 &&
  sealTotal === 0 &&
  !mirrorFound &&
  !blackPearlFound &&
  !lastWillFound &&
  !fallenWeapon && !fallenBow && !YuzuRanged.lootRows(rangedLoot).length
) {
  return null;
}
return {
  crystals,
  mushrooms,
  seals,
  mirrorFound,
  blackPearlFound,
  lastWillFound,
  fallenWeapon, fallenBow, rangedLoot,
  fallenScene: fallenWeapon ? (saved.fallenScene === 2 ? 2 : 1) : null
};
}
  function normalizeSearch(saved) {

  if (!saved) return null;

  if (
    !Number.isSafeInteger(saved.startedAt) ||
    !Number.isSafeInteger(saved.endsAt) ||
    saved.startedAt <= 0 ||
    saved.endsAt <= saved.startedAt ||
    saved.endsAt - saved.startedAt > 30 * 60 * 1000 ||
    !YuzuItems.lightSources[saved.activeLight]
  ) {
    return null;
  }

  return {
    startedAt: saved.startedAt,
    endsAt: saved.endsAt,
    activeLight: saved.activeLight,
    mushroomsEarned:
  YuzuItems.normalizeMushrooms(saved.mushroomsEarned),
    sealsEarned:
  YuzuGuardianSeals.normalize(saved.sealsEarned),

mirrorFound: saved.mirrorFound === true,
    blackPearlFound: saved.blackPearlFound === true,
    lastWillFound: saved.lastWillFound === true,
    fallenWeapon: normalizeFallenWeapon(saved.fallenWeapon),
    fallenBow: normalizeFallenWeapon(saved.fallenBow),
    rangedLoot: YuzuRanged.normalizeLoot(saved.rangedLoot),
    fallenScene: normalizeFallenWeapon(saved.fallenWeapon) ? (saved.fallenScene === 2 ? 2 : 1) : null,
    crystalsEarned:
  Number.isSafeInteger(saved.crystalsEarned)
    ? Math.max(0, saved.crystalsEarned)
    : 0,

    checkedCheckpoints:
      Number.isSafeInteger(saved.checkedCheckpoints)
        ? Math.max(
            0,
            Math.min(
              Math.floor(
                (saved.endsAt - saved.startedAt) /
                CHECKPOINT_TIME
              ),
              saved.checkedCheckpoints
            )
          )
        : 0
  };
}
  
  function normalize(saved = {}, dungeon = 1) {
    saved = saved || {};

    const totalTime = getTotalTime(dungeon);
    const remaining = saved.remainingMs;

    const state = {
      remainingMs:
        Number.isSafeInteger(remaining) && remaining >= 0
          ? Math.min(totalTime, remaining)
          : totalTime,

      startedAt: 0,
      endsAt: 0,
      activeLight: '',

      checkedCheckpoints:
        Number.isSafeInteger(saved.checkedCheckpoints) &&
        saved.checkedCheckpoints >= 0
          ? Math.min(
              totalTime / CHECKPOINT_TIME,
              saved.checkedCheckpoints
            )
          : 0,
rabbitPending:
  dungeon === 1 && saved.rabbitPending === true,
search: normalizeSearch(saved.search),
     searchReward: normalizeSearchReward(saved.searchReward),

searchIntroSeen: saved.searchIntroSeen === true,
crystalIntroSeen: saved.crystalIntroSeen === true
    };

    if (
      Number.isSafeInteger(saved.startedAt) &&
      Number.isSafeInteger(saved.endsAt) &&
      saved.startedAt > 0 &&
      saved.endsAt > saved.startedAt &&
      saved.endsAt - saved.startedAt <= state.remainingMs &&
      YuzuItems.lightSources[saved.activeLight]
    ) {
      state.startedAt = saved.startedAt;
      state.endsAt = saved.endsAt;
      state.activeLight = saved.activeLight;
    }

    return state;
  }

  function readJournal() {
    return JSON.parse(
      localStorage.getItem(JOURNAL_KEY)
    ) || {};
  }

  function saveJournal(journal) {
    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(journal)
    );
  }

  // Settle exploration progress and offline timers
  function finishSearch(state) {

  const search = state.search;

  if (!search) return;

    const reward = normalizeSearchReward({
  crystals: search.crystalsEarned,
  mushrooms: search.mushroomsEarned,
  seals: search.sealsEarned,
  mirrorFound: search.mirrorFound,
  blackPearlFound: search.blackPearlFound,
  lastWillFound: search.lastWillFound,
  fallenWeapon: search.fallenWeapon,
  fallenBow: search.fallenBow,
  rangedLoot: search.rangedLoot,
  fallenScene: search.fallenScene
});

  if (reward) {
    state.searchReward = reward;
  }

  state.search = null;
}
function settleSearch(state, journal, now, dungeon = 1) {

  const search = state.search;

  if (!search) return false;

 if (state.rabbitPending && !journal.rabbitRescued) {
  finishSearch(state);
  return true;
}
  let changed = false;

  const elapsed = Math.max(
    0,
    Math.min(now, search.endsAt) - search.startedAt
  );

  const checkpoints = Math.floor(
    elapsed / CHECKPOINT_TIME
  );

  while (search.checkedCheckpoints < checkpoints) {

    search.checkedCheckpoints++;
    changed = true;
 // Discover consumable Sacred Guardian Seals

if (
  isBossDefeated(journal, dungeon) &&
  YuzuGuardianSeals.roll(dungeon)
) {
  if (YuzuGuardianSeals.add(journal, dungeon)) {

    search.sealsEarned =
      YuzuGuardianSeals.normalize(search.sealsEarned);

    search.sealsEarned[dungeon]++;

  }
}
// Discover the Fragment of the Sacred Mirror

if (
  !journal.sacredMirrorFragment &&
  Math.random() < 0.01
) {
  journal.sacredMirrorFragment = true;
  search.mirrorFound = true;
}
    // Pearls remain available after the debt is settled. Hold at most one.
    const pearl = journal.devilShop?.blackPearlQuest;
    if (isBossDefeated(journal,dungeon) && pearl?.started === true &&
        pearl.owned !== true &&
        Math.random() < 0.01) {
      journal.devilShop = {...journal.devilShop,blackPearlQuest:{...pearl,started:true,owned:true,completed:pearl.completed===true}};
      search.blackPearlFound = true;
    }
    // Collect mushrooms during dungeon searches

journal.mushrooms =
  YuzuItems.normalizeMushrooms(journal.mushrooms);

const mushroomAmount =
  Math.max(1, Math.min(9, dungeon));

const raritySize =
  dungeon >= 5 ? 5 :
  dungeon >= 3 ? 4 : 3;

for (let i = 0; i < mushroomAmount; i++) {

  const grade = YuzuItems.rollGrade(raritySize);
if (journal.mushrooms[grade] < 99) {

  journal.mushrooms[grade]++;

  search.mushroomsEarned[grade]++;

}
}
    // A fallen adventurer may leave a weapon. Roll only once per search,
    // at its first completed checkpoint, independently of normal rewards.
    if (
      search.checkedCheckpoints === 1 &&
      !search.fallenWeapon &&
      Math.random() < (fallenAdventurerChances[dungeon] || 0)
    ) {
      if (!Array.isArray(journal.weapons)) journal.weapons = [];

      if (journal.weapons.length < YuzuItems.inventoryCaps.weapons) {
        const grade = YuzuItems.rollGrade(Math.min(5, dungeon + 2));
        journal.weapons.push({
          grade,
          uses: YuzuItems.grades[grade].uses
        });
        search.fallenWeapon = grade;
        search.fallenScene = Math.random() < 0.5 ? 1 : 2;
      }
    }

    // Independent Fallen Archer discovery on the first checkpoint only.
    // Existing sword discovery remains untouched; if a sword was found,
    // show its own CG and leave the archer for a later search.
    if(search.checkedCheckpoints===1 && !search.fallenWeapon && !search.fallenBow &&
       Math.random() < (fallenAdventurerChances[dungeon] || 0)*0.25){
      const grade=YuzuItems.rollGrade(Math.min(5,dungeon+2));
      if(YuzuRanged.addBow(journal,grade))search.fallenBow=grade;
    }
    // Bonus ammunition per completed checkpoint, with the usual rarity scaling.
    for(const [type,rate] of [['arrows',0.10],['shurikens',0.05]]){
      const drop=YuzuRanged.roll(journal,type,rate,raritySize);
      if(drop?.count)search.rangedLoot[type][drop.grade]+=drop.count;
    }
    // One account-wide story discovery, independent of all existing drops.
    if (search.checkedCheckpoints === 1 && journal.dojoTraining?.knightSeen === true &&
        journal.lastWillSeen !== true && !validLastWillDungeon(journal.lastWillDungeon) &&
        Math.random() < 0.01) {
      journal.lastWillDungeon = dungeon;
      search.lastWillFound = true;
    }
    // Collect crystals with the rabbit's help

    if (journal.rabbitRescued) {

      const reward = crystalRewards[dungeon] || 0;

      const current =
        Number.isSafeInteger(journal.sacredCrystals) &&
        journal.sacredCrystals >= 0
          ? journal.sacredCrystals
          : 0;

      journal.sacredCrystals = Math.min(
        Number.MAX_SAFE_INTEGER,
        current + reward
      );
      search.crystalsEarned +=
  journal.sacredCrystals - current;

    } else if (
      dungeon === 1 &&
      Math.random() < RABBIT_CHANCE
    ) {

      // Discover the rabbit

      state.rabbitPending = true;
finishSearch(state);

      return true;
    }
  }

  // Search completed

if (now >= search.endsAt) {

  finishSearch(state);

  changed = true;
}

 return changed;
}

function settle(journal, now, dungeon = 1) {

    const stateKey = getStateKey(dungeon);
    const totalTime = getTotalTime(dungeon);

    const state = normalize(
      journal[stateKey],
      dungeon
    );

    let changed = false;

    // Finish expired light sources

    if (state.endsAt && now >= state.endsAt) {

      const duration =
        state.endsAt - state.startedAt;

      state.remainingMs = Math.max(
        0,
        state.remainingMs - duration
      );

      state.startedAt = 0;
      state.endsAt = 0;
      state.activeLight = '';

      changed = true;
    }

    const elapsed = state.endsAt > now
      ? Math.max(0, now - state.startedAt)
      : 0;

    const explored = totalTime -
      Math.max(0, state.remainingMs - elapsed);

    const checkpoints = Math.floor(
      explored / CHECKPOINT_TIME
    );

    // Process completed checkpoints

    while (state.checkedCheckpoints < checkpoints) {

      state.checkedCheckpoints++;

      // Rabbit encounter — Dungeon I only

      if (
        dungeon === 1 &&
        !journal.rabbitRescued &&
        !state.rabbitPending &&
        Math.random() < RABBIT_CHANCE
      ) {
        state.rabbitPending = true;
      }

      changed = true;
    }

    if (journal.rabbitRescued && state.rabbitPending) {
      state.rabbitPending = false;
      changed = true;
    }

    // Process dungeon searches

if (isBossDefeated(journal, dungeon)) {

  if (settleSearch(state, journal, now, dungeon)) {
    changed = true;
  }

}
    if (changed) {
      journal[stateKey] = state;
      saveJournal(journal);
    }

    return state;
  }

  // Calculate exploration progress

  function validLastWillDungeon(n) { return Number.isInteger(n) && n >= 1 && n <= 9; }
  function pendingLastWill(journal, state, dungeon) {
    return journal.lastWillDungeon === dungeon && journal.lastWillSeen !== true &&
      !state.search && !state.searchReward && !state.rabbitPending &&
      isGateUnlocked(journal,dungeon) && isBossDefeated(journal,dungeon) && state.remainingMs === 0;
  }
  let openingLastWill = false;
  function openLastWill(status) {
    if (!status?.lastWillPending || document.querySelector('dialog[open]')) return false;
    if (!openingLastWill) {
      openingLastWill = true;
      window.location.replace('last-will.html');
    }
    return true;
  }
  function getStatus(dungeon = 1) {

    const journal = readJournal();
    const now = Date.now();
    const totalTime = getTotalTime(dungeon);

    const state = settle(journal, now, dungeon);

    const active = state.endsAt > now;

    const elapsed = active
      ? Math.max(0, now - state.startedAt)
      : 0;

    const remaining = Math.max(
      0,
      state.remainingMs - elapsed
    );

  return {
  dungeon,
  remainingMs: remaining,
  active,
  activeLight: state.activeLight,

  // Dungeon search information
    searchReward: state.searchReward,
    lastWillPending: pendingLastWill(journal,state,dungeon),

sacredCrystals:
  Number.isSafeInteger(journal.sacredCrystals)
    ? Math.max(0, journal.sacredCrystals)
    : 0,
    searchIntroSeen: state.searchIntroSeen,
    crystalIntroSeen: state.crystalIntroSeen,
rabbitRescued: journal.rabbitRescued === true,
searchAvailable:
  isBossDefeated(journal, dungeon) &&
  isGateUnlocked(journal, dungeon) &&
  remaining === 0 &&
  !state.rabbitPending,

searchActive:
  state.search !== null &&
  state.search.endsAt > now,

searchRemainingMs:
  state.search
    ? Math.max(0, state.search.endsAt - now)
    : 0,

searchLight:
  state.search?.activeLight || '',
    lightRemainingMs:
  active
    ? state.endsAt - now
    : 0,

      percentage:
        totalTime === 0 ? 100 : (1 - remaining / totalTime) * 100,

      complete: remaining === 0,

      rabbitPending:
        dungeon === 1 &&
        state.rabbitPending &&
        !journal.rabbitRescued
    };
  }

  // Consume a light source and explore
function finishSearchIntro(dungeon = 1) {

  const journal = readJournal();

 if (
  !isBossDefeated(journal, dungeon) ||
  !isGateUnlocked(journal, dungeon)
) {
  return false;
}
  const state = settle(journal, Date.now(), dungeon);

  if (state.remainingMs > 0) {
    return false;
  }

  state.searchIntroSeen = true;

  journal[getStateKey(dungeon)] = state;

  saveJournal(journal);

  return true;
}
  function finishCrystalIntro(dungeon = 1) {

  const journal = readJournal();

  if (
    journal.rabbitRescued !== true ||
    !isBossDefeated(journal, dungeon) ||
    !isGateUnlocked(journal, dungeon)
  ) {
    return false;
  }

  const state = settle(journal, Date.now(), dungeon);

  if (state.remainingMs > 0) {
    return false;
  }

  state.crystalIntroSeen = true;
  state.searchIntroSeen = true;

journal[getStateKey(dungeon)] = state;

  saveJournal(journal);

  return true;
}
  function startSearch(lightType, dungeon = 1) {

  const journal = readJournal();
  const now = Date.now();
if (![1, 2, 3, 4, 5, 6, 7, 8, 9].includes(dungeon)) {
  return 'Searching is not available here yet.';
}
  if (!isGateUnlocked(journal, dungeon)) {
    return 'The sacred gate is still locked.';
  }

  const state = settle(journal, now, dungeon);

  if (state.remainingMs > 0) {
    return 'Complete dungeon exploration first.';
  }
if (!isBossDefeated(journal, dungeon)) {
  return 'Defeat the guardian before searching the ruins.';
}
 if (state.rabbitPending) {
    return 'We have already discovered something!';
  }

  if (state.search) {
    return 'A search is already in progress.';
  }
    if (state.searchReward) {
  return 'Collect your previous search notification first.';
}
  if (pendingLastWill(journal,state,dungeon)) return 'Read the Last Will before searching again.';

  const light = YuzuItems.lightSources[lightType];

  if (!light) {
    return 'Unknown light source.';
  }

  const count = journal.lights?.[lightType];

  if (!Number.isSafeInteger(count) || count < 1) {
    return 'You do not have this light source.';
  }

  // Consume the selected light

  journal.lights[lightType]--;

  // Start the search timer
state.search = {
  startedAt: now,
  endsAt: now + light.minutes * 60 * 1000,
  activeLight: lightType,
checkedCheckpoints: 0,
crystalsEarned: 0,
mushroomsEarned: YuzuItems.normalizeMushrooms(),
  sealsEarned: YuzuGuardianSeals.normalize(),
mirrorFound: false,
blackPearlFound: false,
lastWillFound: false,
fallenWeapon: null,
fallenBow: null,
rangedLoot: YuzuRanged.normalizeLoot(),
fallenScene: null
};

  journal[getStateKey(dungeon)] = state;

  saveJournal(journal);

  return null;
}

  function start(lightType, dungeon = 1) {

    const journal = readJournal();
    const now = Date.now();

    getTotalTime(dungeon);
    if (dungeon >= 7) return 'No exploration is required here.';

    if (!isGateUnlocked(journal, dungeon)) {
      return 'The sacred gate is still locked.';
    }

    // Dungeon II requires Sacred Tree Lv.2

    if (
      dungeon === 2 &&
      (
        typeof YuzuTree === 'undefined' ||
        YuzuTree.getProgress().level < 2
      )
    ) {
      return 'The Sacred Yuzu Tree must awaken first.';
    }

    const state = settle(journal, now, dungeon);
    const light = YuzuItems.lightSources[lightType];

    if (!light) {
      return 'Unknown light source.';
    }

    if (state.remainingMs === 0) {
      return 'Exploration is already complete.';
    }

    if (state.endsAt > now) {
      return 'Your current light is still burning.';
    }

    const count = journal.lights?.[lightType];

    if (!Number.isSafeInteger(count) || count < 1) {
      return 'You do not have this light source.';
    }

    const duration = Math.min(
      state.remainingMs,
      light.minutes * 60 * 1000
    );

    journal.lights[lightType]--;

    state.startedAt = now;
    state.endsAt = now + duration;
    state.activeLight = lightType;

    journal[getStateKey(dungeon)] = state;

    saveJournal(journal);

    return null;
  }
function dismissSearchReward(dungeon = 1) {

  const journal = readJournal();

  const state = settle(
    journal,
    Date.now(),
    dungeon
  );

  if (!state.searchReward) return false;

  state.searchReward = null;

  journal[getStateKey(dungeon)] = state;

  saveJournal(journal);

  return true;
}

return {
  normalize,
  getTotalTime,
  getStatus,
  start,
  startSearch,
  finishSearchIntro,
  finishCrystalIntro,
  dismissSearchReward,
  openLastWill
};
})();
(() => {
  'use strict';
  if (typeof YuzuExploration === 'undefined' || YuzuExploration.searchBarInstalled) return;
  YuzuExploration.searchBarInstalled = true;
  const original = YuzuExploration.getStatus;
  let previous = null;
  function restore() {
    if (!previous) return;
    const {track, fill, panel, label, old} = previous;
    if (old.wrapper) old.wrapper.hidden = old.wrapperHidden;
    label.remove();
    track.style.position = old.position;
    track.style.height = old.height;
    fill.style.background = old.background;
    fill.style.transition = old.transition;
    panel.style.display = old.display;
    if (old.aria === null) track.removeAttribute('aria-label');
    else track.setAttribute('aria-label', old.aria);
    track.removeAttribute('aria-valuetext');
    previous = null;
  }
  function render(s) {
    const fill = document.getElementById('explorationFill');
    const panel = document.querySelector('#dungeonSearchPanel, #dungeon4SearchPanel, .endgame-search-panel');
    if (!fill || !panel) return;
    const track = fill.parentElement;
    if (!s.searchActive) {
      if (previous) {
        restore();
        fill.style.width = `${s.percentage}%`;
        track.setAttribute('aria-valuenow', String(Math.floor(s.percentage)));
      }
      return;
    }
    const duration = Number(YuzuItems.lightSources[s.searchLight]?.minutes) * 60000;
    if (!(duration > 0)) return;
    const percent = Math.max(0, Math.min(100, 100 * (1 - s.searchRemainingMs / duration)));
    const seconds = Math.ceil(Math.max(0, s.searchRemainingMs) / 1000);
    const time = String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
    if (!previous || previous.track !== track) {
      restore();
      const label = document.createElement('span');
      label.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center;color:#fff;font:bold 13px/1 Arial,sans-serif;text-shadow:0 1px 3px #000,0 0 3px #000;pointer-events:none;z-index:1;';
      label.setAttribute('aria-hidden', 'true');
      previous = {track, fill, panel, label, old:{position:track.style.position,height:track.style.height,background:fill.style.background,transition:fill.style.transition,display:panel.style.display,aria:track.getAttribute('aria-label')}};
      track.appendChild(label);
      previous.old.wrapper = document.getElementById("finaleExplorationTrack");
      previous.old.wrapperHidden = previous.old.wrapper?.hidden;
    }
    if (previous.old.wrapper) previous.old.wrapper.hidden = false;
    track.hidden = false;
    track.style.position = 'relative';
    track.style.height = '24px';
    fill.style.background = 'linear-gradient(#8bce63,#347b32)';
    // Existing renderer sets the gold exploration width on every tick; avoid animating from that intermediate value.
    fill.style.transition = 'none';
    fill.style.width = percent + '%';
    previous.label.textContent = time;
    track.setAttribute('aria-label', 'Dungeon search');
    track.setAttribute('aria-valuenow', String(Math.floor(percent)));
    track.setAttribute('aria-valuetext', time + ' remaining');
    panel.style.display = 'none';
  }
  YuzuExploration.getStatus = function (...args) {
    const status = original.apply(this, args);
    // Run after the existing synchronous dungeon UI has rendered.
    queueMicrotask(() => render(status));
    return status;
  };
})();
// Append after the existing green search bar patch in exploration.js.
(() => {
  'use strict';
  const scene = document.getElementById('dungeonScene');
  const layout = scene?.querySelector('.dungeon-dialogue');
  if (!layout || layout.classList.contains('yg-clean-entrance') ||
      typeof YuzuExploration === 'undefined') return;

  // Keep the speaker and dialogue together; do not move or replace any buttons.
  const text = layout.querySelector('#dungeonDialogue');
  const speaker = Array.from(layout.children).find(el => el.tagName === 'H3');
  if (!text || !speaker) return;
  const box = document.createElement('div');
  box.className = 'yg-dialogue-box';
  speaker.before(box);
  box.append(speaker, text);
  layout.classList.add('yg-clean-entrance');

  const style = document.createElement('style');
  style.textContent = `
#dungeonScene .yg-clean-entrance {
  display:flex; flex-wrap:wrap; align-items:center; justify-content:center;
  gap:clamp(5px, 0.7vw, 11px); left:5%; width:90%; bottom:3%;
  padding:0; border:0; border-radius:0; box-shadow:none; background:none;
  max-height:72%; overflow-y:auto; text-align:center;
}
#dungeonScene .yg-dialogue-box {
  flex:0 0 100%; padding:clamp(8px,1.2vw,18px) clamp(12px,1.5vw,24px);
  text-align:left; background:rgba(25,20,17,.88);
  border:1px solid #80634d; border-radius:10px; color:#fff6df;
}
#dungeonScene .yg-dialogue-box #dungeonDialogue { margin:0; }
#dungeonScene .yg-dialogue-box h3 { margin:0 0 5px; }
#dungeonScene .yg-clean-entrance #explorationPanel:not([hidden]),
#dungeonScene .yg-clean-entrance #dungeonSearchPanel:not([hidden]),
#dungeonScene .yg-clean-entrance #dungeon4SearchPanel:not([hidden]),
#dungeonScene .yg-clean-entrance .endgame-search-panel:not([hidden]),
#dungeonScene .yg-clean-entrance .dungeon-controls {
  display:contents; padding:0; margin:0; background:none; border:0; box-shadow:none;
}
#dungeonScene .yg-clean-entrance [hidden],
#dungeonScene .yg-clean-entrance [data-yg-quiet] { display:none !important; }
#dungeonScene .yg-clean-entrance #explorationPanel > h3 { display:none; }
#dungeonScene .yg-clean-entrance.yg-exploration-complete:not(.yg-search-active) .exploration-track { display:none; }
#dungeonScene .yg-clean-entrance .exploration-track {
  flex:0 0 min(100%, 620px); margin:0 max(0px,calc((100% - 620px)/2)); height:22px; order:1;
}
#dungeonScene .yg-clean-entrance :is(#explorationRemaining,#lightRemaining,#dungeonSearchText,#dungeon4SearchText,.endgame-search-panel > p) {
  flex:0 0 100%; order:2; margin:0; color:#fff6df;
  font-size:clamp(12px,1.1vw,17px); text-shadow:0 1px 3px #000,0 1px 6px #000;
}
#dungeonScene .yg-clean-entrance :is(#explorationLights,.endgame-search-lights) {
  flex:0 0 min(100%, 720px); margin-inline:max(0px,calc((100% - 720px)/2)); order:3; gap:5px; justify-content:center;
}
#dungeonScene .yg-clean-entrance :is(#returnToGarden,#unlockGate,#enterBattle,#openDungeonSearch,#dungeon4SearchButton,.endgame-search-panel > button,#meetRabbit,#dungeon4Replay,#dungeon5Replay,#finaleReplay,#finaleVictoryReplay) {
  order:4; margin:0; min-height:40px; padding:9px 18px; border:1px solid #e8c78c;
  border-radius:8px; background:linear-gradient(#80634d,#4e3728); color:#fff6df;
  font:bold clamp(12px,1.05vw,16px)/1.2 Georgia,serif; cursor:pointer;
  box-shadow:0 2px 6px #0008;
}
#dungeonScene .yg-clean-entrance :is(#enterBattle,#openDungeonSearch,#dungeon4SearchButton,.endgame-search-panel > button,#unlockGate) {
  order:5; background:linear-gradient(#ffe8af,#d9a25e); color:#382718;
}
#dungeonScene .yg-clean-entrance :is(#dungeon4Replay,#dungeon5Replay,#finaleReplay,#finaleVictoryReplay) {
  order:6; font-size:clamp(11px,0.9vw,14px);
  background:none; border-color:transparent; box-shadow:none; text-decoration:underline; text-shadow:0 1px 5px #000;
}
#dungeonScene .yg-clean-entrance button:disabled { opacity:.55; cursor:default; }
#dungeonScene .yg-clean-entrance button:focus-visible { outline:2px solid #fff; outline-offset:2px; }
@media (max-height:500px),(max-width:600px) {
  #dungeonScene .yg-clean-entrance { gap:5px; max-height:76%; }
  #dungeonScene .yg-dialogue-box { padding:7px 10px; }
  #dungeonScene .yg-clean-entrance :is(#returnToGarden,#unlockGate,#enterBattle,#openDungeonSearch,#dungeon4SearchButton,.endgame-search-panel > button,#meetRabbit,#dungeon4Replay,#dungeon5Replay,#finaleReplay,#finaleVictoryReplay) {
    min-height:34px; padding:6px 11px; font-size:12px;
  }
}
`;
  document.head.append(style);

  function quiet(el, value) {
    if (el) el.toggleAttribute('data-yg-quiet', Boolean(value));
  }

  function tidy() {
    const unlock = document.getElementById('unlockGate');
    quiet(unlock, unlock?.disabled && /^Gate Unlocked$/i.test(unlock.textContent.trim()));
    const enter = document.getElementById('enterBattle');
    // Keep the real Return to Garden button, not its duplicate on finale IX.
    quiet(enter, /^Return to Garden$/i.test(enter?.textContent.trim() || ''));

    const remaining = document.getElementById('explorationRemaining');
    quiet(remaining, !remaining?.textContent.trim() || /^Exploration Complete!?$/i.test(remaining?.textContent.trim() || ''));
    const light = document.getElementById('lightRemaining');
    quiet(light, !light?.textContent.trim() || /^(The final (chamber|sanctuary) has been discovered\.|The Rotten One has been defeated\.|Sacred Bubble obtained — the final chamber is accessible\.|Divinity restored — The next dungeon awaits\.|The Fallen Divinity awaits\.|Main story complete\.|Next dungeon available\.|Ready for battle\.|Encounter discovered\.)$/i.test(light?.textContent.trim() || ''));

    for (const msg of layout.querySelectorAll('#dungeonSearchText,#dungeon4SearchText,.endgame-search-panel > p')) {
      const t = msg.textContent.trim();
      quiet(msg, !t || /^(There may still be forgotten treasures hidden within these ruins\.|Search for (mushrooms and forgotten treasures\.|[\d,]+ Sacred Crystals and .+ per checkpoint\.)|Searching the ruins: .+)$/i.test(t)
        && (!t.startsWith('Searching') || layout.classList.contains('yg-search-active') && YuzuExploration.searchBarInstalled));
    }
  }

  // This wrapper runs after the earlier green-bar patch and the dungeon UI.
  const original = YuzuExploration.getStatus;
  YuzuExploration.getStatus = function (...args) {
    const status = original.apply(this, args);
    queueMicrotask(() => {
      const current = Number(document.body.dataset.dungeon) ||
        Number(new URLSearchParams(location.search).get('boss'));
      if (current && status.dungeon && current !== status.dungeon) return;
      layout.classList.toggle('yg-exploration-complete', Boolean(status.complete));
      layout.classList.toggle('yg-search-active', Boolean(status.searchActive));
      tidy();
    });
    return status;
  };
  // Entrances VII–IX may not call getStatus until after victory; still tidy their buttons.
  const observer = new MutationObserver(tidy);
  observer.observe(layout, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['disabled','hidden']});
  tidy();
})();
// Continue through Dungeons I–V, using the existing unlock rules.
(() => {
  'use strict';
  const n = Number(document.body?.dataset.dungeon);
  const scene = document.getElementById('dungeonScene');
  const back = document.getElementById('returnToGarden');
  if (!scene || !back || n < 1 || n > 5 || !Number.isInteger(n) ||
      document.getElementById('continueNextDungeon')) return;

  const rules = {
    1: {hp:'bossHP', seen:'bossVictorySeen', reward:'gakuroReward', level:2, roman:'II', path:'dungeon2.html'},
    2: {hp:'shigureHP', seen:'shigureVictorySeen', reward:'shigureReward', level:3, roman:'III', path:'dungeon3.html'},
    3: {hp:'kagariHP', seen:'kagariVictorySeen', reward:'kagariReward', level:4, roman:'IV', path:'dungeon4.html'},
    4: {hp:'rottenOneHP', seen:'rottenOneVictorySeen', level:4, barrier:true, roman:'V', path:'dungeon5.html'},
    5: {hp:'evilYuzuyuHP', seen:'evilYuzuyuVictorySeen', level:4, barrier:true, roman:'VI', path:'finale-dungeon.html?boss=6'}
  };
  const rule = rules[n];
  const button = document.createElement('button');
  button.id = 'continueNextDungeon';
  button.type = 'button';
  button.hidden = true;
  button.disabled = true;
  back.after(button);

  const css = document.createElement('style');
  css.textContent = `
#dungeonScene #continueNextDungeon {
  order:6; margin:0; min-height:40px; padding:9px 18px;
  border:1px solid #e8c78c; border-radius:8px;
  background:linear-gradient(#ffe8af,#d9a25e);color:#382718;
  font:bold clamp(12px,1.05vw,16px)/1.2 Georgia,serif;
  cursor:pointer;box-shadow:0 2px 6px #0008;
}
#dungeonScene #continueNextDungeon[hidden] {display:none;}
#dungeonScene #continueNextDungeon:disabled {opacity:.55;cursor:default;}
#dungeonScene #continueNextDungeon:focus-visible {outline:2px solid #fff;outline-offset:2px;}
@media (max-height:500px),(max-width:600px){
  #dungeonScene #continueNextDungeon {min-height:34px;padding:6px 11px;font-size:12px;}
}
`;
  document.head.append(css);

  function status() {
    try {
      const j = JSON.parse(localStorage.getItem('yuzuyuGardenJournal') || '{}');
      if (!j || typeof j !== 'object' || Array.isArray(j)) return {show:false};
      const show = j[rule.hp] === 0 && j[rule.seen] === true &&
        (!rule.reward || j[rule.reward]?.claimed === true);
      if (!show) return {show:false};
      if (typeof YuzuTree === 'undefined') return {show:true, reason:'Tree progress unavailable'};
      if (YuzuTree.getProgress().level < rule.level) return {show:true, reason:'Tree Lv.' + rule.level + ' required'};
      if (rule.barrier && (j.barrierRestored !== true || j.rottenOneHP !== 0 || j.rottenOneVictorySeen !== true)) {
        return {show:true, reason:'Restore the Sacred Barrier'};
      }
      return {show:true, reason:''};
    } catch (error) {
      console.error('Next dungeon:', error);
      return {show:false};
    }
  }

  function refresh() {
    const s = status();
    button.hidden = !s.show;
    button.disabled = !s.show || !!s.reason;
    button.textContent = s.reason
      ? 'Dungeon ' + rule.roman + ' — ' + s.reason
      : 'Continue to Dungeon ' + rule.roman;
    return s;
  }

  button.addEventListener('click', () => {
    const s = refresh();
    if (s.show && !s.reason) window.location.href = rule.path;
  });
  function init() {
    // Older Dungeon I pages do not load tree.js. Use the same real tree
    // module, not an independent HP/level calculation.
    if (typeof YuzuTree === 'undefined' && ![...document.scripts].some(s => /(?:^|\/)tree\.js(?:[?#].*)?$/.test(s.getAttribute('src') || ''))) {
      const script = document.createElement('script');
      script.src = 'tree.js';
      script.addEventListener('load', refresh, {once:true});
      script.addEventListener('error', refresh, {once:true});
      document.head.append(script);
    }
    refresh();
  }
  window.addEventListener('storage', refresh);
  window.addEventListener('pageshow', refresh);
  window.addEventListener('focus', refresh);
  document.addEventListener('visibilitychange', () => {if (!document.hidden) refresh();});
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();


