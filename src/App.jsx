import { useEffect, useState } from 'react';
import * as I from './icons.jsx';
import { useStore, useRoute, useT, go } from './store.jsx';
import { Toast } from './ui.jsx';
import { SAMPLE_PROFILE } from './data.js';
import { useTests, TASKS, PARTICIPANTS, PERSONA, startTask, finishTask, cancelTask } from './usability.js';
import Home from './pages/Home.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Apply from './pages/Apply.jsx';
import Appointment from './pages/Appointment.jsx';
import Payment from './pages/Payment.jsx';
import Reference from './pages/Reference.jsx';
import Changes from './pages/Changes.jsx';
import Survey from './pages/Survey.jsx';
import Results from './pages/Results.jsx';

const ROUTES = {
  '/': Home, '/register': Register, '/dashboard': Dashboard, '/apply': Apply,
  '/appointment': Appointment, '/payment': Payment, '/reference': Reference, '/changes': Changes,
  '/survey': Survey, '/results': Results,
};
// The design-rationale page is written for the class, in English.
const ENGLISH_ONLY = ['/changes'];
const TEST_ACCOUNT = { email: 'juan.delacruz@example.com', mobile: '09171234567', hasPrevious: 'no', verified: true };

export default function App() {
  const path = useRoute();
  const { state, notify } = useStore();
  const t = useT();
  const tests = useTests();
  const Page = ROUTES[path] || Home;
  const needsAccount = ['/dashboard', '/apply', '/appointment', '/payment', '/reference'].includes(path) && !state.account?.verified;

  // Usability test: stop the clock as soon as the task's goal is reached.
  useEffect(() => {
    const a = tests.active;
    if (!a) return;
    const task = TASKS.find((x) => x.id === a.task);
    if (task?.goal(state)) { finishTask('success', state); notify(t('Task complete. Thank you!', 'Tapos na ang gawain. Salamat!')); }
  }, [state, tests.active]); // eslint-disable-line

  return (
    <>
      <div className="concept-bar">
        {t('Student redesign concept for a CvSU Bacoor HCI project. Not the official NBI website. Use made-up details; nothing you type is sent anywhere.',
          'Konseptong redesign ng mga estudyante para sa HCI project ng CvSU Bacoor. Hindi ito ang opisyal na website ng NBI. Gumamit ng gawa-gawang detalye; walang ipinapadala kahit saan.')}
      </div>
      <header className="topbar">
        <div className="topbar-inner">
          <a href="#/" className="brand">
            <span className="brand-mark" aria-hidden="true"><I.Shield /></span>
            <span className="brand-name">Clearance Online<small>{t('Redesign concept', 'Konseptong redesign')}</small></span>
          </a>
          <nav className="nav" aria-label={t('Main', 'Pangunahin')}>
            {state.account?.verified
              ? <a href="#/dashboard" className={path === '/dashboard' ? 'active' : ''}>{t('My application', 'Aking aplikasyon')}</a>
              : <a href="#/register" className={path === '/register' ? 'active' : ''}>{t('Sign up / Sign in', 'Mag-sign up / Mag-sign in')}</a>}
            <a href="#/changes" className={`hide-sm${path === '/changes' ? ' active' : ''}`}>{t('What changed', 'Mga binago')}</a>
            <LangSwitch />
            <ThemeSwitch />
          </nav>
        </div>
      </header>
      <main className="page" id="main">
        {state.lang === 'fil' && ENGLISH_ONLY.includes(path) && !needsAccount && (
          <p className="lang-note small"><I.Info /> Para sa paliwanag ng disenyo ang pahinang ito, kaya nasa English. Nasa Filipino ang lahat ng pahina ng aplikasyon.</p>
        )}
        {/* The form keeps one instance across its steps so the Back button can move between them. */}
        {needsAccount ? <NeedAccount /> : <Page key={`${path === '/apply' ? path : window.location.hash}|${state.session || 0}`} />}
      </main>
      <footer className="footer">
        <a href="#/changes">{t('What changed, and why', 'Ano ang binago, at bakit')}</a>
        <span>{t('Help: 0917 000 0000 (demo), Monday to Saturday, 6 AM to 6 PM', 'Tulong: 0917 000 0000 (demo), Lunes hanggang Sabado, 6 AM hanggang 6 PM')}</span>
      </footer>
      <DemoPanel />
      <Toast />
    </>
  );
}

