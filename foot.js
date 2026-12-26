// foot.js — football & friends: matches, who's in, history and tally (no backend)
import { state, db, U } from './state.js';
import { t, getLang } from './i18n.js';

export function matchesSorted() {
  const list = state.matches.slice();
  const today = U.todayISO();
  const upcoming = list.filter((m) => (m.date || '') >= today).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
  const past = list.filter((m) => (m.date || '') < today).sort((a, b) => (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')));
  return { upcoming, past };
}

export function tally() {
  const counts = {};
  for (const m of state.matches) {
    if ((m.date || '') >= U.todayISO()) continue;
    for (const p of m.players || []) {
      if (p.in) counts[p.name] = (counts[p.name] || 0) + 1;
    }
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}

export function footballHTML() {
  const { upcoming, past } = matchesSorted();
  const top = tally().slice(0, 5);
  const card = (m) => {
    const d = U.parseISO(m.date);
    const inside = (m.players || []).filter((p) => p.in).length;
    return `<div class="card tight match-card" data-act="footOpen" data-id="${m.id}">
      <div class="row between">
        <div class="grow">
          <div class="item-title">${U.esc(m.pitch || 'ملعب')}</div>
          <div class="item-sub"><span>${U.dowName(d, getLang(), true)} ${d.getDate()} ${U.monthName(d.getMonth(), getLang())}</span>
            ${m.time ? `<span>· ${U.fmtTime(m.time, getLang())}</span>` : ''}<span>· ${inside} لاعب</span></div>
        </div>
        <span class="pill tiny">${inside}</span>
      </div>
    </div>`;
  };
  return `<div class="row between" style="margin-bottom:10px">
      <button class="btn sm ghost" data-act="nav" data-tab="more">رجوع</button>
      <button class="btn sm primary" data-act="footAdd">+ ماتش جديد</button>
    </div>
    ${top.length ? `<div class="card tally-card">
      <div class="ci-title" style="margin-bottom:8px">أكتر اللي لعبوا</div>
      ${top.map(([name, n], i) => `<div class="row between tally-row"><span>${i + 1}. ${U.esc(name)}</span><b>${n}</b></div>`).join('')}
    </div>` : ''}
    <div class="section">
      <div class="section-head"><span class="section-title">الماتشات الجاية</span></div>
      ${upcoming.length ? upcoming.map(card).join('') : `<div class="empty">مفيش ماتش متظبط</div>`}
    </div>
    <div class="section">
      <div class="section-head"><span class="section-title">اللي فات</span></div>
      ${past.length ? past.slice(0, 20).map(card).join('') : `<div class="empty">لسه مفيش تاريخ</div>`}
    </div>`;
}

export function matchFormHTML() {
  const people = state.people.slice().sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  const chips = people.map((p) => `<button class="chip fp" data-act="footPick" data-name="${U.esc(p.name)}">${U.esc(p.name)}</button>`).join('');
  return `<h2>ماتش جديد</h2>
    <div class="two-col">
      <div class="field"><label>التاريخ</label><input class="input" type="date" id="m_date" value="${U.todayISO()}"></div>
      <div class="field"><label>الوقت</label><input class="input" type="time" id="m_time" value="20:00"></div>
    </div>
    <div class="field"><label>اسم الملعب</label><input class="input" id="m_pitch" placeholder="مثال: ملعب الحي"></div>
    <div class="field"><label>لاعبين من قايمة أعياد الميلاد</label><div class="chips" id="m_people">${chips || '<span class="tiny dim">ضيف ناس في «أعياد الميلاد» الأول</span>'}</div></div>
    <div class="field"><label>أسماء تانية (بفاصلة)</label><input class="input" id="m_extra" placeholder="محمد، علي"></div>
    <div class="field"><label>ملاحظة</label><input class="input" id="m_note" placeholder="الحجز، السعر، مين جاب الكورة"></div>
    <div class="btn-row"><button class="btn primary" data-act="footSave">${t('c.save')}</button>
      <button class="btn ghost" data-act="closeSheet">${t('c.cancel')}</button></div>`;
}

export function matchSheetHTML(m) {
  const d = U.parseISO(m.date);
  const players = (m.players || []).map((p, i) => `<button class="ci ${p.in ? 'on' : ''}" data-act="footToggle" data-id="${m.id}" data-i="${i}">
      <span class="ci-box">${p.in ? '✓' : ''}</span><span>${U.esc(p.name)}</span></button>`).join('');
  const inside = (m.players || []).filter((p) => p.in).length;
  return `<h2>${U.esc(m.pitch || 'ماتش')}</h2>
    <div class="card tight" style="margin-bottom:12px">
      <div class="rev-row"><span>التاريخ</span><b>${U.fmtDateLong(d, getLang())}</b></div>
      ${m.time ? `<div class="rev-row"><span>الوقت</span><b>${U.fmtTime(m.time, getLang())}</b></div>` : ''}
      <div class="rev-row"><span>داخلين</span><b>${inside} من ${(m.players || []).length}</b></div>
      ${m.note ? `<div class="rev-row"><span>ملاحظة</span><b>${U.esc(m.note)}</b></div>` : ''}
    </div>
    <div class="ci-grid">${players || '<div class="empty">مفيش لاعبين</div>'}</div>
    <div class="btn-row">
      <button class="btn primary sm" data-act="footInvite" data-id="${m.id}">ابعت دعوة</button>
      <button class="btn sm" data-act="footMap" data-id="${m.id}">الملعب على الخريطة</button>
    </div>
    <div class="btn-row"><button class="btn ghost" data-act="footDelete" data-id="${m.id}">حذف الماتش</button></div>
    <div class="btn-row" style="margin-top:9px"><button class="btn ghost" data-act="closeSheet">${t('c.close')}</button></div>`;
}

export function inviteText(m) {
  const d = U.parseISO(m.date);
  const inside = (m.players || []).filter((p) => p.in).map((p) => p.name);
  return `ماتش كورة
${U.fmtDateLong(d, 'ar')}${m.time ? ' · ' + U.fmtTime(m.time, 'ar') : ''}
${m.pitch || ''}
${inside.length ? 'داخلين: ' + inside.join('، ') : ''}
${m.note || ''}`.trim();
}
