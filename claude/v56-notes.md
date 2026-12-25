# Marrowdeep v56: the version meant for Steam

BT (Dec 2026): "game play still feels a bit boring and skills dont feel great … not sure if items are showing on the character … the first level after the prelude is hard and boring … maybe the player lands some cool items and is doing crazy damage … only to take it all away"; "cut scenes can be skipped too easy and people open chests before everyone is ready"; "start getting this game steam ready. I want it working and ready to actually sell … much better with its balancing and feel like a full blown game. Make sure all the features are clear."

## Fighting (`combat/tactics.js`, `combat/arts.js`)
- **Blows fill grit, arts spend it.** Six arts were rebuilt and sit on four keys with pictures: Hemorrhage, Grave Slam, Iaidō, Funeral Bell, Red Tether, the Hound.
- **Glints.** A blade shines before it falls. White: your blow stops it and does 40% more. Red: roll, turn it on a shield, or hit with something heavy. The first ones are explained when they happen.
- **Men are weapons.** Heavy blows throw them into each other, into spikes, lamps, powder and wheat. A foe whose guard is broken is finished in a leap.
- Rolls have their own clock. Bosses' big blows, beams and arrows are drawn (`art/great-blows.js`), and every danger fills up before it falls.
- Foes come after you across ledges (`actors/foe-hunt.js`).

## The beginning
- **The walls of Kesh** (`world/kesh.js`): one night at level 60 with the best sword in the game, a chest that spins, and a giant at the gate. By morning all of it is taken (`story/unmaking.js`).
- **The Quiet Fields** (`world/quiet-fields.js`) are built by hand: a sword to run over to, an art that comes back, wheat to burn, a cart to send downhill, a mill, a reeve's camp, the Hunt.
- **What your hands remember** (`ui/memory.js`): four times on the way back you are shown three of the nine Brands and keep one, for nothing. The first is in the Quiet Fields, so nobody plays a level without an art.

## Gear (`art/wardrobe.js`, `ui/mannequin.js`)
Every armour, helm, glove, boot and weapon has its own look, rarity dyes it, named items have their own. The satchel and the chest show you wearing it, and trying things on.

## Balance (`balance/campaign.js`, `tools/balance/`)
What everything weighs is written down once: how long a foe should live and how many blows an ordinary hero survives. The hero behind it is dressed by the chests he would really open. A bot that plays checked it.
- Three whole Pilgrim campaigns by the ordinary bot. In two of them bosses take 43–139 seconds and cost 0.3–4.3 lives' worth of damage. In the third the chests were unkind to it, and the Choir and the Saint took three and a half minutes each. That spread is gear, not the bosses.
- In those three runs the bot was moved on when a level's time was up. That happened with **Ser Gideon** every time, and in two ordinary levels per run. It walked straight at him, into the holes in his bridge. Since then it looks where it steps: five fights with him took 41–93 seconds and cost 0.8–2.4 lives, like the other bosses, and the bridge before him was finished four times out of four without a death.
- It is still a poor jumper at seven-wide pits. Measured, a person has room: a plain jump carries 5.7 tiles and rises 5.5, with Odo's second jump 7.7–10 tiles, whenever the second press comes. The generator never asks for more than 5 across or 4 up from a plain jump.
- Hazards take a share of your life, not a number. Chests favour the slot you have worn too long.

## Playing together
- Skipping a scene needs everyone to hold the key. Boss chests and doors wait until everyone is ready. A boss wakes for the whole party at once.
- No merchant stands on a boss's ground, and a boss does not wake from beside a merchant.

## Clear to a new player
- **The guide** (H, or from the pause screen): 40 short pages in the game's own words, with films of the real moves. A small card the first time you meet a thing, once.
- **45 deeds** (Steam achievements in the desktop game) and credits.
- **One settings screen**: sound, picture, how hard they hit, jump scares, bigger words, screen shake, marks for rarity, an outline round the living, less movement, plain kanji instead of sigils, keys, saves.
- **No words on top of words.** Hints go under whoever speaks (`ui/coach.js`), the hit counter steps beside a lesson, and on a phone everything that is said stands one below the other (`ui/touch.js`). Before this the first hint of the game, "Strike", lay across Cassian's first line.
- **Words grow with the screen.** Since v30 the five sizes of words stood on `:root`, where `--u` is not known, so every button, heading and hint was 14 pixels high on any screen: fine at 1280, tiny at 1080p, lost at 4K. They stand on `#stage` now (`ui/kit.js`), and whatever has no size of its own grows too.
- **Pages fit.** The satchel fell apart when a weapon did four or more kinds of damage: the bag dropped below the screen. The title ran over the edge once you had a character. Both fixed; the pause pages are centred; the road map writes one name instead of two on top of each other; an empty codex says how it fills instead of listing 75 blanks. `tools/pages.js` opens every page and says which have to scroll: only the long lists do, and quietly.
- **Controls**: every key can be moved. A controller plays everything, the Marrow included. Key names follow what is in your hands.
- **Saves** keep copies, mend themselves, and can go to a file and back.

