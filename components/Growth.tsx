'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { Check, Dumbbell, Flame, Gift, Sparkles, UserPlus } from 'lucide-react';
import { Dropdown } from './Dropdown';
import { SectionIntro } from './ui';
import { useResource, useSite } from './site-context';

type Kind = 'join' | 'pt' | 'friend';
type Status = 'idle' | 'sending' | 'done' | 'error';

const text = {
  ar: {
    joinKicker: 'الاشتراكات والأسعار', joinTitle: 'اختار اشتراكك وابدأ النهاردة', joinDesc: 'اختار الفرع والاشتراك، شوف السعر بوضوح، وسيب رقمك. الاستقبال هيكلمك يكمل معاك.', extras: 'إضافات تقدر تضيفها',
    tabs: { join: 'اشتراك', pt: 'تمرين شخصي', friend: 'اشترك مع صاحبك' },
    perMonth: 'في الشهر', month: 'شهر', save: 'وفّر', best: 'الأوفر', popular: 'الأشهر', day: 'يوم واحد', egp: 'ج.م',
    name: 'الاسم', phone: 'رقم الموبايل', coach: 'المدرب', pack: 'الباقة', slot: 'الوقت المناسب',
    slots: { morning: 'الصبح', afternoon: 'بعد الضهر', evening: 'بالليل' }, choose: 'اختار',
    friendName: 'اسم صاحبك', friendPhone: 'موبايل صاحبك', send: 'ابعت الطلب', sending: 'جاري الإرسال...',
    friendNote: 'لما تشتركوا سوا، الشخص التاني يدفع نص أول شهر.',
    error: 'حصلت مشكلة. جرب تاني أو كلمنا واتساب.', invalid: 'راجع البيانات: الاسم ورقم موبايل صحيح.',
    doneTitle: 'وصل طلبك', next: 'اللي هيحصل بعد كده', steps: ['استلمنا بياناتك', 'الاستقبال بيكلمك ويأكد الاشتراك', 'تيجي الفرع وتبدأ تتمرن'],
    planPicked: 'الاشتراك المختار',
    calcKicker: 'احسب هدفك', calcTitle: 'حاسبة السعرات والماكروز', calcDesc: 'اعرف سعراتك اليومية والبروتين والمياه حسب هدفك. التقدير تقريبي، ومش بديل لنظام من أخصائي.',
    sex: 'النوع', male: 'ذكر', female: 'أنثى', age: 'السن', height: 'الطول (سم)', weight: 'الوزن (كجم)', activity: 'النشاط', goal: 'الهدف',
    acts: ['قليل الحركة', 'تمرين ١–٣ مرات في الأسبوع', 'تمرين ٣–٥ مرات', 'تمرين يومي'], goals: { cut: 'تنشيف', keep: 'تثبيت', bulk: 'تضخيم' },
    calc: 'احسب هدفي', kcal: 'سعرة في اليوم', protein: 'بروتين', carbs: 'كربوهيدرات', fat: 'دهون', water: 'مياه', g: 'جم', l: 'لتر',
    askPlan: 'عايز نظام تغذية؟', askPlanDesc: 'نظام التغذية عندنا بـ٤٠٠ ج.م في الشهر.', askBtn: 'كلمنا',
    facKicker: 'جوه النادي', facTitle: 'إيه اللي هتلاقيه عندنا',
  },
  en: {
    joinKicker: 'Plans and prices', joinTitle: 'Pick your plan and start today', joinDesc: 'Pick a branch and a plan, see the price clearly, then leave your number. Reception will call you to finish.', extras: 'Add-ons',
    tabs: { join: 'Membership', pt: 'Personal training', friend: 'Bring a friend' },
    perMonth: 'per month', month: 'mo', save: 'Save', best: 'Best value', popular: 'Popular', day: 'Single day', egp: 'EGP',
    name: 'Name', phone: 'Mobile number', coach: 'Coach', pack: 'Package', slot: 'Preferred time',
    slots: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' }, choose: 'Choose',
    friendName: "Friend's name", friendPhone: "Friend's mobile", send: 'Send request', sending: 'Sending...',
    friendNote: 'Sign up together and the second person pays half for the first month.',
    error: 'Something went wrong. Try again or message us on WhatsApp.', invalid: 'Please check the name and a valid mobile number.',
    doneTitle: 'Request received', next: 'What happens next', steps: ['We got your details', 'Reception calls you to confirm', 'You visit the branch and start training'],
    planPicked: 'Selected plan',
    calcKicker: 'Know your target', calcTitle: 'Calorie and macro calculator', calcDesc: 'Get a daily calorie, protein and water target for your goal. It is an estimate, not a replacement for a dietitian.',
    sex: 'Sex', male: 'Male', female: 'Female', age: 'Age', height: 'Height (cm)', weight: 'Weight (kg)', activity: 'Activity', goal: 'Goal',
    acts: ['Mostly sitting', 'Training 1–3 days a week', 'Training 3–5 days', 'Training daily'], goals: { cut: 'Lose fat', keep: 'Maintain', bulk: 'Build muscle' },
    calc: 'Calculate my target', kcal: 'kcal per day', protein: 'Protein', carbs: 'Carbs', fat: 'Fat', water: 'Water', g: 'g', l: 'L',
    askPlan: 'Want a nutrition plan?', askPlanDesc: 'Our nutrition plan is 400 EGP per month.', askBtn: 'Contact us',
    facKicker: 'Inside the club', facTitle: 'What you will find',
  },
} as const;

