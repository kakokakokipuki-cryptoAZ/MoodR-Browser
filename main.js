const { app, BrowserWindow, Menu, session, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { ElectronBlocker } = require('@ghostery/adblocker-electron');
const fetch = require('cross-fetch');

const isMac = process.platform === 'darwin';

// Use clean local AppData path outside OneDrive to avoid Chromium cache locks
app.setPath('userData', path.join(app.getPath('appData'), 'MoodR'));

const DEFAULT_SHORTCUTS = {
  'new-tab': isMac ? 'Cmd+T' : 'Ctrl+T',
  'new-private-tab': isMac ? 'Cmd+Shift+N' : 'Ctrl+Shift+N',
  'close-tab': isMac ? 'Cmd+W' : 'Ctrl+W',
  'focus-address-bar': isMac ? 'Cmd+L' : 'Ctrl+L',
  'reload-tab': isMac ? 'Cmd+R' : 'Ctrl+R',
  'go-back': isMac ? 'Cmd+[' : 'Alt+ArrowLeft',
  'go-forward': isMac ? 'Cmd+]' : 'Alt+ArrowRight',
  'toggle-history': isMac ? 'Cmd+H' : 'Ctrl+H',
  'open-settings': isMac ? 'Cmd+,' : 'Ctrl+,',
  'toggle-editor': isMac ? 'Cmd+Shift+E' : 'Ctrl+Shift+E',
  'toggle-devtools': isMac ? 'Cmd+Alt+I' : 'Ctrl+Shift+I',
  'next-tab': 'Ctrl+Tab',
  'prev-tab': 'Ctrl+Shift+Tab'
};

let mainWindow = null;
let blocker = null;
let adBlockerEnabled = true;
let blockedCount = 0;
let currentShortcuts = { ...DEFAULT_SHORTCUTS };
let siteShortcuts = [];
let isRecordingShortcut = false;
let devToolsDockMode = 'bottom';
let languagePreference = 'auto';

function getEffectiveLocale() {
  const sys = (app.getLocale() || 'en-US').toLowerCase();
  if (languagePreference === 'ja') return 'ja-JP';
  if (languagePreference === 'en') return 'en-US';
  return sys.startsWith('ja') ? 'ja-JP' : 'en-US';
}

function getExtensionsFilePath() {
  return path.join(app.getPath('userData'), 'extensions.json');
}

function readSavedExtensionPaths() {
  try {
    const filePath = getExtensionsFilePath();
    if (!fs.existsSync(filePath)) return [];
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSavedExtensionPaths(paths) {
  try {
    fs.writeFileSync(getExtensionsFilePath(), JSON.stringify(paths, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save extension paths:', err);
  }
}

function getExtensionsApi() {
  return session.defaultSession.extensions || session.defaultSession;
}

function getLoadedExtensionsInfo() {
  try {
    const api = getExtensionsApi();
    const loaded = typeof api.getAllExtensions === 'function' ? api.getAllExtensions() : [];
    return loaded.map((ext) => ({
      id: ext.id,
      name: ext.name,
      version: ext.version,
      path: ext.path
    }));
  } catch (err) {
    console.error('Failed to get loaded extensions:', err);
    return [];
  }
}

async function loadSavedExtensions() {
  const savedPaths = readSavedExtensionPaths();
  const validPaths = [];
  const api = getExtensionsApi();

  for (const extPath of savedPaths) {
    if (fs.existsSync(extPath)) {
      try {
        if (typeof api.loadExtension === 'function') {
          await api.loadExtension(extPath, { allowFileAccess: true });
          validPaths.push(extPath);
        }
      } catch (err) {
        console.error(`Failed to load extension at ${extPath}:`, err);
      }
    }
  }

  if (validPaths.length !== savedPaths.length) {
    writeSavedExtensionPaths(validPaths);
  }
}

function getAllManagedSessions() {
  return [session.defaultSession, session.fromPartition('temp:private')];
}

async function setupAdBlocker() {
  try {
    blocker = await ElectronBlocker.fromPrebuiltAdsAndTracking(fetch);
    blocker.enableBlockingInSession(session.defaultSession);

    const privSession = session.fromPartition('temp:private');
    privSession.webRequest.onBeforeRequest({ urls: ['<all_urls>'] }, (details, callback) => {
      if (adBlockerEnabled && blocker) {
        return blocker.onBeforeRequest(details, callback);
      }
      callback({ cancel: false });
    });
    privSession.webRequest.onHeadersReceived({ urls: ['<all_urls>'] }, (details, callback) => {
      if (adBlockerEnabled && blocker) {
        return blocker.onHeadersReceived(details, callback);
      }
      callback({ cancel: false });
    });

    blocker.on('request-blocked', () => {
      blockedCount += 1;
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('adblocker-state', {
          enabled: adBlockerEnabled,
          count: blockedCount
        });
      }
    });
  } catch (err) {
    console.error('Failed to initialize ad blocker:', err);
  }
}

function normalizeInputToCombo(input) {
  const key = input.key;
  if (!key || ['Control', 'Meta', 'Alt', 'Shift'].includes(key)) {
    return null;
  }

  const parts = [];
  if (input.control) parts.push('Ctrl');
  if (input.meta) parts.push('Cmd');
  if (input.alt) parts.push('Alt');
  if (input.shift) parts.push('Shift');

  let normalizedKey = key;
  if (input.alt && typeof input.code === 'string' && /^Key[A-Z]$/.test(input.code)) {
    normalizedKey = input.code.slice(3);
  } else if (normalizedKey.length === 1) {
    normalizedKey = normalizedKey.toUpperCase();
  } else if (normalizedKey === ' ') {
    normalizedKey = 'Space';
  }

  parts.push(normalizedKey);
  return parts.join('+');
}

function sendShortcut(action) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('shortcut', action);
  }
}

function matchesDomainPattern(urlStr, pattern) {
  if (!pattern) return false;
  const trimmed = pattern.trim().toLowerCase();
  if (trimmed === '*') return true;
  try {
    const u = new URL(urlStr);
    const hostWithPort = u.host.toLowerCase();
    const hostname = u.hostname.toLowerCase();
    if (trimmed.includes('/')) {
      return `${hostWithPort}${u.pathname}`.toLowerCase().startsWith(trimmed);
    }
    return (
      hostWithPort === trimmed ||
      hostname === trimmed ||
      hostname.endsWith('.' + trimmed)
    );
  } catch {
    return false;
  }
}

function attachInputInterceptor(contents) {
  contents.on('before-input-event', (event, input) => {
    const isMain = mainWindow && !mainWindow.isDestroyed() && contents.id === mainWindow.webContents.id;
    const isWebview = contents.getType() === 'webview';
    if ((!isMain && !isWebview) || input.type !== 'keyDown' || isRecordingShortcut) return;

    const combo = normalizeInputToCombo(input);
    if (!combo) return;

    for (const [action, shortcut] of Object.entries(currentShortcuts)) {
      if (shortcut && shortcut === combo) {
        event.preventDefault();
        sendShortcut(action);
        return;
      }
    }

    if (combo === 'F12') {
      event.preventDefault();
      sendShortcut('toggle-devtools');
      return;
    }

    if (isWebview) {
      const currentUrl = contents.getURL();
      for (const rule of siteShortcuts) {
        if (rule.combo === combo && matchesDomainPattern(currentUrl, rule.domain)) {
          event.preventDefault();
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('trigger-site-shortcut', rule);
          }
          return;
        }
      }
    }
  });
}

function createMenu() {
  const template = [
    ...(isMac
      ? [
          {
            label: 'MoodR',
            submenu: [
              { role: 'about' },
              { type: 'separator' },
              { role: 'services' },
              { type: 'separator' },
              { role: 'hide' },
              { role: 'hideOthers' },
              { role: 'unhide' },
              { type: 'separator' },
              { role: 'quit' }
            ]
          }
        ]
      : []),
    {
      label: 'File',
      submenu: [isMac ? { role: 'close' } : { role: 'quit' }]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' }
      ]
    },
    {
      label: 'View',
      submenu: [{ role: 'toggleDevTools' }, { role: 'togglefullscreen' }]
    }
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  const windowOptions = {
    title: 'MoodR',
    width: 1280,
    height: 820,
    minWidth: 320,
    minHeight: 400,
    backgroundColor: '#121316',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      webviewTag: true,
      contextIsolation: true,
      nodeIntegration: false
    }
  };

  if (isMac) {
    windowOptions.titleBarStyle = 'hiddenInset';
    windowOptions.trafficLightPosition = { x: 14, y: 12 };
  } else {
    windowOptions.titleBarStyle = 'hidden';
    windowOptions.titleBarOverlay = {
      color: '#141417',
      symbolColor: '#e4e4e7',
      height: 38
    };
  }

  mainWindow = new BrowserWindow(windowOptions);
  mainWindow.loadFile('index.html');

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// IPC Handlers
ipcMain.on('last-tab-closed', () => {
  if (isMac) {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.close();
    }
  } else {
    app.quit();
  }
});

