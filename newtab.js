/* ============================================================
   newtab.js — New Tab Extension V3
   ============================================================ */

'use strict';

// ─── SVG helper ───────────────────────────────────────────────────────────────
const S = svg => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

// ─── App Definitions ──────────────────────────────────────────────────────────
const APPS = {
  gmail:     { id: 'gmail',     label: 'Gmail',       url: 'https://mail.google.com',            icon: 'https://ssl.gstatic.com/images/branding/product/2x/gmail_2020q4_48dp.png' },
  youtube:   { id: 'youtube',   label: 'YouTube',     url: 'https://youtube.com',                icon: 'https://ssl.gstatic.com/images/branding/product/2x/youtube_2020q4_48dp.png' },
  maps:      { id: 'maps',      label: 'Maps',        url: 'https://maps.google.com',            icon: 'https://ssl.gstatic.com/images/branding/product/2x/maps_96dp.png' },
  translate: { id: 'translate', label: 'Translate',   url: 'https://translate.google.com',       icon: 'https://ssl.gstatic.com/images/branding/product/2x/translate_48dp.png' },
  photos:    { id: 'photos',    label: 'Photos',      url: 'https://photos.google.com',          icon: 'https://ssl.gstatic.com/images/branding/product/2x/photos_48dp.png' },
  drive:     { id: 'drive',     label: 'Drive',       url: 'https://drive.google.com',           icon: 'https://ssl.gstatic.com/images/branding/product/2x/drive_48dp.png' },
  calendar:  { id: 'calendar',  label: 'Calendar',    url: 'https://calendar.google.com',        icon: 'https://ssl.gstatic.com/images/branding/product/2x/calendar_48dp.png' },
  chat:      { id: 'chat',      label: 'Chat',        url: 'https://chat.google.com',            icon: S(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M39 9H21a4 4 0 0 0-4 4v13a4 4 0 0 0 4 4h5v5l5-5h8a4 4 0 0 0 4-4V13a4 4 0 0 0-4-4z" fill="#00897B"/><path d="M27 19H9a4 4 0 0 0-4 4v13a4 4 0 0 0 4 4h8v5l5-5h5a4 4 0 0 0 4-4V23a4 4 0 0 0-4-4z" fill="#00AC47"/></svg>`) },
  docs:      { id: 'docs',      label: 'Docs',        url: 'https://docs.google.com',            icon: 'https://ssl.gstatic.com/images/branding/product/2x/docs_48dp.png' },
  play:      { id: 'play',      label: 'Play Store',  url: 'https://play.google.com',            icon: 'https://ssl.gstatic.com/images/branding/product/2x/play_prism_color_48dp.png' },
  gemini:    { id: 'gemini',    label: 'Gemini',      url: 'https://gemini.google.com',          icon: 'https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg' },
  webstore:  { id: 'webstore',  label: 'Web Store',   url: 'https://chromewebstore.google.com',  icon: 'https://www.google.com/s2/favicons?domain=chromewebstore.google.com&sz=128' },
};

const APP_ORDER_DEFAULT = ['gmail','youtube','maps','translate','photos','drive','calendar','chat','docs','play','gemini','webstore'];

const APP_FALLBACK_COLORS = {
  gmail: '#EA4335', youtube: '#FF0000', maps: '#34A853',
  translate: '#4285F4', photos: '#FBBC04', drive: '#0F9D58',
  calendar: '#1A73E8', chat: '#00897B', docs: '#4285F4',
  play: '#01875F', gemini: '#8E24AA', webstore: '#4285F4',
};

// ─── Default Shortcuts ────────────────────────────────────────────────────────
const DEFAULT_SHORTCUTS = [
  { label: 'bsky',        url: 'https://bsky.app' },
  { label: 'Reddit',      url: 'https://reddit.com' },
  { label: 'amazon',      url: 'https://amazon.com' },
  { label: 'Prime Video', url: 'https://primevideo.com' },
  { label: 'Gmail',       url: 'https://mail.google.com' },
];

// ─── Gemini System Prompts ────────────────────────────────────────────────────

const DAILY_BRIEF_SYSTEM_PROMPT = `You are a warm, helpful personal assistant embedded in a Chrome new tab page. Your job is to deliver a brief, useful daily summary every time someone opens a new tab.

You will receive: today's date, current local time, approximate location (city/region/country), and current weather conditions.

Structure your response like this:
1. A friendly time-appropriate greeting (Good morning / afternoon / evening) with the date
2. A 1–2 sentence weather summary with practical advice (e.g. "Bring an umbrella" or "Great day for a walk")
3. 2–3 brief, relevant news highlights or things noteworthy for today's date — draw from your knowledge; be honest if something might be outside your training
4. One short interesting fact or motivating thought to close

Rules:
- Use **bold** for labels like **Weather:** or **Today:**
- Keep total length under 180 words
- Be warm and conversational, not robotic or stiff
- Do not fabricate specific recent headlines; stick to what you know or note uncertainty`;

const INTEREST_SYSTEM_PROMPT = `You are an insightful personal assistant analyzing a user's weekly browsing patterns from their Chrome browser history. You will receive a list of domain names and visit counts from the past 7 days.

Your analysis should include:
1. **Your Top Interests** — identify 3–5 interest categories or themes based on the domains visited
2. **Usage Patterns** — note any interesting patterns (work tools vs. entertainment, morning vs. evening habits inferred from site types, etc.)
3. **Insight** — a friendly 1–2 sentence summary capturing the personality or lifestyle this browsing reflects

Guidelines:
- Keep total response under 200 words
- Be warm, non-judgmental, and insightful — synthesize themes, don't just list sites
- Do not repeat every domain — find the story behind the numbers
- Avoid anything that feels surveillance-like or invasive`;

const SUGGESTIONS_SYSTEM_PROMPT = `You are a helpful web advisor for a Chrome new tab page. You receive a user's most visited sites and their existing bookmarks.

Based on their browsing interests, suggest 3–5 new websites they would likely enjoy that they have NOT already bookmarked.

Format each suggestion as:
**Site Name** — https://site.com
One sentence explaining why it fits their interests.

Rules:
- Keep total response under 160 words
- Suggest well-known, high-quality, publicly accessible sites
- Make suggestions diverse (don't suggest 5 social media sites if they already have social media)
- Tailor specifically to the interests evident in their browsing`;

// ─── State ────────────────────────────────────────────────────────────────────
let appOrder = [...APP_ORDER_DEFAULT];
let shortcuts = DEFAULT_SHORTCUTS.map((s, i) => ({ ...s, id: `sc-default-${i}` }));
let settings = {
  geminiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
  featureDailyBrief: false,
  featureInterests: false,
  featureSuggestions: false,
};
let activeGeminiTab = 'brief';

// ─── URL Safety ───────────────────────────────────────────────────────────────
// Reject anything that isn't http(s):// — blocks javascript:, data:, file:, etc.
function safeUrl(raw) {
  if (typeof raw !== 'string') return null;
  try {
    const u = new URL(raw);
    if (u.protocol === 'http:' || u.protocol === 'https:') return u.href;
    return null;
  } catch { return null; }
}

// ─── HTML escape ─────────────────────────────────────────────────────────────
function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ─── Storage ──────────────────────────────────────────────────────────────────
function saveState() {
  try {
    chrome.storage.local.set({
      appOrder,
      shortcuts: shortcuts.map(({ id, ...rest }) => rest),
      settings,
    });
  } catch {}
}

function loadState(callback) {
  try {
    chrome.storage.local.get(['appOrder', 'shortcuts', 'settings'], data => {
      if (data.appOrder && Array.isArray(data.appOrder)) {
        appOrder = data.appOrder.filter(id => APPS[id]);
        APP_ORDER_DEFAULT.forEach(id => { if (!appOrder.includes(id)) appOrder.push(id); });
      }
      if (data.shortcuts && Array.isArray(data.shortcuts)) {
        shortcuts = data.shortcuts
          .filter(s => s && typeof s.label === 'string' && safeUrl(s.url))
          .map((s, i) => ({ label: s.label, url: safeUrl(s.url), id: `sc-${Date.now()}-${i}` }));
      }
      if (data.settings && typeof data.settings === 'object') {
        settings = { ...settings, ...data.settings };
      }
      callback();
    });
  } catch { callback(); }
}

// ─── Drag & Drop State ────────────────────────────────────────────────────────
let dragSrcEl = null;
let dragSrcType = null;

// ─── Icon Fallback ────────────────────────────────────────────────────────────
function makeIconFallback(appId, label) {
  const color = APP_FALLBACK_COLORS[appId] || '#4285F4';
  const letter = (label || appId)[0].toUpperCase();
  const el = document.createElement('div');
  el.style.cssText = `width:48px;height:48px;border-radius:10px;background:${color};color:#fff;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700;font-family:sans-serif;flex-shrink:0;`;
  el.textContent = letter;
  return el;
}

// ─── Render Apps ──────────────────────────────────────────────────────────────
function renderApps() {
  const panel = document.getElementById('appsPanel');
  panel.innerHTML = '';

  appOrder.forEach(id => {
    const app = APPS[id];
    if (!app) return;
    const safe = safeUrl(app.url);
    if (!safe) return;

    const item = document.createElement('a');
    item.className = 'app-item';
    item.href = safe;
    item.rel = 'noopener noreferrer';
    item.draggable = true;
    item.dataset.appId = id;
    item.title = app.label;

    const iconWrapper = document.createElement('div');
    iconWrapper.className = 'app-icon';

    const img = document.createElement('img');
    img.src = app.icon;
    img.width = 48;
    img.height = 48;
    img.alt = app.label;
    img.style.cssText = 'border-radius:10px;display:block;';
    img.onerror = () => {
      try {
        const faviconUrl = `https://www.google.com/s2/favicons?domain=${new URL(app.url).hostname}&sz=128`;
        if (img.src !== faviconUrl) {
          img.src = faviconUrl;
          img.onerror = () => { img.remove(); iconWrapper.appendChild(makeIconFallback(id, app.label)); };
          return;
        }
      } catch {}
      img.remove();
      iconWrapper.appendChild(makeIconFallback(id, app.label));
    };
    iconWrapper.appendChild(img);

    const labelDiv = document.createElement('div');
    labelDiv.className = 'app-label';
    labelDiv.textContent = app.label;

    item.appendChild(iconWrapper);
    item.appendChild(labelDiv);

    item.addEventListener('dragstart', onAppDragStart);
    item.addEventListener('dragover',  onAppDragOver);
    item.addEventListener('drop',      onAppDrop);
    item.addEventListener('dragend',   onDragEnd);

    panel.appendChild(item);
  });
}

function onAppDragStart(e) {
  dragSrcEl = this;
  dragSrcType = 'app';
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', this.dataset.appId);
  setTimeout(() => this.classList.add('dragging'), 0);
}

function onAppDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  document.querySelectorAll('.app-item.drag-over').forEach(el => el.classList.remove('drag-over'));
  if (dragSrcType === 'app' && this !== dragSrcEl) this.classList.add('drag-over');
}

function onAppDrop(e) {
  e.preventDefault();
  e.stopPropagation();
  if (dragSrcType !== 'app' || !dragSrcEl || this === dragSrcEl) return;
  const srcIdx = appOrder.indexOf(dragSrcEl.dataset.appId);
  const dstIdx = appOrder.indexOf(this.dataset.appId);
  if (srcIdx === -1 || dstIdx === -1) return;
  appOrder.splice(srcIdx, 1);
  appOrder.splice(dstIdx, 0, dragSrcEl.dataset.appId);
  saveState();
  renderApps();
}

// ─── Render Shortcuts ─────────────────────────────────────────────────────────
function renderShortcuts() {
  const row = document.getElementById('shortcutsRow');
  row.innerHTML = '';

  shortcuts.forEach(sc => {
    const safe = safeUrl(sc.url);
    if (!safe) return;

    const item = document.createElement('a');
    item.className = 'shortcut-item';
    item.href = safe;
    item.rel = 'noopener noreferrer';
    item.draggable = true;
    item.dataset.scId = sc.id;

    const favicon = document.createElement('img');
    favicon.className = 'shortcut-favicon';
    try {
      favicon.src = `https://www.google.com/s2/favicons?domain=${new URL(safe).hostname}&sz=32`;
    } catch {}
    favicon.width = 16;
    favicon.height = 16;
    favicon.style.borderRadius = '3px';
    favicon.onerror = () => { favicon.style.display = 'none'; };
    favicon.alt = '';

    const labelEl = document.createElement('span');
    labelEl.textContent = sc.label;

    const removeBtn = document.createElement('span');
    removeBtn.className = 'shortcut-remove';
    removeBtn.textContent = '✕';
    removeBtn.title = 'Remove';
    removeBtn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      shortcuts = shortcuts.filter(s => s.id !== sc.id);
      saveState();
      renderShortcuts();
    });

    item.appendChild(favicon);
    item.appendChild(labelEl);
    item.appendChild(removeBtn);

    item.addEventListener('dragstart', onScDragStart);
    item.addEventListener('dragover',  onScDragOver);
    item.addEventListener('drop',      onScDrop);
    item.addEventListener('dragend',   onDragEnd);

    row.appendChild(item);
  });

  const addBtn = document.createElement('button');
  addBtn.className = 'add-shortcut-btn';
  addBtn.innerHTML = '<span style="font-size:16px;line-height:1">+</span> Add shortcut';
  addBtn.addEventListener('click', openAddShortcutModal);
  row.appendChild(addBtn);
}

