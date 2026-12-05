import { useEffect, useState } from 'react';
import { useStore, useT, useBusy, go, query } from '../store.jsx';
import { Field, Input, Stepper, Fix, Busy, BackLink } from '../ui.jsx';
import { track } from '../usability.js';
import * as I from '../icons.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MOBILE_RE = /^09\d{9}$/;
const mask = (m) => (m ? `${m.slice(0, 4)}•••${m.slice(-4)}` : '');

export default function Register() {
  const t = useT();
  const q = query();
  const [mode, setMode] = useState(q.get('mode') === 'signin' ? 'signin' : 'create');
  return (
    <div className="narrow">
      <BackLink href="#/" label={t('Back to home', 'Bumalik sa home')} />
      <div className="actions" role="tablist" style={{ marginBottom: '1rem' }}>
        <button role="tab" aria-selected={mode === 'create'} className={`btn ${mode === 'create' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setMode('create')}>{t('Create account', 'Gumawa ng account')}</button>
        <button role="tab" aria-selected={mode === 'signin'} className={`btn ${mode === 'signin' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setMode('signin')}>{t('Sign in', 'Mag-sign in')}</button>
      </div>
      {mode === 'create' ? <Create renew={q.get('renew') === '1'} /> : <SignIn />}
    </div>
  );
}

function SignIn() {
  const { update, notify } = useStore();
  const t = useT();
  const [busy, run] = useBusy();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState({});
  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!EMAIL_RE.test(email)) er.email = t('Enter the email you registered with, like name@gmail.com.', 'Ilagay ang email na ginamit mo sa pag-register, gaya ng name@gmail.com.');
    if (!pw) er.pw = t('Enter your password.', 'Ilagay ang iyong password.');
    setErr(er);
    if (Object.keys(er).length) { track('error'); return; }
    run(() => {
      update((s) => ({ account: { ...(s.account || { mobile: '09171234567', hasPrevious: 'no' }), email, verified: true } }));
      notify(t('Signed in', 'Naka-sign in na'));
      go('/dashboard');
    });
  };
  return (
    <form className="card" onSubmit={submit} noValidate>
      <h1>{t('Sign in', 'Mag-sign in')}</h1>
      <p className="muted">{t('Continue your saved application.', 'Ituloy ang naka-save mong aplikasyon.')}</p>
      <Field label="Email" id="si-email" error={err.email}><Input id="si-email" type="email" autoComplete="email" value={email} onChange={setEmail} error={err.email} /></Field>
      <Field label="Password" id="si-pw" error={err.pw}><Input id="si-pw" type="password" autoComplete="current-password" value={pw} onChange={setPw} error={err.pw} /></Field>
      <div className="actions between">
        <button className="btn btn-primary" type="submit" aria-busy={busy || undefined}><Busy on={busy} label={t('Signing in…', 'Nagsa-sign in…')}>{t('Sign in', 'Mag-sign in')}</Busy></button>
        <a href="#/register?mode=signin" onClick={(e) => { e.preventDefault(); notify(t('Demo: a reset link would be emailed to you', 'Demo: magpapadala ng reset link sa iyong email')); }}>{t('Forgot password?', 'Nakalimutan ang password?')}</a>
      </div>
    </form>
  );
}

