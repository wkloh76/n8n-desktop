const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    startN8n: (dbConfig) => ipcRenderer.send('start-n8n', dbConfig),
    onLog: (callback) => ipcRenderer.on('n8n-log', (event, msg) => callback(msg))
});
