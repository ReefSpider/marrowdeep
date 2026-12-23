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
- A whole Pilgrim campaign by the ordinary bot: bosses take 39–109 seconds and cost 0.5–3.7 lives' worth of damage. It died seven times: once to Odo, once in the Ashes, twice in the Royal Houses, three times to Gideon.
- Hazards take a share of your life, not a number. Chests favour the slot you have worn too long.

## Playing together
- Skipping a scene needs everyone to hold the key. Boss chests and doors wait until everyone is ready. A boss wakes for the whole party at once.
- No merchant stands on a boss's ground, and a boss does not wake from beside a merchant.

## Clear to a new player
- **The guide** (H, or from the pause screen): 40 short pages in the game's own words, with films of the real moves. A small card the first time you meet a thing, once.
- **45 deeds** (Steam achievements in the desktop game) and credits.
- **One settings screen**: sound, picture, how hard they hit, jump scares, bigger words, screen shake, marks for rarity, an outline round the living, less movement, plain kanji instead of sigils, keys, saves.
- **Controls**: every key can be moved. A controller plays everything, the Marrow included. Key names follow what is in your hands.
- **Saves** keep copies, mend themselves, and can go to a file and back.

## The Marrow
Eighteen talents that said "in a later update" work now (`marrow/sectors.js`). 291 nodes, no empty sockets.

## The desktop game (`desktop/`)
Its own window, offline, the save as a file, Steam's achievements, overlay, cloud and co-op with invites. Windows and Linux are built from Linux. `desktop/README.md` has the ten steps to the shop, `desktop/steam/STORE.md` the text for the page. Cover art, screenshots and the trailer are made by the game itself.

## Small things that were wrong
- Every returning player was given the deed "Twice Down".
- An imp could be knocked through a wall and lock a Crowspire floor; sleeping foes hid there too.
- The first field and the villages showed empty yellow behind their pits.
- The Marrow could not be used with a controller.
- Quicksand, snares, caltrops and the like were rectangles.

## Words changed
Kesh and the taking of everything are new. New lines for Agathe, Aurel and Cassian. Three bosses give your gear back and say so. The Finale says "He is your brother." Names and lines in the Quiet Fields. The merchants' and bosses' calls are shorter. Stat names and item lines are plainer. The talents' texts, the guide, deeds, riddles, Ways and credits.

## Tested
- Headless, on a stepped clock: the campaign from beginning to end; every boss, every phase; two bots together for twenty minutes through nine levels; every setting; phone size; a made-up controller; two desktop copies in co-op through a stand-in for Steam (14 checks).

## Not tested
- **By a person.** How it feels, how it sounds, whether the jokes land.
- The Windows version on Windows. Steam itself (needs an App ID). A real controller. A weak laptop. Co-op between two real homes since v54.
- The Crowspire past floor 9.

## For BT to decide
- The final name and price; the maker's name in the credits and in the Windows file; a support address.
- Keep or drop the **Gallows Wheel** on Steam: Australia rates any game with a playable slot machine R 18+, whatever the coins are.
- Whether the Splice samples, story PDFs and raw manga art stay downloadable in a public repo, and a licence for the code.
