'use strict';
/* ===== scenes: when each part of the script plays =====
   The words are in story/script.js, the pictures in story/cinema/. A scene plays once per character; the pause menu
   keeps every scene you have seen. */

/* play it if this character hasn't seen it yet; either way carry on with `then` */
function storyPlay(id, then, o) {
  if (!STORY[id] || sceneSeen(id)) {
    if (then) then();
    return false;
  }
  return playScene(id, then, o);
}

/* an act opens on its scene the first time and on its card after that */
around(
  'actCard',
  'story/scenes',
  o =>
    function (act, next) {
      const id = 'act:' + act;
      if (STORY[id] && !sceneSeen(id) && !(typeof SECRET !== 'undefined' && SECRET.on)) playScene(id, next);
      else o(act, next);
    }
);

/* a level with a scene of its own */
after('goLevel', 'story/scenes', function (r, i) {
  const d = LEVELS[i],
    id = d && 'lvl:' + d.id;
  if (d) scenePreload(['boss:' + d.boss, 'act:' + ((LEVELS[i + 1] || {}).act || '')]);
  if (d && STORY[id] && !sceneSeen(id))
    setTimeout(() => {
      if (mode === 'play') storyPlay(id, null, { from: 'game' });
    }, 400);
});

/* a boss falls, says goodbye, then its scene; the seal roll waits for it */
const BOSS_SCENE = { on: false, then: [] };
around(
  'bossDefeated',
  'story/scenes',
  o =>
    function (e) {
      const id = 'boss:' + e.kind,
        play = STORY[id] && !sceneSeen(id) && e.kind !== 'gideon'; /* his is the bridge going up: bosses/acts.js */
      if (play) BOSS_SCENE.on = true;
      o(e);
      if (play)
        setTimeout(() => {
          caption('');
          storyPlay(id, () => {
            BOSS_SCENE.on = false;
            for (const f of BOSS_SCENE.then.splice(0)) f();
          }, { from: 'game' });
        }, 3000);
    }
);
around(
  'sealRoll',
  'story/scenes',
  o =>
    function (p, why) {
      if (SC.on || BOSS_SCENE.on) {
        BOSS_SCENE.then.push(() => setTimeout(() => sealRoll(p, why), 600));
        return;
      }
      return o(p, why);
    }
);

/* the ending, then: home, or rest */
around(
  'playEnding',
  'story/scenes',
  o =>
    function () {
      if (sceneSeen('ending')) return o();
      playScene('ending', () => {
        mode = 'card';
        showCard({
          title: 'The war is over.',
          jp: '戦は終わった。',
          body: 'The Pit is not. It is still down there, under the city, under the grass, patient as a debt. Some nights you hear it calling the crows.',
          buttons: [
            {
              label: 'Go home',
              fn: () => {
                hideCard();
                campaignCleared();
              },
            },
            {
              label: 'Rest',
              ghost: 1,
              fn: () => {
                hideCard();
                campaignCleared(true);
                toTitle();
              },
            },
          ],
        });
      });
    }
);

/* ---------- the pause menu's Story button: watch any scene again ---------- */
function sceneName(id) {
  if (id === 'opening') return 'The walls of Kesh';
  if (id === 'prologue') return 'The frame';
  if (id === 'ending') return 'Dawn';
  if (id.startsWith('act:')) return (ACTS[id.slice(4)] || { t: id.slice(4) }).t;
  if (id.startsWith('lvl:')) return (LEVELS.find(x => x.id === id.slice(4)) || { name: id }).name;
  const k = id.slice(5);
  return BOSSES[k] ? BOSSES[k].name : id;
}
after('openPause', 'story/scenes', function () {
  const col = $('#pause .col');
  let b = $('#pStory');
  if (!b && col) {
    b = document.createElement('button');
    b.className = 'btn ghost';
    b.id = 'pStory';
    b.textContent = 'Story';
    col.insertBefore(b, $('#pCodex').nextSibling);
  }
  if (!b) return;
  b.onclick = () => {
    const seen = Object.keys(STORY).filter(sceneSeen);
    if (!seen.length) {
      toast('No scenes yet.');
      return;
    }
    $('#pause').hidden = true;
    const back = () => {
      hideCard();
      openPause();
    };
    showCard({
      title: 'The story so far',
      jp: '物語',
      body: 'Choose a scene to watch again.',
      buttons: seen
        .map(id => ({
          label: sceneName(id),
          fn: () => {
            hideCard();
            playScene(id, openPause, { replay: true });
          },
        }))
        .concat([{ label: 'Back', ghost: 1, fn: back }]),
    });
  };
});

/* ---------- the hero's voice follows the act ---------- */
around(
  'bark',
  'story/scenes',
  o =>
    function (k, force) {
      const act = L && L.def && L.def.act,
        set = act === 'Act I' ? BARKS_ROAD : act === 'Act II' ? BARKS_CITY : null;
      if (!set || !set[k]) return o(k, force);
      const sv = BARKS[k];
      BARKS[k] = set[k];
      try {
        return o(k, force);
      } finally {
        BARKS[k] = sv;
      }
    }
);
