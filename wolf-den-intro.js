(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const art = 'assets/wolf-den/';
  const scenes = [
    {image:'rest.webp',title:'In Search of Home',speaker:'Koharu',text:"{playerName}, we've been searching for your old home for quite a while. Let's rest beneath this tree for a moment."},
    {image:'apple.webp',title:'An Unexpected Gift',speaker:'Narrator',text:'As you and Koharu rested beneath the old, leafless tree, an arrow whistled through the air. A red apple pierced by the arrow fell onto your head.'},
    {image:'apple.webp',title:'An Unexpected Gift',speaker:'Koharu',text:"{playerName}! Are you alright? There’s a note tied to the arrow."},
    {image:'letter.webp',title:'The Invitation',speaker:'Mysterious Letter',text:"{playerName}, do you want to save Granny?\n\nCome alone to the Wolf's Den at midnight.\n\n— Robin Hood"},
    {image:'letter.webp',title:'The Invitation',speaker:'Koharu',text:"It says you must go alone, {playerName}. I'll wait here for you."},
    {image:'entrance.webp',title:'The Midnight Hunt',speaker:'Narrator',text:"At midnight, {playerName} arrived at the Wolf's Den alone."}
  ];
  let page = 0, finishing = false;
  const substitute = text => text.replace(/\{playerName\}/g, () => YuzuWolfDen.playerName());
  function render() {
    const scene=scenes[page];
    $('wolfImage').src=art+scene.image;
    $('wolfImage').alt=scene.title;
    $('wolfTitle').textContent=scene.title;
    $('wolfSpeaker').textContent=substitute(scene.speaker);
    $('wolfText').textContent=substitute(scene.text);
    $('wolfProgress').textContent='Scene '+(page+1)+' / '+scenes.length;
    $('wolfNext').textContent=page===scenes.length-1 ? "Enter the Wolf's Den" : 'Next ›';
    $('wolfError').hidden=true;
    document.querySelector('.wolf-panel').scrollTop=0;
  }
  function showHub() {
    $('wolfStory').hidden=true;
    $('wolfUnavailable').hidden=true;
    $('wolfDenHub').hidden=false;
    window.dispatchEvent(new Event('wolfDenHubShown'));
  }
  function begin() {
    page=0;
    $('wolfDenHub').hidden=true;
    $('wolfUnavailable').hidden=true;
    $('wolfStory').hidden=false;
    render();
  }
  function finish() {
    if (finishing) return;
    finishing=true;
    try {
      YuzuWolfDen.finishIntro();
      showHub();
    } catch (error) {
      console.error('Wolf Den introduction:',error);
      $('wolfError').textContent='Could not save your story progress. Please try again.';
      $('wolfError').hidden=false;
    } finally { finishing=false; }
  }
  $('wolfNext').addEventListener('click',()=>{if(page===scenes.length-1)finish();else{page++;render();}});
  $('wolfSkip').addEventListener('click',finish);
  $('wolfReplay').addEventListener('click',()=>{
    try {if(YuzuWolfDen.unlocked(YuzuWolfDen.read()))begin();}
    catch(error){console.error('Wolf Den:',error);}
  });
  // Preload the four small illustrations; failure never blocks the story.
  for(const file of new Set(scenes.map(scene=>scene.image))){const image=new Image();image.src=art+file;}
  try {
    const journal=YuzuWolfDen.read();
    if(!YuzuWolfDen.unlocked(journal)) {
      $('wolfStatus').textContent='The Garden Journal is unavailable. Return to the garden and try again.';
      return;
    }
    if(journal.wolfDenIntroSeen===true)showHub();else begin();
  } catch(error) {
    console.error('Wolf Den:',error);
    $('wolfStatus').textContent='Could not read the Garden Journal. Return to the garden and try again.';
  }
})();
