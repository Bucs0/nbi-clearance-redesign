import { useEffect, useRef, useState } from 'react';
import { useStore, go } from '../store.jsx';
import { Field, Input, Select, Stepper, Fix } from '../ui.jsx';
import { CITIES, PURPOSES, ID_TYPES, localISO } from '../data.js';
import AiCheck from './AiCheck.jsx';

export const STEPS = ['Personal', 'Address', 'Family', 'Other details', 'Review & submit'];
const today = localISO(new Date());
const age = (iso) => { if (!iso) return null; const b = new Date(iso), n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--; return a; };

function validate(step, p) {
  const e = {};
  const need = (k, msg) => { if (!String(p[k] ?? '').trim()) e[k] = msg; };
  if (step === 0) {
    need('firstName', 'Enter your first name exactly as on your ID.');
    if (!p.noMiddleName) need('middleName', 'Enter your middle name, or tick "I have no middle name".');
    need('lastName', 'Enter your last name (surname).');
    need('sex', 'Choose your sex as shown on your birth certificate.');
    need('civilStatus', 'Choose your civil status.');
    if (!p.birthDate) e.birthDate = 'Enter your date of birth.';
    else if (p.birthDate > today) e.birthDate = 'Date of birth can\'t be in the future.';
    else if (age(p.birthDate) < 15) e.birthDate = 'Applicants must be at least 15 years old.';
    need('birthPlace', 'Enter the city/municipality and province where you were born.');
  }
  if (step === 1) {
    need('street', 'Enter your house no., street or subdivision.');
    need('barangay', 'Enter your barangay.');
    need('city', 'Choose or type your city/municipality.');
    need('province', 'Enter your province.');
    if (!/^\d{4}$/.test(p.zip || '')) e.zip = 'ZIP codes have 4 digits, e.g. 4102.';
    if (!/^09\d{9}$/.test(p.mobile || '')) e.mobile = 'Mobile numbers have 11 digits and start with 09.';
  }
  if (step === 2) {
    if (!p.fatherUnknown) { need('fatherName', 'Enter your father\'s full name, or tick "Not known / not applicable".'); need('fatherBirthPlace', 'Enter your father\'s place of birth.'); }
    need('motherName', 'Enter your mother\'s full maiden name (before marriage).');
    need('motherBirthPlace', 'Enter your mother\'s place of birth.');
  }
  if (step === 3) {
    need('education', 'Choose your highest educational attainment.');
    need('occupation', 'Enter your occupation. Write "Student" or "Unemployed" if that applies.');
    const h = parseFloat(p.heightCm), w = parseFloat(p.weightKg);
    if (!p.heightCm) e.heightCm = 'Enter your height in centimeters.'; else if (!(h > 0)) e.heightCm = 'Use numbers only, e.g. 165.';
    if (!p.weightKg) e.weightKg = 'Enter your weight in kilograms.'; else if (!(w > 20 && w < 300)) e.weightKg = 'Enter a weight between 20 and 300 kg.';
    need('idType', 'Choose the ID you\'ll bring to the branch.');
    need('idNumber', 'Enter the ID number printed on that ID.');
    need('purpose', 'Choose why you need the clearance.');
  }
  return e;
}

