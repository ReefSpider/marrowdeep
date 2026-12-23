'use strict';
/* ===== the script: every scene of the story, shot by shot =====
   You are Halden, elder prince of Hollowmere. Your brother Cassian sold his soul for the crown, killed the King with
   your sword and let you live as an exile. A letter from your wife Ilse calls you home. The bible is
   claude/story/Story Bible & Storyboard v2.pdf; how each shot looks is in cinema/shots.js, under the same id.
     words    what is said, one subtitle after another: a string is the narrator, ['Name', '…'] is somebody speaking,
              ['letter', '…'] is a letter being read
     jp       the Japanese line down the side of the picture
     kanji    [character, x, y, size] painted across the picture in red
     title    a title card: { title, name, jp, kanji }
   Scenes: 'act:<act>' before an act, 'boss:<kind>' after a boss, 'lvl:<level id>' on arriving, opening, prologue, ending. */
const STORY = {
  /* on the walls of Kesh, after the first fight */
  opening: [
    { id: 'pr-01-kesh', jp: '最後の戦', words: ['The last war. Kesh fell in a single night.'] },
    { id: 'pr-02-backs', words: ['Halden and Cassian, side by side. As always.', ['Cassian', "Left! I've got your back."]] },
    { id: 'op-4-eyes', words: ["You are the elder prince. First sword of the realm. Your father's favourite."] },
  ],

  /* the end of the prologue: the order, the pact, the murder, the trial, the farewell, the coronation */
  prologue: [
    { id: 'pr-03-order', jp: '王命', words: ["The King's order: burn the granaries.", 'You refused. There were children in the lower town.'] },
    { id: 'pr-04-granary', words: ['Cassian did it. No one sang about it.'] },
    { id: 'pr-05-triumph', words: ['They chanted one name.'] },
    { id: 'pr-06-heir', words: [['The King', 'My heir.'], 'Cassian, at the far edge of the light.'] },
    { id: 'pr-07-insult', words: [['Halden', "I'll find a use for you, brother."], 'You were drunk, and proud, and everyone heard.'] },
    { id: 'pr-08-crypt', words: ['Under the palace there is an older door.'] },
    { id: 'pr-09-altar', jp: '餓えたもの', kanji: ['餓', 0.82, 0.42, 104], words: ['Something down there was hungry.'] },
    { id: 'pr-10-price', jp: '代償', words: ['His soul. And the soul of every man who swears to him.'] },
    { id: 'pr-11-letters', words: ['Letters to Kesh, in your hand.'] },
    { id: 'pr-12-wine', words: [['Cassian', 'Drink with me, brother.']] },
    { id: 'pr-13-wake', jp: '目覚め', kanji: ['血', 0.2, 0.36, 92], words: ['You woke with your sword in your hand.'] },
    { id: 'pr-14-doorway', words: [['Cassian', 'Brother… what have you done?']] },
    { id: 'pr-15-trial', words: ['The generals spoke, one by one.'] },
    { id: 'pr-16-rook', words: ['Rook said nothing.'] },
    { id: 'pr-17-mercy', words: [['Cassian', 'Not death. Exile. He is still my brother.']] },
    { id: 'pr-18-hostage', words: [['Cassian', "Your family will stay. Under the crown's protection."]] },
    { id: 'pr-19-window', jp: '灯', words: ['One window still lit.'] },
    { id: 'pr-20-candle', words: ["Ilse. Clever, stubborn. She keeps a candle in the window when you're at war.", ['Ilse', 'Bring it back lit.']] },
    { id: 'pr-21-horse', words: [['Tomas', "So you're not alone."], "Tomas carved it with you. Wren copies her mother's candle."] },
    { id: 'pr-22-hood', words: ['They took your colours.'] },
    { id: 'pr-23-ride', jp: '追放', words: ['You rode out with a candle and a wooden horse.'] },
    { id: 'pr-24-crowned', words: ['They crowned him in a week. The Choir sang.'] },
    { id: 'pr-25-eye', jp: '空の眼', words: ['That night the sky opened an eye.'] },
  ],

  /* ---------- Act I: the road home ---------- */
  'act:Act I': [
    { id: 'a1-01-exile', words: ['Far away. Months later.'] },
    { id: 'op-5-crow', words: ['A crow found you.'] },
    { id: 'a2-3-letter', words: [['letter', '“He comes to the house now. The children ask for you. Come home.”']] },
    { id: 'a1-04-road', words: [['Halden', 'Home.']] },
    { title: 'Act I', name: 'The Road Home', jp: '第一幕　帰路', kanji: '帰' },
  ],
  'boss:odo': [
    { id: 'b02-1-fall', jp: '猟犬番', words: ['Ser Odo Gallowmark. You hunted boar with him once.'] },
    { id: 'b02-2-warrant', words: ['“The Kingslayer. Alive or dead.”'] },
    { id: 'b02-3-hounds', words: ["His hounds wouldn't leave him."] },
  ],
  'boss:sisters': [
    { id: 'b01-2-sisters', jp: '三姉妹', words: ['They read your fate in thrown bones.', ['The Sisters', "You'll come home to a gate of pikes."]] },
    { id: 'b01-3-sink', words: ['The fen took them back.'] },
  ],
  'boss:preacher': [
    { id: 'a1-05-tithe', jp: '十分の一', words: [['letter', 'A second letter: “They took the tithe in our street. One in ten.”']] },
    { id: 'b04-2-preacher', words: [['The Preacher', 'The new King hears every prayer.']] },
    { id: 'b04-3-lantern', words: ['He heard nothing.'] },
  ],
  'boss:merrow': [
    { id: 'b03-2-eyes', jp: '虚ろ', words: ["Your own old soldiers. Black eyes. They don't flinch. They don't sleep.", ['Merrow', 'You trained me, Captain.']] },
    { id: 'b03-3-still', words: ["His men didn't even blink."] },
    { id: 'a1-06-crow', words: ['The third crow brought no letter.'] },
  ],
  'boss:piet': [
    { id: 'b05-2-piet', jp: '盾持ち', words: ['Piet. Six years at your shoulder.', ['Piet', 'The King took your wife into the palace.']] },
    { id: 'b05-3-window', words: [['Piet', "She doesn't come to the window any more."]] },
  ],

  /* ---------- Act II: Hollowmere ---------- */
  'act:Act II': [
    { id: 'a2-01-sealed', words: ['Hollowmere had shut its gates.'] },
    { id: 'a2-02-curfew', words: ['One bell for curfew. One for the tithe.'] },
    { id: 'a2-02b-level', words: ['Nobody runs. Everybody watches.'] },
    { title: 'Act II', name: 'Hollowmere in Darkness', jp: '第二幕　闇のホロウミア', kanji: '闇' },
  ],
  'boss:brann': [
    { id: 'b06-1-fall', jp: 'ブラン', words: ['General Brann. An engineer, not a soldier.'] },
    { id: 'b06-2-brann', words: [['Brann', "He'd have my daughters if I opened that gate."]] },
  ],
  'boss:tithe': [
    { id: 'a3-2-ledger', jp: '十分の一', words: ['The tithe: one soul in ten.'] },
    { id: 'b07-3-names', words: ['Your household. Two names already paid.'] },
    { id: 'b3-2-cage', words: ['The debtors climb out, still holding out their coins.'] },
  ],
  'boss:choir': [
    { id: 'b2-2-mouths', jp: '戴冠の聖歌', words: ['Where Cassian was crowned.', ['The Choir', '…long live the King, long live the King…']] },
    { id: 'b2-4-shut', words: ['Silence is also a note.'] },
  ],
  'boss:rook': [
    { id: 'b09-2-rook', jp: '告白', words: ['Oswin Rook. Your oldest friend.', ['Rook', "I saw him leave the King's chamber."]] },
    { id: 'b09-3-hostages', words: [['Rook', 'He has my children too.']] },
    { id: 'b09-4-under', words: [['Rook', 'He swore us all to something under the palace.']] },
  ],
  'boss:gideon': [
    { id: 'a2-03-gate', jp: '槍の門', words: ['The palace gate. Something hung above it.'] },
    { id: 'a2-04-horse', words: ["Tomas's horse."] },
    { id: 'a2-05-eyes', kanji: ['怒', 0.8, 0.4, 112], words: [] },
    { id: 'b10-2-torch', words: [['Gideon', 'The King sends his regards.']] },
    { id: 'b10-3-balcony', words: ['He watched from the balcony.'] },
    { id: 'b10-4-blast', kanji: ['轟', 0.24, 0.42, 128], words: [] },
  ],

  /* ---------- Act III: the Marrowdeep ---------- */
  'act:Act III': [
    { id: 'a1-1-fall', kanji: ['落', 0.8, 0.44, 124], words: ['You fell. Far enough that the light became a rumour.'] },
    { id: 'a1-2-eye', words: ['Something above counted the falling, one by one.'] },
    { id: 'a1-3-stub', words: ["You held on to the candle. You don't remember deciding to."] },
    { id: 'a1-4-level', words: ['Under Hollowmere there is an older city, and under that, the Pit.'] },
    { id: 'a1-5-bones', words: ["You woke among the Bone Kings' dead. The stub was still in your fist. Unlit."] },
    { id: 'a1-6-up', words: ['Nothing that falls here is supposed to climb out.', ['Halden', 'Up.']] },
    { title: 'Act III', name: 'The Marrowdeep', jp: '第三幕　骨髄の底', kanji: '髄' },
  ],
  'boss:mother': [
    { id: 'b1-1-fall', jp: '産婆アガーテ', words: ['Agathe. Midwife to the lower wards for forty years.'] },
    { id: 'b1-2-agathe', words: [['Agathe', 'I know that scowl. Tomas came out wearing it. He screamed for an hour.']] },
    { id: 'b1-3-cradle', words: [['Agathe', "Wren never made a sound. I thought I'd lost her. Hush now. They're both asleep."]] },
    { id: 'b1-4-rise', words: [['Halden', 'Let them go, Agathe.'], ['Agathe', '…All right.']] },
  ],
  'lvl:kiln': [
    { id: 'a4-1-level', jp: '窯', words: ['The Kiln. Here they made saints the old way: by fire, by nails, by patience.'] },
    { id: 'a4-2-letter', words: [['letter', '“The sky has been red for nine days. I keep the candle going on the last of the wax. Whatever you are doing, it is working. — I”']] },
    { id: 'a4-3-stub', words: ["Your stub still won't light. You've stopped trying."] },
  ],
  'boss:saint': [
    { id: 'b4-1-fall', jp: '聖アウレル', words: ['Saint Aurel. Martyred thirteen times. The church kept needing her back.'] },
    { id: 'b4-2-mask', words: ['The gold mask comes away. Underneath, only a tired woman.'] },
    { id: 'b4-3-arms', words: [['Aurel', 'You climb well, for a dead man.']] },
    { id: 'b4-4-ghost', words: [['Aurel', 'You died on the bridge, child. Someone keeps calling you up. Go, before she stops.'], 'Rest your arms.'] },
  ],
  'lvl:breach': [
    { id: 'a5-1-level', jp: '裂け目', words: ['The Breach. Ash falls upward now.'] },
    { id: 'a5-2-sky', words: ['Above it: wind, a red sky, and a war that is not finished.'] },
    { id: 'a5-3-window', words: [['letter', "“It's almost burnt down. I'll keep it lit as long as I'm awake. Hurry.”"]] },
  ],

  /* ---------- the finale ---------- */
  'act:Finale': [
    { id: 'a6-1-field', words: ['The Host kneels in rows.'] },
    { id: 'a6-2-count', words: ['In the middle of them, a man is waiting for you with a crown on his head.', 'He is your brother.'] },
    { title: 'Finale', name: 'The Throne Beneath the Wound', jp: '終幕　傷の下の玉座', kanji: '終' },
  ],
  'boss:count': [
    { id: 'b5-1-fall', jp: '冠、崩る', kanji: ['崩', 0.78, 0.44, 124], words: ['The Crowned Wound comes apart like wet paper.'] },
    { id: 'b5-2-face', words: [['Cassian', 'I did the arithmetic. It balanced.']] },
    { id: 'b5-3-crown', words: [['Cassian', 'I forgot to count myself.'], 'The crown was always hollow.'] },
  ],
  ending: [
    { id: 'e-1-dawn', jp: 'ただの夜明け', words: ['The Wound closed like an eye that had seen enough. Dawn came up grey over Hollowmere. The ordinary kind.'] },
    { id: 'e-2-door', words: ["She had kept the candle lit for a hundred and four nights. It had a finger's width left."] },
    { id: 'e-3-light', words: ['You held out the stub. She lit it from hers.'] },
    { id: 'e-4-embrace', jp: 'それでも妻は、夫だと分かった', words: ['You were not the man who fell. She knew you anyway.'] },
    { id: 'e-5-window', words: ['Two candles in the window.', 'Fall seven times. Stand up eight.'], jp: '七転八起' },
  ],
};
