// happy.js — جرعة اليوم (three slots), برطمان السعادة (favourites), امتنان
import { state, db, U } from './state.js';
import { t, getLang } from './i18n.js';

export const SLOTS = [
  { id: 'morning', ar: 'صبح', en: 'Morning' },
  { id: 'midday', ar: 'نص اليوم', en: 'Midday' },
  { id: 'end', ar: 'آخر اليوم', en: 'End of day' },
];

// English attributed lines: author + work verified. Everything unattributed is an original line.
export const POOLS = {
  en: {
    morning: [
      { text: 'Nothing great in the world has been accomplished without passion.', by: 'Hegel, Philosophy of History' },
      { text: 'The snake which cannot cast its skin has to die.', by: 'Friedrich Nietzsche, Daybreak' },
      { text: 'If we have our own why in life, we shall get along with almost any how.', by: 'Friedrich Nietzsche, Twilight of the Idols' },
      { text: 'Morning. A new page, not a verdict ♡' },
      { text: 'Start small. Start now ♡' },
      { text: 'You do not have to see the whole road. Take the first step ♡' },
      { text: 'Today is not a test. It is a chance ♡' },
      { text: 'Begin before you feel ready ♡' },
      { text: 'One honest hour before noon can change the day ♡' },
      { text: 'Wake up for something you love ♡' },
      { text: 'The morning asks you to be present, not perfect ♡' },
    ],
    midday: [
      { text: 'What does not kill me makes me stronger.', by: 'Friedrich Nietzsche, Twilight of the Idols' },
      { text: 'I learned that courage was not the absence of fear, but the triumph over it.', by: 'Nelson Mandela, Long Walk to Freedom' },
      { text: 'The ego is not master in its own house.', by: 'Sigmund Freud, A Difficulty in the Path of Psycho-Analysis' },
      { text: 'Halfway is not behind. Keep going ♡' },
      { text: 'Rest a minute, then return ♡' },
      { text: 'What you do now is what counts ♡' },
      { text: 'Stay with it a little longer ♡' },
      { text: 'You are closer than you think ♡' },
      { text: 'One thing at a time is still progress ♡' },
      { text: 'Tired is not finished ♡' },
      { text: 'Keep your pace, not theirs ♡' },
    ],
    end: [
      { text: 'The best way out is always through.', by: 'Robert Frost, "A Servant to Servants"' },
      { text: 'We suffer more often in imagination than in reality.', by: 'Seneca, Letters to Lucilius 13' },
      { text: 'The day is done. Let it be done ♡' },
      { text: 'Thank you for today, even the hard parts ♡' },
      { text: 'Rest is not a reward. It is part of the work ♡' },
      { text: 'Whatever today was, you showed up ♡' },
      { text: 'Leave tomorrow for tomorrow ♡' },
      { text: 'Breathe out. You did enough ♡' },
      { text: 'A quiet night is also a win ♡' },
      { text: 'Sleep well. Tomorrow starts clean ♡' },
    ],
  },
  ar: {
    morning: [
      { text: 'صباح الخير، النهاردة صفحة جديدة ♡' },
      { text: 'ابدأ صغير، وكمّل ♡' },
      { text: 'النهاردة فيه فرصة، وانت اللي تفتحها ♡' },
      { text: 'خد نفس، وسمّي ربنا، وابدأ ♡' },
      { text: 'مش لازم تعمل كل حاجة، اعمل أول حاجة ♡' },
      { text: 'يومك بيبدأ من نيتك ♡' },
      { text: 'اصحى للي بتحبه ♡' },
      { text: 'اللهم اجعل أول النهار بركة ♡', by: 'دعاء' },
      { text: 'خطوة واحدة النهاردة تكفي ♡' },
      { text: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي ♡', by: 'طه ٢٥–٢٦' },
    ],
    midday: [
      { text: 'انت في نص الطريق، كمّل ♡' },
      { text: 'لو تعبت، ارتاح دقيقة وارجع ♡' },
      { text: 'اللي بتعمله دلوقتي هو اللي هيفرق ♡' },
      { text: 'ماتقارنش نفسك، كمّل انت ♡' },
      { text: 'شد حيلك شوية، الباقي قريب ♡' },
      { text: 'اللهم أعني على ما بقي من يومي ♡', by: 'دعاء' },
      { text: 'خد استراحة قصيرة، مش استسلام ♡' },
      { text: 'انت أقرب مما بتفتكر ♡' },
      { text: 'ركّز على الحاجة اللي قدامك بس ♡' },
      { text: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ ♡', by: 'الطلاق ٣' },
    ],
    end: [
      { text: 'خلصت يومك، ارتاح ♡' },
      { text: 'الحمد لله على اللي كان واللي ماكانش ♡' },
      { text: 'سيب بكرة لبكرة، ونام مرتاح ♡' },
      { text: 'مهما كان يومك، انت حاولت ♡' },
      { text: 'اشكر نفسك شوية، انت تعبت ♡' },
      { text: 'الليل للراحة، مش للحساب ♡' },
      { text: 'اللهم اجعل ليلتنا سكينة ♡', by: 'دعاء' },
      { text: 'كل حاجة تمام، خد نفس ونام ♡' },
      { text: 'بكرة يبدأ من تاني، وده كرم من ربنا ♡' },
      { text: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا ♡', by: 'الشرح ٦' },
    ],
  },
};

const lang = () => (state.doseLang === 'en' ? 'en' : 'ar');
const dayNumber = () => Math.floor(U.parseISO(U.todayISO()).getTime() / 86400000);

export function doseOfDay(slotId) {
  const pool = POOLS[lang()][slotId];
  return pool[dayNumber() % pool.length];
}

const isFav = (d) => state.jar.some((j) => j.text === d.text);
const nowSlot = () => {
  const h = new Date().getHours();
  return h < 12 ? 'morning' : h < 18 ? 'midday' : 'end';
};

export function doseHTML() {
  const today = U.todayISO();
  const g = state.gratitude.find((x) => x.id === today);
  const cur = nowSlot();
  return `<div class="dose">
    <div class="dose-top">
      <span class="dose-label">جرعة اليوم</span>
      <button class="dose-lang" data-act="doseLang">${lang() === 'en' ? 'EN' : 'ع'}</button>
    </div>
    ${SLOTS.map((s) => {
      const d = doseOfDay(s.id);
      const fav = isFav(d);
      return `<div class="dose-slot ${cur === s.id ? 'now' : ''}">
        <div class="dose-slot-head">
          <span class="dose-slot-name">${s.ar}</span>
          <span class="dose-slot-actions">
            <button class="dose-btn ${fav ? 'on' : ''}" data-act="doseFav" data-slot="${s.id}">${fav ? '★' : '☆'}</button>
            <button class="dose-btn" data-act="doseShare" data-slot="${s.id}">↗</button>
          </span>
        </div>
        <div class="dose-line ${lang() === 'en' ? 'en' : ''}">${U.esc(d.text)}</div>
        ${d.by ? `<div class="dose-by">— ${U.esc(d.by)}</div>` : ''}
      </div>`;
    }).join('')}
    <div class="dose-grat">
      <input class="dose-input" id="gratInput" placeholder="حاجة حمدت عليها النهاردة…" value="${U.esc(g ? g.text : '')}">
      <button class="dose-btn" data-act="gratSave">✓</button>
    </div>
    <button class="dose-jar" data-act="nav" data-tab="jar">برطمان السعادة (${state.jar.length})</button>
  </div>`;
}

export function jarHTML() {
  const list = state.jar.slice().sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));
  const grats = state.gratitude.slice().sort((a, b) => String(b.id).localeCompare(String(a.id))).slice(0, 14);
  const slotName = (id) => (SLOTS.find((s) => s.id === id) || {}).ar || '';
  return `<div class="row between" style="margin-bottom:10px">
      <button class="btn sm ghost" data-act="nav" data-tab="today">رجوع</button>
      <span class="pill tiny">${list.length} رسالة</span>
    </div>
    <div class="section">
      <div class="section-head"><span class="section-title">برطمان السعادة</span></div>
      ${list.length ? list.map((j) => `<div class="card tight jar-item">
        ${j.slot ? `<div class="dose-slot-name" style="margin-bottom:4px">${slotName(j.slot)}</div>` : ''}
        <div class="dose-line ${j.lang === 'en' ? 'en' : ''}">${U.esc(j.text)}</div>
        ${j.by ? `<div class="dose-by">— ${U.esc(j.by)}</div>` : ''}
        <div class="dose-actions">
          <button class="dose-btn" data-act="jarShare" data-id="${j.id}">↗</button>
          <button class="dose-btn" data-act="jarRemove" data-id="${j.id}">✕</button>
        </div>
      </div>`).join('') : `<div class="empty">البرطمان فاضي. اضغط النجمة على أي جرعة وارجعله وقت ما تحتاجه.</div>`}
    </div>
    <div class="section">
      <div class="section-head"><span class="section-title">امتنان</span></div>
      ${grats.length ? grats.map((x) => `<div class="rev-row"><span>${U.esc(x.text)}</span><b class="tiny dim">${x.id}</b></div>`).join('') : `<div class="small dim">لسه مفيش حاجة</div>`}
    </div>`;
}