export default function Apply() {
  const { state, update } = useStore();
  const p = state.profile;
  const step = Math.min(state.applyStep ?? 0, 4);
  const [errors, setErrors] = useState({});
  const [maxReached, setMaxReached] = useState(step);
  const formRef = useRef();

  useEffect(() => { setMaxReached((m) => Math.max(m, step)); }, [step]);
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
  const setStep = (n) => update({ applyStep: n });

  const next = (e) => {
    e.preventDefault();
    const er = validate(step, p);
    setErrors(er);
    if (Object.keys(er).length) { formRef.current?.querySelector('[aria-invalid="true"]')?.focus(); return; }
    if (state.editReturn) update({ applyStep: 4, editReturn: false });
    else setStep(step + 1);
    window.scrollTo(0, 0);
  };

  const f = (k, label, props = {}) => (
    <Field label={label} required={!props.optional} optional={props.optional} id={`a-${k}`} error={errors[k]} hint={props.hint} tag={props.tag}>
      {props.options
        ? <Select id={`a-${k}`} value={p[k]} onChange={set(k)} options={props.options} error={errors[k]} />
        : <Input id={`a-${k}`} value={p[k]} onChange={set(k)} error={errors[k]} hint={props.hint} {...(props.input || {})} />}
    </Field>
  );

  return (
    <div className="split">
      <div>
        <div className="actions between" style={{ marginBottom: '.5rem' }}>
          <h1 className="mb0">Clearance application</h1>
          <SavedIndicator at={state.savedAt} />
        </div>
        <Stepper steps={STEPS} current={step} maxReached={maxReached} onJump={(i) => { setErrors({}); update({ applyStep: i, editReturn: false }); }} />
        {state.demo.showTags && <p className="small"><Fix f="F17" h="H1" /> <Fix f="F15" h="H9" /></p>}

        {step === 4 ? <Review /> : (
          <form className="card" onSubmit={next} noValidate ref={formRef}>
            {step === 0 && <>
              <h2>Personal information</h2>
              <p className="muted small">Type your name exactly as it appears on your ID. Capital letters are not required.</p>
              <div className="grid-2">
                {f('firstName', 'First name', { hint: 'Don\'t include Jr., Sr., III here: use Suffix', tag: <Fix f="F10" h="H5" /> })}
                {f('lastName', 'Last name (surname)', { tag: <Fix f="F8" h="H4" /> })}
              </div>
              <div className="grid-2">
                <div>
                  <Field label="Middle name" required={!p.noMiddleName} id="a-middleName" error={errors.middleName} tag={<Fix f="F11" h="H2" />}>
                    <Input id="a-middleName" value={p.noMiddleName ? '' : p.middleName} disabled={p.noMiddleName} onChange={set('middleName')} error={errors.middleName} />
                  </Field>
                  <label className="check" style={{ marginTop: '-.6rem', marginBottom: '1rem' }}>
                    <input type="checkbox" checked={p.noMiddleName} onChange={(e) => set('noMiddleName')(e.target.checked)} /> I have no middle name
                  </label>
                </div>
                {f('suffix', 'Suffix', { optional: true, options: ['None', 'Jr.', 'Sr.', 'II', 'III', 'IV', 'V'] })}
              </div>
              <div className="grid-2">
                {f('sex', 'Sex', { options: ['Female', 'Male'], hint: 'As shown on your birth certificate', tag: <Fix f="F8" h="H4" /> })}
                {f('civilStatus', 'Civil status', { options: ['Single', 'Married', 'Widowed', 'Separated', 'Annulled / Divorced'] })}
              </div>
              <div className="grid-2">
                <Field label="Date of birth" required id="a-birthDate" error={errors.birthDate} hint={p.birthDate && !errors.birthDate ? `Age: ${age(p.birthDate)}` : 'Pick from the calendar or type it'} tag={<Fix f="F9" h="H5" />}>
                  <Input id="a-birthDate" type="date" max={today} min="1900-01-01" value={p.birthDate} onChange={set('birthDate')} error={errors.birthDate} hint />
                </Field>
                {f('birthPlace', 'Place of birth', { hint: 'City/municipality, province. Example: Bacoor, Cavite', input: { list: 'cities' } })}
              </div>
              {f('citizenship', 'Citizenship', { options: ['Filipino', 'Dual citizen', 'Foreign national'] })}
            </>}

            {step === 1 && <>
              <h2>Address &amp; contact</h2>
              {f('street', 'House no., street, subdivision')}
              <div className="grid-2">
                {f('barangay', 'Barangay')}
                {f('city', 'City / municipality', { input: { list: 'cities' }, hint: 'Used to suggest the nearest branch' })}
              </div>
              <div className="grid-2">
                {f('province', 'Province')}
                {f('zip', 'ZIP code', { input: { inputMode: 'numeric', maxLength: 4 } })}
              </div>
              {f('mobile', 'Mobile number', { input: { inputMode: 'numeric', maxLength: 11 }, hint: '11 digits, starts with 09' })}
            </>}

            {step === 2 && <>
              <h2>Family background</h2>
              <p className="muted small">Write full names. If you don't know a detail, use the checkbox instead of typing "NA". <Fix f="F11" h="H2" /></p>
              <div className="section-label">Father</div>
              <label className="check" style={{ marginBottom: '.8rem' }}>
                <input type="checkbox" checked={p.fatherUnknown} onChange={(e) => set('fatherUnknown')(e.target.checked)} /> Not known / not applicable
              </label>
              {!p.fatherUnknown && <div className="grid-2">
                {f('fatherName', 'Father\'s full name')}
                {f('fatherBirthPlace', 'Father\'s place of birth', { input: { list: 'cities' } })}
              </div>}
              <div className="section-label">Mother</div>
              <div className="grid-2">
                {f('motherName', 'Mother\'s full maiden name', { hint: 'Her name before marriage' })}
                {f('motherBirthPlace', 'Mother\'s place of birth', { input: { list: 'cities' } })}
              </div>
            </>}

            {step === 3 && <>
              <h2>Other details &amp; ID</h2>
              <div className="grid-2">
                {f('education', 'Highest education', { options: ['Elementary', 'High school', 'Senior high school', 'Vocational', 'College level', 'College graduate', 'Post-graduate'] })}
                {f('occupation', 'Occupation')}
              </div>
              <div className="grid-3">
                {f('heightCm', 'Height (cm)', { input: { inputMode: 'decimal' }, hint: 'Example: 165' })}
                {f('weightKg', 'Weight (kg)', { input: { inputMode: 'decimal' }, hint: 'Example: 60' })}
                {f('complexion', 'Complexion', { optional: true, options: ['Fair', 'Light', 'Medium', 'Brown', 'Dark'] })}
              </div>
              {f('religion', 'Religion', { optional: true })}
              {f('marks', 'Identifying marks', { optional: true, hint: 'Scars, tattoos, moles. Leave blank if none.' })}
              <div className="section-label">ID you'll bring to the branch</div>
              <div className="grid-2">
                {f('idType', 'ID type', { options: ID_TYPES })}
                {f('idNumber', 'ID number')}
              </div>
              {f('purpose', 'Purpose of clearance', { options: PURPOSES })}
            </>}

            <datalist id="cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
            <div className="actions between mt">
              {step > 0 ? <button type="button" className="btn btn-ghost" onClick={() => { setErrors({}); setStep(step - 1); }}>← Back</button> : <a className="btn btn-ghost" href="#/dashboard">Save &amp; exit</a>}
              <button className="btn btn-primary" type="submit">{state.editReturn ? 'Save & back to review →' : 'Save & continue →'}</button>
            </div>
          </form>
        )}
      </div>
      <aside className="card sticky">
        <h3>Before you start</h3>
        <ul className="small" style={{ paddingLeft: '1.1rem', margin: 0 }}>
          <li>Keep your valid ID nearby. Your details must match it.</li>
          <li>Your progress is saved automatically. You can leave and come back.</li>
          <li>You can still edit your details after submitting, until you pay.</li>
        </ul>
        <hr style={{ border: 0, borderTop: '1px solid var(--line)', margin: '1rem 0' }} />
        <p className="small mb0"><b>Need help?</b> Hotline 0917-000-0000 (demo), 6 AM–6 PM</p>
      </aside>
    </div>
  );
}