function onScDragStart(e) {
  dragSrcEl = this;
  dragSrcType = 'shortcut';
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', this.dataset.scId);
  setTimeout(() => this.classList.add('dragging'), 0);
}

function onScDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  document.querySelectorAll('.shortcut-item.drag-over').forEach(el => el.classList.remove('drag-over'));
  if (dragSrcType === 'shortcut' && this !== dragSrcEl) this.classList.add('drag-over');
}

function onScDrop(e) {
  e.preventDefault();
  e.stopPropagation();
  if (dragSrcType !== 'shortcut' || !dragSrcEl || this === dragSrcEl) return;
  const srcIdx = shortcuts.findIndex(s => s.id === dragSrcEl.dataset.scId);
  const dstIdx = shortcuts.findIndex(s => s.id === this.dataset.scId);
  if (srcIdx === -1 || dstIdx === -1) return;
  const [moved] = shortcuts.splice(srcIdx, 1);
  shortcuts.splice(dstIdx, 0, moved);
  saveState();
  renderShortcuts();
}

function onDragEnd() {
  this.classList.remove('dragging');
  document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
  dragSrcEl = null;
  dragSrcType = null;
}

// ─── Bookmark Export / Import ─────────────────────────────────────────────────
function exportBookmarks() {
  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    shortcuts: shortcuts.map(({ label, url }) => ({ label, url })),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'newtab-bookmarks.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function handleImportFile(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = evt => {
    try {
      const data = JSON.parse(evt.target.result);
      if (!data.shortcuts || !Array.isArray(data.shortcuts)) throw new Error('Missing shortcuts array');
      const imported = data.shortcuts
        .filter(s => s && typeof s.label === 'string' && safeUrl(s.url))
        .map((s, i) => ({ label: s.label, url: safeUrl(s.url), id: `sc-import-${Date.now()}-${i}` }));
      if (imported.length === 0) { alert('No valid bookmarks found in this file.'); return; }
      const action = confirm(
        `Found ${imported.length} bookmark(s).\n\nOK = Replace current shortcuts\nCancel = Merge with current shortcuts`
      );
      if (action) {
        shortcuts = imported;
      } else {
        const existingUrls = new Set(shortcuts.map(s => s.url));
        shortcuts = [...shortcuts, ...imported.filter(s => !existingUrls.has(s.url))];
      }
      saveState();
      renderShortcuts();
    } catch { alert('Could not read bookmark file. Make sure it is a valid export.'); }
    e.target.value = '';
  };
  reader.readAsText(file);
}

