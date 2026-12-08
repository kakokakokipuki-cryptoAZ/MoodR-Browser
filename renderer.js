const tabsListEl = document.getElementById('tabs-list');
const newTabBtn = document.getElementById('new-tab-btn');
const newPrivateTabBtn = document.getElementById('new-private-tab-btn');
const backBtn = document.getElementById('back-btn');
const forwardBtn = document.getElementById('forward-btn');
const reloadBtn = document.getElementById('reload-btn');
const reloadIcon = document.getElementById('reload-icon');
const stopIcon = document.getElementById('stop-icon');
const homeBtn = document.getElementById('home-btn');
const addressForm = document.getElementById('address-form');
const addressBar = document.getElementById('address-bar');
const webviewContainer = document.getElementById('webview-container');

const shieldBtn = document.getElementById('shield-btn');
const shieldCountEl = document.getElementById('shield-count');
const historyBtn = document.getElementById('history-btn');
const historyDrawer = document.getElementById('history-drawer');
const closeHistoryBtn = document.getElementById('close-history-btn');
const clearHistoryBtn = document.getElementById('clear-history-btn');
const historySearchEl = document.getElementById('history-search');
const historyListEl = document.getElementById('history-list');

const settingsBtn = document.getElementById('settings-btn');
const devtoolsBtn = document.getElementById('devtools-btn');
const devtoolsDockSelect = document.getElementById('devtools-dock-select');
const openShellDevtoolsBtn = document.getElementById('open-shell-devtools-btn');
const siteShortcutsBtn = document.getElementById('site-shortcuts-btn');
const editorToggleBtn = document.getElementById('editor-toggle-btn');
const mainWorkspace = document.getElementById('main-workspace');
const editorResizer = document.getElementById('editor-resizer');
const liveEditorPanel = document.getElementById('live-editor-panel');
const closeEditorBtn = document.getElementById('close-editor-btn');
const editorLayoutBtn = document.getElementById('editor-layout-btn');
const editorModeBtns = document.querySelectorAll('.editor-mode-btn');
const codeTabBtns = document.querySelectorAll('.code-tab');
const codeTextarea = document.getElementById('code-textarea');
const lineNumbersEl = document.getElementById('line-numbers');
const sandboxPreviewWrap = document.getElementById('sandbox-preview-wrap');
const sandboxPreview = document.getElementById('sandbox-preview');
const applyInjectBtn = document.getElementById('apply-inject-btn');
const exportHtmlBtn = document.getElementById('export-html-btn');
const autoSaveLabel = document.getElementById('auto-save-label');
const autoSaveDomainCheckbox = document.getElementById('auto-save-domain');

const settingsModal = document.getElementById('settings-modal');
const closeSettingsBtn = document.getElementById('close-settings-btn');
const modalTabs = document.querySelectorAll('.modal-tab');
const loadExtensionBtn = document.getElementById('load-extension-btn');
const extensionErrorEl = document.getElementById('extension-error');
const extensionsListEl = document.getElementById('extensions-list');
const shortcutsListEl = document.getElementById('shortcuts-list');
const resetShortcutsBtn = document.getElementById('reset-shortcuts-btn');

const siteShortcutForm = document.getElementById('site-shortcut-form');
const ssDomainInput = document.getElementById('ss-domain');
const ssComboBtn = document.getElementById('ss-combo-btn');
const ssActionTypeSelect = document.getElementById('ss-action-type');
const ssPayloadInput = document.getElementById('ss-payload');
const siteShortcutsListEl = document.getElementById('site-shortcuts-list');

const autoDeleteHistoryToggle = document.getElementById('auto-delete-history-toggle');
const manualClearHistoryBtn = document.getElementById('manual-clear-history-btn');
const manualClearCacheBtn = document.getElementById('manual-clear-cache-btn');
const ramSaverToggle = document.getElementById('ram-saver-toggle');
const ramSaverTimeoutSelect = document.getElementById('ram-saver-timeout');
const privacyStatusMsg = document.getElementById('privacy-status-msg');
const languageSelect = document.getElementById('language-select');
const tabBarEl = document.getElementById('tab-bar');
const moreMenuBtn = document.getElementById('more-menu-btn');
const moreMenuPopover = document.getElementById('more-menu-popover');

const NEWTAB_URL = new URL('newtab.html', window.location.href).href;
const HISTORY_STORAGE_KEY = 'moodr_history';
const SHORTCUTS_STORAGE_KEY = 'moodr_shortcuts';
const SITE_SHORTCUTS_STORAGE_KEY = 'moodr_site_shortcuts';
const SITE_TWEAKS_STORAGE_KEY = 'moodr_site_tweaks';
const DEVTOOLS_DOCK_STORAGE_KEY = 'moodr_devtools_dock';
const AUTO_DELETE_HISTORY_KEY = 'moodr_auto_delete_history';
const RAM_SAVER_ENABLED_KEY = 'moodr_ram_saver_enabled';
const RAM_SAVER_MINUTES_KEY = 'moodr_ram_saver_minutes';
const LANGUAGE_STORAGE_KEY = 'moodr_language';

const platform = window.electronAPI?.platform || 'win32';
const isMac = platform === 'darwin';
document.body.classList.add(`platform-${platform}`);

const SHORTCUT_ACTIONS = [
  { id: 'new-tab', label: 'New Tab' },
  { id: 'new-private-tab', label: 'New Private Tab' },
  { id: 'close-tab', label: 'Close Tab' },
  { id: 'focus-address-bar', label: 'Focus Address Bar' },
  { id: 'reload-tab', label: 'Reload Tab' },
  { id: 'go-back', label: 'Back' },
  { id: 'go-forward', label: 'Forward' },
  { id: 'toggle-history', label: 'Toggle History' },
  { id: 'open-settings', label: 'Open Settings' },
  { id: 'toggle-editor', label: 'Toggle Live Editor' },
  { id: 'toggle-devtools', label: 'Toggle DevTools' },
  { id: 'next-tab', label: 'Next Tab' },
  { id: 'prev-tab', label: 'Previous Tab' }
];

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

let tabs = [];
let activeTabId = null;
let tabCounter = 0;
let recordingActionId = null;

