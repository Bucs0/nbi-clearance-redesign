import { useEffect, useState } from 'react';
import { useStore, go, query } from '../store.jsx';
import { Field, Input, Stepper, Fix } from '../ui.jsx';
import * as I from '../icons.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MOBILE_RE = /^09\d{9}$/;
const mask = (m) => (m ? `${m.slice(0, 4)}•••${m.slice(-4)}` : '');

export default function Register() {
  const q = query();
  const [mode, setMode] = useState(q.get('mode') === 'signin' ? 'signin' : 'create');
  return (
    <div className="narrow">
      <div className="actions" role="tablist" style={{ marginBottom: '1rem' }}>
        <button role="tab" aria-selected={mode === 'create'} className={`btn ${mode === 'create' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setMode('create')}>Create account</button>
        <button role="tab" aria-selected={mode === 'signin'} className={`btn ${mode === 'signin' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setMode('signin')}>Sign in</button>
      </div>
      {mode === 'create' ? <Create renew={q.get('renew') === '1'} /> : <SignIn />}
    </div>
  );
}

function SignIn() {
  const { update, notify } = useStore();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState({});
  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!EMAIL_RE.test(email)) er.email = 'Enter the email you registered with, like name@gmail.com.';
    if (!pw) er.pw = 'Enter your password.';
    setErr(er);
    if (Object.keys(er).length) return;
    update((s) => ({ account: { ...(s.account || { mobile: '09171234567', hasPrevious: 'no' }), email, verified: true } }));
    notify('Signed in');
    go('/dashboard');
  };
  return (
    <form className="card" onSubmit={submit} noValidate>
      <h1>Sign in</h1>
      <p className="muted">Continue your saved application.</p>
      <Field label="Email" id="si-email" error={err.email}><Input id="si-email" type="email" autoComplete="email" value={email} onChange={setEmail} error={err.email} /></Field>
      <Field label="Password" id="si-pw" error={err.pw}><Input id="si-pw" type="password" autoComplete="current-password" value={pw} onChange={setPw} error={err.pw} /></Field>
      <div className="actions between">
        <button className="btn btn-primary" type="submit">Sign in</button>
        <a href="#/register?mode=signin" onClick={(e) => { e.preventDefault(); notify('Demo: a reset link would be emailed to you'); }}>Forgot password?</a>
      </div>
    </form>
  );
}