const months: Record<string, number> = { 'monthly-iron': 1, 'monthly-classes': 1, quarter: 3, 'half-year': 6, annual: 12, student: 1 };

function Confetti() {
  const pieces = useMemo(() => Array.from({ length: 28 }, (_, i) => ({
    left: (i * 37) % 100, delay: (i % 7) * 0.08, hue: [22, 32, 12, 45][i % 4], size: 6 + (i % 4) * 2,
  })), []);
  return (
    <div className="gx-confetti" aria-hidden>
      {pieces.map((p, i) => <span key={i} style={{ left: `${p.left}%`, animationDelay: `${p.delay}s`, background: `hsl(${p.hue} 100% 60%)`, width: p.size, height: p.size * 1.6 }} />)}
    </div>
  );
}

function Done({ lang }: { lang: 'ar' | 'en' }) {
  const c = text[lang];
  return (
    <div className="gx-done" role="status">
      <Confetti />
      <span className="gx-done-icon"><Check size={34} aria-hidden /></span>
      <h3>{c.doneTitle}</h3>
      <p>{c.next}</p>
      <ol>{c.steps.map((s, i) => <li key={i}><b>{i + 1}</b>{s}</li>)}</ol>
    </div>
  );
}

export function JoinPage() {
  const { lang, branch, setBranch, pick } = useSite();
  const c = text[lang];
  const branches = useResource('branches');
  const plans = useResource('plans');
  const trainers = useResource('trainers');
  const [kind, setKind] = useState<Kind>('join');
  const [plan, setPlan] = useState('quarter');
  const [coach, setCoach] = useState('');
  const [pack, setPack] = useState('pt-8');
  const [slot, setSlot] = useState('evening');
  const [gender, setGender] = useState('Male');
  const [status, setStatus] = useState<Status>('idle');
  const [invalid, setInvalid] = useState(false);

  const base = plans.data?.items.find(p => p.id === 'monthly-iron')?.prices[branch] ?? 0;
  const coaches = trainers.data?.filter(t => t.branchIds.includes(branch)) ?? [];
  const packs = plans.data?.addOns.filter(a => a.id.startsWith('pt-') && (!a.branchId || a.branchId === branch)) ?? [];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body: Record<string, string> = {
      kind, branch, name: String(form.get('name') ?? ''), phone: String(form.get('phone') ?? ''), gender: String(form.get('gender') ?? ''),
    };
    if (kind === 'join') body.plan = plan;
    if (kind === 'pt') Object.assign(body, { plan: pack, coach: coach || coaches[0]?.id || '', slot });
    if (kind === 'friend') Object.assign(body, { friendName: String(form.get('friendName') ?? ''), friendPhone: String(form.get('friendPhone') ?? '') });
    setInvalid(false); setStatus('sending');
    try {
      const res = await fetch('/api/join', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (res.status === 422) { setInvalid(true); setStatus('idle'); return; }
      setStatus(res.ok ? 'done' : 'error');
    } catch { setStatus('error'); }
  }

  return (
    <>
      <SectionIntro id="plans-heading" eyebrow={c.joinKicker} title={c.joinTitle} description={c.joinDesc} />
      <div className="shell-width gx-wrap">
        <div className="gx-branches" role="group">
          {branches.data?.map(b => <button key={b.id} type="button" aria-pressed={branch === b.id} onClick={() => setBranch(b.id)}>{pick(b.name)}</button>)}
        </div>
        <div className="gx-tabs" role="tablist">
          {(['join', 'pt', 'friend'] as Kind[]).map(k => (
            <button key={k} type="button" role="tab" aria-selected={kind === k} onClick={() => { setKind(k); setStatus('idle'); }}>
              {k === 'join' ? <Flame size={17} aria-hidden /> : k === 'pt' ? <Dumbbell size={17} aria-hidden /> : <UserPlus size={17} aria-hidden />}{c.tabs[k]}
            </button>
          ))}
        </div>

        {kind === 'join' && plans.data && (
          <div className="gx-plans">
            {plans.data.items.map(p => {
              const price = p.prices[branch];
              const m = months[p.id];
              const per = m ? Math.round(price / m) : 0;
              const saving = m && m > 1 && base ? Math.round((1 - per / base) * 100) : 0;
              return (
                <button key={p.id} type="button" className="gx-plan" aria-pressed={plan === p.id} onClick={() => setPlan(p.id)}>
                  {p.id === 'quarter' && <span className="gx-tag">{c.popular}</span>}
                  {p.id === 'annual' && <span className="gx-tag gx-tag--best">{c.best}</span>}
                  <strong>{pick(p.name)}</strong>
                  <span className="gx-price"><bdi>{price.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')}</bdi> <small>{c.egp}</small></span>
                  {m ? <span className="gx-sub"><bdi>{per.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')}</bdi> {c.egp} {c.perMonth}{saving > 0 && <em> · {c.save} {saving}%</em>}</span> : <span className="gx-sub">{p.id === 'day' ? c.day : p.note ? pick(p.note) : ''}</span>}
                  {plan === p.id && <span className="gx-check"><Check size={16} aria-hidden /></span>}
                </button>
              );
            })}
          </div>
        )}

        {kind === 'join' && plans.data && (
          <div className="gx-extras">
            <strong>{c.extras}</strong>
            <ul>
              {plans.data.addOns.filter(a => !a.branchId || a.branchId === branch).map(a => (
                <li key={a.id}><span>{pick(a.name)}{a.period && <small> · {pick(a.period)}</small>}</span><b><bdi>{a.price.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')}</bdi> {c.egp}</b></li>
              ))}
            </ul>
          </div>
        )}

        <form className="gx-form" onSubmit={submit} noValidate>
          {status === 'done' ? <Done lang={lang} /> : (
            <>
              {kind === 'friend' && <p className="gx-note"><Gift size={18} aria-hidden /> {c.friendNote}</p>}
              <div className="gx-grid">
                <label>{c.name}<input name="name" autoComplete="name" required /></label>
                <label>{c.phone}<input name="phone" type="tel" inputMode="tel" autoComplete="tel" required /></label>
                <Dropdown
                  id="join-gender"
                  name="gender"
                  label={lang === 'ar' ? 'النوع' : 'Gender'}
                  value={gender}
                  onChange={setGender}
                  options={[{ value: 'Male', label: lang === 'ar' ? 'ذكر' : 'Male' }, { value: 'Female', label: lang === 'ar' ? 'أنثى' : 'Female' }]}
                />
                {kind === 'pt' && (
                  <>
                    <Dropdown
                      id="join-coach"
                      label={c.coach}
                      value={coach || coaches[0]?.id || ''}
                      onChange={setCoach}
                      placeholder={c.choose}
                      options={coaches.map(t => ({ value: t.id, label: pick(t.name) }))}
                    />
                    <Dropdown
                      id="join-pack"
                      label={c.pack}
                      value={pack}
                      onChange={setPack}
                      options={packs.map(a => ({ value: a.id, label: pick(a.name) }))}
                    />
                    <Dropdown
                      id="join-slot"
                      label={c.slot}
                      value={slot}
                      onChange={setSlot}
                      options={(['morning', 'afternoon', 'evening'] as const).map(s => ({ value: s, label: c.slots[s] }))}
                    />
                  </>
                )}
                {kind === 'friend' && (
                  <>
                    <label>{c.friendName}<input name="friendName" required /></label>
                    <label>{c.friendPhone}<input name="friendPhone" type="tel" inputMode="tel" required /></label>
                  </>
                )}
              </div>
              {invalid && <p className="gx-err" role="alert">{c.invalid}</p>}
              {status === 'error' && <p className="gx-err" role="alert">{c.error}</p>}
              <button className="gx-submit" type="submit" disabled={status === 'sending'}>{status === 'sending' ? c.sending : c.send}</button>
            </>
          )}
        </form>
      </div>
    </>
  );
}

const mult = [1.2, 1.375, 1.55, 1.725];

export function CalculatorPage() {
  const { lang, href } = useSite();
  const c = text[lang];
  const [sex, setSex] = useState<'m' | 'f'>('m');
  const [v, setV] = useState({ age: '25', height: '175', weight: '75' });
  const [act, setAct] = useState(1);
  const [goal, setGoal] = useState<'cut' | 'keep' | 'bulk'>('keep');
  const [result, setResult] = useState<{ kcal: number; p: number; cb: number; f: number; w: number } | null>(null);

  function run(e: FormEvent) {
    e.preventDefault();
    const age = +v.age, h = +v.height, w = +v.weight;
    if (!(age > 10 && age < 100 && h > 100 && h < 230 && w > 30 && w < 250)) return;
    const bmr = 10 * w + 6.25 * h - 5 * age + (sex === 'm' ? 5 : -161);
    const kcal = Math.round(bmr * mult[act] + (goal === 'cut' ? -450 : goal === 'bulk' ? 350 : 0));
    const p = Math.round(w * (goal === 'cut' ? 2.1 : 1.8));
    const f = Math.round((kcal * 0.25) / 9);
    const cb = Math.max(0, Math.round((kcal - p * 4 - f * 9) / 4));
    setResult({ kcal, p, cb, f, w: Math.round(w * 35) / 1000 });
  }
  const nf = (n: number) => n.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US');
  const ring = result ? Math.min(1, result.kcal / 3600) : 0;
  const R = 62, C = 2 * Math.PI * R;

  return (
    <>
      <SectionIntro id="calculator-heading" eyebrow={c.calcKicker} title={c.calcTitle} description={c.calcDesc} />
      <div className="shell-width gx-wrap gx-calc">
        <form className="gx-form" onSubmit={run} noValidate>
          <div className="gx-seg" role="group" aria-label={c.sex}>
            <button type="button" aria-pressed={sex === 'm'} onClick={() => setSex('m')}>{c.male}</button>
            <button type="button" aria-pressed={sex === 'f'} onClick={() => setSex('f')}>{c.female}</button>
          </div>
          <div className="gx-grid gx-grid--3">
            <label>{c.age}<input inputMode="numeric" value={v.age} onChange={e => setV({ ...v, age: e.target.value })} /></label>
            <label>{c.height}<input inputMode="numeric" value={v.height} onChange={e => setV({ ...v, height: e.target.value })} /></label>
            <label>{c.weight}<input inputMode="numeric" value={v.weight} onChange={e => setV({ ...v, weight: e.target.value })} /></label>
          </div>
          <div className="gx-block">
            <Dropdown
              id="calc-activity"
              label={c.activity}
              value={String(act)}
              onChange={next => setAct(Number(next))}
              options={c.acts.map((a, i) => ({ value: String(i), label: a }))}
            />
          </div>
          <div className="gx-seg" role="group" aria-label={c.goal}>
            {(['cut', 'keep', 'bulk'] as const).map(g => <button key={g} type="button" aria-pressed={goal === g} onClick={() => setGoal(g)}>{c.goals[g]}</button>)}
          </div>
          <button className="gx-submit" type="submit"><Sparkles size={18} aria-hidden /> {c.calc}</button>
        </form>
        <div className="gx-result" aria-live="polite">
          <svg viewBox="0 0 160 160" className="gx-ring" role="img" aria-label={result ? `${result.kcal} kcal` : ''}>
            <circle cx="80" cy="80" r={R} className="gx-ring-bg" />
            <circle cx="80" cy="80" r={R} className="gx-ring-fg" style={{ strokeDasharray: C, strokeDashoffset: C * (1 - ring) }} />
          </svg>
          <div className="gx-ring-text"><strong>{result ? nf(result.kcal) : '—'}</strong><span>{c.kcal}</span></div>
          <ul className="gx-macros">
            <li><b>{result ? nf(result.p) : '—'}</b> {c.g}<span>{c.protein}</span></li>
            <li><b>{result ? nf(result.cb) : '—'}</b> {c.g}<span>{c.carbs}</span></li>
            <li><b>{result ? nf(result.f) : '—'}</b> {c.g}<span>{c.fat}</span></li>
            <li><b>{result ? nf(result.w) : '—'}</b> {c.l}<span>{c.water}</span></li>
          </ul>
          <div className="gx-upsell"><div><strong>{c.askPlan}</strong><p>{c.askPlanDesc}</p></div><a className="button button--primary" href={href('contact')}>{c.askBtn}</a></div>
        </div>
      </div>
    </>
  );
}