function isNewTabUrl(url) {
  return !url || url === NEWTAB_URL || url.endsWith('/newtab.html');
}

function resolveInputToUrl(rawInput) {
  const input = rawInput.trim();
  if (!input) return NEWTAB_URL;

  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(input)) {
    return input;
  }

  const isDomain =
    !/\s/.test(input) &&
    (/^localhost(:\d+)?(\/.*)?$/i.test(input) ||
      /^(\d{1,3}\.){3}\d{1,3}(:\d+)?(\/.*)?$/.test(input) ||
      /^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+(:[0-9]+)?(\/.*)?$/.test(input));

  if (isDomain) {
    return `https://${input}`;
  }

  return `https://www.google.com/search?q=${encodeURIComponent(input)}`;
}

function getActiveTab() {
  return tabs.find((t) => t.id === activeTabId) || null;
}

function updateToolbarState() {
  const activeTab = getActiveTab();
  if (!activeTab) {
    backBtn.disabled = true;
    forwardBtn.disabled = true;
    addressBar.value = '';
    reloadIcon.classList.remove('hidden');
    stopIcon.classList.add('hidden');
    return;
  }

  const wv = activeTab.webview;
  if (!wv) {
    backBtn.disabled = true;
    forwardBtn.disabled = true;
  } else {
    try {
      backBtn.disabled = !wv.canGoBack();
      forwardBtn.disabled = !wv.canGoForward();
    } catch {
      backBtn.disabled = true;
      forwardBtn.disabled = true;
    }
  }

  if (document.activeElement !== addressBar) {
    addressBar.value = isNewTabUrl(activeTab.url) ? '' : activeTab.url;
  }

  if (activeTab.loading) {
    reloadIcon.classList.add('hidden');
    stopIcon.classList.remove('hidden');
  } else {
    reloadIcon.classList.remove('hidden');
    stopIcon.classList.add('hidden');
  }
}

function renderTabs() {
  tabsListEl.innerHTML = '';

  tabs.forEach((tab) => {
    const tabEl = document.createElement('div');
    tabEl.className = `tab${tab.id === activeTabId ? ' active' : ''}${tab.private ? ' private' : ''}${tab.sleeping ? ' sleeping' : ''}`;
    tabEl.title = tab.sleeping
      ? `Sleeping (RAM Saved) — ${tab.title || 'New Tab'}`
      : tab.title || 'New Tab';

    const iconWrap = document.createElement('span');
    iconWrap.className = 'tab-icon-wrap';

    if (tab.loading) {
      const spinner = document.createElement('span');
      spinner.className = 'tab-spinner';
      iconWrap.appendChild(spinner);
    } else if (tab.favicon) {
      const img = document.createElement('img');
      img.className = 'tab-favicon';
      img.src = tab.favicon;
      img.alt = '';
      img.onerror = () => img.remove();
      iconWrap.appendChild(img);
    }

    const titleEl = document.createElement('span');
    titleEl.className = 'tab-title';
    titleEl.textContent = tab.title || (tab.private ? 'Private Tab' : 'New Tab');

    tabEl.appendChild(iconWrap);
    if (tab.private) {
      const privBadge = document.createElement('span');
      privBadge.className = 'tab-private-badge';
      privBadge.textContent = 'Private';
      tabEl.appendChild(privBadge);
    }
    if (tab.sleeping) {
      const sleepBadge = document.createElement('span');
      sleepBadge.className = 'tab-sleep-badge';
      sleepBadge.textContent = 'zzz';
      sleepBadge.title = 'Sleeping (RAM Saved)';
      tabEl.appendChild(sleepBadge);
    }
    tabEl.appendChild(titleEl);

    const closeBtn = document.createElement('button');
    closeBtn.className = 'tab-close';
    closeBtn.innerHTML = '&times;';
    closeBtn.title = 'Close Tab';
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeTab(tab.id);
    });

    tabEl.appendChild(closeBtn);
    tabEl.addEventListener('click', () => switchTab(tab.id));
    tabsListEl.appendChild(tabEl);
  });

  updateNarrowTabs();
}

function updateNarrowTabs() {
  const tabEls = tabsListEl.querySelectorAll('.tab');
  tabEls.forEach((el) => {
    el.classList.toggle('narrow', el.offsetWidth > 0 && el.offsetWidth < 70);
  });
}

function syncTitleBarHeight() {
  if (!isMac && tabBarEl && window.electronAPI?.setTitleBarHeight) {
    window.electronAPI.setTitleBarHeight(Math.round(tabBarEl.offsetHeight));
  }
}

window.addEventListener('resize', () => {
  updateNarrowTabs();
  syncTitleBarHeight();
});

function attachWebviewToTab(tab) {
  const webview = document.createElement('webview');
  if (tab.private) {
    webview.setAttribute('partition', 'temp:private');
  }
  webview.src = tab.url;
  webview.setAttribute('allowpopups', '');

  webview.addEventListener('did-start-loading', () => {
    tab.loading = true;
    renderTabs();
    if (tab.id === activeTabId) updateToolbarState();
  });

  webview.addEventListener('did-stop-loading', () => {
    tab.loading = false;
    renderTabs();
    if (tab.id === activeTabId) updateToolbarState();
  });

  webview.addEventListener('did-finish-load', () => {
    applySavedSiteTweaks(tab);
    if (tab.id === activeTabId && editorMode === 'inject' && !liveEditorPanel.classList.contains('hidden')) {
      syncEditorToActiveDomain();
    }
  });

  webview.addEventListener('page-title-updated', (e) => {
    tab.title = e.title || 'New Tab';
    renderTabs();
    if (!tab.private) {
      updateHistoryTitle(tab.url, tab.title);
    }
  });

  webview.addEventListener('page-favicon-updated', (e) => {
    if (Array.isArray(e.favicons) && e.favicons.length > 0) {
      tab.favicon = e.favicons[0];
      renderTabs();
    }
  });

  const syncUrl = (url) => {
    tab.url = url;
    if (tab.id === activeTabId) updateToolbarState();
    if (!tab.private) {
      recordHistory(url, tab.title);
    }
  };

  webview.addEventListener('did-navigate', (e) => syncUrl(e.url));
  webview.addEventListener('did-navigate-in-page', (e) => {
    if (e.isMainFrame) syncUrl(e.url);
  });

  webview.addEventListener('new-window', (e) => {
    if (e.url) createTab(e.url, tab.private);
  });

  tab.webview = webview;
  tab.sleeping = false;
  webviewContainer.appendChild(webview);
}

