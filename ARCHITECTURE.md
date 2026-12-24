# How Marrowdeep is put together

Plain JavaScript in the browser, no build step. Open `index.html` through any web server and it runs. three.js (r160) draws the 3D, PeerJS carries co-op on the web, Steam carries it in the desktop game.

## The map

| Folder | What lives there |
|---|---|
| `src/manifest.js` | every script in load order, the version, and the co-op tag. **Start here** |
| `src/engine/` | hooks, input, controls (keys, mouse, touch, controller), saves, small helpers |
| `src/data/` | tables: weapons, stats, moves, foes, levels; the clips the guide shows |
| `src/render/` | the picture: shaders, the 3D world and its backdrops, weather, the painted layer, the camera |
| `src/art/` | what is drawn on that layer: `figures/` (people, foes, bosses, gear, faces), `strokes.js` (blows), `great-blows.js`, chests, traps, small things |
| `src/world/` | how levels are made, the prologue (`kesh.js`, `gatewarden.js`), the first level (`quiet-fields.js`), traps, things that answer when hit (`toys.js`) |
| `src/actors/` | hero, foes and how they hunt |
| `src/combat/` | weapons, arts, the flow of a fight, damage types and their combinations, reactions, deaths |
| `src/bosses/` | `framework.js` runs a fight; every boss's own ground and patterns are in `stages-*.js` and `acts.js` |
| `src/loot/` | items, chests, uniques, the comparison, the big wins |
| `src/marrow/` | the talent tree: `tree.js` (screen and rules), `brands.js`, `wedges.js`, `sectors.js` (what the nodes do) |
| `src/home/` | the Rope-House, altar, merchant, difficulties, lives, the Crowspire |
| `src/story/` | the script, the prologue's end, deeds; `cinema/` plays the scenes |
| `src/ui/` | HUD, satchel, guide, settings, pages, touch |
| `src/net/` | co-op: `net.js` (messages, host and guests), `party.js` (everybody agrees), `steam.js`, `sanitize.js` (cleans what arrives) |
| `src/balance/` | `campaign.js` holds the numbers that matter most; the rest are curves for the deep difficulties |
| `styles/` | the look of the HTML on top: `base`, `hud`, `play`, `story`, `screens`, `pages`, `touch` |
| `desktop/` | the desktop game and everything for Steam (`desktop/README.md`) |
| `tools/` | the balance bot, the check that every page fits (`pages.js`) and that no words lie on others (`balance/words.js`), the clip camera, the font subsetter, the art workshops |

## How the scripts work together

They are classic scripts that share one global scope, loaded in the order of `src/manifest.js`. A later script may add to an earlier one, never the other way round. It does that through **hooks** (`src/engine/hooks.js`), not by replacing functions:

```js
before('hurtPlayer', 'combat/roles', function (dmg, src) { /* runs first */ });
after('loadLevel', 'world/traps', function (result, idx) { /* runs when it is done */ });
filter('xpNext', 'home/long-climb', function (result, lvl) { return result * 1.2; });
around('drawHero', 'world/traps', next => function (c) { return next(c); });
```

In the console, `Hooks.list('loadLevel')` shows every layer on a function in the order it runs, and `Hooks.profile(5)` times them for five seconds.

**To add something:** put a file in the right folder, add its name to the manifest after whatever it hooks, and hook in. Two files must not declare the same top-level name; the page stops with a syntax error if they do.

**When you release:** raise `GAME.version`. When messages, level layouts or shared rules change, raise `GAME.net` too: only equal tags can play together.

## One frame