function Create({ renew }) {
  const { update, notify } = useStore();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ hasPrevious: renew ? 'yes' : '', email: '', mobile: '', pw: '', pw2: '', consent: false });
  const [err, setErr] = useState({});
  const [showPrivacy, setShowPrivacy] = useState(false);
  const set = (k) => (v) => { setF((x) => ({ ...x, [k]: v })); if (err[k]) setErr((e) => ({ ...e, [k]: undefined })); };

  const rules = [
    ['At least 8 characters', f.pw.length >= 8],
    ['One number', /\d/.test(f.pw)],
    ['One uppercase letter', /[A-Z]/.test(f.pw)],
  ];

  const next = (e) => {
    e.preventDefault();
    const er = {};
    if (!f.hasPrevious) er.hasPrevious = 'Choose Yes or No so we know whether to look up your old record.';
    if (!EMAIL_RE.test(f.email)) er.email = 'This email looks incomplete. Use a format like name@gmail.com.';
    if (!MOBILE_RE.test(f.mobile)) er.mobile = 'Mobile numbers have 11 digits and start with 09, e.g. 09171234567.';
    if (!rules.every((r) => r[1])) er.pw = 'Your password doesn\'t meet all the rules below yet.';
    if (f.pw2 !== f.pw || !f.pw2) er.pw2 = 'Passwords don\'t match. Retype the same password.';
    if (!f.consent) er.consent = 'Please agree to the privacy notice to create your account.';
    setErr(er);
    if (Object.keys(er).length) {
      document.getElementById(Object.keys(er)[0] === 'hasPrevious' ? 'prev-yes' : `r-${Object.keys(er)[0]}`)?.focus();
      return;
    }
    setStep(1);
  };

  return (
    <div className="card">
      <Stepper steps={['Account details', 'Verify mobile']} current={step} />
      {step === 0 ? (
        <form onSubmit={next} noValidate>
          <h1>Create your account</h1>
          <p className="muted">You'll use this to track your application. Fields marked <span className="req">*</span> are required.</p>

          <fieldset style={{ border: 0, padding: 0, margin: '0 0 1rem' }}>
            <legend className="label">Have you had a clearance issued from 2014 onwards?<span className="req">*</span> <Fix f="F16" h="H4" /></legend>
            <span className="hint">If yes, we'll find your old record so you don't retype everything.</span>
            <div className="radio-cards" style={{ marginTop: '.5rem' }}>
              {[['yes', 'Yes, I have one', 'Renewal: faster'], ['no', 'No / not sure', 'New application']].map(([v, l, d]) => (
                <label key={v} className={`radio-card${f.hasPrevious === v ? ' on' : ''}`}>
                  <input type="radio" id={`prev-${v}`} name="prev" checked={f.hasPrevious === v} onChange={() => set('hasPrevious')(v)} />
                  <span><b>{l}</b><br /><span className="hint">{d}</span></span>
                </label>
              ))}
            </div>
            {err.hasPrevious && <span className="error-msg" role="alert"><I.Alert />{err.hasPrevious}</span>}
          </fieldset>

          <div className="grid-2">
            <Field label="Email" required id="r-email" error={err.email} hint="We'll send updates here.">
              <Input id="r-email" type="email" autoComplete="email" value={f.email} onChange={set('email')} error={err.email} hint />
            </Field>
            <Field label="Mobile number" required id="r-mobile" error={err.mobile} hint="11 digits, starts with 09">
              <Input id="r-mobile" inputMode="numeric" autoComplete="tel" maxLength={11} placeholder="09XXXXXXXXX" value={f.mobile} onChange={(v) => set('mobile')(v.replace(/\D/g, ''))} error={err.mobile} hint />
            </Field>
          </div>
          <div className="grid-2">
            <Field label="Password" required id="r-pw" error={err.pw}>
              <Input id="r-pw" type="password" autoComplete="new-password" value={f.pw} onChange={set('pw')} error={err.pw} />
            </Field>
            <Field label="Confirm password" required id="r-pw2" error={err.pw2}>
              <Input id="r-pw2" type="password" autoComplete="new-password" value={f.pw2} onChange={set('pw2')} error={err.pw2} />
            </Field>
          </div>
          <ul className="small" style={{ listStyle: 'none', padding: 0, margin: '-.4rem 0 1rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }} aria-label="Password rules">
            {rules.map(([l, ok]) => <li key={l} className={`status${ok ? ' ok' : ''}`}>{ok ? <I.Check /> : <I.Circle />} {l}</li>)}
          </ul>

          <label className="check" id="r-consent" tabIndex={-1}>
            <input type="checkbox" checked={f.consent} onChange={(e) => set('consent')(e.target.checked)} />
            <span>I agree that my data will be used only to process my clearance, under the Data Privacy Act of 2012. <button type="button" className="btn-ghost" style={{ border: 0, background: 'none', color: 'var(--primary)', textDecoration: 'underline', cursor: 'pointer', padding: 0 }} onClick={() => setShowPrivacy(!showPrivacy)}>{showPrivacy ? 'Hide' : 'Read'} the privacy notice</button> <Fix f="F7" h="H3" /></span>
          </label>
          {err.consent && <span className="error-msg" role="alert"><I.Alert />{err.consent}</span>}
          {showPrivacy && (
            <div className="alert alert-info mt small">
              <span>
                <strong>Privacy notice (summary)</strong>
                We collect your name, birth details, address, family background and ID to check records and issue your clearance. We keep it as long as the law requires. You can ask to see or correct your data at any time. <em>Tagalog version available.</em>
              </span>
            </div>
          )}
          <div className="actions between mt">
            <a className="btn btn-ghost" href="#/">Cancel</a>
            <button className="btn btn-primary" type="submit">Continue</button>
          </div>
        </form>
      ) : (
        <Otp mobile={f.mobile} onBack={() => setStep(0)} onDone={() => {
          update((s) => ({
            account: { email: f.email, mobile: f.mobile, hasPrevious: f.hasPrevious, verified: true },
            profile: { ...s.profile, mobile: f.mobile },
          }));
          notify('Account created. Next: fill in your details');
          go('/dashboard');
        }} />
      )}
    </div>
  );
}

function Otp({ mobile, onBack, onDone }) {
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [left, setLeft] = useState(60);
  const { notify } = useStore();
  useEffect(() => { if (left <= 0) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t); }, [left]);
  const submit = (e) => {
    e.preventDefault();
    if (code.length !== 6) return setErr('The code has 6 digits. Check the SMS we sent.');
    if (code !== '123456') return setErr('That code is incorrect. Check the latest SMS, or tap "Resend code".');
    onDone();
  };
  return (
    <form onSubmit={submit} noValidate>
      <h1>Verify your mobile number</h1>
      <p>We sent a 6-digit code to <b>{mask(mobile)}</b>. <button type="button" onClick={onBack} style={{ border: 0, background: 'none', color: 'var(--primary)', textDecoration: 'underline', cursor: 'pointer' }}>Wrong number? Change it</button> <Fix f="F21" h="H1" /></p>
      <div className="alert alert-info"><I.Info /><span><strong>Prototype: use code 123456</strong>No real text message is sent.</span></div>
      <Field label="6-digit code" id="otp" error={err}>
        <Input id="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(v) => { setCode(v.replace(/\D/g, '')); setErr(''); }} error={err} style={{ fontSize: '1.4rem', letterSpacing: '.4em', maxWidth: 240 }} />
      </Field>
      <div className="actions between">
        <button type="button" className="btn btn-ghost" disabled={left > 0} onClick={() => { setLeft(60); notify('New code sent to ' + mask(mobile)); }}>
          {left > 0 ? `Resend code in ${left}s` : 'Resend code'}
        </button>
        <button className="btn btn-primary" type="submit">Verify</button>
      </div>
    </form>
  );
}