function Create({ renew }) {
  const { state, update, notify } = useStore();
  const t = useT();
  const [busy, run] = useBusy();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ hasPrevious: renew ? 'yes' : '', email: '', mobile: '', pw: '', pw2: '', consent: false });
  const [err, setErr] = useState({});
  const [showPrivacy, setShowPrivacy] = useState(false);
  const set = (k) => (v) => { setF((x) => ({ ...x, [k]: v })); if (err[k]) setErr((e) => ({ ...e, [k]: undefined })); };
  const fil = state.lang === 'fil';

  const rules = [
    [t('At least 8 characters', 'Hindi bababa sa 8 character'), f.pw.length >= 8],
    [t('One number', 'Isang numero'), /\d/.test(f.pw)],
    [t('One uppercase letter', 'Isang malaking titik'), /[A-Z]/.test(f.pw)],
  ];

  const next = (e) => {
    e.preventDefault();
    const er = {};
    if (!f.hasPrevious) er.hasPrevious = t('Choose Yes or No so we know whether to look up your old record.', 'Pumili ng Oo o Hindi para malaman namin kung hahanapin ang luma mong record.');
    if (!EMAIL_RE.test(f.email)) er.email = t('This email looks incomplete. Use a format like name@gmail.com.', 'Mukhang kulang ang email. Gamitin ang format na gaya ng name@gmail.com.');
    if (!MOBILE_RE.test(f.mobile)) er.mobile = t('Mobile numbers have 11 digits and start with 09, e.g. 09171234567.', 'May 11 digit ang mobile number at nagsisimula sa 09, hal. 09171234567.');
    if (!rules.every((r) => r[1])) er.pw = t('Your password doesn\'t meet all the rules below yet.', 'Hindi pa pasok ang password mo sa lahat ng patakaran sa ibaba.');
    if (f.pw2 !== f.pw || !f.pw2) er.pw2 = t('Passwords don\'t match. Retype the same password.', 'Hindi magkatugma ang password. I-type ulit ang parehong password.');
    if (!f.consent) er.consent = t('Please agree to the privacy notice to create your account.', 'Kailangang sumang-ayon sa privacy notice para makagawa ng account.');
    setErr(er);
    if (Object.keys(er).length) {
      track('error');
      document.getElementById(Object.keys(er)[0] === 'hasPrevious' ? 'prev-yes' : `r-${Object.keys(er)[0]}`)?.focus();
      return;
    }
    run(() => setStep(1));
  };

  return (
    <div className="card">
      <Stepper steps={[t('Account details', 'Detalye ng account'), t('Verify mobile', 'I-verify ang mobile')]} current={step} />
      {step === 0 ? (
        <form onSubmit={next} noValidate>
          <h1>{t('Create your account', 'Gumawa ng iyong account')}</h1>
          <p className="muted">{t('You\'ll use this to track your application. Fields marked', 'Gagamitin mo ito para subaybayan ang iyong aplikasyon. Kailangang sagutan ang may')} <span className="req">*</span> {t('are required.', 'na marka.')}</p>

          <fieldset style={{ border: 0, padding: 0, margin: '0 0 1rem' }}>
            <legend className="label">{t('Have you had a clearance issued from 2014 onwards?', 'Nagkaroon ka na ba ng clearance mula 2014 pataas?')}<span className="req">*</span> <Fix f="F16" h="H4" /></legend>
            <span className="hint">{t('If yes, we\'ll find your old record so you don\'t retype everything.', 'Kung oo, hahanapin namin ang luma mong record para hindi mo na i-type lahat.')}</span>
            <div className="radio-cards" style={{ marginTop: '.5rem' }}>
              {[['yes', t('Yes, I have one', 'Oo, mayroon ako'), t('Renewal: faster', 'Renewal: mas mabilis')], ['no', t('No / not sure', 'Wala / hindi sigurado'), t('New application', 'Bagong aplikasyon')]].map(([v, l, d]) => (
                <label key={v} className={`radio-card${f.hasPrevious === v ? ' on' : ''}`}>
                  <input type="radio" id={`prev-${v}`} name="prev" value={v} checked={f.hasPrevious === v} onChange={() => set('hasPrevious')(v)} />
                  <span><b>{l}</b><br /><span className="hint">{d}</span></span>
                </label>
              ))}
            </div>
            {err.hasPrevious && <span className="error-msg" role="alert"><I.Alert />{err.hasPrevious}</span>}
          </fieldset>

          <div className="grid-2">
            <Field label="Email" required id="r-email" error={err.email} hint={t('We\'ll send updates here.', 'Dito namin ipapadala ang mga update.')}>
              <Input id="r-email" type="email" autoComplete="email" value={f.email} onChange={set('email')} error={err.email} hint />
            </Field>
            <Field label={t('Mobile number', 'Mobile number')} required id="r-mobile" error={err.mobile} hint={t('11 digits, starts with 09', '11 digit, nagsisimula sa 09')}>
              <Input id="r-mobile" inputMode="numeric" autoComplete="tel" maxLength={11} placeholder="09XXXXXXXXX" value={f.mobile} onChange={(v) => set('mobile')(v.replace(/\D/g, ''))} error={err.mobile} hint />
            </Field>
          </div>
          <div className="grid-2">
            <Field label="Password" required id="r-pw" error={err.pw}>
              <Input id="r-pw" type="password" autoComplete="new-password" value={f.pw} onChange={set('pw')} error={err.pw} />
            </Field>
            <Field label={t('Confirm password', 'Ulitin ang password')} required id="r-pw2" error={err.pw2}>
              <Input id="r-pw2" type="password" autoComplete="new-password" value={f.pw2} onChange={set('pw2')} error={err.pw2} />
            </Field>
          </div>
          <ul className="small" style={{ listStyle: 'none', padding: 0, margin: '-.4rem 0 1rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }} aria-label={t('Password rules', 'Patakaran sa password')}>
            {rules.map(([l, ok]) => <li key={l} className={`status${ok ? ' ok' : ''}`}>{ok ? <I.Check /> : <I.Circle />} {l}</li>)}
          </ul>

          <label className="check" id="r-consent" tabIndex={-1}>
            <input type="checkbox" checked={f.consent} onChange={(e) => set('consent')(e.target.checked)} />
            <span>{t('I agree that my data will be used only to process my clearance, under the Data Privacy Act of 2012.', 'Sumasang-ayon ako na gagamitin lang ang aking datos para sa aking clearance, ayon sa Data Privacy Act of 2012.')} <button type="button" className="linkbtn" aria-expanded={showPrivacy} onClick={() => setShowPrivacy(!showPrivacy)}>{showPrivacy ? t('Hide the privacy notice', 'Itago ang privacy notice') : t('Read the privacy notice', 'Basahin ang privacy notice')}</button> <Fix f="F7" h="H3" /></span>
          </label>
          {err.consent && <span className="error-msg" role="alert"><I.Alert />{err.consent}</span>}
          {showPrivacy && (
            <div className="alert alert-info mt small">
              <span>
                <strong>{t('Privacy notice (summary)', 'Privacy notice (buod)')}</strong>
                {t('We collect your name, birth details, address, family background and ID to check records and issue your clearance. We keep it as long as the law requires. You can ask to see or correct your data at any time.',
                  'Kinokolekta namin ang iyong pangalan, detalye ng kapanganakan, address, impormasyon ng pamilya at ID para suriin ang mga record at ilabas ang iyong clearance. Itinatago namin ito hangga\'t hinihingi ng batas. Maaari mong hilinging makita o itama ang iyong datos anumang oras.')}
                <br />
                <button type="button" className="btn btn-secondary btn-sm" style={{ marginTop: '.6rem' }} onClick={() => update({ lang: fil ? 'en' : 'fil' })} lang={fil ? 'en' : 'fil'}>
                  {fil ? 'Read in English' : 'Basahin sa Filipino'}
                </button>
              </span>
            </div>
          )}
          <div className="actions between mt">
            <a className="btn btn-ghost" href="#/">{t('Cancel', 'Kanselahin')}</a>
            <button className="btn btn-primary" type="submit" aria-busy={busy || undefined}><Busy on={busy} label={t('Sending code…', 'Ipinapadala ang code…')}>{t('Continue', 'Magpatuloy')}</Busy></button>
          </div>
        </form>
      ) : (
        <Otp mobile={f.mobile} onBack={() => setStep(0)} onDone={() => {
          update((s) => ({
            account: { email: f.email, mobile: f.mobile, hasPrevious: f.hasPrevious, verified: true },
            profile: { ...s.profile, mobile: f.mobile },
          }));
          notify(t('Account created. Next: fill in your details', 'Nagawa na ang account. Susunod: punan ang iyong detalye'));
          go('/dashboard');
        }} />
      )}
    </div>
  );
}

function Otp({ mobile, onBack, onDone }) {
  const t = useT();
  const [busy, run] = useBusy();
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [left, setLeft] = useState(60);
  const { notify } = useStore();
  useEffect(() => { if (left <= 0) return; const id = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(id); }, [left]);
  const submit = (e) => {
    e.preventDefault();
    if (code.length !== 6) { track('error'); return setErr(t('The code has 6 digits. Check the SMS we sent.', 'May 6 digit ang code. Tingnan ang SMS na ipinadala namin.')); }
    if (code !== '123456') { track('error'); return setErr(t('That code is incorrect. Check the latest SMS, or tap "Resend code".', 'Mali ang code. Tingnan ang pinakabagong SMS, o pindutin ang "Ipadala ulit".')); }
    run(onDone);
  };
  return (
    <form onSubmit={submit} noValidate>
      <h1>{t('Verify your mobile number', 'I-verify ang iyong mobile number')}</h1>
      <p>{t('We sent a 6-digit code to', 'Nagpadala kami ng 6-digit code sa')} <b>{mask(mobile)}</b>. <button type="button" className="linkbtn" onClick={onBack}>{t('Wrong number? Change it', 'Maling numero? Palitan')}</button> <Fix f="F21" h="H3" /></p>
      <div className="alert alert-info"><I.Info /><span><strong>{t('Prototype: use code 123456', 'Prototype: gamitin ang code na 123456')}</strong>{t('No real text message is sent.', 'Walang totoong text na ipinapadala.')}</span></div>
      <Field label={t('6-digit code', '6-digit code')} id="otp" error={err}>
        <Input id="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(v) => { setCode(v.replace(/\D/g, '')); setErr(''); }} error={err} style={{ fontSize: '1.4rem', letterSpacing: '.4em', maxWidth: 240 }} />
      </Field>
      <div className="actions between">
        <button type="button" className="btn btn-ghost" disabled={left > 0} onClick={() => { setLeft(60); notify(t('New code sent to ', 'Bagong code na ipinadala sa ') + mask(mobile)); }}>
          {left > 0 ? t(`Resend code in ${left}s`, `Ipadala ulit sa loob ng ${left}s`) : t('Resend code', 'Ipadala ulit')}
        </button>
        <button className="btn btn-primary" type="submit" aria-busy={busy || undefined}><Busy on={busy} label={t('Verifying…', 'Vine-verify…')}>{t('Verify', 'I-verify')}</Busy></button>
      </div>
    </form>
  );
}
