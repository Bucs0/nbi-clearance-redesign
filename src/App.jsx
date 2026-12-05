import { useEffect, useState } from 'react';
import * as I from './icons.jsx';
import { useStore, useRoute, go } from './store.jsx';
import { Toast } from './ui.jsx';
import { SAMPLE_PROFILE } from './data.js';
import Home from './pages/Home.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Apply from './pages/Apply.jsx';
import Appointment from './pages/Appointment.jsx';
import Payment from './pages/Payment.jsx';
import Reference from './pages/Reference.jsx';
import Changes from './pages/Changes.jsx';

const ROUTES = {
  '/': Home, '/register': Register, '/dashboard': Dashboard, '/apply': Apply,
  '/appointment': Appointment, '/payment': Payment, '/reference': Reference, '/changes': Changes,
};

export default function App() {
  const path = useRoute();
  const { state } = useStore();
  const Page = ROUTES[path] || Home;
  const needsAccount = ['/dashboard', '/apply', '/appointment', '/payment', '/reference'].includes(path) && !state.account?.verified;

  return (
    <>
      <div className="concept-bar">
        Student redesign concept for a CvSU Bacoor HCI project. Not the official NBI website. Use made-up details; nothing you type is sent anywhere.
      </div>
      <header className="topbar">
        <div className="topbar-inner">
          <a href="#/" className="brand">
            <span className="brand-mark" aria-hidden="true"><I.Shield /></span>
            <span className="brand-name">Clearance Online<small>Redesign concept</small></span>
          </a>
          <nav className="nav" aria-label="Main">
            {state.account?.verified
              ? <a href="#/dashboard" className={path === '/dashboard' ? 'active' : ''}>My application</a>
              : <a href="#/register" className={path === '/register' ? 'active' : ''}>Sign up / Sign in</a>}
            <a href="#/changes" className={path === '/changes' ? 'active' : ''}>What changed</a>
            <ThemeSwitch />
          </nav>
        </div>
      </header>
      <main className="page" id="main">
        {needsAccount ? <NeedAccount /> : <Page key={window.location.hash} />}
      </main>
      <DemoPanel />
      <Toast />
    </>
  );
}

const THEME_KEY = 'nbi-theme';
export function applyTheme(choice) {
  const dark = choice === 'dark' || (choice === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}

function ThemeSwitch() {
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
  const opts = [['light', 'Light theme', I.Sun], ['dark', 'Dark theme', I.Moon], ['system', 'Match device theme', I.Monitor]];
  return (
    <div className="theme-switch" role="group" aria-label="Colour theme">
      {opts.map(([v, label, Ico]) => (
        <button key={v} type="button" aria-pressed={choice === v} aria-label={label} title={label} onClick={() => setChoice(v)}><Ico /></button>
      ))}
    </div>
  );
}

function NeedAccount() {
  return (
    <div className="narrow card">
      <h1>Sign in to continue</h1>
      <p className="lead">This page is part of your application. Create an account or sign in first.</p>
      <div className="actions"><a className="btn btn-primary" href="#/register">Create account</a><a className="btn btn-ghost" href="#/">Back to home</a></div>
    </div>
  );
}

function DemoPanel() {
  const { state, update, reset, notify } = useStore();
  const [open, setOpen] = useState(false);
  const mode = state.demo.aiMode;
  const setMode = (aiMode) => update((s) => ({ demo: { ...s.demo, aiMode } }));
  const modes = [['normal', 'Normal'], ['low', 'Low confidence'], ['slow', 'Slow response'], ['fail', 'AI fails']];

  const quickStart = () => {
    update({
      account: { email: 'juan.sample@example.com', mobile: '09171234567', hasPrevious: 'no', verified: true },
      profile: { ...SAMPLE_PROFILE }, applyStep: 4, editReturn: false, aiKept: [], checkNonce: Date.now(), submitted: false, appointment: null, payment: null, savedAt: Date.now(),
    });
    notify('Sample applicant loaded (contains 5 deliberate mistakes)');
    go('/apply');
  };

  return (
    <>
      <button className="demo-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
        {open ? <><I.X /> Close</> : <><I.Sliders /> Demo controls</>}
      </button>
      {open && (
        <div className="demo-panel" role="dialog" aria-label="Demo controls">
          <h3>Presenter controls</h3>
          <p className="mb0" style={{ color: '#9ca3af' }}>For the class demo and usability tests. Not part of the real product.</p>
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
