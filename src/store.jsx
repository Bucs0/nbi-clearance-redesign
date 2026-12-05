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

const INITIAL = {
  account: null,           // { email, mobile, hasPrevious, verified }
  profile: EMPTY_PROFILE,
  applyStep: 0,
  savedAt: null,
  submitted: false,
  appointment: null,       // { branchId, date, period, viaAI }
  payment: null,           // { channelId, ref, createdAt, paid }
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

  const update = useCallback((patch) => setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) })), []);
  const notify = useCallback((msg, action) => {
    clearTimeout(timer.current);
    setToast({ msg, action });
    timer.current = setTimeout(() => setToast(null), action ? 6000 : 2600);
  }, []);
  const reset = useCallback(() => setState({ ...INITIAL, demo: state.demo }), [state.demo]);

  return <Ctx.Provider value={{ state, update, notify, toast, setToast, reset }}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);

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
