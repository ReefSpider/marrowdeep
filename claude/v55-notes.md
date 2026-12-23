# Marrowdeep v55: the same game, taken apart and drawn again

BT (Dec 2026): "refactor the whole game, make the art look way better and stuff", then "the cut scenes also suck, make them way more cinematic, I would like to blend 2D and 3D for the cut scenes". Live on `main` since `e2b494e`.

## The code
- 112 scripts lay in the root, named after the version they arrived in, and re-assigned each other's functions 657 times, up to 43 deep. They now live in `src/<system>/`, load in the order of one manifest, and add to each other through **named hooks** (`src/engine/hooks.js`). `ARCHITECTURE.md` explains it and lists where every old file went.
- One version number and one co-op tag, both in `src/manifest.js`.
- A replay test of v54 (same seed, same keys, same result) was the safety net while everything moved.

## The picture
- **A new renderer** (`src/render/`). Levels and backdrops are real 3D geometry, lit by lamps, fires, a moon and the hero's own surroundings, with shadows through the level's walls, haze with depth, bloom, and colours for each region. Everything still sits on a 480×270 grid, so it reads as drawn.
- **Every character redrawn** as a small 3D body with an ink outline: hero, gear, foes, beasts, bosses, people, chests. There are no sprite sheets any more.
- **Every region repainted**: ground, props, grass that moves, weather in depth, ten boss arenas.

## The scenes
- The comic pages are gone. Scenes are filmed: inked cut-out figures stand in 3D sets, and a camera moves between them, in black, white and red.
- Boss entrances grow out of the game itself: the arena turns to ink, the camera walks in, the name lands, the colour comes back.
- Text and scenes were brought in line with the story bible. Two scenes that told the same thing became one.

## Words changed
The last boss is King Cassian Varhollow (he was "Count Varhollow" although he had been crowned). Codex entries for him, Ilse (wife, not sister), the crows and the Crowned Wound. The ending's Japanese line. Labels "Act IV" and "Act V" are gone.