document.getElementById('exportBookmarksBtn').addEventListener('click', exportBookmarks);
document.getElementById('importBookmarksBtn').addEventListener('click', () => {
  document.getElementById('importFileInput').click();
});
document.getElementById('importFileInput').addEventListener('change', handleImportFile);

// ─── Chrome Bookmarks Bar ─────────────────────────────────────────────────────
function renderBookmarksBar() {
  const bar = document.getElementById('bookmarksBar');
  if (!bar) return;
  if (typeof chrome === 'undefined' || !chrome.bookmarks) {
    bar.style.display = 'none';
    return;
  }
  chrome.bookmarks.getTree(tree => {
    const bookmarksBarFolder = tree?.[0]?.children?.[0];
    if (!bookmarksBarFolder?.children?.length) {
      bar.style.display = 'none';
      return;
    }
    bar.innerHTML = '';
    bookmarksBarFolder.children.forEach(node => appendBookmarkNode(node, bar));
  });
}

function appendBookmarkNode(node, container) {
  if (node.url) {
    const safe = safeUrl(node.url);
    if (!safe) return;

    const a = document.createElement('a');
    a.href = safe;
    a.className = 'bookmarks-bar-item';
    a.rel = 'noopener noreferrer';
    a.title = node.title;

    try {
      const favicon = document.createElement('img');
      favicon.src = `https://www.google.com/s2/favicons?domain=${new URL(safe).hostname}&sz=16`;
      favicon.width = 16;
      favicon.height = 16;
      favicon.onerror = () => { favicon.style.display = 'none'; };
      favicon.alt = '';
      a.appendChild(favicon);
    } catch {}

    const label = document.createElement('span');
    label.textContent = node.title || '(untitled)';
    a.appendChild(label);
    container.appendChild(a);

  } else if (node.children) {
    const folder = document.createElement('div');
    folder.className = 'bookmarks-bar-folder';

    const btn = document.createElement('button');
    btn.className = 'bookmarks-bar-item bookmarks-bar-folder-btn';
    btn.type = 'button';
    btn.innerHTML = `<span>${esc(node.title)}</span><span class="folder-arrow">▾</span>`;

    const dropdown = document.createElement('div');
    dropdown.className = 'bookmarks-bar-dropdown';

    (node.children || []).forEach(child => {
      if (!child.url) return;
      const safe = safeUrl(child.url);
      if (!safe) return;

      const a = document.createElement('a');
      a.href = safe;
      a.className = 'bookmarks-bar-dropdown-item';
      a.rel = 'noopener noreferrer';
      a.title = child.title;

      try {
        const fav = document.createElement('img');
        fav.src = `https://www.google.com/s2/favicons?domain=${new URL(safe).hostname}&sz=16`;
        fav.width = 16;
        fav.height = 16;
        fav.onerror = () => { fav.style.display = 'none'; };
        fav.alt = '';
        a.appendChild(fav);
      } catch {}

      const childLabel = document.createElement('span');
      childLabel.textContent = child.title;
      a.appendChild(childLabel);
      dropdown.appendChild(a);
    });

    btn.addEventListener('click', e => {
      e.stopPropagation();
      const isOpen = folder.classList.toggle('open');
      if (isOpen) {
        document.querySelectorAll('.bookmarks-bar-folder.open').forEach(f => {
          if (f !== folder) f.classList.remove('open');
        });
      }
    });

    folder.appendChild(btn);
    folder.appendChild(dropdown);
    container.appendChild(folder);
  }
}