ipcMain.handle('get-adblocker-state', () => ({
  enabled: adBlockerEnabled,
  count: blockedCount
}));

ipcMain.handle('toggle-adblocker', () => {
  if (!blocker) {
    return { enabled: adBlockerEnabled, count: blockedCount };
  }
  if (adBlockerEnabled) {
    blocker.disableBlockingInSession(session.defaultSession);
    adBlockerEnabled = false;
  } else {
    blocker.enableBlockingInSession(session.defaultSession);
    adBlockerEnabled = true;
  }
  return { enabled: adBlockerEnabled, count: blockedCount };
});

ipcMain.handle('get-extensions', () => getLoadedExtensionsInfo());

ipcMain.handle('load-extension', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Unpacked Chrome Extension Folder',
    properties: ['openDirectory']
  });

  if (result.canceled || result.filePaths.length === 0) {
    return { canceled: true, extensions: getLoadedExtensionsInfo() };
  }

  const extPath = result.filePaths[0];
  try {
    const api = getExtensionsApi();
    await api.loadExtension(extPath, { allowFileAccess: true });
    const saved = readSavedExtensionPaths();
    if (!saved.includes(extPath)) {
      saved.push(extPath);
      writeSavedExtensionPaths(saved);
    }
    return { canceled: false, extensions: getLoadedExtensionsInfo() };
  } catch (err) {
    return { canceled: false, error: err.message, extensions: getLoadedExtensionsInfo() };
  }
});

