// ============================================================================
//  "System operacyjny" wyświetlany na ekranie monitora.
//  To zwykły HTML – działa tak samo w 3D (CSS3DRenderer) jak i płasko (?flat).
//  Treść i ustawienia zmieniasz w config.js.
// ============================================================================
import { CONFIG } from './config.js';

export const SCREEN_W = 1024;
export const SCREEN_H = 768;
const TASKBAR_H = 40;
const DESK_H = SCREEN_H - TASKBAR_H;
const CELL_W = 84, CELL_H = 92, GRID_PAD = 6;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------------
//  Ikony (SVG rysowane w kodzie, bez zewnętrznych plików)
// ---------------------------------------------------------------------------
const ICON = {
  browser: `<svg viewBox="0 0 48 48"><defs><radialGradient id="gB" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#0a64c8"/></radialGradient></defs><circle cx="24" cy="24" r="19" fill="url(#gB)"/><g fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.8"><ellipse cx="24" cy="24" rx="8" ry="19"/><path d="M5 24h38M8 14h32M8 34h32M24 5v38"/></g></svg>`,
  folder: `<svg viewBox="0 0 48 48"><path d="M4 12a3 3 0 0 1 3-3h11l4 4h19a3 3 0 0 1 3 3v3H4z" fill="#e0a526"/><path d="M4 17h40v20a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="#ffc83d"/><path d="M4 17h40v3H4z" fill="#ffd970"/></svg>`,
  notepad: `<svg viewBox="0 0 48 48"><rect x="9" y="5" width="30" height="38" rx="2" fill="#fff" stroke="#9aa7b3"/><rect x="9" y="5" width="30" height="7" rx="2" fill="#4a90d9"/><g stroke="#8fa3b8" stroke-width="1.6"><path d="M14 19h20M14 24h20M14 29h20M14 34h13"/></g></svg>`,
  mail: `<svg viewBox="0 0 48 48"><rect x="5" y="11" width="38" height="27" rx="3" fill="#2f8be6"/><path d="M6 13l18 14 18-14" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg>`,
  terminal: `<svg viewBox="0 0 48 48"><rect x="4" y="8" width="40" height="32" rx="3" fill="#1e1e1e" stroke="#555"/><rect x="4" y="8" width="40" height="6" rx="3" fill="#3a3a3a"/><path d="M11 21l6 5-6 5" fill="none" stroke="#3ddc84" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 32h10" stroke="#ddd" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  pdf: `<svg viewBox="0 0 48 48"><path d="M10 4h20l9 9v31H10z" fill="#fff" stroke="#9aa7b3"/><path d="M30 4v9h9" fill="#dfe6ee" stroke="#9aa7b3"/><rect x="6" y="24" width="26" height="12" rx="2" fill="#d93025"/><text x="19" y="33.5" font-size="9" font-weight="700" fill="#fff" text-anchor="middle" font-family="Arial,sans-serif">PDF</text></svg>`,
  recycle: `<svg viewBox="0 0 48 48"><path d="M11 13h26l-2.6 28a3 3 0 0 1-3 2.7H16.6a3 3 0 0 1-3-2.7z" fill="#cfe8fb" fill-opacity=".75" stroke="#6a9fc6" stroke-width="1.5"/><rect x="9" y="9" width="30" height="5" rx="2" fill="#a9d3f2" stroke="#6a9fc6" stroke-width="1.5"/><path d="M19 19l1 19M24 19v19M29 19l-1 19" stroke="#6a9fc6" stroke-width="1.4"/></svg>`,
  user: `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="#5c6b7a"/><circle cx="24" cy="19" r="7" fill="#e6ebf0"/><path d="M11 37c2.5-6 7-9 13-9s10.5 3 13 9" fill="#e6ebf0"/></svg>`,
};
const UI = {
  search: `<svg viewBox="0 0 16 16"><circle cx="6.5" cy="6.5" r="4.5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M10 10l4.5 4.5" stroke="currentColor" stroke-width="1.3"/></svg>`,
  chevron: `<svg viewBox="0 0 16 16"><path d="M4 10l4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>`,
  net: `<svg viewBox="0 0 16 16"><rect x="2" y="3" width="12" height="8" rx="1" fill="none" stroke="currentColor"/><path d="M6 14h4M8 11v3" stroke="currentColor"/></svg>`,
  vol: `<svg viewBox="0 0 16 16"><path d="M2 6h3l4-3v10l-4-3H2z" fill="none" stroke="currentColor"/><path d="M11 5.5a3.5 3.5 0 0 1 0 5M12.5 3.5a6 6 0 0 1 0 9" fill="none" stroke="currentColor"/></svg>`,
  notif: `<svg viewBox="0 0 16 16"><path d="M2 3h12v8H7l-3 3v-3H2z" fill="none" stroke="currentColor"/></svg>`,
  back: `<svg viewBox="0 0 16 16"><path d="M13 8H3m4-4L3 8l4 4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>`,
  fwd: `<svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>`,
  reload: `<svg viewBox="0 0 16 16"><path d="M13 8a5 5 0 1 1-1.5-3.6M13 2.5V5h-2.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>`,
  lock: `<svg viewBox="0 0 16 16"><rect x="3.5" y="7" width="9" height="7" rx="1" fill="currentColor"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>`,
  star: `<svg viewBox="0 0 16 16"><path d="M8 2l1.8 3.8 4.2.5-3.1 2.9.8 4.1L8 11.3 4.3 13.3l.8-4.1L2 6.3l4.2-.5z" fill="none" stroke="currentColor"/></svg>`,
  power: `<svg viewBox="0 0 16 16"><path d="M8 2v6M4.5 4.5a5 5 0 1 0 7 0" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>`,
  menu: `<svg viewBox="0 0 16 16"><path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" stroke-width="1.2"/></svg>`,
  docs: `<svg viewBox="0 0 16 16"><path d="M4 2h5l3 3v9H4z" fill="none" stroke="currentColor"/></svg>`,
  gear: `<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="2.2" fill="none" stroke="currentColor"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4" stroke="currentColor"/></svg>`,
  min: `<svg viewBox="0 0 10 10"><path d="M0 5h10" stroke="currentColor"/></svg>`,
  max: `<svg viewBox="0 0 10 10"><rect x=".5" y=".5" width="9" height="9" fill="none" stroke="currentColor"/></svg>`,
  restore: `<svg viewBox="0 0 10 10"><rect x=".5" y="2.5" width="7" height="7" fill="none" stroke="currentColor"/><path d="M2.5 2.5V.5h7v7h-2" fill="none" stroke="currentColor"/></svg>`,
  close: `<svg viewBox="0 0 10 10"><path d="M0 0l10 10M10 0L0 10" stroke="currentColor"/></svg>`,
};