function SavedIndicator({ at }) {
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((x) => x + 1), 10000); return () => clearInterval(t); }, []);
  if (!at) return <span className="badge badge-muted">Not saved yet</span>;
  const s = Math.round((Date.now() - at) / 1000);
  return <span className="badge badge-ok" role="status">✓ Saved {s < 10 ? 'just now' : s < 60 ? `${s}s ago` : `${Math.round(s / 60)} min ago`}</span>;
}

// ---------- Review & submit ----------
const SECTIONS = [
  ['Personal', 0, [['firstName', 'First name'], ['middleName', 'Middle name'], ['lastName', 'Last name'], ['suffix', 'Suffix'], ['sex', 'Sex'], ['civilStatus', 'Civil status'], ['birthDate', 'Date of birth'], ['birthPlace', 'Place of birth'], ['citizenship', 'Citizenship']]],
  ['Address & contact', 1, [['street', 'Street'], ['barangay', 'Barangay'], ['city', 'City'], ['province', 'Province'], ['zip', 'ZIP'], ['mobile', 'Mobile']]],
  ['Family', 2, [['fatherName', 'Father'], ['fatherBirthPlace', "Father's birthplace"], ['motherName', "Mother's maiden name"], ['motherBirthPlace', "Mother's birthplace"]]],
  ['Other details & ID', 3, [['education', 'Education'], ['occupation', 'Occupation'], ['heightCm', 'Height (cm)'], ['weightKg', 'Weight (kg)'], ['idType', 'ID type'], ['idNumber', 'ID number'], ['purpose', 'Purpose']]],
];