## The Marrow
Eighteen talents that said "in a later update" work now (`marrow/sectors.js`). 291 nodes, no empty sockets.

## What a frame costs (`render/pipeline.js`)
- The last pass drew every pixel of the screen. The picture is 960 × 540; where that goes into the screen a whole number of times (1080p, 4K) it is now drawn once and the browser repeats the pixels. The same picture, compared pixel by pixel. Elsewhere it is capped by quality.
- The sky is only worked out where there is sky.
- On a renderer in software: 200 → 138 ms a frame in the fields, 224 → 182 with the Choir. A real card is many times faster; an Intel UHD 620 should manage 60, by the arithmetic. Nobody has measured one.
- In the desktop game and in full screen the picture goes to the very edge, so 1080p is exactly four screen pixels to one of the game's.

## The desktop game (`desktop/`)
Its own window, offline, the save as a file, Steam's achievements, overlay, cloud and co-op with invites. Windows and Linux are built from Linux. `desktop/README.md` has the ten steps to the shop, `desktop/steam/STORE.md` the text for the page. Cover art, screenshots and the trailer are made by the game itself.

## Small things that were wrong
- Every returning player was given the deed "Twice Down".
- An imp could be knocked through a wall and lock a Crowspire floor; sleeping foes hid there too.
- The first field and the villages showed empty yellow behind their pits.
- The Marrow could not be used with a controller.
- Quicksand, snares, caltrops and the like were rectangles.
- Whoever quit in the prologue and pressed Continue came back to an empty wall. The first night begins again now. (Quitting and going on was then tried in every level.)
- On a phone the sign for a new level was stretched over half the picture.
- Whoever came back with an old save was shown a card for every boss already beaten, up to 13 in a row for more than a minute. One card says it all now, and a deed's card waits while a page or a scene is open.
- A rising lift went straight through whoever stood on the floor above it. A new player could be left standing in the shaft at the start of the Fen.

## Words changed
Kesh and the taking of everything are new. New lines for Agathe, Aurel and Cassian. Three bosses give your gear back and say so. The Finale says "He is your brother." Names and lines in the Quiet Fields. The merchants' and bosses' calls are shorter. Stat names and item lines are plainer. The talents' texts, the guide, deeds, riddles, Ways and credits.

## Tested
- Headless, on a stepped clock: the campaign from beginning to end, three times; all 29 levels, 0 errors; every boss, every phase; two bots together for twenty minutes through nine levels; every setting; phone size; a made-up controller; two desktop copies in co-op through a stand-in for Steam (14 checks); the packed Linux game starts, saves and quits. A measuring bot looked for words lying on words: every level but the Crowspire on a desktop, nine on a phone, the first five with the biggest letters.
- Saves made by the last version 54 and by version 55 themselves, opened in 56: the same level, worn things, bag and crowns, no errors.
- The packed Windows game under Wine 10 (a stand-in for Windows): starts, plays, writes its save where Steam's cloud will look for it, quits, finds the save again; Steam's own file loads and says that Steam is not running. Wine lacks one call of Windows 10 (`IsWindowArranged`), so the test copy of the program was given another in its place.

## Not tested
- **By a person.** How it feels, how it sounds, whether the jokes land.
- The Windows version on a real Windows computer with a real graphics card. Steam itself (needs an App ID). A real controller. A weak laptop. Co-op between two real homes since v54.
- The Crowspire past floor 9.

## For BT to decide
- The final name and price; the maker's name in the credits and in the Windows file; a support address.
- Keep or drop the **Gallows Wheel** on Steam: Australia rates any game with a playable slot machine R 18+, whatever the coins are.
- Whether the Splice samples, story PDFs and raw manga art stay downloadable in a public repo, and a licence for the code.
