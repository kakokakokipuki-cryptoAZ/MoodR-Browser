const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  onShortcut: (callback) => {
    const listener = (_event, action) => callback(action);
    ipcRenderer.on('shortcut', listener);
    return () => ipcRenderer.removeListener('shortcut', listener);
  },
  lastTabClosed: () => ipcRenderer.send('last-tab-closed'),
  getAdBlockerState: () => ipcRenderer.invoke('get-adblocker-state'),
  toggleAdBlocker: () => ipcRenderer.invoke('toggle-adblocker'),
  onAdBlockerState: (callback) => {
    const listener = (_event, state) => callback(state);
    ipcRenderer.on('adblocker-state', listener);
    return () => ipcRenderer.removeListener('adblocker-state', listener);
  },
  getExtensions: () => ipcRenderer.invoke('get-extensions'),
  loadExtension: () => ipcRenderer.invoke('load-extension'),
  removeExtension: (id, extPath) => ipcRenderer.invoke('remove-extension', id, extPath),
  updateShortcuts: (shortcuts) => ipcRenderer.send('update-shortcuts', shortcuts),
  updateSiteShortcuts: (rules) => ipcRenderer.send('update-site-shortcuts', rules),
  onTriggerSiteShortcut: (callback) => {
    const listener = (_event, rule) => callback(rule);
    ipcRenderer.on('trigger-site-shortcut', listener);
    return () => ipcRenderer.removeListener('trigger-site-shortcut', listener);
  },
  setShortcutRecording: (recording) => ipcRenderer.send('set-shortcut-recording', recording),
  setDevToolsDock: (mode) => ipcRenderer.send('set-devtools-dock', mode),
  toggleWebviewDevTools: (webContentsId, mode) =>
    ipcRenderer.send('toggle-webview-devtools', webContentsId, mode),
  openShellDevTools: () => ipcRenderer.send('open-shell-devtools'),
  clearPrivateSession: () => ipcRenderer.invoke('clear-private-session'),
  clearCacheAndCookies: () => ipcRenderer.invoke('clear-cache-and-cookies'),
  getLocaleInfo: () => ipcRenderer.invoke('get-locale-info'),
  setLanguagePreference: (pref) => ipcRenderer.send('set-language-preference', pref),
  setTitleBarHeight: (height) => ipcRenderer.send('set-titlebar-height', height),
  onOpenUrlInTab: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on('open-url-in-tab', listener);
    return () => ipcRenderer.removeListener('open-url-in-tab', listener);
  }
});