function Review() {
  const { state, update, notify } = useStore();
  const p = state.profile;
  const [openFlags, setOpenFlags] = useState([]);
  const [certified, setCertified] = useState(false);
  const [err, setErr] = useState('');
  const show = (k) => {
    if (k === 'middleName' && p.noMiddleName) return 'None';
    if (k === 'fatherName' && p.fatherUnknown) return 'Not known / N/A';
    if (k === 'fatherBirthPlace' && p.fatherUnknown) return 'Not applicable';
    if (k === 'suffix') return p.suffix && p.suffix !== 'None' ? p.suffix : 'None';
    if (k === 'birthDate' && p.birthDate) return new Date(p.birthDate + 'T00:00:00').toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
    return p[k] || '-';
  };
  const submit = () => {
    if (!certified) return setErr('Tick the box to confirm you reviewed your details.');
    update({ submitted: true });
    notify('Application submitted. Next: book your branch visit');
    go('/appointment');
  };
  return (
    <>
      <AiCheck onOpenFlags={setOpenFlags} />
      <div className="card">
        <div className="card-title"><h2 className="mb0">Review your details</h2><Fix f="F1" h="H3·H5" /></div>
        <p className="muted small">Check everything against your ID. Use <b>Edit</b> to change a section; you'll come straight back here.</p>
        {SECTIONS.map(([title, stepIdx, rows]) => (
          <section key={title} style={{ marginBottom: '1rem' }}>
            <div className="actions between section-label" style={{ margin: '1rem 0 .6rem' }}>
              <span>{title}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => update({ applyStep: stepIdx, editReturn: true })}>Edit</button>
            </div>
            <dl className="summary">
              {rows.map(([k, l]) => (
                <div key={k} style={{ display: 'contents' }}>
                  <dt>{l}</dt>
                  <dd className={openFlags.includes(k) ? 'flagged' : ''}>{show(k)}{openFlags.includes(k) && <span className="badge badge-ai" style={{ marginLeft: '.4rem' }}>✦ check</span>}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      <div className="card">
        <h2>Confirm &amp; submit</h2>
        <div className="alert alert-info small"><span aria-hidden="true">ⓘ</span><span><strong>You can still make changes after submitting</strong>Edits stay open until you pay. After that, changes are made at the branch.</span></div>
        <label className="check">
          <input type="checkbox" checked={certified} onChange={(e) => { setCertified(e.target.checked); setErr(''); }} />
          <span>I reviewed my details and they match my ID. I understand that false statements are punishable by law.</span>
        </label>
        {err && <span className="error-msg mt" role="alert">⚠ {err}</span>}
        <div className="actions between mt">
          <button className="btn btn-ghost" onClick={() => update({ applyStep: 3 })}>← Back to edit</button>
          <button className="btn btn-primary" onClick={submit}>Submit application</button>
        </div>
        {openFlags.length > 0 && <p className="small muted mt mb0">You have {openFlags.length} AI suggestion{openFlags.length > 1 ? 's' : ''} left to review. You can still submit; they're suggestions, not errors.</p>}
      </div>
    </>
  );
}