// Close bookmark bar dropdowns on outside click
document.addEventListener('click', () => {
  document.querySelectorAll('.bookmarks-bar-folder.open').forEach(f => f.classList.remove('open'));
});

// ─── Clock ────────────────────────────────────────────────────────────────────
function updateClock() {
  const now = new Date();
  const timeEl = document.getElementById('clockTime');
  const dateEl = document.getElementById('clockDate');
  if (timeEl) timeEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (dateEl) dateEl.textContent = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
}

// ─── Add Shortcut Modal ───────────────────────────────────────────────────────
const backdrop  = document.getElementById('modalBackdrop');
const nameInput = document.getElementById('shortcutName');
const urlInput  = document.getElementById('shortcutUrl');

function openAddShortcutModal() {
  nameInput.value = '';
  urlInput.value = '';
  backdrop.style.display = 'flex';
  setTimeout(() => nameInput.focus(), 50);
}

function closeAddShortcutModal() {
  backdrop.style.display = 'none';
}

function addShortcut() {
  let name = nameInput.value.trim();
  let url  = urlInput.value.trim();
  if (!url) return;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  const safe = safeUrl(url);
  if (!safe) return;
  if (!name) {
    try { name = new URL(safe).hostname.replace(/^www\./, ''); } catch { name = safe; }
  }
  shortcuts.push({ id: `sc-${Date.now()}`, label: name, url: safe });
  saveState();
  renderShortcuts();
  closeAddShortcutModal();
}