function createTab(initialUrl = NEWTAB_URL, isPrivate = false) {
  tabCounter += 1;
  const id = `tab-${tabCounter}`;

  const tab = {
    id,
    title: isPrivate ? 'Private Tab' : 'New Tab',
    url: initialUrl,
    favicon: '',
    loading: false,
    private: isPrivate,
    sleeping: false,
    lastActiveAt: Date.now(),
    webview: null
  };

  attachWebviewToTab(tab);
  tabs.push(tab);
  switchTab(id);

  if (isNewTabUrl(initialUrl)) {
    addressBar.focus();
  }
}

function wakeTab(tab) {
  if (!tab.sleeping) return;
  attachWebviewToTab(tab);
  tab.lastActiveAt = Date.now();
}

function sleepTab(tab) {
  if (tab.sleeping || !tab.webview) return;
  try {
    if (tab.webview.isCurrentlyAudible()) return;
  } catch {
    // Ignore if webview not ready
  }
  tab.webview.remove();
  tab.webview = null;
  tab.loading = false;
  tab.sleeping = true;
  renderTabs();
}

function switchTab(id) {
  const prevTab = getActiveTab();
  if (prevTab) prevTab.lastActiveAt = Date.now();

  activeTabId = id;
  const nextTab = getActiveTab();
  if (nextTab) {
    if (nextTab.sleeping) wakeTab(nextTab);
    nextTab.lastActiveAt = Date.now();
  }

  tabs.forEach((tab) => {
    if (tab.webview) {
      tab.webview.classList.toggle('active', tab.id === id);
    }
  });
  renderTabs();
  updateToolbarState();
}

function cycleTab(offset) {
  if (tabs.length < 2) return;
  const idx = tabs.findIndex((t) => t.id === activeTabId);
  const nextIdx = (idx + offset + tabs.length) % tabs.length;
  switchTab(tabs[nextIdx].id);
}

function closeTab(id) {
  const index = tabs.findIndex((t) => t.id === id);
  if (index === -1) return;

  const [removed] = tabs.splice(index, 1);
  if (removed.webview) {
    removed.webview.remove();
  }

  if (removed.private && !tabs.some((t) => t.private)) {
    window.electronAPI?.clearPrivateSession();
  }

  if (tabs.length === 0) {
    window.electronAPI?.lastTabClosed();
    return;
  }

  if (activeTabId === id) {
    const nextTab = tabs[Math.min(index, tabs.length - 1)];
    switchTab(nextTab.id);
  } else {
    renderTabs();
  }
}

// --- History ---
function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(items) {
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items.slice(0, 500)));
}

function recordHistory(url, title) {
  if (!url || isNewTabUrl(url) || url === 'about:blank') return;
  const items = loadHistory();
  if (items[0] && items[0].url === url && Date.now() - items[0].timestamp < 3000) {
    return;
  }
  items.unshift({ url, title: title || url, timestamp: Date.now() });
  saveHistory(items);
  if (!historyDrawer.classList.contains('hidden')) {
    renderHistory();
  }
}

function updateHistoryTitle(url, title) {
  if (!url || !title || isNewTabUrl(url)) return;
  const items = loadHistory();
  if (items[0] && items[0].url === url) {
    items[0].title = title;
    saveHistory(items);
    if (!historyDrawer.classList.contains('hidden')) {
      renderHistory();
    }
  }
}

function renderHistory() {
  const query = historySearchEl.value.trim().toLowerCase();
  const items = loadHistory().filter(
    (item) =>
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.url.toLowerCase().includes(query)
  );

  historyListEl.innerHTML = '';
  if (items.length === 0) {
    historyListEl.innerHTML = '<div class="empty-state">No browsing history yet.</div>';
    return;
  }

  items.forEach((item) => {
    const el = document.createElement('div');
    el.className = 'history-item';

    const titleEl = document.createElement('div');
    titleEl.className = 'history-item-title';
    titleEl.textContent = item.title || item.url;

    const metaEl = document.createElement('div');
    metaEl.className = 'history-item-meta';

    const urlEl = document.createElement('span');
    urlEl.className = 'history-item-url';
    urlEl.textContent = item.url;

    const timeEl = document.createElement('span');
    timeEl.textContent = new Date(item.timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });

    metaEl.appendChild(urlEl);
    metaEl.appendChild(timeEl);
    el.appendChild(titleEl);
    el.appendChild(metaEl);

    el.addEventListener('click', () => {
      createTab(item.url);
      historyDrawer.classList.add('hidden');
    });

    historyListEl.appendChild(el);
  });
}

function toggleHistoryDrawer() {
  const willOpen = historyDrawer.classList.contains('hidden');
  historyDrawer.classList.toggle('hidden', !willOpen);
  if (willOpen) {
    renderHistory();
    historySearchEl.focus();
  }
}

// --- Ad Blocker ---
function renderAdBlockerState(state) {
  if (!state) return;
  shieldBtn.classList.toggle('active', Boolean(state.enabled));
  shieldBtn.title = `MoodR Ad & Tracker Blocker (${state.enabled ? 'On' : 'Off'})`;
  shieldCountEl.textContent = String(state.count ?? 0);
}

async function initAdBlocker() {
  if (!window.electronAPI?.getAdBlockerState) return;
  const state = await window.electronAPI.getAdBlockerState();
  renderAdBlockerState(state);
  window.electronAPI.onAdBlockerState(renderAdBlockerState);
}

shieldBtn.addEventListener('click', async () => {
  if (!window.electronAPI?.toggleAdBlocker) return;
  const state = await window.electronAPI.toggleAdBlocker();
  renderAdBlockerState(state);
});

