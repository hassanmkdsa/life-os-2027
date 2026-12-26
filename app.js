// app.js — boot, routing, rendering, event delegation
import { state, reload, saveSettings, db, U } from './state.js';
import { t, getLang } from './i18n.js';
import * as V from './views.js';
import * as C from './crud.js';
import * as X from './extra.js';
import * as ECO from './eco.js';

const $ = (s) => document.querySelector(s);

const DEFAULT_SETTINGS = {
  lang: 'ar', theme: 'dark', city: 'الدمام', country: 'SA', tz: 'Asia/Riyadh',
  notifications: false, quiet: { from: '23:00', to: '06:00' }, weekStart: 6, onboarded: true,
};

async function seed() {
  const seeded = await db.metaGet('seeded');
  if (seeded) return;
  await saveSettings(DEFAULT_SETTINGS);
  await db.metaSet('seeded', new Date().toISOString());
}

function render() {
  const lang = getLang();
  document.body.dataset.tab = state.tab;
  document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === state.tab));
  const sub = $('#brandSub');
  if (sub) sub.textContent = lang === 'ar' ? '٢٠٢٧' : '2027';
  const fab = $('#fab');
  fab.hidden = state.tab === 'more';
  let html = '';
  if (!state.ready) html = '<div class="empty">...</div>';
  else if (state.tab === 'today') html = V.viewToday(state);
  else if (state.tab === 'calendar') html = V.viewCalendar(state);
  else if (state.tab === 'tasks') html = V.viewTasks(state);
  else if (state.tab === 'goals') html = V.viewGoals(state);
  else html = V.viewMore(state);
  $('#view').innerHTML = html;
}

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, 2200);
}

function openSheet(html) {
  $('#sheetBody').innerHTML = html;
  $('#sheetWrap').hidden = false;
}
function closeSheet() {
  $('#sheetWrap').hidden = true;
  $('#sheetBody').innerHTML = '';
}

function fabSheet() {
  openSheet(`<h2>${t('c.add')}</h2>
    <div class="btn-row" style="margin-top:0">
      <button class="btn primary" data-act="addEvent" data-date="${state.selDate}">${t('form.newEvent')}</button>
      <button class="btn" data-act="addTask" data-date="${state.selDate}">${t('form.newTask')}</button>
    </div>
    <div class="btn-row"><button class="btn ghost" data-act="closeSheet">${t('c.cancel')}</button></div>`);
}

