
// Sacred Yuzu Garden

const TREE_MAX_HP = 100;
const TREE_HP_KEY = 'yuzuyuTreeHP';

function updateGarden() {
  let treeHP = 0;

  try {
    treeHP = Math.max(
      0,
      Math.min(
        TREE_MAX_HP,
        Number(localStorage.getItem(TREE_HP_KEY)) || 0
      )
    );
  } catch (error) {
    console.error('Could not load tree HP:', error);
  }

  // Update HP bar
  const percentage = (treeHP / TREE_MAX_HP) * 100;

  document.getElementById('gardenHealthFill').style.width =
    `${percentage}%`;

  document.getElementById('gardenHealthText').textContent =
    `${treeHP} / ${TREE_MAX_HP} HP`;

  // Koharu's dialogue
  let dialogue = '';

  if (treeHP === 0) {
    dialogue =
      'Welcome to the Sacred Yuzu Garden. ' +
      'A small spark of life still remains within the sacred wood. ' +
      'Our journey begins here.';
  } else if (treeHP < 25) {
    dialogue =
      'Can you feel it? The sacred wood is slowly responding ' +
      'to your meditation. Every puzzle brings us closer to hope.';
  } else if (treeHP < 50) {
    dialogue =
      'The sacred tree is growing stronger. ' +
      'I can feel its warmth returning. ' +
      'Your efforts are making a difference!';
  } else if (treeHP < 75) {
    dialogue =
      'The garden feels different today. ' +
      'The sacred roots are awakening beneath the earth. ' +
      'Please, keep going!';
  } else if (treeHP < 100) {
    dialogue =
      'We are so close! The sacred tree is almost ready ' +
      'to awaken. Just a little more meditation!';
  } else {
    dialogue =
      'Wonderful! The sacred tree has regained its strength. ' +
      'A new chapter of our journey awaits us.';
  }

  document.getElementById('koharuDialogue').textContent =
    dialogue;
}

// Return to puzzle
document.getElementById('returnToPuzzle')
  .addEventListener('click', () => {

    if (window.parent !== window) {
      window.parent.postMessage(
        { type: 'closeGarden' },
        window.location.origin
      );
    } else {
      window.location.href = 'index.html';
    }

  });

// Refresh garden when saved HP changes
window.addEventListener('storage', updateGarden);

// Refresh garden when opened
window.addEventListener('message', (event) => {
  if (
    event.origin === window.location.origin &&
    event.data?.type === 'refreshGarden'
  ) {
    updateGarden();
  }
});

// Initialize garden
updateGarden();
