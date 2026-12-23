# Marrowdeep 骨髄

A fast, bloody 2D action RPG drawn in ink and lit in 3D, built with three.js. Your brother killed the King with your sword, took the crown and sent you away. Climb back. Alone, or with up to three friends.

**Play:** https://reefspider.github.io/marrowdeep/

## Playing together
1. One player presses **Co-op** on the title screen (or pulls the bell rope in the Rope-House) and presses **Host**.
2. They send the 6-letter code, or use **Copy link** and send that.
3. Everyone else opens the same site, presses **Co-op**, types the code and presses **Join** (a link fills the code in for you).
4. The host presses **Begin the descent**.

There is no game server. On the web, players connect directly over WebRTC; PeerJS's free public broker only introduces them, and a relay helps where a direct line is not possible. Everyone must have the same version, so reload after an update. In the desktop game with Steam running, co-op goes over Steam instead: **Invite friends**, or "Join game" in the friends list. The two cannot meet each other.

## Running it
Any static file server works, for example `python3 -m http.server`, then open http://localhost:8000. Add `?net=local` to two tabs to play co-op inside one browser.

The desktop version for Windows and Linux, and everything needed to put it on Steam, is in `desktop/` (`desktop/README.md`).

## Credits
- Sound effects and music loops are licensed Splice samples, used in this game under the Splice licence. They are not licensed for reuse outside it.
- three.js r160 and PeerJS 1.5.4 are in `lib/` under their MIT licences (`lib/*.LICENSE`). The fonts in `fonts/` are under the SIL Open Font License.

## For contributors
- **`ARCHITECTURE.md`** says how the code is laid out, how to add to it, and where the files named in older notes went.
- Notes for each version are in `claude/` (`claude/README.md` lists them).
- Work on a branch and merge it into `main`; the page is served from there. When scripts change, raise `GAME.version` in `src/manifest.js`. When co-op messages or shared rules change, raise `GAME.net` too.
- Balance is measured with a bot that plays: `tools/balance/README.md`.