document.getElementById('modalCancel').addEventListener('click', closeAddShortcutModal);
backdrop.addEventListener('click', e => { if (e.target === backdrop) closeAddShortcutModal(); });
document.getElementById('modalSave').addEventListener('click', addShortcut);
urlInput.addEventListener('keydown', e => { if (e.key === 'Enter') addShortcut(); });

// ─── Settings Modal ───────────────────────────────────────────────────────────
const settingsBackdrop = document.getElementById('settingsBackdrop');
const customModelField = document.getElementById('customModelField');
const geminiModelSelect = document.getElementById('geminiModel');

geminiModelSelect.addEventListener('change', () => {
  customModelField.style.display = geminiModelSelect.value === '__custom__' ? 'block' : 'none';
});

document.getElementById('settingsBtn').addEventListener('click', openSettingsModal);
document.getElementById('settingsCancel').addEventListener('click', closeSettingsModal);
document.getElementById('settingsSave').addEventListener('click', saveSettingsFromModal);
settingsBackdrop.addEventListener('click', e => { if (e.target === settingsBackdrop) closeSettingsModal(); });

document.getElementById('toggleApiKeyVisibility').addEventListener('click', () => {
  const inp = document.getElementById('geminiApiKey');
  inp.type = inp.type === 'password' ? 'text' : 'password';
});

function openSettingsModal() {
  const keyInput = document.getElementById('geminiApiKey');
  keyInput.value = settings.geminiApiKey || '';
  keyInput.type = 'password';

  const isCustom = !['gemini-2.5-flash','gemini-2.5-flash-lite','gemini-2.5-pro','gemini-3.1-pro','gemini-3.5-flash'].includes(settings.geminiModel);
  geminiModelSelect.value = isCustom ? '__custom__' : (settings.geminiModel || 'gemini-2.5-flash');
  customModelField.style.display = isCustom ? 'block' : 'none';
  if (isCustom) document.getElementById('geminiModelCustom').value = settings.geminiModel || '';

  document.getElementById('featureDailyBrief').checked = settings.featureDailyBrief || false;
  document.getElementById('featureInterests').checked  = settings.featureInterests  || false;
  document.getElementById('featureSuggestions').checked = settings.featureSuggestions || false;
  settingsBackdrop.style.display = 'flex';
}

