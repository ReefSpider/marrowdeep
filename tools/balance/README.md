# Balance: measured, not guessed

`src/balance/campaign.js` holds every number that decides how long a foe lives and how hard it hits. They are written as
"seconds of an ordinary hero's damage" and "blows until an ordinary hero dies", so they only need to change when the hero does.

| Tool | What it answers |
| --- | --- |
| `node lootsim.js 60 10` | How strong is an ordinary hero at each monster level, dressed by the chests he would really open? Copy the medians into `AIM.hero`. |
| `node spread.js` | How far apart are lucky and unlucky weapons of the same level? |
| `node camp.js 1 1 26 260` | A bot plays the whole campaign: time, kills, deaths, lives lost, damage against what was expected, and who hurt it. Skill 0 is clumsy, 1 ordinary, 2 good. |
| `node deep.js 10 1 8,16,24` | The same on a deeper difficulty, for the levels you name. |
| `node lock.js 15 6 150` | One level on six different maps. When time runs out it draws the map and where the bot stands. |
| `node bosslog.js 20` | One boss, five seconds at a time. |
| `node words.js out 1 45` | Do words lie on other words while playing? One level at real pace; each pair once, with a picture. Add `844 390 mobile` for a phone. |

What we aim for on Pilgrim, with the ordinary bot: a boss takes 60–110 seconds and one to three lives' worth of damage;
a dungeon takes one to two. The clumsy bot should finish too. Deaths should be rare for the first and common for neither.

`botlib.js` is the bot (it uses the game's own rules for what can be reached), `clock.js` steps every timer in the page by hand,
so a 25-minute campaign takes about eight. `open.js` starts Chrome.
