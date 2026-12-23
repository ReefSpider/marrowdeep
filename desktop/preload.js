'use strict';
/* the only things the game can ask of the computer (window.desk); main.js answers */
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desk', {
  steam: ipcRenderer.sendSync('desk:steam'),
  isFull: () => ipcRenderer.sendSync('desk:isFull'),
  fullscreen: on => ipcRenderer.send('desk:full', !!on),
  readSave: () => ipcRenderer.sendSync('desk:readSave'),
  writeSave: text => ipcRenderer.send('desk:writeSave', text),
  saveAs: (name, text) => ipcRenderer.invoke('desk:saveAs', name, text),
  achieve: id => ipcRenderer.send('desk:achieve', id),
  quit: () => ipcRenderer.send('desk:quit'),
});
