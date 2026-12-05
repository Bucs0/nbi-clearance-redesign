import { useEffect, useRef, useState } from 'react';
import { useStore, useT, useBusy, go, query } from '../store.jsx';
import { Field, Input, Select, Stepper, Fix, Busy, BackLink } from '../ui.jsx';
import { CITIES, PURPOSES, ID_TYPES, localISO } from '../data.js';
import { track } from '../usability.js';
import AiCheck from './AiCheck.jsx';
import * as I from '../icons.jsx';

export const stepNames = (t) => [t('Personal', 'Personal'), t('Address', 'Address'), t('Family', 'Pamilya'), t('Other details', 'Iba pa'), t('Review & submit', 'Suriin at i-submit')];
const today = localISO(new Date());
const age = (iso) => { if (!iso) return null; const b = new Date(iso), n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--; return a; };

// Stored values stay in English; these are the Filipino labels shown for them.
const OPT_FIL = {
  Female: 'Babae', Male: 'Lalaki', Single: 'Walang asawa', Married: 'May asawa', Widowed: 'Balo', Separated: 'Hiwalay',
  'Annulled / Divorced': 'Annulled / Diborsiyado', None: 'Wala', Filipino: 'Pilipino', 'Dual citizen': 'Dual citizen', 'Foreign national': 'Dayuhan',
  Elementary: 'Elementarya', 'High school': 'High school', 'Senior high school': 'Senior high school', Vocational: 'Bokasyonal',
  'College level': 'Nakapag-kolehiyo', 'College graduate': 'Nagtapos ng kolehiyo', 'Post-graduate': 'Post-graduate',
  Fair: 'Maputi', Light: 'Medyo maputi', Medium: 'Katamtaman', Brown: 'Kayumanggi', Dark: 'Maitim',
  'Local employment': 'Trabaho sa Pilipinas', 'Travel abroad': 'Pag-alis ng bansa', 'Business / permit': 'Negosyo / permit',
  'School requirement': 'Requirement sa paaralan', 'Firearms license': 'Lisensya ng baril', 'Government requirement': 'Requirement ng gobyerno',
  'Visa application': 'Aplikasyon sa visa', Other: 'Iba pa',
};