// ---------- delegation ----------
const ACTIONS = {
  nav: (el) => { state.tab = el.dataset.tab; render(); window.scrollTo({ top: 0 }); },
  calView: (el) => { state.calView = el.dataset.view; render(); },
  calStep: (el) => {
    const dir = Number(el.dataset.dir);
    const c = U.parseISO(state.cursor);
    if (state.calView === 'year') c.setFullYear(c.getFullYear() + dir);
    else if (state.calView === 'month') c.setMonth(c.getMonth() + dir);
    else if (state.calView === 'week') c.setDate(c.getDate() + 7 * dir);
    else c.setDate(c.getDate() + dir);
    state.cursor = U.iso(c);
    if (state.calView === 'day') state.selDate = U.iso(c);
    render();
  },
  jumpMonth: (el) => {
    const c = U.parseISO(state.cursor);
    state.cursor = U.iso(new Date(c.getFullYear(), Number(el.dataset.month), 1));
    state.calView = 'month';
    render();
  },
  selDay: (el) => { state.selDate = el.dataset.date; state.cursor = el.dataset.date; render(); },
  taskFilter: (el) => { state.taskFilter = el.dataset.filter; render(); },
  addEvent: (el) => C.openEvent(null, el.dataset.date || state.selDate),
  addTask: (el) => C.openTask(null, el.dataset.date || state.selDate),
  addGoal: () => C.openGoal(null),
  addHabit: () => C.openHabit(null),
  addPerson: () => C.openPerson(null),
  openEvent: (el) => {
    const ev = state.events.find((e) => e.id === el.dataset.id);
    if (ev) C.openEvent(ev, el.dataset.date);
  },
  openTask: (el) => {
    const tk = state.tasks.find((x) => x.id === el.dataset.id);
    if (tk) C.openTask(tk);
  },
  openGoal: (el) => {
    const g = state.goals.find((x) => x.id === el.dataset.id);
    if (g) C.openGoal(g);
  },
  openPerson: (el) => {
    const p = state.people.find((x) => x.id === el.dataset.id);
    if (p) C.openPerson(p);
  },
  toggleTask: (el) => C.toggleTask(el.dataset.id),
  toggleHabit: (el) => C.toggleHabit(el.dataset.id, el.dataset.date),
  greetPerson: (el) => C.greetPerson(el.dataset.id),
  pickCat: (el) => {
    el.parentElement.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
    el.classList.add('active');
  },
  saveEvent: (el) => C.saveEvent(el.dataset.id),
  deleteEvent: (el) => C.deleteEvent(el.dataset.id),
  saveTask: (el) => C.saveTask(el.dataset.id),
  deleteTask: (el) => C.deleteTask(el.dataset.id),
  saveGoal: (el) => C.saveGoal(el.dataset.id),
  deleteGoal: (el) => C.deleteGoal(el.dataset.id),
  savePerson: (el) => C.savePerson(el.dataset.id),
  deletePerson: (el) => C.deletePerson(el.dataset.id),
  saveHabit: (el) => C.saveHabit(el.dataset.id),
  deleteHabit: (el) => C.deleteHabit(el.dataset.id),
  closeSheet: () => closeSheet(),
  exportJson: () => X.exportJson(),
  importJson: () => X.importJson(),
  exportIcs: () => X.exportIcs(),
  importIcs: () => X.importIcs(),
  toggleTheme: () => X.toggleTheme(),
  toggleLang: () => X.toggleLang(),
  toggleNotify: () => X.toggleNotify(),
  resetAll: () => X.resetAll(),
  installApp: () => X.promptInstall(),
  ecoStart: (el) => {
    ECO.startWizard(el.dataset.kind || 'new');
    openSheet(ECO.wizardHTML());
  },
  ecoPickKind: (el) => {
    const w = ECO.wizard();
    w.kind = el.dataset.kind;
    w.typeId = w.kind === 'review' ? 'review' : (w.typeId && w.typeId !== 'review' ? w.typeId : null);
    w.outputs.parts = ECO.defaultParts(w.kind);
    openSheet(ECO.wizardHTML());
  },
  ecoPickType: (el) => {
    ECO.pickType(el.dataset.type);
    openSheet(ECO.wizardHTML());
  },
  ecoPickFormat: (el) => {
    ECO.pickFormat(el.dataset.format);
    openSheet(ECO.wizardHTML());
  },
  ecoPickPart: (el) => {
    ECO.togglePart(el.dataset.part);
    openSheet(ECO.wizardHTML());
  },
  ecoNext: async () => {
    const w = ECO.wizard();
    if (!w) return;
    if (w.step === 2) {
      ECO.readStepInputs();
      const missing = ECO.validateStep();
      if (missing.length) { toast('ناقص: ' + missing.slice(0, 2).join('، ')); return; }
    }
    if (w.step === 3) {
      await saveSettings({ project: { ...w.answers } });
      state.settings.project = { ...w.answers };
      await ECO.saveBrief();
    }
    w.step = Math.min(w.step + 1, 5);
    openSheet(ECO.wizardHTML());
  },
  ecoBack: () => {
    const w = ECO.wizard();
    if (!w) return;
    w.step = Math.max(w.step - 1, 0);
    openSheet(ECO.wizardHTML());
  },
  ecoDownload: () => {
    ECO.downloadBrief();
    toast('الملف اتنزل');
  },
  ecoShare: async () => {
    const res = await ECO.shareText(ECO.buildBrief());
    if (res === 'shared') toast('اتفتح شيت المشاركة — اختار Instinct');
    else if (res === 'copied') toast('اتنسخ. الصقه في شات Instinct');
    else if (res === 'aborted') return;
    else toast('مش قادر يشارك، نزّل الملف وابعته');
  },
  ecoRestart: () => {
    ECO.resetWizard();
    closeSheet();
  },
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = ACTIONS[el.dataset.act];
  if (!fn) return;
  if (el.tagName === 'A') return;
  e.preventDefault();
  e.stopPropagation();
  fn(el);
});

document.addEventListener('change', async (e) => {
  if (e.target.id === 'setCity') {
    await saveSettings({ city: e.target.value.trim() });
    render();
    toast(t('c.saved'));
  }
  if (e.target.id === 'setTz') {
    await saveSettings({ tz: e.target.value });
    toast(t('c.saved'));
  }
});

$('#sheetBackdrop').addEventListener('click', closeSheet);
$('#fab').addEventListener('click', fabSheet);
$('#btnTheme').addEventListener('click', () => X.toggleTheme());
$('#btnLang').addEventListener('click', () => X.toggleLang());

async function boot() {
  state.ui = { render, toast, openSheet, closeSheet };
  await db.openDB();
  await seed();
  await reload();
  X.applyTheme();
  X.applyLang();
  X.initInstall();
  render();
  X.startNotifier();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) X.checkReminders();
  });
  window.__lifeos = { state, reload, render, checkReminders: X.checkReminders };
  if ('serviceWorker' in navigator) {
    try { await navigator.serviceWorker.register('./sw.js', { scope: './' }); } catch (e) { /* offline shell unavailable */ }
  }
}

boot();
