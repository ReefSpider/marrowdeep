'use strict';
/* the only things the game can ask of the computer (window.desk); main.js answers */
const { contextBridge, ipcRenderer } = require('electron');
const coop = ipcRenderer.sendSync('desk:coopInfo');
contextBridge.exposeInMainWorld('desk', {
  steam: ipcRenderer.sendSync('desk:steam'),
  isFull: () => ipcRenderer.sendSync('desk:isFull'),
  fullscreen: on => ipcRenderer.send('desk:full', !!on),
  readSave: () => ipcRenderer.sendSync('desk:readSave'),
  writeSave: text => ipcRenderer.send('desk:writeSave', text),
  saveAs: (name, text) => ipcRenderer.invoke('desk:saveAs', name, text),
  achieve: id => ipcRenderer.send('desk:achieve', id),
  quit: () => ipcRenderer.send('desk:quit'),
  /* only while Steam is running (steam-coop.js) */
  coop: coop && {
    name: coop.name,
    boot: coop.boot,
    host: version => ipcRenderer.invoke('desk:coopHost', version),
    join: code => ipcRenderer.invoke('desk:coopJoin', code),
    send: (who, text) => ipcRenderer.send('desk:coopSend', who, text),
    invite: () => ipcRenderer.send('desk:coopInvite'),
    leave: () => ipcRenderer.send('desk:coopLeave'),
    on: f => ipcRenderer.on('desk:coop', (_, what, who, text) => f(what, who, text)),
  },
});