// --- Extensions ---
function renderExtensions(extensions) {
  extensionsListEl.innerHTML = '';
  if (!extensions || extensions.length === 0) {
    extensionsListEl.innerHTML = '<div class="empty-state">No unpacked extensions loaded.</div>';
    return;
  }

  extensions.forEach((ext) => {
    const row = document.createElement('div');
    row.className = 'ext-item';

    const info = document.createElement('div');
    info.className = 'ext-info';

    const name = document.createElement('div');
    name.className = 'ext-name';
    name.textContent = `${ext.name} (${ext.version || '1.0'})`;

    const pathEl = document.createElement('div');
    pathEl.className = 'ext-path';
    pathEl.textContent = ext.path;

    info.appendChild(name);
    info.appendChild(pathEl);

    const removeBtn = document.createElement('button');
    removeBtn.className = 'btn-secondary btn-sm';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', async () => {
      const updated = await window.electronAPI.removeExtension(ext.id, ext.path);
      renderExtensions(updated);
    });

    row.appendChild(info);
    row.appendChild(removeBtn);
    extensionsListEl.appendChild(row);
  });
}

async function refreshExtensions() {
  if (!window.electronAPI?.getExtensions) return;
  const extensions = await window.electronAPI.getExtensions();
  renderExtensions(extensions);
}

loadExtensionBtn.addEventListener('click', async () => {
  extensionErrorEl.classList.add('hidden');
  const res = await window.electronAPI.loadExtension();
  if (res.error) {
    extensionErrorEl.textContent = `Could not load extension: ${res.error}`;
    extensionErrorEl.classList.remove('hidden');
  }
  renderExtensions(res.extensions);
});

// --- Shortcuts Editor ---
function loadShortcuts() {
  try {
    const raw = localStorage.getItem(SHORTCUTS_STORAGE_KEY);
    return raw ? { ...DEFAULT_SHORTCUTS, ...JSON.parse(raw) } : { ...DEFAULT_SHORTCUTS };
  } catch {
    return { ...DEFAULT_SHORTCUTS };
  }
}

function saveShortcuts(shortcuts) {
  localStorage.setItem(SHORTCUTS_STORAGE_KEY, JSON.stringify(shortcuts));
  window.electronAPI?.updateShortcuts(shortcuts);
}

function normalizeKeyboardEvent(e) {
  if (['Control', 'Meta', 'Alt', 'Shift'].includes(e.key)) {
    return null;
  }

  const parts = [];
  if (e.ctrlKey) parts.push('Ctrl');
  if (e.metaKey) parts.push('Cmd');
  if (e.altKey) parts.push('Alt');
  if (e.shiftKey) parts.push('Shift');

  let key = e.key;
  if (e.altKey && typeof e.code === 'string' && /^Key[A-Z]$/.test(e.code)) {
    key = e.code.slice(3);
  } else if (key.length === 1) {
    key = key.toUpperCase();
  } else if (key === ' ') {
    key = 'Space';
  }

  parts.push(key);
  return parts.join('+');
}

function stopRecording() {
  recordingActionId = null;
  window.electronAPI?.setShortcutRecording(false);
  renderShortcuts();
}

function renderShortcuts() {
  const shortcuts = loadShortcuts();
  shortcutsListEl.innerHTML = '';

  SHORTCUT_ACTIONS.forEach((action) => {
    const row = document.createElement('div');
    row.className = 'shortcut-row';

    const label = document.createElement('span');
    label.className = 'shortcut-label';
    label.textContent = action.label;

    const pill = document.createElement('button');
    pill.className = `shortcut-pill${recordingActionId === action.id ? ' recording' : ''}`;
    pill.textContent =
      recordingActionId === action.id ? 'Press keys...' : shortcuts[action.id] || 'Unset';

    pill.addEventListener('click', () => {
      if (recordingActionId === action.id) {
        stopRecording();
      } else {
        recordingActionId = action.id;
        window.electronAPI?.setShortcutRecording(true);
        renderShortcuts();
      }
    });

    row.appendChild(label);
    row.appendChild(pill);
    shortcutsListEl.appendChild(row);
  });
}

window.addEventListener('keydown', (e) => {
  if (!recordingActionId && !isRecordingSiteCombo) return;
  e.preventDefault();
  e.stopPropagation();

  if (e.key === 'Escape') {
    stopRecording();
    stopSiteComboRecording();
    return;
  }

  const combo = normalizeKeyboardEvent(e);
  if (!combo) return;

  if (isRecordingSiteCombo) {
    pendingSiteCombo = combo;
    ssComboBtn.textContent = combo;
    stopSiteComboRecording();
    return;
  }

  const shortcuts = loadShortcuts();
  shortcuts[recordingActionId] = combo;
  saveShortcuts(shortcuts);
  stopRecording();
});

resetShortcutsBtn.addEventListener('click', () => {
  saveShortcuts({ ...DEFAULT_SHORTCUTS });
  stopRecording();
});

// --- Site-Specific Shortcuts ---
let isRecordingSiteCombo = false;
let pendingSiteCombo = '';