// ---------------------------------------------------------------------------
export function createOS({ onPower = () => {}, onReady = () => {} } = {}) {
  const C = CONFIG, P = C.profile, S = C.system;
  const root = document.createElement('div');
  root.className = 'os';
  root.style.setProperty('--accent', S.accent);
  root.style.setProperty('--crt', S.crtEffects);

  root.innerHTML = `
    <div class="os-stage">
      <div class="os-desktop" hidden style="background-image:url('${esc(S.wallpaper)}')">
        <div class="os-icons"></div>
        <div class="os-windows"></div>
        <div class="os-start" hidden></div>
        <div class="os-taskbar">
          <button class="tb-start" title="Start"><span class="tb-logo">${esc(S.initials)}</span></button>
          <label class="tb-search">${UI.search}<input type="text" placeholder="Wpisz tu, aby wyszukać" spellcheck="false"></label>
          <div class="tb-apps"></div>
          <div class="tb-tray">
            <span class="tb-ico">${UI.chevron}</span><span class="tb-ico">${UI.net}</span><span class="tb-ico">${UI.vol}</span>
            <span class="tb-lang">POL</span>
            <div class="tb-clock"><span></span><span></span></div>
            <span class="tb-ico tb-notif">${UI.notif}</span><span class="tb-peek"></span>
          </div>
        </div>
      </div>
      <div class="os-loader" hidden><div class="ld-logo">${esc(S.initials)}</div><div class="ld-dots"><i></i><i></i><i></i><i></i><i></i></div><p>${esc(C.intro.loaderText)}</p></div>
      <pre class="os-bios" hidden></pre>
      <div class="os-off-msg" hidden>Kliknij, aby włączyć</div>
    </div>
    <div class="os-power"></div>
    <div class="os-fx"></div>`;

  const $ = (s, el = root) => el.querySelector(s);
  const stage = $('.os-stage'), desktop = $('.os-desktop'), bios = $('.os-bios'), loader = $('.os-loader');
  const iconsEl = $('.os-icons'), winsEl = $('.os-windows'), startEl = $('.os-start'), tbApps = $('.tb-apps');
  const searchInput = $('.tb-search input'), offMsg = $('.os-off-msg');

  let run = 0;              // licznik "uruchomień" – przerywa trwające sekwencje
  let state = 'off';
  const isTouch = (e) => e.pointerType === 'touch';

  // ---------------------------------------------------------------- zasilanie
  async function powerOn({ fast = false } = {}) {
    const my = ++run;
    state = 'booting';
    offMsg.hidden = true;
    root.classList.remove('is-off', 'is-shutting');
    root.classList.add('is-on');
    onPower(true);
    root.classList.remove('anim-on'); void root.offsetWidth; root.classList.add('anim-on');
    await sleep(380); if (my !== run) return;

    if (!fast && C.intro.bootLines.length) {
      bios.hidden = false; bios.textContent = '';
      for (const line of C.intro.bootLines) {
        if (line.includes('{MEM}')) {
          const row = document.createElement('div'); bios.append(row);
          for (let m = 0; m <= 65536; m += 4096) { row.textContent = line.replace('{MEM}', m) + (m === 65536 ? '  OK' : ''); await sleep(28); if (my !== run) return; }
        } else { bios.append(Object.assign(document.createElement('div'), { textContent: line || ' ' })); }
        await sleep(C.intro.bootLineDelay); if (my !== run) return;
      }
      await sleep(500); if (my !== run) return;
      bios.hidden = true;
    }
    loader.hidden = false;
    await sleep(fast ? 900 : C.intro.loaderDuration); if (my !== run) return;
    loader.hidden = true;
    showDesktop();
  }

  function showDesktop() {
    ++run;
    bios.hidden = true; loader.hidden = true;
    root.classList.add('is-on'); root.classList.remove('is-off');
    if (state === 'desktop') return;
    state = 'desktop';
    desktop.hidden = false;
    desktop.classList.remove('fade-in'); void desktop.offsetWidth; desktop.classList.add('fade-in');
    setTimeout(() => { if (state === 'desktop') S.autoOpen.forEach((id) => openApp(id)); }, 450);
    onReady();
  }

  function skip() { onPower(true); root.classList.remove('anim-on'); showDesktop(); }

  async function shutdown() {
    const my = ++run;
    closeStart();
    state = 'off';
    root.classList.add('is-shutting');
    await sleep(650); if (my !== run) return;
    Object.keys(wins).forEach(closeApp);
    desktop.hidden = true; bios.hidden = true; loader.hidden = true;
    root.classList.remove('is-on', 'is-shutting'); root.classList.add('is-off');
    onPower(false);
    await sleep(900); if (my !== run) return;
    offMsg.hidden = false;
  }
  root.addEventListener('click', () => { if (state === 'off' && !offMsg.hidden) powerOn({ fast: true }); });
  root.classList.add('is-off');

  // ---------------------------------------------------------------- ikony
  function iconPos(ic) {
    if (ic.x != null) return [ic.x, ic.y];
    const cols = Math.floor((SCREEN_W - GRID_PAD * 2) / CELL_W), rows = Math.floor((DESK_H - GRID_PAD * 2) / CELL_H);
    const c = ic.col < 0 ? cols + ic.col : ic.col, r = ic.row < 0 ? rows + ic.row : ic.row;
    return [GRID_PAD + c * CELL_W, GRID_PAD + r * CELL_H];
  }
  iconsEl.innerHTML = C.desktopIcons.filter((ic) => C.apps[ic.app]).map((ic) => {
    const a = C.apps[ic.app], [x, y] = iconPos(ic);
    return `<button class="d-icon" data-app="${esc(ic.app)}" style="left:${x}px;top:${y}px">${ICON[a.icon] || ICON.notepad}<span>${esc(a.label || a.title)}</span></button>`;
  }).join('');
  iconsEl.addEventListener('pointerup', (e) => { const b = e.target.closest('.d-icon'); if (b && isTouch(e)) openApp(b.dataset.app); });
  iconsEl.addEventListener('click', (e) => {
    const b = e.target.closest('.d-icon');
    iconsEl.querySelectorAll('.d-icon.sel').forEach((x) => x.classList.remove('sel'));
    if (b) b.classList.add('sel');
  });
  iconsEl.addEventListener('dblclick', (e) => { const b = e.target.closest('.d-icon'); if (b) openApp(b.dataset.app); });
  iconsEl.addEventListener('keydown', (e) => { const b = e.target.closest('.d-icon'); if (b && e.key === 'Enter') openApp(b.dataset.app); });

  // ---------------------------------------------------------------- okna
  const wins = {};            // id -> { el, min, max, prev }
  let zTop = 10;

  function openApp(id, arg) {
    const a = C.apps[id];
    if (!a) return;
    closeStart();
    if (a.type === 'link') { window.open(a.url, '_blank', 'noopener'); return; }
    if (wins[id]) { const w = wins[id]; w.min = false; w.el.hidden = false; focusApp(id); w.nav?.(arg); renderTaskbar(); return; }

    const el = document.createElement('section');
    el.className = 'win opening';
    el.dataset.app = id;
    const w = Math.min(a.w || 600, SCREEN_W), h = Math.min(a.h || 400, DESK_H);
    Object.assign(el.style, { left: (a.x ?? 100) + 'px', top: (a.y ?? 60) + 'px', width: w + 'px', height: h + 'px' });
    el.innerHTML = `
      <header class="win-bar"><span class="win-ico">${ICON[a.icon] || ''}</span><span class="win-title">${esc(a.title)}</span>
        <div class="win-ctrl"><button data-act="min" title="Minimalizuj">${UI.min}</button><button data-act="max" title="Maksymalizuj">${UI.max}</button><button data-act="close" class="x" title="Zamknij">${UI.close}</button></div>
      </header><div class="win-body"></div>`;
    winsEl.append(el);
    const rec = (wins[id] = { el, min: false, max: false, prev: null });
    const app = (APPS[a.type] || APPS.notepad)(a, id, rec);
    $('.win-body', el).append(app.el);
    rec.nav = app.nav; rec.nav?.(arg);
    setTimeout(() => el.classList.remove('opening'), 200);

    el.addEventListener('pointerdown', () => focusApp(id));
    el.querySelector('.win-ctrl').addEventListener('click', (e) => {
      const act = e.target.closest('button')?.dataset.act;
      if (act === 'close') closeApp(id);
      if (act === 'min') minimizeApp(id);
      if (act === 'max') toggleMax(id);
    });
    makeDraggable(el, id);
    focusApp(id);
    renderTaskbar();
  }
  function closeApp(id) { const w = wins[id]; if (!w) return; w.destroy?.(); w.el.remove(); delete wins[id]; renderTaskbar(); }
  function minimizeApp(id) { const w = wins[id]; w.min = true; w.el.hidden = true; w.el.classList.remove('active'); renderTaskbar(); }
  function focusApp(id) {
    Object.entries(wins).forEach(([k, w]) => w.el.classList.toggle('active', k === id));
    wins[id].el.style.zIndex = ++zTop;
    renderTaskbar();
  }
  function toggleMax(id) {
    const w = wins[id], st = w.el.style;
    if (!w.max) { w.prev = { l: st.left, t: st.top, w: st.width, h: st.height }; Object.assign(st, { left: '0px', top: '0px', width: SCREEN_W + 'px', height: DESK_H + 'px' }); }
    else Object.assign(st, { left: w.prev.l, top: w.prev.t, width: w.prev.w, height: w.prev.h });
    w.max = !w.max;
    w.el.classList.toggle('maxed', w.max);
    w.el.querySelector('[data-act=max]').innerHTML = w.max ? UI.restore : UI.max;
  }
  function makeDraggable(el, id) {
    const bar = el.querySelector('.win-bar');
    let drag = null;
    bar.addEventListener('dblclick', (e) => { if (!e.target.closest('.win-ctrl')) toggleMax(id); });
    bar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.win-ctrl') || wins[id].max) return;
      const k = root.getBoundingClientRect().width / SCREEN_W || 1;   // skala ekranu (3D / płasko)
      drag = { k, sx: e.clientX, sy: e.clientY, l: el.offsetLeft, t: el.offsetTop };
      bar.setPointerCapture(e.pointerId);
    });
    bar.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const l = drag.l + (e.clientX - drag.sx) / drag.k, t = drag.t + (e.clientY - drag.sy) / drag.k;
      el.style.left = Math.max(-el.offsetWidth + 80, Math.min(SCREEN_W - 80, l)) + 'px';
      el.style.top = Math.max(0, Math.min(DESK_H - 30, t)) + 'px';
    });
    bar.addEventListener('pointerup', () => (drag = null));
    bar.addEventListener('pointercancel', () => (drag = null));
  }

  // ---------------------------------------------------------------- pasek zadań
  function renderTaskbar() {
    const ids = [...new Set([...C.taskbarPinned, ...Object.keys(wins)])].filter((id) => C.apps[id]);
    tbApps.innerHTML = ids.map((id) => {
      const w = wins[id], active = w && !w.min && w.el.classList.contains('active');
      return `<button class="tb-app${w ? ' running' : ''}${active ? ' active' : ''}" data-app="${esc(id)}" title="${esc(C.apps[id].title)}">${ICON[C.apps[id].icon]}</button>`;
    }).join('');
  }
  tbApps.addEventListener('click', (e) => {
    const id = e.target.closest('.tb-app')?.dataset.app; if (!id) return;
    const w = wins[id];
    if (!w) openApp(id);
    else if (!w.min && w.el.classList.contains('active')) minimizeApp(id);
    else { w.min = false; w.el.hidden = false; focusApp(id); }
  });

  function tickClock() {
    const d = new Date(), [t, dt] = root.querySelectorAll('.tb-clock span');
    t.textContent = d.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
    dt.textContent = d.toLocaleDateString('pl-PL', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }
  tickClock(); setInterval(tickClock, 10000);

  // ---------------------------------------------------------------- menu Start
  const appIds = Object.keys(C.apps).sort((a, b) => (C.apps[a].label || C.apps[a].title).localeCompare(C.apps[b].label || C.apps[b].title, 'pl'));
  startEl.innerHTML = `
    <div class="st-rail"><button title="Menu">${UI.menu}</button><span class="sp"></span>
      <button title="${esc(S.userName)}" class="st-user">${ICON.user}</button><button data-open="projects" title="Dokumenty">${UI.docs}</button>
      <button title="Ustawienia">${UI.gear}</button><button class="st-power" title="Zasilanie">${UI.power}</button></div>
    <div class="st-list"><h6>Wszystkie aplikacje</h6><div class="st-items"></div></div>
    <div class="st-tiles"><h6>Portfolio</h6><div class="st-grid">
      ${['portfolio', 'projects', 'about', 'contact', 'terminal', 'cv'].filter((id) => C.apps[id]).map((id, i) =>
        `<button class="tile${i === 0 ? ' wide' : ''}" data-open="${id}">${ICON[C.apps[id].icon]}<span>${esc(C.apps[id].label || C.apps[id].title)}</span></button>`).join('')}
    </div></div>`;
  const stItems = $('.st-items', startEl);
  function renderStartList(q = '') {
    const ql = q.trim().toLowerCase();
    const list = appIds.filter((id) => !ql || (C.apps[id].label + ' ' + C.apps[id].title).toLowerCase().includes(ql));
    stItems.innerHTML = list.length
      ? list.map((id) => `<button data-open="${id}">${ICON[C.apps[id].icon]}<span>${esc(C.apps[id].label || C.apps[id].title)}</span></button>`).join('')
      : `<p class="st-empty">Brak wyników dla „${esc(q)}”</p>`;
    return list;
  }
  renderStartList();
  function openStart(search = false) { startEl.hidden = false; startEl.classList.toggle('searching', search); $('.tb-start').classList.add('on'); }
  function closeStart() { startEl.hidden = true; $('.tb-start').classList.remove('on'); searchInput.value = ''; renderStartList(); }
  $('.tb-start').addEventListener('click', () => (startEl.hidden ? openStart() : closeStart()));
  startEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open]'); if (b) openApp(b.dataset.open);
    if (e.target.closest('.st-power')) shutdown();
  });
  searchInput.addEventListener('input', () => { renderStartList(searchInput.value); openStart(true); });
  searchInput.addEventListener('focus', () => { renderStartList(searchInput.value); openStart(true); });
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { const first = renderStartList(searchInput.value)[0]; if (first) openApp(first); }
    if (e.key === 'Escape') { closeStart(); searchInput.blur(); }
  });
  desktop.addEventListener('pointerdown', (e) => {
    if (!startEl.hidden && !e.target.closest('.os-start, .tb-start, .tb-search')) closeStart();
    if (e.target === iconsEl || e.target === winsEl) iconsEl.querySelectorAll('.d-icon.sel').forEach((x) => x.classList.remove('sel'));
  });

  // ======================================================================
  //  APLIKACJE
  // ======================================================================
  const APPS = {
    // -------------------------------------------------- przeglądarka z portfolio
    portfolio(a, id, rec) {
      const el = document.createElement('div');
      el.className = 'br';
      const hasExp = (P.experience || []).length > 0;
      const SECTIONS = [['start', 'Start'], ['o-mnie', 'O mnie'], ['projekty', 'Projekty'], ['umiejetnosci', 'Umiejętności'], ['doswiadczenie', 'Doświadczenie'], ['kontakt', 'Kontakt']]
        .filter(([k]) => k !== 'doswiadczenie' || hasExp);
      const link = (url, label) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ↗</a>` : '';
      const mono = (name) => { const caps = name.match(/[A-ZĄĆĘŁŃÓŚŹŻ]/g) || []; return (caps.length >= 2 ? caps.join('') : name.split(/\s+/).map((w) => w[0]).join('')).slice(0, 2).toUpperCase(); };
      // ---- media: obrazki, GIF-y, klipy .mp4 i filmy z YouTube ----
      const isVid = (src) => /\.(mp4|webm|mov)(\?|#|$)/i.test(src || '');
      const ytId = (v) => { const m = String(v || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : String(v || '').trim(); };
      const slugOf = (pr) => pr.slug || pr.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const thumbOf = (pr, i) => {
        const src = pr.thumb || pr.image;
        if (!src) return `<div class="s-thumb" style="--h:${(i * 67 + 200) % 360}">${esc(mono(pr.name))}</div>`;
        return `<div class="s-thumb img">${isVid(src) ? `<video src="${esc(src)}" autoplay loop muted playsinline preload="metadata"></video>` : `<img src="${esc(src)}" alt="${esc(pr.name)}" loading="lazy">`}</div>`;
      };
      // Element galerii. Z polem "text" układa się w wiersz: film | tekst, kolejne wiersze naprzemiennie.
      const mediaHTML = (m, i) => {
        const body = m.youtube ? `<div class="s-ratio"><iframe src="https://www.youtube-nocookie.com/embed/${esc(ytId(m.youtube))}" title="${esc(m.caption || 'Film z YouTube')}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`
          : m.video ? `<video src="${esc(m.video)}" ${m.loop ? 'autoplay loop muted' : 'controls'} playsinline preload="metadata"></video>`
          : m.image ? `<img src="${esc(m.image)}" alt="${esc(m.alt || m.caption || '')}" loading="lazy">` : '';
        if (!body) return '';
        const paras = [].concat(m.text || []).filter(Boolean);
        if (!paras.length) return `<figure class="s-media">${body}${m.caption ? `<figcaption>${esc(m.caption)}</figcaption>` : ''}</figure>`;
        return `<div class="s-row${i % 2 ? ' flip' : ''}"><figure class="s-media">${body}</figure>
          <div class="s-row-txt">${m.caption ? `<h4>${esc(m.caption)}</h4>` : ''}${paras.map((t) => `<p>${esc(t)}</p>`).join('')}</div></div>`;
      };
      const detailHTML = (pr, i) => `
        <button class="s-back" data-go="projekty">← Wszystkie projekty</button>
        <h2>${esc(pr.name)}${pr.year ? ` <small>${esc(pr.year)}</small>` : ''}</h2>
        <p class="s-lead">${esc(pr.desc)}</p>
        <div class="s-tags">${(pr.tags || []).map((t) => `<span>${esc(t)}</span>`).join('')}</div>
        ${(pr.info || []).length ? `<dl class="s-info big">${pr.info.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
        <div class="s-links">${projLinks(pr)}</div>
        ${(pr.about || []).length ? `<h3 class="s-sub">O projekcie</h3>${pr.about.map((t) => `<p>${esc(t)}</p>`).join('')}` : ''}
        ${(pr.media || []).length ? `<h3 class="s-sub">Media</h3><div class="s-gallery">${pr.media.map(mediaHTML).join('')}</div>` : ''}
        ${P.projects.length > 1 ? `<div class="s-next"><button class="s-btn ghost" data-proj-open="${(i + 1) % P.projects.length}">Następny projekt: ${esc(P.projects[(i + 1) % P.projects.length].name)} →</button></div>` : ''}`;
      const projLinks = (pr) => [...(pr.links || []), { label: 'GitHub', url: pr.github }, { label: 'Demo', url: pr.demo }].map((l) => link(l.url, l.label)).join('');
      el.innerHTML = `
        <div class="br-tool">
          <button data-b="back" title="Wstecz">${UI.back}</button><button data-b="fwd" title="Dalej">${UI.fwd}</button><button data-b="reload" title="Odśwież">${UI.reload}</button>
          <div class="br-url">${UI.lock}<span>https://${esc(P.domain)}/<b></b></span></div><button title="Ulubione">${UI.star}</button>
        </div>
        <div class="br-page"><div class="site">
          <header class="s-head"><button class="s-brand" data-go="start"><span class="s-mono">${esc(S.initials)}</span>${esc(P.name)}</button>
            <nav>${SECTIONS.slice(1).map(([k, l]) => `<button data-go="${k}">${l}</button>`).join('')}</nav></header>

          <section data-sec="start" class="s-hero">
            <div class="s-hero-txt">
              <p class="s-kicker">Cześć, jestem</p>
              <h1>${esc(P.name)}</h1>
              <p class="s-role">${esc(P.role)}</p>
              <p class="s-lead">${esc(P.intro)}</p>
              <div class="s-btns"><button class="s-btn" data-go="projekty">Zobacz projekty</button><button class="s-btn ghost" data-go="kontakt">Napisz do mnie</button></div>
            </div>
            <div class="s-hero-card">
              <div class="s-avatar">${esc(S.initials)}</div>
              <dl><dt>Lokalizacja</dt><dd>${esc(P.location)}</dd><dt>Projekty</dt><dd>${P.projects.length} na tej stronie</dd><dt>Kontakt</dt><dd>${esc(P.contact.email)}</dd>${P.status ? `<dt>Status</dt><dd class="s-status">${esc(P.status)}</dd>` : ''}</dl>
            </div>
          </section>

          <section data-sec="o-mnie"><h2>O mnie</h2><div class="s-cols"><div>${P.about.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
            <aside class="s-box"><h3>W skrócie</h3><p><b>Rola:</b> ${esc(P.role)}</p><p><b>Miasto:</b> ${esc(P.location)}</p>
            ${C.apps.cv ? `<p><a href="${esc(C.apps.cv.url)}" target="_blank" rel="noopener">Pobierz CV (PDF) ↗</a></p>` : ''}</aside></div></section>

          <section data-sec="projekty"><h2>Projekty</h2><div class="s-grid">
            ${P.projects.map((pr, i) => `<article class="s-card" data-proj="${i}">
              <button class="s-card-open" data-proj-open="${i}" title="Szczegóły projektu">${thumbOf(pr, i)}</button>
              <h3><button data-proj-open="${i}">${esc(pr.name)}</button>${pr.year ? ` <small>${esc(pr.year)}</small>` : ''}</h3><p>${esc(pr.desc)}</p>
              ${(pr.info || []).length ? `<dl class="s-info">${pr.info.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
              <div class="s-tags">${(pr.tags || []).map((t) => `<span>${esc(t)}</span>`).join('')}</div>
              <div class="s-links"><button class="s-more" data-proj-open="${i}">Szczegóły →</button>${projLinks(pr)}</div></article>`).join('')}
          </div></section>

          <section data-sec="projekt" class="s-detail"></section>

          <section data-sec="umiejetnosci"><h2>Umiejętności</h2><div class="s-skills">
            ${P.skills.map((g) => `<div class="s-box"><h3>${esc(g.group)}</h3><div class="s-tags">${g.items.map((t) => `<span>${esc(t)}</span>`).join('')}</div></div>`).join('')}
          </div></section>

          ${hasExp ? `<section data-sec="doswiadczenie"><h2>Doświadczenie i edukacja</h2><ol class="s-time">
            ${P.experience.map((x) => `<li><span class="s-when">${esc(x.when)}</span><div><h3>${esc(x.what)}</h3><p class="s-where">${esc(x.where)}</p><p>${esc(x.desc)}</p></div></li>`).join('')}
          </ol></section>` : ''}

          <section data-sec="kontakt"><h2>Kontakt</h2><div class="s-cols">
            <div><p>${esc(P.contact.text || 'Masz pomysł, pytanie albo ofertę? Napisz do mnie.')}</p>
              <p class="s-mail"><b>${esc(P.contact.email)}</b> <button class="s-btn small ghost" data-copy>Kopiuj</button></p>
              <p class="s-social">${P.contact.links.map((l) => link(l.url, l.label)).join('')}</p></div>
            <form class="s-form"><label>Imię<input name="n" required></label><label>Wiadomość<textarea name="m" rows="4" required></textarea></label>
              <button class="s-btn">Wyślij e-mail</button><small>Otworzy się Twój program pocztowy.</small></form>
          </div></section>
          <footer class="s-foot">© ${new Date().getFullYear()} ${esc(P.name)} · strona działa na monitorze CRT w Three.js</footer>
        </div></div>`;

      const page = $('.br-page', el), urlB = $('.br-url b', el);
      let hist = [], pos = -1;
      const detail = $('.s-detail', el);
      // key: 'start' | 'projekty' | ... | 'projekt:3'
      function show(key, push = true, proj = null) {
        let [sec, arg] = String(key).split(':');
        if (sec === 'projekt' && !P.projects[+arg]) sec = 'projekty';
        else if (sec !== 'projekt' && !SECTIONS.some(([k]) => k === sec)) sec = 'start';
        key = sec === 'projekt' ? `projekt:${+arg}` : sec;
        if (sec === 'projekt') detail.innerHTML = detailHTML(P.projects[+arg], +arg);
        else detail.textContent = '';                     // zatrzymuje filmy po wyjściu z projektu
        el.querySelectorAll('[data-sec]').forEach((s) => s.classList.toggle('on', s.dataset.sec === sec));
        const navSec = sec === 'projekt' ? 'projekty' : sec;
        el.querySelectorAll('nav [data-go]').forEach((b) => b.classList.toggle('on', b.dataset.go === navSec));
        urlB.textContent = sec === 'start' ? '' : sec === 'projekt' ? `projekty/${slugOf(P.projects[+arg])}` : sec;
        page.scrollTop = 0;
        if (push) { hist = hist.slice(0, pos + 1); hist.push(key); pos = hist.length - 1; }
        if (proj != null) {
          const card = el.querySelector(`[data-proj="${proj}"]`);
          if (card) { card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash'); setTimeout(() => card.scrollIntoView({ block: 'nearest' }), 50); }
        }
      }
      el.addEventListener('click', (e) => {
        const go = e.target.closest('[data-go]'); if (go) show(go.dataset.go);
        const po = e.target.closest('[data-proj-open]'); if (po) show(`projekt:${po.dataset.projOpen}`);
        const b = e.target.closest('[data-b]')?.dataset.b;
        if (b === 'back' && pos > 0) show(hist[--pos], false);
        if (b === 'fwd' && pos < hist.length - 1) show(hist[++pos], false);
        if (b === 'reload') { page.classList.remove('reload'); void page.offsetWidth; page.classList.add('reload'); }
        const cp = e.target.closest('[data-copy]');
        if (cp) navigator.clipboard?.writeText(P.contact.email).then(() => (cp.textContent = 'Skopiowano'), () => (cp.textContent = 'Zaznacz i skopiuj'));
      });
      $('.s-form', el).addEventListener('submit', (e) => {
        e.preventDefault();
        const f = e.target;
        location.href = `mailto:${P.contact.email}?subject=${encodeURIComponent('Wiadomość ze strony od ' + f.n.value)}&body=${encodeURIComponent(f.m.value)}`;
      });
      show('start');
      return { el, nav: (arg) => arg && (arg.section === 'projekt' ? show(`projekt:${arg.project}`) : show(arg.section, true, arg.project)) };
    },

    // -------------------------------------------------- notatnik
    notepad(a) {
      const el = document.createElement('div');
      el.className = 'np';
      el.innerHTML = `<div class="np-menu"><span>Plik</span><span>Edycja</span><span>Format</span><span>Widok</span><span>Pomoc</span></div>
        <textarea spellcheck="false"></textarea><div class="np-status"><span class="np-pos">Wiersz 1, kolumna 1</span><span>100%</span><span>UTF-8</span></div>`;
      const ta = $('textarea', el), st = $('.np-pos', el);
      ta.value = C.notepadText;
      const upd = () => { const v = ta.value.slice(0, ta.selectionStart).split('\n'); st.textContent = `Wiersz ${v.length}, kolumna ${v.at(-1).length + 1}`; };
      ['keyup', 'click'].forEach((ev) => ta.addEventListener(ev, upd));
      return { el };
    },

    // -------------------------------------------------- eksplorator plików
    explorer(a, id) {
      const el = document.createElement('div');
      el.className = 'ex';
      const items = a.empty ? [] : P.projects;
      el.innerHTML = `
        <div class="ex-ribbon"><span class="on">Plik</span><span>Narzędzia główne</span><span>Udostępnianie</span><span>Widok</span></div>
        <div class="ex-addr"><button>${UI.back}</button><button>${UI.fwd}</button>
          <div class="ex-path">${a.empty ? esc(a.title) : `Ten komputer › Dokumenty › <b>${esc(a.title)}</b>`}</div>
          <div class="ex-search">${UI.search}<span>Przeszukaj: ${esc(a.title)}</span></div></div>
        <div class="ex-main">
          <nav class="ex-nav"><b>Szybki dostęp</b><span>Pulpit</span><span>Dokumenty</span><span>Pobrane</span><span class="${a.empty ? '' : 'on'}">Projekty</span><b>Ten komputer</b><span>Dysk lokalny (C:)</span></nav>
          <div class="ex-items">${items.length ? items.map((p, i) => `<button class="ex-item" data-i="${i}">${ICON.folder}<span>${esc(p.name)}</span></button>`).join('')
            : '<p class="ex-empty">Ten folder jest pusty.</p>'}</div>
        </div>
        <div class="ex-status">Elementy: ${items.length}${items.length ? ' · kliknij dwukrotnie, aby otworzyć' : ''}</div>`;
      const sel = (b) => { el.querySelectorAll('.ex-item.sel').forEach((x) => x.classList.remove('sel')); b?.classList.add('sel'); };
      const open = (b) => openApp('portfolio', { section: 'projekt', project: +b.dataset.i });
      el.addEventListener('click', (e) => sel(e.target.closest('.ex-item')));
      el.addEventListener('dblclick', (e) => { const b = e.target.closest('.ex-item'); if (b) open(b); });
      el.addEventListener('pointerup', (e) => { const b = e.target.closest('.ex-item'); if (b && isTouch(e)) open(b); });
      return { el };
    },

    // -------------------------------------------------- poczta / kontakt
    mail() {
      const el = document.createElement('form');
      el.className = 'ml';
      el.innerHTML = `
        <div class="ml-bar"><button class="ml-send">Wyślij</button><button type="button" class="ml-copy">Kopiuj adres</button></div>
        <label><span>Do:</span><input value="${esc(P.contact.email)}" readonly></label>
        <label><span>Temat:</span><input name="s" placeholder="Np. Współpraca"></label>
        <textarea name="m" placeholder="Treść wiadomości..."></textarea>
        <p class="ml-note">Przycisk „Wyślij” otworzy Twój program pocztowy z gotową wiadomością.</p>`;
      el.addEventListener('submit', (e) => {
        e.preventDefault();
        location.href = `mailto:${P.contact.email}?subject=${encodeURIComponent(el.s.value)}&body=${encodeURIComponent(el.m.value)}`;
      });
      $('.ml-copy', el).addEventListener('click', (e) => navigator.clipboard?.writeText(P.contact.email).then(() => (e.target.textContent = 'Skopiowano'), () => {}));
      return { el };
    },

    // -------------------------------------------------- terminal
    terminal(a, id) {
      const el = document.createElement('div');
      el.className = 'tm';
      const user = (P.name.split(' ')[0] || 'user').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      const prompt = `${user}@portfolio:~$`;
      el.innerHTML = `<div class="tm-out"></div><label class="tm-line"><span>${esc(prompt)}</span><input spellcheck="false" autocomplete="off"></label>`;
      const out = $('.tm-out', el), inp = $('input', el);
      const print = (t, cls = '') => { const d = document.createElement('div'); d.className = cls; d.textContent = t; out.append(d); el.scrollTop = el.scrollHeight; };
      const CMDS = {
        help: () => 'Dostępne polecenia:\n  whoami, about, projects, skills, contact, open <aplikacja>, date, echo <tekst>, clear, exit\nAplikacje: ' + Object.keys(C.apps).join(', '),
        whoami: () => `${P.name} – ${P.role}`,
        about: () => P.about.join('\n'),
        projects: () => P.projects.map((p, i) => `[${i + 1}] ${p.name}${p.year ? ` (${p.year})` : ''} – ${p.desc}`).join('\n'),
        skills: () => P.skills.map((g) => `${g.group}: ${g.items.join(', ')}`).join('\n'),
        contact: () => [`e-mail: ${P.contact.email}`, ...P.contact.links.map((l) => `${l.label}: ${l.url}`)].join('\n'),
        date: () => new Date().toLocaleString('pl-PL'),
        echo: (args) => args.join(' '),
        open: (args) => { if (C.apps[args[0]]) { openApp(args[0]); return `Otwieram ${args[0]}...`; } return 'Nie ma takiej aplikacji. Wpisz help.'; },
        sudo: () => 'Brak uprawnień. Dobra próba ;)',
        clear: () => { out.textContent = ''; return null; },
        exit: () => { closeApp(id); return null; },
      };
      print(`Portfolio Terminal [wersja 1.0]\nWpisz "help", aby zobaczyć listę poleceń.\n`, 'dim');
      inp.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        const raw = inp.value.trim(); inp.value = '';
        print(`${prompt} ${raw}`, 'cmd');
        if (!raw) return;
        const [cmd, ...args] = raw.split(/\s+/);
        const fn = CMDS[cmd.toLowerCase()];
        const res = fn ? fn(args) : `Nieznane polecenie: ${cmd}. Wpisz help.`;
        if (res != null) print(res);
      });
      el.addEventListener('click', () => inp.focus());
      setTimeout(() => inp.focus({ preventScroll: true }), 50);
      return { el };
    },
  };

  renderTaskbar();
  return { el: root, powerOn, skip, shutdown, openApp, get state() { return state; } };
}
