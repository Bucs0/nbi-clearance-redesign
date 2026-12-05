import { useEffect, useState } from 'react';
import * as I from './icons.jsx';
import { useStore, useRoute, useT } from './store.jsx';
import { Toast } from './ui.jsx';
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

export default function App() {
  const path = useRoute();
  const { state } = useStore();
  const t = useT();
  const Page = ROUTES[path] || Home;
  const needsAccount = ['/dashboard', '/apply', '/appointment', '/payment', '/reference'].includes(path) && !state.account?.verified;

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