function validate(step, p, t) {
  const e = {};
  const need = (k, msg) => { if (!String(p[k] ?? '').trim()) e[k] = msg; };
  if (step === 0) {
    need('firstName', t('Enter your first name exactly as on your ID.', 'Ilagay ang iyong pangalan nang eksakto gaya ng nasa ID.'));
    if (!p.noMiddleName) need('middleName', t('Enter your middle name, or tick "I have no middle name".', 'Ilagay ang iyong gitnang pangalan, o i-tsek ang "Wala akong gitnang pangalan".'));
    need('lastName', t('Enter your last name (surname).', 'Ilagay ang iyong apelyido.'));
    need('sex', t('Choose your sex as shown on your birth certificate.', 'Piliin ang kasarian ayon sa iyong birth certificate.'));
    need('civilStatus', t('Choose your civil status.', 'Piliin ang iyong civil status.'));
    if (!p.birthDate) e.birthDate = t('Enter your date of birth.', 'Ilagay ang petsa ng iyong kapanganakan.');
    else if (p.birthDate > today) e.birthDate = t('Date of birth can\'t be in the future.', 'Hindi puwedeng nasa hinaharap ang petsa ng kapanganakan.');
    else if (age(p.birthDate) < 15) e.birthDate = t('Applicants must be at least 15 years old.', 'Dapat 15 taong gulang pataas ang aplikante.');
    need('birthPlace', t('Enter the city/municipality and province where you were born.', 'Ilagay ang lungsod/bayan at probinsya kung saan ka ipinanganak.'));
  }
  if (step === 1) {
    need('street', t('Enter your house no., street or subdivision.', 'Ilagay ang numero ng bahay, kalye o subdivision.'));
    need('barangay', t('Enter your barangay.', 'Ilagay ang iyong barangay.'));
    need('city', t('Choose or type your city/municipality.', 'Piliin o i-type ang iyong lungsod/bayan.'));
    need('province', t('Enter your province.', 'Ilagay ang iyong probinsya.'));
    if (!/^\d{4}$/.test(p.zip || '')) e.zip = t('ZIP codes have 4 digits, e.g. 4102.', 'May 4 na digit ang ZIP code, hal. 4102.');
    if (!/^09\d{9}$/.test(p.mobile || '')) e.mobile = t('Mobile numbers have 11 digits and start with 09.', 'May 11 digit ang mobile number at nagsisimula sa 09.');
  }
  if (step === 2) {
    if (!p.fatherUnknown) {
      need('fatherName', t('Enter your father\'s full name, or tick "Not known / not applicable".', 'Ilagay ang buong pangalan ng iyong ama, o i-tsek ang "Hindi alam / hindi angkop".'));
      need('fatherBirthPlace', t('Enter your father\'s place of birth.', 'Ilagay kung saan ipinanganak ang iyong ama.'));
    }
    need('motherName', t('Enter your mother\'s full maiden name (before marriage).', 'Ilagay ang buong pangalan ng iyong ina noong dalaga pa siya.'));
    need('motherBirthPlace', t('Enter your mother\'s place of birth.', 'Ilagay kung saan ipinanganak ang iyong ina.'));
  }
  if (step === 3) {
    need('education', t('Choose your highest educational attainment.', 'Piliin ang pinakamataas mong natapos na pag-aaral.'));
    need('occupation', t('Enter your occupation. Write "Student" or "Unemployed" if that applies.', 'Ilagay ang iyong trabaho. Isulat ang "Estudyante" o "Walang trabaho" kung ganoon.'));
    const h = parseFloat(p.heightCm), w = parseFloat(p.weightKg);
    if (!p.heightCm) e.heightCm = t('Enter your height in centimeters.', 'Ilagay ang iyong taas sa sentimetro.'); else if (!(h > 0)) e.heightCm = t('Use numbers only, e.g. 165.', 'Numero lang, hal. 165.');
    if (!p.weightKg) e.weightKg = t('Enter your weight in kilograms.', 'Ilagay ang iyong timbang sa kilo.'); else if (!(w > 20 && w < 300)) e.weightKg = t('Enter a weight between 20 and 300 kg.', 'Maglagay ng timbang mula 20 hanggang 300 kg.');
    need('idType', t('Choose the ID you\'ll bring to the branch.', 'Piliin ang ID na dadalhin mo sa branch.'));
    need('idNumber', t('Enter the ID number printed on that ID.', 'Ilagay ang ID number na nakalimbag sa ID na iyon.'));
    need('purpose', t('Choose why you need the clearance.', 'Piliin kung para saan ang clearance.'));
  }
  return e;
}

// Step number from the address bar (#/apply?step=3), as a 0-based index, or null.
const urlStep = () => { const n = parseInt(query().get('step'), 10); return n >= 1 && n <= 5 ? n - 1 : null; };

