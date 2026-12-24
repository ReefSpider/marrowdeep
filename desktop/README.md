# Marrowdeep for the desktop, and how it gets onto Steam

The desktop game is the same game as the web page, in its own window. It runs without a connection, keeps its save as a file, and talks to Steam when Steam is there: achievements, the overlay, invites and co-op, and the save in Steam's cloud.

| File | What it is |
|---|---|
| `main.js`, `preload.js` | the window, the save file, and the few things the game may ask of the computer |
| `steam-coop.js` | playing together over Steam |
| `steam.json` | the App ID. `0` means "no Steam" |
| `build.js` | makes the Windows and Linux versions |
| `steam/STORE.md` | the text for the store page |
| `steam/art.js`, `shots.js`, `trailer.js`, `achievements.js` | make the cover art, screenshots, trailer and achievements → `steam/out/` |
| `steam/scripts/` | what the upload tool needs |
| `test/` | two copies playing together through a stand-in for Steam |

## Make it
Needs [Node](https://nodejs.org) 22 or newer.

```
cd desktop
npm install
node build.js --run            # try it
node build.js win32 linux      # dist/Marrowdeep-win32-x64 and dist/Marrowdeep-linux-x64
```

Start `dist/Marrowdeep-win32-x64/Marrowdeep.exe`. Saves are in `%APPDATA%\Marrowdeep\save`, and if something goes wrong there is a `log.txt` one folder up from there. F11 or Alt+Enter leaves full screen.

## From here to the shop, in order

1. **Account.** Sign up at https://partner.steamgames.com, sign the papers, fill in the bank and tax forms. Valve checks them.
2. **The fee.** 100 US dollars for each game. It comes back once the game has earned 1,000. From the day you pay, 30 days have to go by before a first release.
3. **The App ID.** You get it when the fee is paid. Say the App ID is 1234560:
   - `steam.json` → `{ "appId": 1234560 }`
   - `steam/scripts/app_build.vdf` → `"AppID" "1234560"`, and `"1234561" "depot_windows.vdf"`
   - `steam/scripts/depot_windows.vdf` → `"DepotID" "1234561"`
   - build again
4. **The store page.** Everything to paste is in `steam/STORE.md`. Then the content survey, then "Mark as ready for review". Valve looks at the page in a few working days. Send it at least seven working days before you want it up.
5. **"Coming soon".** The page has to be public for at least two weeks before release. Longer is better: people who put the game on their wishlist are told when it comes out.
6. **Set the game up** (Steamworks → your app → Edit Steamworks Settings):
   - *Installation → General:* one launch option, `Marrowdeep.exe`, Windows. If there is a box about `GetLaunchCommandLine`, leave it **off**: this game reads the ordinary command line, which is how "Join game" tells it where to go.
   - *SteamPipe → Depots:* one depot, Windows, 64-bit.
   - *Stats & Achievements → Achievements → Bulk import:* everything in `steam/out/achievements/`, all at once. Then "Save imported data".
   - *Cloud:* 100 MB and 20 files for each player. Under Auto-Cloud one path: root `WinAppDataRoaming`, subdirectory `Marrowdeep/save`, pattern `*.json`, all operating systems. (For Linux later: a root override from `WinAppDataRoaming` to `LinuxHome`, add path `.config`, do not replace. The preview must read `~/.config/Marrowdeep/save/`.)
   - *Publish*. Nothing on these pages counts until you press it.
7. **Upload.** Download the Steamworks SDK from the partner site. Then, with your own Steam name:
   ```
   tools/ContentBuilder/builder/steamcmd.exe +login YOURNAME +run_app_build C:\path\to\desktop\steam\scripts\app_build.vdf +quit
   ```
   Then *SteamPipe → Builds*: set the new build live on the `default` branch.
8. **Try it from Steam**, on a computer that has never had it: it starts, it saves, an achievement comes up, Shift+Tab opens the overlay, a friend can press "Join game". Valve wants to see at least five minutes played through Steam in the last seven days.
9. **Send the build for review.** Valve installs it on a clean machine, starts it, checks that everything ticked on the page is really there and that it can be quit from a menu.
10. **Release** with the green button. It does not release itself on the date you set.

Leave Linux out of the first upload. That version starts and saves, but it has never been started from Steam, and Steam runs Linux games in a box of its own. On a Steam Deck the Windows version runs through Proton.

## Playing together
With Steam running, a descent is a Steam lobby and everything the players say to each other goes over Steam's network. Without Steam (the web page, or App ID 0) it goes over PeerJS as before, and the two cannot meet each other.

`node build.js --stage && xvfb-run -a node test/steam-coop.js` plays it through between two copies with a stand-in for Steam: hosting, a code, a wrong code, a broken line that mends, leaving, "Join game" in the middle of a run and with the game closed.

## What nobody has tried yet
- The Windows version on a real Windows computer. It starts, plays, saves and quits under Wine, without a graphics card.
- Steam itself: the overlay, the achievements, the cloud and co-op need a real App ID.
- A real controller. The game was played through on a made-up one.
- How fast it runs on a weak laptop.