function LangSwitch() {
  const { state, update } = useStore();
  const opts = [['en', 'EN', 'English'], ['fil', 'FIL', 'Filipino']];
  return (
    <div className="seg-switch" role="group" aria-label="Language / Wika">
      {opts.map(([v, short, long]) => (
        <button key={v} type="button" lang={v === 'fil' ? 'fil' : 'en'} aria-pressed={state.lang === v} title={long} onClick={() => update({ lang: v })}>
          {short}<span className="sr-only"> {long}</span>
        </button>
      ))}
    </div>
  );
}

const THEME_KEY = 'nbi-theme';
export function applyTheme(choice) {
  const dark = choice === 'dark' || (choice === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}

function ThemeSwitch() {
  const t = useT();
  const [choice, setChoice] = useState(() => localStorage.getItem(THEME_KEY) || 'system');
  useEffect(() => {
    localStorage.setItem(THEME_KEY, choice);
    applyTheme(choice);
    if (choice !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const on = () => applyTheme('system');
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [choice]);
  const opts = [['light', t('Light theme', 'Maliwanag'), I.Sun], ['dark', t('Dark theme', 'Madilim'), I.Moon], ['system', t('Match device theme', 'Sundin ang device'), I.Monitor]];
  return (
    <div className="seg-switch" role="group" aria-label={t('Colour theme', 'Kulay ng tema')}>
      {opts.map(([v, label, Ico]) => (
        <button key={v} type="button" className={`opt-${v}`} aria-pressed={choice === v} aria-label={label} title={label} onClick={() => setChoice(v)}><Ico /></button>
      ))}
    </div>
  );
}

function NeedAccount() {
  const t = useT();
  return (
    <div className="narrow card">
      <h1>{t('Sign in to continue', 'Mag-sign in para magpatuloy')}</h1>
      <p className="lead">{t('This page is part of your application. Create an account or sign in first.', 'Bahagi ng iyong aplikasyon ang pahinang ito. Gumawa muna ng account o mag-sign in.')}</p>
      <div className="actions"><a className="btn btn-primary" href="#/register">{t('Create account', 'Gumawa ng account')}</a><a className="btn btn-ghost" href="#/">{t('Back to home', 'Bumalik sa home')}</a></div>
    </div>
  );
}

function useElapsed(since) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { if (!since) return; const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, [since]);
  if (!since) return '';
  const s = Math.max(0, Math.round((now - since) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function DemoPanel() {
  const { state, update, reset, notify } = useStore();
  const tests = useTests();
  const [open, setOpen] = useState(false);
  const [who, setWho] = useState('P1');
  const [task, setTask] = useState('T1');
  const active = tests.active;
  const elapsed = useElapsed(active?.start);
  const mode = state.demo.aiMode;
  const setMode = (aiMode) => update((s) => ({ demo: { ...s.demo, aiMode } }));
  const modes = [['normal', 'Normal'], ['low', 'Low confidence'], ['slow', 'Slow response'], ['fail', 'AI fails']];

  const quickStart = () => {
    update({
      account: { ...TEST_ACCOUNT, email: 'juan.sample@example.com' },
      profile: { ...SAMPLE_PROFILE }, applyStep: 4, applyMax: 4, editReturn: false, aiKept: [], checkNonce: Date.now(), submitted: false, appointment: null, payment: null, savedAt: Date.now(), session: Date.now(),
    });
    notify('Sample applicant loaded (contains 5 deliberate mistakes)');
    go('/apply');
  };

  // Put the prototype in the right starting state for each test task, then start the clock.
  const begin = () => {
    const clean = { demo: { aiMode: 'normal', showTags: false } };
    if (task === 'T1') { reset(clean); go('/'); }
    if (task === 'T2') {
      reset({ ...clean, account: TEST_ACCOUNT, profile: { ...SAMPLE_PROFILE }, applyStep: 4, applyMax: 4, savedAt: Date.now(), checkNonce: Date.now() });
      go('/apply');
    }
    if (task === 'T3') {
      reset({ ...clean, account: TEST_ACCOUNT, profile: { ...PERSONA }, applyStep: 4, applyMax: 4, submitted: true, savedAt: Date.now() });
      go('/appointment');
    }
    setOpen(false);
    setTimeout(() => startTask(who, task), 60); // after the reset has rendered
  };
  const stop = (outcome) => { finishTask(outcome, state); notify(outcome === 'gave-up' ? 'Recorded: participant gave up' : 'Recorded'); };

  return (
    <>
      <button className="demo-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
        {open ? <><I.X /> Close</> : active ? <><span className="rec" aria-hidden="true" /> {active.task} · {elapsed}</> : <><I.Sliders /> Demo controls</>}
      </button>
      {open && (
        <div className="demo-panel" role="dialog" aria-label="Demo controls">
          <h3>Presenter controls</h3>
          <p className="mb0" style={{ color: '#9ca3af' }}>For the class demo and usability tests. Not part of the real product.</p>

          <div className="grp">
            <b>Usability test</b>
            {active ? (
              <>
                <p className="mb0" style={{ marginTop: '.35rem' }}>Recording <b style={{ color: '#fff' }}>{active.participant} · {active.task}</b> for {elapsed}. Errors so far: {active.errors}. Stops by itself when the task is done.</p>
                <div className="seg">
                  <button onClick={() => stop('success')}>Mark as done</button>
                  <button onClick={() => stop('gave-up')}>Gave up</button>
                </div>
                <button className="wide" onClick={() => { cancelTask(); notify('Recording discarded'); }}>Discard this attempt</button>
              </>
            ) : (
              <>
                <div className="seg">
                  <label className="mini">Participant
                    <select value={who} onChange={(e) => setWho(e.target.value)}>{PARTICIPANTS.map((p) => <option key={p}>{p}</option>)}</select>
                  </label>
                  <label className="mini">Task
                    <select value={task} onChange={(e) => setTask(e.target.value)}>{TASKS.map((x) => <option key={x.id} value={x.id}>{x.id}</option>)}</select>
                  </label>
                </div>
                <p className="mb0" style={{ marginTop: '.35rem', fontSize: '.8125rem' }}>{TASKS.find((x) => x.id === task).title}.</p>
                <button className="wide start" onClick={begin}>Set up and start {task} for {who}</button>
              </>
            )}
            <div className="seg">
              <button onClick={() => { setOpen(false); go('/survey'); }}>Questionnaire</button>
              <button onClick={() => { setOpen(false); go('/results'); }}>Results ({tests.sessions.length})</button>
            </div>
          </div>

          <div className="grp">
            <b>AI behaviour</b>
            <div className="seg">
              {modes.map(([k, l]) => <button key={k} className={mode === k ? 'on' : ''} onClick={() => setMode(k)}>{l}</button>)}
            </div>
          </div>
          <div className="grp">
            <label><input type="checkbox" checked={state.demo.showTags} onChange={(e) => update((s) => ({ demo: { ...s.demo, showTags: e.target.checked } }))} /> Show heuristic tags (F# · H#)</label>
          </div>
          <div className="grp">
            <b>Jump to</b>
            <button className="wide" onClick={quickStart}>Review step with sample data (AI check)</button>
            <button className="wide" onClick={() => { if (!state.account?.verified) quickStart(); else go('/appointment'); }}>Appointment step (AI branch suggestion)</button>
            <button className="wide" onClick={() => { reset(); go('/'); notify('Prototype reset'); }}>Reset prototype</button>
          </div>
        </div>
      )}
    </>
  );
}