export default function Apply() {
  const { state, update } = useStore();
  const t = useT();
  const fil = state.lang === 'fil';
  const tv = (v) => (fil ? OPT_FIL[v] ?? v : v);
  const opts = (list) => list.map((v) => [v, tv(v)]);
  const STEPS = stepNames(t);
  const p = state.profile;
  const step = Math.min(state.applyStep ?? 0, 4);
  const maxReached = Math.max(state.applyMax ?? 0, step);
  const [errors, setErrors] = useState({});
  const [busy, run] = useBusy(450);
  const formRef = useRef();
  const firstSync = useRef(true);

  // Each step has its own address, so the browser's Back and Forward buttons move between steps.
  useEffect(() => {
    const onHash = () => {
      const n = urlStep();
      if (n == null) return;
      setErrors({});
      update((s) => ({ applyStep: Math.min(n, Math.max(s.applyMax ?? 0, s.applyStep ?? 0)), editReturn: false }));
    };
    onHash(); // honour a step typed or bookmarked in the address
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []); // eslint-disable-line
  useEffect(() => {
    if (step > (state.applyMax ?? 0)) update({ applyMax: step });
    const want = `#/apply?step=${step + 1}`;
    const first = firstSync.current;
    firstSync.current = false;
    if (window.location.hash === want) return;
    if (first) { if (urlStep() == null) history.replaceState(null, '', want); return; }
    history.pushState(null, '', want);
  }, [step]); // eslint-disable-line

  useEffect(() => {
    const fld = window.__focusField;
    if (!fld) return;
    window.__focusField = null;
    setTimeout(() => { const el = document.getElementById(`a-${fld}`); el?.scrollIntoView({ block: 'center' }); el?.focus(); }, 60);
  }, [step]);

  const set = (k) => (v) => {
    update((s) => ({ profile: { ...s.profile, [k]: v }, savedAt: Date.now() }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const setStep = (n) => { update({ applyStep: n }); window.scrollTo(0, 0); };

  const next = (e) => {
    e.preventDefault();
    const er = validate(step, p, t);
    setErrors(er);
    if (Object.keys(er).length) { track('error'); formRef.current?.querySelector('[aria-invalid="true"]')?.focus(); return; }
    run(() => {
      if (state.editReturn) update({ applyStep: 4, editReturn: false });
      else update({ applyStep: step + 1 });
      window.scrollTo(0, 0);
    });
  };

  const f = (k, label, props = {}) => (
    <Field label={label} required={!props.optional} optional={props.optional} id={`a-${k}`} error={errors[k]} hint={props.hint} tag={props.tag}>
      {props.options
        ? <Select id={`a-${k}`} value={p[k]} onChange={set(k)} options={props.options} error={errors[k]} placeholder={t('Select…', 'Pumili…')} />
        : <Input id={`a-${k}`} value={p[k]} onChange={set(k)} error={errors[k]} hint={props.hint} {...(props.input || {})} />}
    </Field>
  );

  return (
    <div className="split">
      <div>
        <BackLink href="#/dashboard" label={t('Back to my application', 'Bumalik sa aking aplikasyon')} />
        <div className="page-head">
          <span className="eyebrow">{t(`Step ${step + 1} of ${STEPS.length}`, `Hakbang ${step + 1} sa ${STEPS.length}`)}: {STEPS[step]}</span>
          <div className="actions between" style={{ alignItems: 'baseline' }}>
            <h1 className="mb0">{step === 4 ? t('Review and submit', 'Suriin at i-submit') : t('Your details', 'Iyong detalye')}</h1>
            <SavedIndicator at={state.savedAt} />
          </div>
        </div>
        <Stepper steps={STEPS} current={step} maxReached={maxReached} onJump={(i) => { setErrors({}); update({ applyStep: i, editReturn: false }); }} />
        {state.demo.showTags && <p className="small"><Fix f="F17" h="H1" /> <Fix f="F15" h="H9" /></p>}

        {step === 4 ? <Review tv={tv} /> : (
          <form className="card" onSubmit={next} noValidate ref={formRef}>
            {step === 0 && <>
              <h2>{t('Personal information', 'Personal na impormasyon')}</h2>
              <p className="muted">{t('Type your name exactly as it appears on your ID. Capital letters aren\'t needed.', 'I-type ang pangalan nang eksakto gaya ng nasa ID. Hindi kailangang naka-capital letters.')}</p>
              <div className="grid-2">
                {f('firstName', t('First name', 'Pangalan'), { hint: t('Don\'t include Jr., Sr., III here: use Suffix', 'Huwag isama rito ang Jr., Sr., III: gamitin ang Suffix'), tag: <Fix f="F10" h="H5" /> })}
                {f('lastName', t('Last name (surname)', 'Apelyido'), { tag: <Fix f="F8" h="H4" /> })}
              </div>
              <div className="grid-2">
                <div>
                  <Field label={t('Middle name', 'Gitnang pangalan')} required={!p.noMiddleName} id="a-middleName" error={errors.middleName} tag={<Fix f="F11" h="H2" />}>
                    <Input id="a-middleName" value={p.noMiddleName ? '' : p.middleName} disabled={p.noMiddleName} onChange={set('middleName')} error={errors.middleName} />
                  </Field>
                  <label className="check" style={{ marginTop: '-.6rem', marginBottom: '1rem' }}>
                    <input type="checkbox" checked={p.noMiddleName} onChange={(e) => set('noMiddleName')(e.target.checked)} /> {t('I have no middle name', 'Wala akong gitnang pangalan')}
                  </label>
                </div>
                {f('suffix', 'Suffix', { optional: true, options: [['None', tv('None')], 'Jr.', 'Sr.', 'II', 'III', 'IV', 'V'] })}
              </div>
              <div className="grid-2">
                {f('sex', t('Sex', 'Kasarian'), { options: opts(['Female', 'Male']), hint: t('As shown on your birth certificate', 'Ayon sa iyong birth certificate'), tag: <Fix f="F8" h="H4" /> })}
                {f('civilStatus', t('Civil status', 'Civil status'), { options: opts(['Single', 'Married', 'Widowed', 'Separated', 'Annulled / Divorced']) })}
              </div>
              <div className="grid-2">
                <Field label={t('Date of birth', 'Petsa ng kapanganakan')} required id="a-birthDate" error={errors.birthDate} hint={p.birthDate && !errors.birthDate ? `${t('Age', 'Edad')}: ${age(p.birthDate)}` : t('Pick from the calendar or type it', 'Pumili sa kalendaryo o i-type')} tag={<Fix f="F9" h="H5" />}>
                  <Input id="a-birthDate" type="date" max={today} min="1900-01-01" value={p.birthDate} onChange={set('birthDate')} error={errors.birthDate} hint />
                </Field>
                {f('birthPlace', t('Place of birth', 'Lugar ng kapanganakan'), { hint: t('City/municipality, province. Example: Bacoor, Cavite', 'Lungsod/bayan, probinsya. Halimbawa: Bacoor, Cavite'), input: { list: 'cities' } })}
              </div>
              {f('citizenship', t('Citizenship', 'Pagkamamamayan'), { options: opts(['Filipino', 'Dual citizen', 'Foreign national']) })}
            </>}

            {step === 1 && <>
              <h2>{t('Address & contact', 'Address at kontak')}</h2>
              {f('street', t('House no., street, subdivision', 'Numero ng bahay, kalye, subdivision'))}
              <div className="grid-2">
                {f('barangay', 'Barangay')}
                {f('city', t('City / municipality', 'Lungsod / bayan'), { input: { list: 'cities' }, hint: t('Used to suggest the nearest branch', 'Ginagamit para imungkahi ang pinakamalapit na branch') })}
              </div>
              <div className="grid-2">
                {f('province', t('Province', 'Probinsya'))}
                {f('zip', 'ZIP code', { input: { inputMode: 'numeric', maxLength: 4 } })}
              </div>
              {f('mobile', 'Mobile number', { input: { inputMode: 'numeric', maxLength: 11 }, hint: t('11 digits, starts with 09', '11 digit, nagsisimula sa 09') })}
            </>}

            {step === 2 && <>
              <h2>{t('Family background', 'Impormasyon ng pamilya')}</h2>
              <p className="muted small">{t('Write full names. If you don\'t know a detail, use the checkbox instead of typing "NA".', 'Isulat ang buong pangalan. Kung hindi mo alam ang isang detalye, gamitin ang checkbox sa halip na i-type ang "NA".')} <Fix f="F11" h="H2" /></p>
              <div className="section-label">{t('Father', 'Ama')}</div>
              <label className="check" style={{ marginBottom: '.8rem' }}>
                <input type="checkbox" checked={p.fatherUnknown} onChange={(e) => set('fatherUnknown')(e.target.checked)} /> {t('Not known / not applicable', 'Hindi alam / hindi angkop')}
              </label>
              {!p.fatherUnknown && <div className="grid-2">
                {f('fatherName', t('Father\'s full name', 'Buong pangalan ng ama'))}
                {f('fatherBirthPlace', t('Father\'s place of birth', 'Lugar ng kapanganakan ng ama'), { input: { list: 'cities' } })}
              </div>}
              <div className="section-label">{t('Mother', 'Ina')}</div>
              <div className="grid-2">
                {f('motherName', t('Mother\'s full maiden name', 'Buong pangalan ng ina noong dalaga'), { hint: t('Her name before marriage', 'Pangalan niya bago ikasal') })}
                {f('motherBirthPlace', t('Mother\'s place of birth', 'Lugar ng kapanganakan ng ina'), { input: { list: 'cities' } })}
              </div>
            </>}

            {step === 3 && <>
              <h2>{t('Other details & ID', 'Iba pang detalye at ID')}</h2>
              <div className="grid-2">
                {f('education', t('Highest education', 'Pinakamataas na natapos'), { options: opts(['Elementary', 'High school', 'Senior high school', 'Vocational', 'College level', 'College graduate', 'Post-graduate']) })}
                {f('occupation', t('Occupation', 'Trabaho'))}
              </div>
              <div className="grid-3">
                {f('heightCm', t('Height (cm)', 'Taas (cm)'), { input: { inputMode: 'decimal' }, hint: t('Example: 165', 'Halimbawa: 165') })}
                {f('weightKg', t('Weight (kg)', 'Timbang (kg)'), { input: { inputMode: 'decimal' }, hint: t('Example: 60', 'Halimbawa: 60') })}
                {f('complexion', t('Complexion', 'Kutis'), { optional: true, options: opts(['Fair', 'Light', 'Medium', 'Brown', 'Dark']) })}
              </div>
              {f('religion', t('Religion', 'Relihiyon'), { optional: true })}
              {f('marks', t('Identifying marks', 'Palatandaan sa katawan'), { optional: true, hint: t('Scars, tattoos, moles. Leave blank if none.', 'Peklat, tattoo, nunal. Iwanang blangko kung wala.') })}
              <div className="section-label">{t('ID you\'ll bring to the branch', 'ID na dadalhin mo sa branch')}</div>
              <div className="grid-2">
                {f('idType', t('ID type', 'Uri ng ID'), { options: ID_TYPES })}
                {f('idNumber', 'ID number')}
              </div>
              {f('purpose', t('Purpose of clearance', 'Layunin ng clearance'), { options: opts(PURPOSES) })}
            </>}

            <datalist id="cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
            <div className="actions between mt">
              {step > 0
                ? <button type="button" className="btn btn-ghost" onClick={() => { setErrors({}); setStep(step - 1); }}><I.ArrowLeft /> {t('Back', 'Bumalik')}</button>
                : <a className="btn btn-ghost" href="#/dashboard">{t('Save & exit', 'I-save at lumabas')}</a>}
              <button className="btn btn-primary" type="submit" aria-busy={busy || undefined}>
                <Busy on={busy} label={t('Saving…', 'Sine-save…')}>
                  {state.editReturn ? t('Save and return to review', 'I-save at bumalik sa pagsusuri') : t('Save and continue', 'I-save at magpatuloy')} <I.ArrowRight />
                </Busy>
              </button>
            </div>
          </form>
        )}
      </div>
      <aside className="aside sticky">
        <h2>{t('Good to know', 'Mabuting malaman')}</h2>
        <ul>
          <li>{t('Keep your ID nearby. Your details must match it.', 'Ihanda ang iyong ID. Dapat tugma rito ang iyong detalye.')}</li>
          <li>{t('Progress saves automatically. You can leave and come back.', 'Awtomatikong naka-save ang progreso. Puwede kang umalis at bumalik.')}</li>
          <li>{t('You can still edit after submitting, until you pay.', 'Puwede ka pang magbago pagkatapos mag-submit, hanggang magbayad ka.')}</li>
        </ul>
        <h2>{t('Need help?', 'Kailangan ng tulong?')}</h2>
        <p className="small" style={{ color: 'var(--text-2)' }}>{t('Call 0917 000 0000 (demo)', 'Tumawag sa 0917 000 0000 (demo)')}<br />{t('Monday to Saturday, 6 AM to 6 PM', 'Lunes hanggang Sabado, 6 AM hanggang 6 PM')}</p>
      </aside>
    </div>
  );
}

function SavedIndicator({ at }) {
  const t = useT();
  const [, tick] = useState(0);
  useEffect(() => { const id = setInterval(() => tick((x) => x + 1), 10000); return () => clearInterval(id); }, []);
  if (!at) return <span className="status">{t('Not saved yet', 'Hindi pa naka-save')}</span>;
  const s = Math.round((Date.now() - at) / 1000);
  const when = s < 10 ? t('just now', 'ngayon lang') : s < 60 ? t(`${s} seconds ago`, `${s} segundo na ang nakalipas`) : t(`${Math.round(s / 60)} min ago`, `${Math.round(s / 60)} minuto na ang nakalipas`);
  return <span className="status ok" role="status"><I.Check />{t('Saved', 'Naka-save')} {when}</span>;
}

// ---------- Review & submit ----------
const sections = (t) => [
  [t('Personal', 'Personal'), 0, [['firstName', t('First name', 'Pangalan')], ['middleName', t('Middle name', 'Gitnang pangalan')], ['lastName', t('Last name', 'Apelyido')], ['suffix', 'Suffix'], ['sex', t('Sex', 'Kasarian')], ['civilStatus', 'Civil status'], ['birthDate', t('Date of birth', 'Petsa ng kapanganakan')], ['birthPlace', t('Place of birth', 'Lugar ng kapanganakan')], ['citizenship', t('Citizenship', 'Pagkamamamayan')]]],
  [t('Address & contact', 'Address at kontak'), 1, [['street', t('Street', 'Kalye')], ['barangay', 'Barangay'], ['city', t('City', 'Lungsod')], ['province', t('Province', 'Probinsya')], ['zip', 'ZIP'], ['mobile', 'Mobile']]],
  [t('Family', 'Pamilya'), 2, [['fatherName', t('Father', 'Ama')], ['fatherBirthPlace', t("Father's birthplace", 'Lugar ng kapanganakan ng ama')], ['motherName', t("Mother's maiden name", 'Pangalan ng ina noong dalaga')], ['motherBirthPlace', t("Mother's birthplace", 'Lugar ng kapanganakan ng ina')]]],
  [t('Other details & ID', 'Iba pang detalye at ID'), 3, [['education', t('Education', 'Pag-aaral')], ['occupation', t('Occupation', 'Trabaho')], ['heightCm', t('Height (cm)', 'Taas (cm)')], ['weightKg', t('Weight (kg)', 'Timbang (kg)')], ['idType', t('ID type', 'Uri ng ID')], ['idNumber', 'ID number'], ['purpose', t('Purpose', 'Layunin')]]],
];

function Review({ tv }) {
  const { state, update, notify } = useStore();
  const t = useT();
  const [busy, run] = useBusy(800);
  const p = state.profile;
  const [openFlags, setOpenFlags] = useState([]);
  const [certified, setCertified] = useState(false);
  const [err, setErr] = useState('');
  const show = (k) => {
    if (k === 'middleName' && p.noMiddleName) return tv('None');
    if (k === 'fatherName' && p.fatherUnknown) return t('Not known / N/A', 'Hindi alam');
    if (k === 'fatherBirthPlace' && p.fatherUnknown) return t('Not applicable', 'Hindi angkop');
    if (k === 'suffix') return p.suffix && p.suffix !== 'None' ? p.suffix : tv('None');
    if (k === 'birthDate' && p.birthDate) return new Date(p.birthDate + 'T00:00:00').toLocaleDateString(state.lang === 'fil' ? 'fil-PH' : 'en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
    return p[k] ? tv(p[k]) : '-';
  };
  const submit = () => {
    if (!certified) { track('error'); return setErr(t('Tick the box to confirm you reviewed your details.', 'I-tsek ang kahon para kumpirmahing nasuri mo ang iyong detalye.')); }
    run(() => {
      update({ submitted: true });
      notify(t('Application submitted. Next: book your branch visit', 'Naisumite na ang aplikasyon. Susunod: pumili ng branch at oras'));
      go('/appointment');
    });
  };
  return (
    <>
      <AiCheck onOpenFlags={setOpenFlags} />
      <div className="card">
        <h2>{t('Your answers', 'Iyong mga sagot')} <Fix f="F1" h="H3·H5" /></h2>
        <p className="muted small">{t('Compare each section with your ID. Change a section with Edit; you\'ll come straight back here.', 'Ikumpara ang bawat bahagi sa iyong ID. Baguhin ang isang bahagi gamit ang Baguhin; babalik ka agad dito.')}</p>
        {sections(t).map(([title, stepIdx, rows]) => (
          <section key={stepIdx}>
            <div className="summary-head">
              <h3>{title}</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => update({ applyStep: stepIdx, editReturn: true })}>{t('Edit', 'Baguhin')}<span className="sr-only"> {title}</span></button>
            </div>
            <dl className="summary">
              {rows.map(([k, l]) => (
                <div key={k} style={{ display: 'contents' }}>
                  <dt>{l}</dt>
                  <dd className={openFlags.includes(k) ? 'flagged' : ''}>{show(k)}{openFlags.includes(k) && <> <span className="ai-tag">{t('AI: check', 'AI: suriin')}</span></>}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      <div className="card">
        <h2>{t('Declaration', 'Deklarasyon')}</h2>
        <p className="small" style={{ color: 'var(--text-2)' }}>{t('You can still change your details after submitting, until you pay. After payment, corrections are made at the branch.', 'Puwede mo pang baguhin ang detalye pagkatapos mag-submit, hanggang magbayad ka. Pagkatapos magbayad, sa branch na ang pagtatama.')}</p>
        <label className="check">
          <input type="checkbox" checked={certified} onChange={(e) => { setCertified(e.target.checked); setErr(''); }} />
          <span>{t('I reviewed my details and they match my ID. I understand that false statements are punishable by law.', 'Nasuri ko ang aking detalye at tugma ito sa aking ID. Nauunawaan kong may parusa sa batas ang maling pahayag.')}</span>
        </label>
        {err && <span className="error-msg mt" role="alert"><I.Alert />{err}</span>}
        <div className="actions between mt">
          <button className="btn btn-ghost" onClick={() => update({ applyStep: 3 })}><I.ArrowLeft /> {t('Back', 'Bumalik')}</button>
          <button className="btn btn-primary" onClick={submit} aria-busy={busy || undefined}><Busy on={busy} label={t('Submitting…', 'Isinusumite…')}>{t('Submit application', 'I-submit ang aplikasyon')}</Busy></button>
        </div>
        {openFlags.length > 0 && <p className="small muted mt mb0">{t(`${openFlags.length} AI suggestion${openFlags.length > 1 ? 's are' : ' is'} not reviewed yet. You can still submit: suggestions are not errors.`, `${openFlags.length} mungkahi ng AI ang hindi pa nasusuri. Puwede ka pa ring mag-submit: hindi mali ang mga mungkahi.`)}</p>}
      </div>
    </>
  );
}
