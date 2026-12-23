'use strict';
/* ===== the manifest: every script in the game, in load order =====
   One version number for everything: the title screen, the co-op check and every file's cache tag.
   To add a module: put it in src/<system>/, add its name here, and hook in with before/after/filter/around (engine/hooks.js).
   Later modules may hook earlier ones, never the other way round. Co-op only connects matching `net` tags: change it when
   messages, level layouts or shared rules change. */
const GAME = { version: '56', net: 'marrowdeep-56' };
const MODULES = [
  'engine/device',

  /* the engine: utilities, sound, input, hooks */
  'engine/util',
  'engine/saves',
  'audio/synth',
  'engine/hooks',

  /* the picture: materials and shaders, the painted layer, the 3D world */
  'render/materials',
  'render/shaders',
  'render/surfaces',
  'render/pipeline',
  'render/geo',
  'render/props',
  'render/backdrops',
  'render/scenes',
  'render/scenes-bosses',
  'render/level3d',
  'render/weather',
  'render/looks',
  'render/scene-cabin',
  'engine/input',
  'engine/controls',

  /* tables: weapons, stats, moves, skills, foes, levels */
  'data/tables',
  'data/campaign',
  'story/lore',
  'art/shapes',

  /* things that drop, the ground, the hero, the foes */
  'loot/items',
  'world/world',
  'art/figures/engine',
  'art/figures/body',
  'art/wardrobe',
  'art/hero',
  'art/strokes',
  'actors/actors',
  'combat/arts',
  'render/effects',
  'actors/foes-pit',
  'bosses/framework',
  'ui/cine',
  'audio/voices',
  'audio/samples',

  /* screens and the main loop */
  'render/draw',
  'render/hero-view',
  'ui/ui',

  /* damage types, deaths, horror, the Rope-House */
  'combat/elements',
  'combat/deaths',
  'bosses/horror',
  'loot/compare',
  'home/ropehouse',
  'art/readability',
  'world/last-chamber',
  'actors/foe-hunt',
  'home/altar',

  /* co-op */
  'net/net',

  /* the Pit, first rounds of balance and Ways */
  'world/hollow-garden',
  'home/long-climb',
  'balance/campaign',
  'balance/pit',
  'balance/foe-life',
  'world/rooms',
  'net/coop-awareness',
  'home/death-toll',
  'combat/tactics',
  'combat/ways',
  'actors/foes-dark',
  'world/scares',
  'ui/messages',
  'playtest/stats',
  'world/retreat',

  /* the story */
  'story/script',
  'story/cinema/ink',
  'story/cinema/stage',
  'story/cinema/sets',
  'story/cinema/shots',
  'story/cinema/player',
  'story/cinema/entrances',
  'story/cinema/hoard',

  /* runs: borrowed power, lives, the satchel, jackpots, merchants */
  'combat/borrowed-power',
  'home/lives',
  'ui/satchel',
  'loot/jackpot',
  'engine/budgets',
  'home/merchant',
  'actors/foe-ai',
  'home/tengu',
  'home/rebirth',
  'ui/sigils',

  /* Acts I and II: regions, foes, bosses */
  'world/regions',
  'actors/foes-act1',
  'actors/foes-act2',
  'bosses/acts',
  'story/scenes',
  'ui/journey-map',
  'world/open-levels',

  /* region features, combat by weapon class */
  'world/set-dressing',
  'world/traps',
  'world/burning-stair',
  'bosses/brann',
  'combat/weapons',
  'bosses/odo-rook-sisters',
  'art/chests',
  'net/coop-leaving',

  /* music, the UI kit, reconnecting */
  'audio/scores',
  'ui/hud-art',
  'ui/kit',
  'ui/settings',
  'ui/pages',
  'net/coop-reconnect',
  'net/steam',
  'net/party',
  'story/cinema/title',

  /* measuring and balance */
  'ui/dps-meter',
  'combat/both-hands',
  'balance/lab',
  'balance/scaling',
  'playtest/report',
  'loot/variety',
  'loot/chest-kinds',

  /* builds: slots, attributes, sets, roles */
  'loot/gear-slots',
  'loot/attributes',
  'loot/sets',
  'combat/roles',
  'balance/late-game',
  'balance/early-game',
  'net/duels',
  'loot/drop-rates',
  'bosses/guard',
  'loot/uniques',

  /* touch play */
  'ui/touch',

  /* the art pass */
  'art/gear',
  'art/figures/arms',
  'art/figures/foes',
  'art/figures/beasts',
  'art/figures/bosses',
  'art/great-blows',
  'art/figures/people',
  'art/figures/things',
  'art/figures/visions',
  'art/figures/faces',
  'art/small-things',
  'art/traps',
  'art/effects',
  'art/world-detail',
  'art/tree',
  'loot/jewellery',
  'net/sanitize',
  'ui/mannequin',

  /* the Marrow tree */
  'marrow/tree',
  'marrow/brands',
  'marrow/wedges',
  'marrow/sectors',
  'ui/art-bar',

  /* set pieces: the walls of Kesh, boss stages, the director */
  'ui/coach',
  'world/kesh',
  'world/gatewarden',
  'story/unmaking',
  'bosses/stages-act1',
  'world/director',
  'world/toys',
  'ui/memory',
  'world/quiet-fields',
  'world/fields-dressing',
  'combat/reactions',
  'bosses/stages-act2',
  'bosses/stake',
  'bosses/scale',
  'bosses/stages-act1-end',

  /* the endless climb */
  'home/crowspire',

  /* what you have done, and how everything works */
  'data/clips',
  'story/deeds',
  'ui/guide',

  /* starts the game; always last */
  'boot',
];
