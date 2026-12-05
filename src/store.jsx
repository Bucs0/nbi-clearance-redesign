import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';

const KEY = 'nbi-redesign-v1';

export const EMPTY_PROFILE = {
  firstName: '', middleName: '', noMiddleName: false, lastName: '', suffix: '',
  sex: '', civilStatus: '', birthDate: '', birthPlace: '', citizenship: 'Filipino',
  street: '', barangay: '', city: '', province: '', zip: '', mobile: '',
  fatherName: '', fatherUnknown: false, fatherBirthPlace: '',
  motherName: '', motherBirthPlace: '',
  education: '', occupation: '', religion: '', heightCm: '', weightKg: '', complexion: '', marks: '',
  idType: '', idNumber: '', purpose: '',
};

export const INITIAL = {
  account: null,           // { email, mobile, hasPrevious, verified }
  profile: EMPTY_PROFILE,
  applyStep: 0,
  applyMax: 0,             // furthest form step reached; the address bar can't skip past it
  savedAt: null,
  submitted: false,
  appointment: null,       // { branchId, date, period, viaAI }
  payment: null,           // { channelId, ref, createdAt, paid }
  rating: null,            // { score, comment, at }
  lang: 'en',              // 'en' | 'fil'
  demo: { aiMode: 'normal', showTags: false },
};

const Ctx = createContext(null);

function load() {
  try { return { ...INITIAL, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return INITIAL; }
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);
  const [toast, setToast] = useState(null);
  const timer = useRef();

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)); }, [state]);
  useEffect(() => { document.documentElement.lang = state.lang === 'fil' ? 'fil' : 'en'; }, [state.lang]);

  const update = useCallback((patch) => setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) })), []);
  const notify = useCallback((msg, action) => {
    clearTimeout(timer.current);
    setToast({ msg, action });
    timer.current = setTimeout(() => setToast(null), action ? 6000 : 2600);
  }, []);
  // Reset keeps presenter settings and the chosen language.
  // A new session id makes the current page start fresh even when the address doesn't change.
  const reset = useCallback((extra = {}) => setState((s) => ({ ...INITIAL, demo: s.demo, lang: s.lang, session: Date.now(), ...extra })), []);

  return <Ctx.Provider value={{ state, update, notify, toast, setToast, reset }}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);

// Bilingual copy: t('English', 'Filipino'). Falls back to English when no Filipino is given.
export function useT() {
  const { state } = useStore();
  const fil = state.lang === 'fil';
  return useCallback((en, tl) => (fil && tl ? tl : en), [fil]);
}

// Short "working…" state for buttons that would wait on a server in the real system.
// Also blocks double submits.
export function useBusy(ms = 650) {
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const run = useCallback((fn) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    timer.current = setTimeout(() => { lock.current = false; setBusy(false); fn(); }, ms);
  }, [ms]);
  return [busy, run];
}

// Tiny hash router
export function useRoute() {
  // Track the full hash (path + query) so a query-only change still re-renders.
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const on = () => { setHash(window.location.hash); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash.replace(/^#/, '').split('?')[0] || '/';
}
export const go = (p) => { window.location.hash = p; };
export const query = () => new URLSearchParams(window.location.hash.split('?')[1] || '');

export function makeRef() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 10; i++) s += a[Math.floor(Math.random() * a.length)];
  return s.slice(0, 5) + '-' + s.slice(5);
}