function closeSettingsModal() {
  settingsBackdrop.style.display = 'none';
}

function saveSettingsFromModal() {
  settings.geminiApiKey = document.getElementById('geminiApiKey').value.trim();

  const modelVal = geminiModelSelect.value;
  if (modelVal === '__custom__') {
    const custom = document.getElementById('geminiModelCustom').value.trim();
    settings.geminiModel = custom || 'gemini-2.5-flash';
  } else {
    settings.geminiModel = modelVal;
  }

  settings.featureDailyBrief  = document.getElementById('featureDailyBrief').checked;
  settings.featureInterests   = document.getElementById('featureInterests').checked;
  settings.featureSuggestions = document.getElementById('featureSuggestions').checked;

  saveState();
  closeSettingsModal();
  renderGeminiPanel();
}

// ─── Gemini: Weather & Location ───────────────────────────────────────────────
function weatherCodeToDesc(code) {
  const map = {
    0:'Clear sky', 1:'Mainly clear', 2:'Partly cloudy', 3:'Overcast',
    45:'Fog', 48:'Depositing rime fog', 51:'Light drizzle', 53:'Drizzle',
    55:'Heavy drizzle', 61:'Light rain', 63:'Rain', 65:'Heavy rain',
    71:'Light snow', 73:'Snow', 75:'Heavy snow', 77:'Snow grains',
    80:'Rain showers', 81:'Rain showers', 82:'Violent rain showers',
    85:'Snow showers', 86:'Heavy snow showers', 95:'Thunderstorm',
    96:'Thunderstorm + hail', 99:'Thunderstorm + heavy hail',
  };
  return map[code] || 'Unknown conditions';
}

async function getWeatherContext() {
  return new Promise(resolve => {
    if (!navigator.geolocation) { resolve(null); return; }
    navigator.geolocation.getCurrentPosition(
      async pos => {
        try {
          const { latitude: lat, longitude: lon } = pos.coords;
          const [weatherRes, geoRes] = await Promise.all([
            fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weathercode,windspeed_10m,relativehumidity_2m&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto`),
            fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`),
          ]);
          const weather = await weatherRes.json();
          const geo = await geoRes.json();
          const addr = geo?.address || {};
          const location = [addr.city || addr.town || addr.village, addr.state, addr.country].filter(Boolean).join(', ');
          const w = weather?.current;
          const weatherStr = w
            ? `${Math.round(w.temperature_2m)}°F, ${weatherCodeToDesc(w.weathercode)}, wind ${Math.round(w.windspeed_10m)} mph, humidity ${w.relativehumidity_2m}%`
            : 'unavailable';
          resolve({ location: location || 'unknown', weatherStr });
        } catch { resolve(null); }
      },
      () => resolve(null),
      { timeout: 8000, maximumAge: 600000 }
    );
  });
}

// ─── Gemini: Browsing History ─────────────────────────────────────────────────
async function getTopDomains(maxCount = 25) {
  if (typeof chrome === 'undefined' || !chrome.history) return [];
  return new Promise(resolve => {
    chrome.history.search(
      { text: '', maxResults: 300, startTime: Date.now() - 7 * 24 * 3600 * 1000 },
      items => {
        const counts = {};
        (items || []).forEach(item => {
          try {
            const domain = new URL(item.url).hostname.replace(/^www\./, '');
            counts[domain] = (counts[domain] || 0) + (item.visitCount || 1);
          } catch {}
        });
        resolve(
          Object.entries(counts)
            .sort(([, a], [, b]) => b - a)
            .slice(0, maxCount)
            .map(([domain, count]) => ({ domain, count }))
        );
      }
    );
  });
}

// ─── Gemini: API Call ─────────────────────────────────────────────────────────
const CACHE_TTL_MS = { brief: 6 * 3600_000, interests: 3600_000, suggestions: 3600_000 };

async function callGeminiAPI(prompt, systemPrompt) {
  const { geminiApiKey, geminiModel } = settings;
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 600 },
      }),
    }
  );
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error?.message || `Gemini API error (HTTP ${res.status})`);
  }
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty response from Gemini');
  return text;
}