function loadSiteShortcuts() {
  try {
    const raw = localStorage.getItem(SITE_SHORTCUTS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveSiteShortcuts(rules) {
  localStorage.setItem(SITE_SHORTCUTS_STORAGE_KEY, JSON.stringify(rules));
  window.electronAPI?.updateSiteShortcuts(rules);
}

function stopSiteComboRecording() {
  isRecordingSiteCombo = false;
  ssComboBtn.classList.remove('recording');
  if (!pendingSiteCombo) ssComboBtn.textContent = 'Record Key...';
  window.electronAPI?.setShortcutRecording(false);
}

ssComboBtn.addEventListener('click', () => {
  if (isRecordingSiteCombo) {
    stopSiteComboRecording();
  } else {
    stopRecording();
    isRecordingSiteCombo = true;
    ssComboBtn.classList.add('recording');
    ssComboBtn.textContent = 'Press keys...';
    window.electronAPI?.setShortcutRecording(true);
  }
});

function renderSiteShortcuts() {
  const rules = loadSiteShortcuts();
  siteShortcutsListEl.innerHTML = '';

  if (rules.length === 0) {
    siteShortcutsListEl.innerHTML = '<div class="empty-state">No site-specific shortcuts yet.</div>';
    return;
  }

  rules.forEach((rule) => {
    const row = document.createElement('div');
    row.className = 'shortcut-row';

    const meta = document.createElement('div');
    meta.className = 'site-rule-meta';

    const domainEl = document.createElement('div');
    domainEl.className = 'site-rule-domain';
    domainEl.textContent = `${rule.domain} • ${rule.actionType === 'click' ? 'Click' : 'JS'}`;

    const payloadEl = document.createElement('div');
    payloadEl.className = 'site-rule-payload';
    payloadEl.textContent = rule.payload;

    meta.appendChild(domainEl);
    meta.appendChild(payloadEl);

    const pill = document.createElement('span');
    pill.className = 'shortcut-pill';
    pill.textContent = rule.combo;

    const delBtn = document.createElement('button');
    delBtn.className = 'btn-secondary btn-sm';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', () => {
      const updated = loadSiteShortcuts().filter((r) => r.id !== rule.id);
      saveSiteShortcuts(updated);
      renderSiteShortcuts();
    });

    row.appendChild(meta);
    row.appendChild(pill);
    row.appendChild(delBtn);
    siteShortcutsListEl.appendChild(row);
  });
}

siteShortcutForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const domain = ssDomainInput.value.trim();
  const payload = ssPayloadInput.value.trim();
  if (!pendingSiteCombo) {
    ssComboBtn.click();
    return;
  }
  if (!domain || !payload) return;

  const rules = loadSiteShortcuts();
  rules.push({
    id: `ss-${Date.now()}`,
    domain,
    combo: pendingSiteCombo,
    actionType: ssActionTypeSelect.value,
    payload
  });
  saveSiteShortcuts(rules);
  renderSiteShortcuts();

  ssDomainInput.value = '';
  ssPayloadInput.value = '';
  pendingSiteCombo = '';
  ssComboBtn.textContent = 'Record Key...';
});

if (window.electronAPI?.onTriggerSiteShortcut) {
  window.electronAPI.onTriggerSiteShortcut((rule) => {
    const tab = getActiveTab();
    if (!tab || !tab.webview) return;
    if (rule.actionType === 'click') {
      tab.webview
        .executeJavaScript(`document.querySelector(${JSON.stringify(rule.payload)})?.click()`)
        .catch(() => {});
    } else if (rule.actionType === 'js') {
      tab.webview.executeJavaScript(rule.payload).catch(() => {});
    }
  });
}

if (window.electronAPI?.onOpenUrlInTab) {
  window.electronAPI.onOpenUrlInTab(({ url, isPrivate }) => {
    if (url) createTab(url, Boolean(isPrivate));
  });
}

// --- Built-in Live HTML/CSS/JS Editor & Sandbox ---
let editorMode = 'sandbox';
let activeCodeLang = 'html';
const editorBuffers = {
  html: '<div class="card">\n  <h1>MoodR Sandbox</h1>\n  <p>Edit HTML, CSS, and JS live!</p>\n  <button id="btn">Click me</button>\n</div>',
  css: 'body {\n  font-family: system-ui, sans-serif;\n  background: #121316;\n  color: #e8eaed;\n  display: grid;\n  place-items: center;\n  min-height: 100vh;\n  margin: 0;\n}\n.card {\n  padding: 24px 32px;\n  border-radius: 12px;\n  background: #1b1d22;\n  border: 1px solid #2a2d36;\n  text-align: center;\n}',
  js: 'document.getElementById("btn")?.addEventListener("click", () => {\n  alert("Hello from MoodR Live Editor!");\n});'
};

function getHostname(urlStr) {
  try {
    if (isNewTabUrl(urlStr)) return null;
    return new URL(urlStr).hostname || null;
  } catch {
    return null;
  }
}