ipcMain.handle('remove-extension', async (_event, extId, extPath) => {
  try {
    const api = getExtensionsApi();
    if (typeof api.removeExtension === 'function') {
      await api.removeExtension(extId);
    }
  } catch (err) {
    console.error('Failed to remove extension:', err);
  }
  const saved = readSavedExtensionPaths().filter((p) => p !== extPath);
  writeSavedExtensionPaths(saved);
  return getLoadedExtensionsInfo();
});

ipcMain.handle('clear-private-session', async () => {
  try {
    const privSession = session.fromPartition('temp:private');
    await privSession.clearStorageData();
    await privSession.clearCache();
  } catch (err) {
    console.error('Failed to clear private session:', err);
  }
});

ipcMain.handle('clear-cache-and-cookies', async () => {
  try {
    await session.defaultSession.clearStorageData();
    await session.defaultSession.clearCache();
    return true;
  } catch (err) {
    console.error('Failed to clear cache and cookies:', err);
    return false;
  }
});

ipcMain.on('update-shortcuts', (_event, shortcuts) => {
  if (shortcuts && typeof shortcuts === 'object') {
    currentShortcuts = { ...DEFAULT_SHORTCUTS, ...shortcuts };
  }
});

ipcMain.on('update-site-shortcuts', (_event, rules) => {
  siteShortcuts = Array.isArray(rules) ? rules : [];
});

ipcMain.on('set-shortcut-recording', (_event, recording) => {
  isRecordingShortcut = Boolean(recording);
});

ipcMain.on('set-devtools-dock', (_event, mode) => {
  if (['bottom', 'right', 'undocked'].includes(mode)) {
    devToolsDockMode = mode;
  }
});