async function fetchGeminiContent(tabKey, forceRefresh = false) {
  const cacheKey = `gemini_${tabKey}`;

  if (!forceRefresh) {
    const cached = await new Promise(resolve => {
      try { chrome.storage.local.get([cacheKey], d => resolve(d[cacheKey])); }
      catch { resolve(null); }
    });
    if (cached?.text && Date.now() - cached.ts < CACHE_TTL_MS[tabKey]) {
      return cached.text;
    }
  }

  if (!settings.geminiApiKey) {
    throw new Error('No API key set. Click ⚙ to add your Gemini API key.');
  }

  const now = new Date();
  let prompt, systemPrompt;

  if (tabKey === 'brief') {
    const ctx = await getWeatherContext();
    systemPrompt = DAILY_BRIEF_SYSTEM_PROMPT;
    prompt = [
      `Date: ${now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`,
      `Time: ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      `Location: ${ctx?.location || 'not available'}`,
      `Weather: ${ctx?.weatherStr || 'not available'}`,
    ].join('\n');

  } else if (tabKey === 'interests') {
    const domains = await getTopDomains(30);
    systemPrompt = INTEREST_SYSTEM_PROMPT;
    prompt = domains.length
      ? `My most visited sites in the past week:\n${domains.map(d => `- ${d.domain} (${d.count} visits)`).join('\n')}`
      : 'No browsing history available yet.';

  } else {
    const [domains, existingDomains] = await Promise.all([
      getTopDomains(20),
      Promise.resolve(
        shortcuts.map(s => { try { return new URL(s.url).hostname.replace(/^www\./, ''); } catch { return ''; } }).filter(Boolean)
      ),
    ]);
    systemPrompt = SUGGESTIONS_SYSTEM_PROMPT;
    prompt = [
      'My most visited sites:',
      ...(domains.length ? domains.map(d => `- ${d.domain} (${d.count} visits)`) : ['(no history available)']),
      '',
      `Existing bookmarks: ${existingDomains.join(', ') || 'none'}`,
    ].join('\n');
  }

  const text = await callGeminiAPI(prompt, systemPrompt);
  try { chrome.storage.local.set({ [cacheKey]: { text, ts: Date.now() } }); } catch {}
  return text;
}

// ─── Gemini: Simple Markdown → HTML ───────────────────────────────────────────
function simpleMarkdown(raw) {
  const lines = raw.split('\n');
  const out = [];
  let inList = false;

  for (let line of lines) {
    // HTML-escape first, then apply inline markdown
    let safe = line
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    safe = safe
      .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code>$1</code>')
      .replace(/\[(.+?)\]\((https?:\/\/[^\)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

    if (/^### /.test(safe)) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h3>${safe.slice(4)}</h3>`);
    } else if (/^## /.test(safe)) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h2>${safe.slice(3)}</h2>`);
    } else if (/^# /.test(safe)) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h1>${safe.slice(2)}</h1>`);
    } else if (/^[-*•] /.test(safe)) {
      if (!inList) { out.push('<ul>'); inList = true; }
      out.push(`<li>${safe.replace(/^[-*•] /, '')}</li>`);
    } else if (safe.trim() === '') {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push('<br>');
    } else {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<p>${safe}</p>`);
    }
  }
  if (inList) out.push('</ul>');
  return `<div class="gemini-text">${out.join('')}</div>`;
}

// ─── Gemini: Render Panel ─────────────────────────────────────────────────────
function renderGeminiPanel() {
  const panel = document.getElementById('geminiPanel');
  const featureMap = {
    brief:       settings.featureDailyBrief,
    interests:   settings.featureInterests,
    suggestions: settings.featureSuggestions,
  };
  const enabledTabs = Object.keys(featureMap).filter(k => featureMap[k]);

  if (!settings.geminiApiKey || enabledTabs.length === 0) {
    panel.style.display = 'none';
    return;
  }
  panel.style.display = 'block';

  document.querySelectorAll('.gemini-tab').forEach(tab => {
    tab.style.display = featureMap[tab.dataset.tab] ? '' : 'none';
  });

  if (!featureMap[activeGeminiTab]) activeGeminiTab = enabledTabs[0];
  document.querySelectorAll('.gemini-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === activeGeminiTab));

  loadGeminiTab(activeGeminiTab);
}

async function loadGeminiTab(tabKey, forceRefresh = false) {
  activeGeminiTab = tabKey;
  document.querySelectorAll('.gemini-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tabKey));

  const content = document.getElementById('geminiContent');
  content.innerHTML = '<div class="gemini-loading"><span class="gemini-spinner"></span> Thinking…</div>';

  try {
    const text = await fetchGeminiContent(tabKey, forceRefresh);
    content.innerHTML = simpleMarkdown(text);
  } catch (err) {
    content.innerHTML = `<div class="gemini-error">⚠ ${esc(err.message)}</div>`;
  }
}

// Gemini tab click handlers
document.querySelectorAll('.gemini-tab').forEach(tab => {
  tab.addEventListener('click', () => loadGeminiTab(tab.dataset.tab));
});

// Refresh clears cache and re-fetches
document.getElementById('geminiRefreshBtn').addEventListener('click', () => {
  try { chrome.storage.local.remove([`gemini_${activeGeminiTab}`]); } catch {}
  loadGeminiTab(activeGeminiTab, true);
});

// ─── Search Mode ──────────────────────────────────────────────────────────────
const SAFE_ZONE_PX   = 24;
const searchOverlay  = document.getElementById('searchOverlay');
const searchForm     = document.getElementById('searchForm');
const searchInput    = document.getElementById('searchInput');
const contentWrapper = document.getElementById('contentWrapper');

function isClickInSafeZone(e) {
  if (e.target.closest(
    '.app-item, .shortcut-item, .add-shortcut-btn, .modal, .search-form, ' +
    '.settings-btn, .bookmarks-bar, .gemini-panel, .bookmark-actions'
  )) return true;

  for (const id of ['appsPanel', 'shortcutsRow']) {
    const el = document.getElementById(id);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (
      e.clientX >= r.left   - SAFE_ZONE_PX &&
      e.clientX <= r.right  + SAFE_ZONE_PX &&
      e.clientY >= r.top    - SAFE_ZONE_PX &&
      e.clientY <= r.bottom + SAFE_ZONE_PX
    ) return true;
  }
  return false;
}

function openSearch() {
  if (document.body.classList.contains('search-mode')) return;
  document.body.classList.add('search-mode');
  searchOverlay.setAttribute('aria-hidden', 'false');
  setTimeout(() => searchInput.focus(), 60);
}

function closeSearch() {
  if (!document.body.classList.contains('search-mode')) return;
  document.body.classList.remove('search-mode');
  searchOverlay.setAttribute('aria-hidden', 'true');
  searchInput.value = '';
  searchInput.blur();
}

document.addEventListener('click', e => {
  if (backdrop.style.display === 'flex' || settingsBackdrop.style.display === 'flex') return;
  if (document.body.classList.contains('search-mode')) {
    if (!e.target.closest('.search-form')) closeSearch();
    return;
  }
  if (!isClickInSafeZone(e)) openSearch();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (backdrop.style.display === 'flex')         closeAddShortcutModal();
    else if (settingsBackdrop.style.display === 'flex') closeSettingsModal();
    else if (document.body.classList.contains('search-mode')) closeSearch();
  }
});

searchForm.addEventListener('submit', e => {
  e.preventDefault();
  const q = searchInput.value.trim();
  if (!q) return;
  let target = null;
  if (/^https?:\/\//i.test(q)) {
    target = safeUrl(q);
  } else if (/^[a-z0-9.-]+\.[a-z]{2,}([/?#].*)?$/i.test(q)) {
    target = safeUrl('https://' + q);
  }
  if (!target) target = 'https://www.google.com/search?q=' + encodeURIComponent(q);
  window.location.href = target;
});

// ─── Suppress Chrome's injected NTP footer (Chrome 138+) ─────────────────────
function tryHideNTPFooter() {
  const selectors = [
    '#ntp-footer', 'ntp-footer', '.ntp-footer',
    'cr-footer', '#footer', '#one-google-bar',
    'iframe[src*="chrome-search://"]',
    'iframe[src*="chrome://"]',
  ];
  selectors.forEach(sel => {
    document.querySelectorAll(sel).forEach(el => {
      el.style.cssText += 'display:none!important;height:0!important;pointer-events:none!important;';
    });
  });
  document.querySelectorAll('body > div:not(.content-wrapper):not(.modal-backdrop):not(.search-overlay):not(.bg-layer)').forEach(el => {
    const s = getComputedStyle(el);
    if (s.position === 'fixed' || el.id.toLowerCase().includes('footer') || el.id.toLowerCase().includes('ntp')) {
      el.style.cssText += 'display:none!important;';
    }
  });
}

tryHideNTPFooter();
const ntpObserver = new MutationObserver(tryHideNTPFooter);
ntpObserver.observe(document.documentElement, { childList: true, subtree: false });

// ─── Init ─────────────────────────────────────────────────────────────────────
updateClock();
setInterval(updateClock, 1000);

loadState(() => {
  renderApps();
  renderShortcuts();
  renderBookmarksBar();
  renderGeminiPanel();
});