1. `frame()` in `src/ui/ui.js` steps the game in steps of at most 1/30 s (`update`), then paints (`render` in `src/render/draw.js`).
2. Painting goes onto two canvases of 480×270 game pixels, each drawn at 2×: `ctx` (lit by the world) and `ectx` (gives light).
3. `Render.frame()` (`src/render/pipeline.js`) draws the level and its backdrop as real 3D geometry, lights everything (lamps, moon, fire, shadows through the level's own walls), puts the painted layer into that light, and finishes it with bloom and the region's colours.

`src/render/looks.js` says what each region is made of and how it is lit. `level3d.js` turns the tile grid into stone, earth and planks. `scenes*.js` build what lies behind.

## Figures

People, foes, bosses, weapons and chests are small 3D bodies written in code (`src/art/figures/engine.js`: tubes, balls, boxes, planes), drawn in software with an ink outline into the painted layer. There are no sprite sheets. What the hero wears is `src/art/wardrobe.js`.

## Scenes

`src/story/script.js` is the text and the shot list. A shot (`src/story/cinema/shots.js`) names a set, a camera path, and a cast of cut-out drawings standing in it. `stage.js` films it with the 3D renderer and prints it in black, white and red. Boss entrances (`entrances.js`) grow out of the game's own picture.

## Co-op

Every client runs the whole game. The host is right about foes, chests and doors, and corrects the others. Three ways to carry the messages share one shape (`host`, `join`, `send`, `close`): PeerJS on the web, Steam in the desktop game, and `?net=local` between two tabs.

## Checking your work

- `tools/balance/`: a bot that plays any level, on a stepped clock, much faster than real time.
- `desktop/test/steam-coop.js`: two copies of the desktop game playing together through a stand-in for Steam.
- `desktop/steam/shots.js` and `trailer.js`: stage any moment of the real game and photograph or film it.

## Old file names

The version notes up to v54 name files as they were before the move into folders. This is where they went:

| Folder | Old name → **new name** |
|---|---|
| `actors/` | actors → **actors** · enemies2 → **foes-pit** · beasts → **foes-dark** · foes → **foe-ai** · foes_march → **foes-act1** · foes_city → **foes-act2** |
| `art/` | assetdraw → **shapes** · hero → **hero** · look → **readability** · chests29 → **chests** · artgear → **gear** · artfx → **effects** · artworld → **world-detail** · arttree → **tree** |
| `audio/` | music → **voices** · sfx → **samples** · music2 → **scores** |
| `balance/` | balance → **pit** · tune → **foe-life** · lab32 → **lab** · bal34 → **scaling** · hard43 → **late-game** · early44 → **early-game** |
| `boot/` | boot → **boot** |
| `bosses/` | bosses → **framework** · horror → **horror** · bosses2 → **acts** · brann27 → **brann** · bosses29 → **odo-rook-sisters** · boss47 → **guard** · bosses55 → **stages-act1** · bosses57 → **stages-act2** · wager58 → **stake** · logic59 → **scale** · bosses60 → **stages-act1-end** |
| `combat/` | elements → **elements** · gore → **deaths** · tactics → **tactics** · ways → **ways** · borrowed → **borrowed-power** · combat28 → **weapons** · hands32 → **both-hands** · roles42 → **roles** · react56 → **reactions** |
| `data/` | data → **tables** · campaign → **campaign** |
| `engine/` | perf → **budgets** |
| `home/` | meta → **ropehouse** · altar → **altar** · marrow → **long-climb** · fate → **death-toll** · lives → **lives** · shop → **merchant** · tengu → **tengu** · rebirth → **rebirth** · spire61 → **crowspire** |
| `loot/` | items → **items** · loot → **compare** · jackpot → **jackpot** · play37 → **variety** · play38 → **chest-kinds** · gear39 → **gear-slots** · attr40 → **attributes** · sets41 → **sets** · loot46 → **drop-rates** · items48 → **uniques** · items49 → **jewellery** |
| `marrow/` | tree50 → **tree** · brands51 → **brands** · wedges52 → **wedges** |
| `net/` | net → **net** · coop2 → **coop-awareness** · coop29 → **coop-leaving** · coop31 → **coop-reconnect** · duel45 → **duels** · safe45 → **sanitize** |
| `playtest/` | stats → **stats** · play35 → **report** |
| `story/` | lore → **lore** |
| `ui/` | cine → **cine** · ui → **ui** · polish → **messages** · satchel → **satchel** · sigils → **sigils** · journey → **journey-map** · ui30 → **kit** · dps32 → **dps-meter** · mobile → **touch** |
| `world/` | world → **world** · waves → **last-chamber** · secret → **hollow-garden** · gen2 → **rooms** · scares → **scares** · retreat → **retreat** · regions → **regions** · kesh → **kesh** · fixes25 → **open-levels** · levels27 → **set-dressing** · traps27 → **traps** · hell27 → **burning-stair** · stage54 → **director** |

Gone, with what replaced them: `core.js` (split into `engine/`, `render/` and `audio/`); `mobs29`, `artmobs`, `artbosses`, `artfx2` (now `art/figures/`, `art/strokes.js`, `art/effects.js`); `manga`, `mangaart`, `story`, `story2` (now `story/script.js` and `story/cinema/`); `teach`, `open53` (now `world/kesh.js`, `world/quiet-fields.js`, `ui/coach.js`, `ui/guide.js`).