ipcMain.on('toggle-webview-devtools', (_event, webContentsId, mode) => {
  const { webContents } = require('electron');
  const wc = webContents.fromId(webContentsId);
  if (!wc || wc.isDestroyed()) return;
  if (wc.isDevToolsOpened()) {
    wc.closeDevTools();
  } else {
    wc.openDevTools({ mode: mode || devToolsDockMode });
  }
});

ipcMain.on('open-shell-devtools', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }
});

ipcMain.handle('get-locale-info', () => ({
  systemLocale: app.getLocale(),
  preference: languagePreference
}));

ipcMain.on('set-language-preference', (_event, pref) => {
  if (['auto', 'en', 'ja'].includes(pref)) {
    languagePreference = pref;
  }
});

ipcMain.on('set-titlebar-height', (_event, height) => {
  if (!isMac && mainWindow && !mainWindow.isDestroyed() && typeof mainWindow.setTitleBarOverlay === 'function') {
    const clamped = Math.max(30, Math.min(44, Number(height) || 38));
    mainWindow.setTitleBarOverlay({
      color: '#141417',
      symbolColor: '#e4e4e7',
      height: clamped
    });
  }
});

app.on('web-contents-created', (_event, contents) => {
  attachInputInterceptor(contents);

  if (contents.getType() === 'webview') {
    contents.setWindowOpenHandler(({ url }) => {
      if (url && mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('open-url-in-tab', {
          url,
          isPrivate: contents.session === session.fromPartition('temp:private')
        });
      }
      return { action: 'deny' };
    });

    contents.on('context-menu', (_e, params) => {
      const menu = Menu.buildFromTemplate([
        {
          label: 'Back',
          enabled: contents.navigationHistory.canGoBack(),
          click: () => contents.navigationHistory.goBack()
        },
        {
          label: 'Forward',
          enabled: contents.navigationHistory.canGoForward(),
          click: () => contents.navigationHistory.goForward()
        },
        {
          label: 'Reload',
          click: () => contents.reload()
        },
        { type: 'separator' },
        ...(params.selectionText
          ? [
              { role: 'copy' },
              { type: 'separator' }
            ]
          : []),
        {
          label: 'Inspect Element',
          click: () => {
            if (!contents.isDevToolsOpened()) {
              contents.openDevTools({ mode: devToolsDockMode });
            }
            contents.inspectElement(params.x, params.y);
          }
        }
      ]);
      menu.popup({ window: mainWindow });
    });
  }
});

function configureUserAgentAndPermissions() {
  const ALLOWED_PERMISSIONS = new Set([
    'publickey-credentials-get',
    'publickey-credentials-create',
    'clipboard-read',
    'clipboard-sanitized-write',
    'fullscreen',
    'notifications'
  ]);

  getAllManagedSessions().forEach((sess) => {
    const rawUA = sess.getUserAgent();
    const cleanUA = rawUA
      .replace(/\s*Electron\/[^\s]+/gi, '')
      .replace(/\s*MoodR\/[^\s]+/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
    sess.setUserAgent(cleanUA);

    sess.setPermissionRequestHandler((_webContents, permission, callback) => {
      callback(ALLOWED_PERMISSIONS.has(permission));
    });

    sess.setPermissionCheckHandler((_webContents, permission) => {
      return ALLOWED_PERMISSIONS.has(permission);
    });

    sess.webRequest.onBeforeSendHeaders((details, callback) => {
      const headers = { ...details.requestHeaders };
      const locale = getEffectiveLocale();
      headers['Accept-Language'] = locale.startsWith('ja')
        ? 'ja-JP,ja;q=0.9,en-US;q=0.8,en;q=0.7'
        : 'en-US,en;q=0.9';
      callback({ requestHeaders: headers });
    });
  });
}

app.whenReady().then(async () => {
  app.setName('MoodR');
  configureUserAgentAndPermissions();
  await setupAdBlocker();
  await loadSavedExtensions();
  createMenu();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (!isMac) {
    app.quit();
  }
});