function loadSiteTweaks() {
  try {
    const raw = localStorage.getItem(SITE_TWEAKS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveSiteTweak(hostname, css, js, autoApply) {
  if (!hostname) return;
  const all = loadSiteTweaks();
  all[hostname] = { css, js, autoApply };
  localStorage.setItem(SITE_TWEAKS_STORAGE_KEY, JSON.stringify(all));
}

function applySavedSiteTweaks(tab) {
  const host = getHostname(tab.url);
  if (!host) return;
  const tweak = loadSiteTweaks()[host];
  if (!tweak || !tweak.autoApply) return;
  if (tweak.css) tab.webview.insertCSS(tweak.css).catch(() => {});
  if (tweak.js) tab.webview.executeJavaScript(tweak.js).catch(() => {});
}

function updateLineNumbers() {
  const lines = codeTextarea.value.split('\n').length;
  lineNumbersEl.textContent = Array.from({ length: lines }, (_, i) => i + 1).join('\n');
}

function renderSandbox() {
  if (editorMode !== 'sandbox') return;
  const doc = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>${editorBuffers.css}</style></head><body>${editorBuffers.html}<script>${editorBuffers.js}<\/script></body></html>`;
  sandboxPreview.srcdoc = doc;
}

function applyLiveInject() {
  const tab = getActiveTab();
  if (!tab || !tab.webview) return;
  if (editorBuffers.css.trim()) {
    tab.webview.insertCSS(editorBuffers.css).catch(() => {});
  }
  if (editorBuffers.js.trim()) {
    tab.webview.executeJavaScript(editorBuffers.js).catch(() => {});
  }
  const host = getHostname(tab.url);
  if (host) {
    saveSiteTweak(host, editorBuffers.css, editorBuffers.js, autoSaveDomainCheckbox.checked);
  }
}

function syncEditorToActiveDomain() {
  const tab = getActiveTab();
  const host = tab ? getHostname(tab.url) : null;
  const tweak = host ? loadSiteTweaks()[host] : null;
  autoSaveDomainCheckbox.checked = Boolean(tweak?.autoApply);
}

function setEditorMode(mode) {
  editorMode = mode;
  editorModeBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  const isSandbox = mode === 'sandbox';
  sandboxPreviewWrap.classList.toggle('hidden', !isSandbox);
  exportHtmlBtn.classList.toggle('hidden', !isSandbox);
  applyInjectBtn.classList.toggle('hidden', isSandbox);
  autoSaveLabel.classList.toggle('hidden', isSandbox);

  if (isSandbox) {
    renderSandbox();
  } else {
    syncEditorToActiveDomain();
  }
}

function setCodeLang(lang) {
  editorBuffers[activeCodeLang] = codeTextarea.value;
  activeCodeLang = lang;
  codeTabBtns.forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
  codeTextarea.value = editorBuffers[lang];
  updateLineNumbers();
}

function toggleLiveEditor() {
  const willOpen = liveEditorPanel.classList.contains('hidden');
  liveEditorPanel.classList.toggle('hidden', !willOpen);
  editorResizer.classList.toggle('hidden', !willOpen);
  editorToggleBtn.classList.toggle('active', willOpen);
  if (willOpen) {
    codeTextarea.value = editorBuffers[activeCodeLang];
    updateLineNumbers();
    if (editorMode === 'sandbox') renderSandbox();
    else syncEditorToActiveDomain();
  }
}

let sandboxDebounce = null;
codeTextarea.addEventListener('input', () => {
  editorBuffers[activeCodeLang] = codeTextarea.value;
  updateLineNumbers();
  if (editorMode === 'sandbox') {
    clearTimeout(sandboxDebounce);
    sandboxDebounce = setTimeout(renderSandbox, 200);
  }
});

codeTextarea.addEventListener('scroll', () => {
  lineNumbersEl.scrollTop = codeTextarea.scrollTop;
});

codeTextarea.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    e.preventDefault();
    const start = codeTextarea.selectionStart;
    const end = codeTextarea.selectionEnd;
    codeTextarea.value =
      codeTextarea.value.substring(0, start) + '  ' + codeTextarea.value.substring(end);
    codeTextarea.selectionStart = codeTextarea.selectionEnd = start + 2;
    editorBuffers[activeCodeLang] = codeTextarea.value;
    updateLineNumbers();
  }
});

editorModeBtns.forEach((btn) => btn.addEventListener('click', () => setEditorMode(btn.dataset.mode)));
codeTabBtns.forEach((btn) => btn.addEventListener('click', () => setCodeLang(btn.dataset.lang)));
editorToggleBtn.addEventListener('click', toggleLiveEditor);
closeEditorBtn.addEventListener('click', toggleLiveEditor);
applyInjectBtn.addEventListener('click', applyLiveInject);

autoSaveDomainCheckbox.addEventListener('change', () => {
  const tab = getActiveTab();
  const host = tab ? getHostname(tab.url) : null;
  if (host) {
    saveSiteTweak(host, editorBuffers.css, editorBuffers.js, autoSaveDomainCheckbox.checked);
  }
});

exportHtmlBtn.addEventListener('click', () => {
  const fullHtml = `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <title>MoodR Export</title>\n  <style>\n${editorBuffers.css}\n  </style>\n</head>\n<body>\n${editorBuffers.html}\n  <script>\n${editorBuffers.js}\n  </script>\n</body>\n</html>`;
  const blob = new Blob([fullHtml], { type: 'text/html' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'moodr-sandbox.html';
  a.click();
  URL.revokeObjectURL(a.href);
});

editorLayoutBtn.addEventListener('click', () => {
  const isBottom = mainWorkspace.classList.toggle('layout-bottom');
  editorLayoutBtn.textContent = isBottom ? 'Side' : 'Bottom';
  liveEditorPanel.style.width = '';
  liveEditorPanel.style.height = '';
});

let isResizingEditor = false;
editorResizer.addEventListener('mousedown', () => {
  isResizingEditor = true;
  editorResizer.classList.add('dragging');
});

window.addEventListener('mousemove', (e) => {
  if (!isResizingEditor) return;
  const rect = mainWorkspace.getBoundingClientRect();
  if (mainWorkspace.classList.contains('layout-bottom')) {
    const newHeight = Math.max(180, Math.min(rect.height - 150, rect.bottom - e.clientY));
    liveEditorPanel.style.height = `${newHeight}px`;
  } else {
    const newWidth = Math.max(280, Math.min(rect.width - 250, rect.right - e.clientX));
    liveEditorPanel.style.width = `${newWidth}px`;
  }
});

window.addEventListener('mouseup', () => {
  if (isResizingEditor) {
    isResizingEditor = false;
    editorResizer.classList.remove('dragging');
  }
});

// --- DevTools ---
function getDevToolsDockMode() {
  return localStorage.getItem(DEVTOOLS_DOCK_STORAGE_KEY) || 'bottom';
}

function setDevToolsDockMode(mode) {
  localStorage.setItem(DEVTOOLS_DOCK_STORAGE_KEY, mode);
  devtoolsDockSelect.value = mode;
  window.electronAPI?.setDevToolsDock(mode);
}

function toggleActiveTabDevTools() {
  const tab = getActiveTab();
  if (!tab || !tab.webview) return;
  const dockMode = getDevToolsDockMode();
  try {
    const wcId = tab.webview.getWebContentsId();
    window.electronAPI?.toggleWebviewDevTools(wcId, dockMode);
  } catch {
    if (tab.webview.isDevToolsOpened()) {
      tab.webview.closeDevTools();
    } else {
      tab.webview.openDevTools();
    }
  }
}

devtoolsBtn.addEventListener('click', toggleActiveTabDevTools);

devtoolsDockSelect.addEventListener('change', (e) => {
  setDevToolsDockMode(e.target.value);
});

openShellDevtoolsBtn.addEventListener('click', () => {
  window.electronAPI?.openShellDevTools();
});

// --- Settings Modal ---
function openSettingsModal(initialTab = 'extensions') {
  settingsModal.classList.remove('hidden');
  modalTabs.forEach((b) => b.classList.toggle('active', b.dataset.tab === initialTab));
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `panel-${initialTab}`);
  });
  refreshExtensions();
  renderShortcuts();
  renderSiteShortcuts();
}

function closeSettingsModal() {
  stopRecording();
  stopSiteComboRecording();
  settingsModal.classList.add('hidden');
}

settingsBtn.addEventListener('click', () => openSettingsModal('extensions'));
siteShortcutsBtn.addEventListener('click', () => openSettingsModal('site-shortcuts'));
closeSettingsBtn.addEventListener('click', closeSettingsModal);
settingsModal.addEventListener('click', (e) => {
  if (e.target === settingsModal) closeSettingsModal();
});

const modalTabsContainer = document.querySelector('.modal-tabs');
if (modalTabsContainer) {
  modalTabsContainer.addEventListener(
    'wheel',
    (e) => {
      if (e.deltaY !== 0) {
        e.preventDefault();
        modalTabsContainer.scrollLeft += e.deltaY;
      }
    },
    { passive: false }
  );
}

modalTabs.forEach((tabBtn) => {
  tabBtn.addEventListener('click', () => {
    const target = tabBtn.dataset.tab;
    modalTabs.forEach((b) => b.classList.toggle('active', b === tabBtn));
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `panel-${target}`);
    });
    if (target !== 'shortcuts') {
      stopRecording();
    }
    if (target !== 'site-shortcuts') {
      stopSiteComboRecording();
    }
  });
});

// --- Privacy & Data + RAM Saver ---
function showPrivacyStatus(msg) {
  privacyStatusMsg.textContent = msg;
  privacyStatusMsg.classList.remove('hidden');
  setTimeout(() => privacyStatusMsg.classList.add('hidden'), 3000);
}

function initPrivacyAndRamSaver() {
  autoDeleteHistoryToggle.checked = localStorage.getItem(AUTO_DELETE_HISTORY_KEY) === 'true';
  ramSaverToggle.checked = localStorage.getItem(RAM_SAVER_ENABLED_KEY) === 'true';
  ramSaverTimeoutSelect.value = localStorage.getItem(RAM_SAVER_MINUTES_KEY) || '15';
}

autoDeleteHistoryToggle.addEventListener('change', (e) => {
  localStorage.setItem(AUTO_DELETE_HISTORY_KEY, String(e.target.checked));
});

manualClearHistoryBtn.addEventListener('click', () => {
  saveHistory([]);
  renderHistory();
  showPrivacyStatus('Browsing history cleared (cache & cookies preserved).');
});

manualClearCacheBtn.addEventListener('click', async () => {
  const ok = await window.electronAPI?.clearCacheAndCookies();
  showPrivacyStatus(ok ? 'Cache and cookies cleared.' : 'Failed to clear cache and cookies.');
});

ramSaverToggle.addEventListener('change', (e) => {
  localStorage.setItem(RAM_SAVER_ENABLED_KEY, String(e.target.checked));
});

ramSaverTimeoutSelect.addEventListener('change', (e) => {
  localStorage.setItem(RAM_SAVER_MINUTES_KEY, e.target.value);
});

setInterval(() => {
  if (localStorage.getItem(RAM_SAVER_ENABLED_KEY) !== 'true') return;
  const mins = Number(localStorage.getItem(RAM_SAVER_MINUTES_KEY) || '15');
  if (!mins || mins <= 0) return;

  const thresholdMs = mins * 60 * 1000;
  const now = Date.now();
  tabs.forEach((tab) => {
    if (tab.id !== activeTabId && !tab.sleeping && now - tab.lastActiveAt >= thresholdMs) {
      sleepTab(tab);
    }
  });
}, 30000);

window.addEventListener('beforeunload', () => {
  if (localStorage.getItem(AUTO_DELETE_HISTORY_KEY) === 'true') {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  }
});

// --- Toolbar Events ---
newTabBtn.addEventListener('click', () => createTab(NEWTAB_URL, false));
newPrivateTabBtn.addEventListener('click', () => createTab(NEWTAB_URL, true));

backBtn.addEventListener('click', () => {
  const tab = getActiveTab();
  if (tab?.webview && tab.webview.canGoBack()) tab.webview.goBack();
});

forwardBtn.addEventListener('click', () => {
  const tab = getActiveTab();
  if (tab?.webview && tab.webview.canGoForward()) tab.webview.goForward();
});

reloadBtn.addEventListener('click', () => {
  const tab = getActiveTab();
  if (!tab || !tab.webview) return;
  if (tab.loading) {
    tab.webview.stop();
  } else {
    tab.webview.reload();
  }
});

homeBtn.addEventListener('click', () => {
  const tab = getActiveTab();
  if (!tab) return;
  if (tab.webview) {
    tab.webview.loadURL(NEWTAB_URL);
  } else {
    tab.url = NEWTAB_URL;
    wakeTab(tab);
  }
});

addressForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const tab = getActiveTab();
  if (!tab) return;
  const targetUrl = resolveInputToUrl(addressBar.value);
  if (tab.webview) {
    tab.webview.loadURL(targetUrl);
  } else {
    tab.url = targetUrl;
    wakeTab(tab);
  }
  addressBar.blur();
});

addressBar.addEventListener('focus', () => addressBar.select());

historyBtn.addEventListener('click', toggleHistoryDrawer);
closeHistoryBtn.addEventListener('click', () => historyDrawer.classList.add('hidden'));
clearHistoryBtn.addEventListener('click', () => {
  saveHistory([]);
  renderHistory();
});
historySearchEl.addEventListener('input', renderHistory);

// --- Shortcut Actions from Main Process ---
if (window.electronAPI?.onShortcut) {
  window.electronAPI.onShortcut((action) => {
    const tab = getActiveTab();
    switch (action) {
      case 'new-tab':
        createTab(NEWTAB_URL, false);
        break;
      case 'new-private-tab':
        createTab(NEWTAB_URL, true);
        break;
      case 'close-tab':
        if (tab) closeTab(tab.id);
        break;
      case 'focus-address-bar':
        addressBar.focus();
        addressBar.select();
        break;
      case 'reload-tab':
        if (tab?.webview) tab.webview.reload();
        break;
      case 'go-back':
        if (tab?.webview && tab.webview.canGoBack()) tab.webview.goBack();
        break;
      case 'go-forward':
        if (tab?.webview && tab.webview.canGoForward()) tab.webview.goForward();
        break;
      case 'toggle-history':
        toggleHistoryDrawer();
        break;
      case 'open-settings':
        if (settingsModal.classList.contains('hidden')) {
          openSettingsModal();
        } else {
          closeSettingsModal();
        }
        break;
      case 'toggle-editor':
        toggleLiveEditor();
        break;
      case 'toggle-devtools':
        toggleActiveTabDevTools();
        break;
      case 'next-tab':
        cycleTab(1);
        break;
      case 'prev-tab':
        cycleTab(-1);
        break;
    }
  });
}

// --- Localization (Auto-Sync with OS) ---
const I18N = {
  en: {
    newTab: 'New Tab',
    privateTab: 'Private Tab',
    addressPlaceholder: 'Search Google or enter URL',
    back: 'Back',
    forward: 'Forward',
    reload: 'Reload',
    home: 'Home',
    devtools: 'Toggle DevTools (F12)',
    editor: 'Code Editor',
    siteShortcuts: 'Site Shortcuts',
    history: 'History',
    settings: 'Settings',
    newPrivateTab: 'New Private Tab',
    settingsTitle: 'MoodR Settings',
    tabExtensions: 'Extensions',
    tabShortcuts: 'Shortcuts',
    tabSiteShortcuts: 'Site Shortcuts',
    tabPrivacy: 'Privacy & Data',
    tabDevtools: 'DevTools',
    languageLabel: 'Language',
    autoDeleteLabel: 'Auto-delete browsing history when MoodR closes (preserves cache & cookies)',
    clearHistoryOnly: 'Clear History Only',
    clearCacheCookies: 'Clear Cache & Cookies',
    historyFilter: 'Filter history...'
  },
  ja: {
    newTab: '新しいタブ',
    privateTab: 'プライベートタブ',
    addressPlaceholder: 'Google で検索または URL を入力',
    back: '戻る',
    forward: '進む',
    reload: '再読み込み',
    home: 'ホーム',
    devtools: 'DevTools を切り替え (F12)',
    editor: 'コードエディタ',
    siteShortcuts: 'サイト別ショートカット',
    history: '履歴',
    settings: '設定',
    newPrivateTab: '新しいプライベートタブ',
    settingsTitle: 'MoodR 設定',
    tabExtensions: '拡張機能',
    tabShortcuts: 'ショートカット',
    tabSiteShortcuts: 'サイト別ショートカット',
    tabPrivacy: 'プライバシーとデータ',
    tabDevtools: 'DevTools',
    languageLabel: '言語',
    autoDeleteLabel: '終了時に閲覧履歴のみ自動削除（キャッシュとCookieは保持）',
    clearHistoryOnly: '履歴のみ削除',
    clearCacheCookies: 'キャッシュとCookieを削除',
    historyFilter: '履歴を検索...'
  }
};

let systemLocale = navigator.language || 'en-US';

function getLanguagePreference() {
  return localStorage.getItem(LANGUAGE_STORAGE_KEY) || 'auto';
}

function getEffectiveLang() {
  const pref = getLanguagePreference();
  if (pref === 'ja' || pref === 'en') return pref;
  return systemLocale.toLowerCase().startsWith('ja') ? 'ja' : 'en';
}

function applyLocalization() {
  const dict = I18N[getEffectiveLang()] || I18N.en;
  addressBar.placeholder = dict.addressPlaceholder;
  backBtn.title = dict.back;
  forwardBtn.title = dict.forward;
  reloadBtn.title = dict.reload;
  homeBtn.title = dict.home;
  devtoolsBtn.title = dict.devtools;
  editorToggleBtn.title = dict.editor;
  siteShortcutsBtn.title = dict.siteShortcuts;
  historyBtn.title = dict.history;
  settingsBtn.title = dict.settings;
  newTabBtn.title = dict.newTab;
  newPrivateTabBtn.title = dict.newPrivateTab;
  historySearchEl.placeholder = dict.historyFilter;

  const modalTitle = settingsModal.querySelector('.modal-header h2');
  if (modalTitle) modalTitle.textContent = dict.settingsTitle;
  const tabMap = {
    extensions: dict.tabExtensions,
    shortcuts: dict.tabShortcuts,
    'site-shortcuts': dict.tabSiteShortcuts,
    privacy: dict.tabPrivacy,
    devtools: dict.tabDevtools
  };
  modalTabs.forEach((btn) => {
    if (tabMap[btn.dataset.tab]) btn.textContent = tabMap[btn.dataset.tab];
  });
  document.getElementById('language-label').textContent = dict.languageLabel;
  document.getElementById('auto-delete-label').textContent = dict.autoDeleteLabel;
  manualClearHistoryBtn.textContent = dict.clearHistoryOnly;
  manualClearCacheBtn.textContent = dict.clearCacheCookies;
}

async function initLocalization() {
  const pref = getLanguagePreference();
  languageSelect.value = pref;
  if (window.electronAPI?.getLocaleInfo) {
    try {
      const info = await window.electronAPI.getLocaleInfo();
      if (info?.systemLocale) systemLocale = info.systemLocale;
    } catch {
      // Fallback to navigator.language
    }
  }
  window.electronAPI?.setLanguagePreference(pref);
  applyLocalization();
}

languageSelect.addEventListener('change', (e) => {
  const pref = e.target.value;
  localStorage.setItem(LANGUAGE_STORAGE_KEY, pref);
  window.electronAPI?.setLanguagePreference(pref);
  applyLocalization();
  tabs.forEach((tab) => {
    if (tab.webview && isNewTabUrl(tab.url)) {
      tab.webview.reload();
    }
  });
});

moreMenuBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  moreMenuPopover.classList.toggle('hidden');
});

document.addEventListener('click', (e) => {
  if (!moreMenuPopover.classList.contains('hidden') && !e.target.closest('.more-menu-wrap')) {
    moreMenuPopover.classList.add('hidden');
  }
});

moreMenuPopover.querySelectorAll('button').forEach((btn) => {
  btn.addEventListener('click', () => {
    moreMenuPopover.classList.add('hidden');
    switch (btn.dataset.action) {
      case 'history':
        toggleHistoryDrawer();
        break;
      case 'editor':
        toggleLiveEditor();
        break;
      case 'devtools':
        toggleActiveTabDevTools();
        break;
      case 'site-shortcuts':
        openSettingsModal('site-shortcuts');
        break;
      case 'settings':
        openSettingsModal('extensions');
        break;
    }
  });
});

// Initialize
syncTitleBarHeight();
initLocalization();
initPrivacyAndRamSaver();
setDevToolsDockMode(getDevToolsDockMode());
window.electronAPI?.updateShortcuts(loadShortcuts());
window.electronAPI?.updateSiteShortcuts(loadSiteShortcuts());
initAdBlocker();
createTab(NEWTAB_URL);
