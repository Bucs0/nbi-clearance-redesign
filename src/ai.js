// Simulated AI for the prototype. Pattern rules plus fuzzy matching stand in for a real model,
// so the demo is reliable offline. The UI treats every result as an uncertain suggestion.
import { BRANCHES, CITIES, CITY_COORDS, slotsFor } from './data.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (s = '') => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

function lev(a, b) {
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return m[a.length][b.length];
}

const PLACES = [...CITIES, 'Cavite', 'Laguna', 'Batangas', 'Rizal', 'Bulacan', 'Pampanga', 'Metro Manila', 'Cebu', 'Davao', 'Iloilo', 'Pangasinan', 'Quezon'];

function fixPlace(text) {
  if (!text) return null;
  let changed = false;
  const parts = text.split(',').map((p) => {
    const t = p.trim();
    if (!t) return t;
    if (PLACES.some((pl) => norm(pl) === norm(t))) return t;
    let best = null, bd = 9;
    for (const pl of PLACES) {
      const d = lev(norm(pl), norm(t));
      if (d < bd) { bd = d; best = pl; }
    }
    if (best && bd > 0 && bd <= 2 && t.length >= 4) { changed = true; return best; }
    return t;
  });
  return changed ? parts.join(', ') : null;
}

const SUFFIX_RE = /[\s,]+(jr|sr|ii|iii|iv|v)\.?$/i;
const SUFFIX_LABEL = { jr: 'Jr.', sr: 'Sr.', ii: 'II', iii: 'III', iv: 'IV', v: 'V' };
const lastWord = (s = '') => norm(s).split(/\s+/).filter(Boolean).pop() || '';

export const FIELD_LABELS = {
  firstName: 'First name', middleName: 'Middle name', lastName: 'Last name', suffix: 'Suffix',
  birthPlace: 'Place of birth', heightCm: 'Height (cm)', weightKg: 'Weight (kg)', fatherName: "Father's full name",
  motherName: "Mother's maiden name", birthDate: 'Date of birth', idNumber: 'ID number', fatherBirthPlace: "Father's place of birth",
  motherBirthPlace: "Mother's place of birth",
};
export const FIELD_LABELS_FIL = {
  firstName: 'Pangalan', middleName: 'Gitnang pangalan', lastName: 'Apelyido', suffix: 'Suffix',
  birthPlace: 'Lugar ng kapanganakan', heightCm: 'Taas (cm)', weightKg: 'Timbang (kg)', fatherName: 'Buong pangalan ng ama',
  motherName: 'Pangalan ng ina noong dalaga', birthDate: 'Petsa ng kapanganakan', idNumber: 'ID number', fatherBirthPlace: 'Lugar ng kapanganakan ng ama',
  motherBirthPlace: 'Lugar ng kapanganakan ng ina',
};
export const FIELD_STEP = {
  firstName: 0, middleName: 0, lastName: 0, suffix: 0, birthDate: 0, birthPlace: 0,
  fatherName: 2, motherName: 2, fatherBirthPlace: 2, motherBirthPlace: 2,
  heightCm: 3, weightKg: 3, idNumber: 3,
};

export function analyzeProfile(p) {
  const flags = [];
  const m = (p.firstName || '').match(SUFFIX_RE);
  if (m) {
    const suffix = SUFFIX_LABEL[m[1].toLowerCase()];
    flags.push({
      id: 'suffix', field: 'firstName', confidence: 0.96,
      title: 'Suffix typed inside First name',
      why: `"${m[1]}" at the end of a first name is almost always a suffix. Your ID lists it separately, and a mismatch can put your clearance on hold.`,
      titleFil: 'May suffix sa loob ng Pangalan',
      whyFil: `Ang "${m[1]}" sa dulo ng pangalan ay halos laging suffix. Hiwalay ito sa iyong ID, at puwedeng ma-hold ang clearance kapag hindi tugma.`,
      from: p.firstName, to: `${p.firstName.replace(SUFFIX_RE, '').trim()} · Suffix: ${suffix}`,
      patch: { firstName: p.firstName.replace(SUFFIX_RE, '').trim(), suffix },
    });
  }
  if (!p.noMiddleName && /^[a-z]\.?$/i.test((p.middleName || '').trim())) {
    flags.push({
      id: 'middle-initial', field: 'middleName', confidence: 0.83,
      title: 'Middle name looks like an initial',
      why: 'Government IDs show the full middle name. An initial like "D." will not match your ID records.',
      titleFil: 'Mukhang initial lang ang gitnang pangalan',
      whyFil: 'Buong gitnang pangalan ang nasa mga government ID. Hindi tutugma sa record ang initial gaya ng "D.".',
      from: p.middleName, to: null, patch: null,
    });
  }
  for (const f of ['birthPlace', 'fatherBirthPlace', 'motherBirthPlace']) {
    const fixed = fixPlace(p[f]);
    if (fixed) flags.push({
      id: `place-${f}`, field: f, confidence: 0.88,
      title: `Possible typo in ${FIELD_LABELS[f].toLowerCase()}`,
      why: `"${p[f]}" is close to a known place name but not an exact match.`,
      titleFil: `Posibleng mali ang spelling: ${FIELD_LABELS_FIL[f].toLowerCase()}`,
      whyFil: `Malapit ang "${p[f]}" sa kilalang lugar pero hindi eksaktong tugma.`,
      from: p[f], to: fixed, patch: { [f]: fixed },
    });
  }
  const h = parseFloat(p.heightCm);
  if (h > 3 && h < 8) {
    const [ft, inch = '0'] = String(p.heightCm).split('.');
    const cm = Math.round(parseInt(ft, 10) * 30.48 + parseInt(inch, 10) * 2.54);
    flags.push({
      id: 'height', field: 'heightCm', confidence: 0.92,
      title: 'Height looks like feet, not centimeters',
      why: `${p.heightCm} cm is not a realistic adult height. It reads like ${ft} ft ${inch} in, which is about ${cm} cm.`,
      titleFil: 'Mukhang talampakan ang taas, hindi sentimetro',
      whyFil: `Hindi makatotohanang taas ng adult ang ${p.heightCm} cm. Mukhang ${ft} ft ${inch} in ito, na mga ${cm} cm.`,
      from: `${p.heightCm} cm`, to: `${cm} cm`, patch: { heightCm: String(cm) },
    });
  }
  if (!p.fatherUnknown && p.fatherName && p.lastName && lastWord(p.fatherName) !== norm(p.lastName).split(/\s+/).pop()) {
    flags.push({
      id: 'father-surname', field: 'fatherName', confidence: 0.52,
      title: "Father's surname differs from yours",
      why: 'This is often correct (for example, if you carry your mother\'s surname). It\'s flagged only because it is a common typo. Keep it if it is right.',
      titleFil: 'Iba ang apelyido ng ama sa iyo',
      whyFil: 'Madalas tama ito (halimbawa, kung apelyido ng ina ang gamit mo). Na-flag lang dahil karaniwang typo ito. Panatilihin kung tama.',
      from: p.fatherName, to: null, patch: null,
    });
  }
  if (p.motherName && p.lastName && lastWord(p.motherName) === norm(p.lastName).split(/\s+/).pop()) {
    flags.push({
      id: 'mother-maiden', field: 'motherName', confidence: 0.71,
      title: "Mother's name may be her married name",
      why: "The form asks for your mother's maiden name (before marriage). Hers shares your surname, which is usually the married name.",
      titleFil: 'Baka pangalan ng ina noong may-asawa na ito',
      whyFil: 'Pangalan ng ina noong dalaga ang hinihingi. Pareho ito ng apelyido mo, na kadalasang apelyido sa pag-aasawa.',
      from: p.motherName, to: null, patch: null,
    });
  }
  return flags;
}

export async function runPrecheck(profile, mode) {
  await wait(mode === 'slow' ? 6500 : 1700);
  if (mode === 'fail') throw new Error('The checking service did not respond (timeout after 6s).');
  let flags = analyzeProfile(profile);
  if (mode === 'low') flags = flags.map((f) => ({ ...f, confidence: Math.min(f.confidence, 0.45 + (f.confidence - 0.5) * 0.3) }));
  return { flags, checked: 26 };
}

// ---------- Branch & slot suggestion ----------
const km = ([a, b], [c, d]) => {
  const R = 6371, r = Math.PI / 180;
  const x = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};

export function locate(profile) {
  const c = CITY_COORDS[norm(profile.city).replace(' city', '')];
  if (c) return { coords: c, exact: true, label: profile.city };
  const prov = CITY_COORDS[norm(profile.province)];
  return prov ? { coords: prov, exact: false, label: profile.province } : null;
}

export function branchDistances(profile) {
  const here = locate(profile);
  return BRANCHES.map((b) => ({ ...b, km: here ? km(here.coords, [b.lat, b.lng]) : null }));
}

export async function suggestBranches(profile, mode) {
  await wait(mode === 'slow' ? 6000 : 1400);
  if (mode === 'fail') throw new Error('Suggestion service unavailable.');
  const here = locate(profile);
  if (!here) return { picks: [], exact: false, area: null };
  const ranked = branchDistances(profile)
    .map((b) => {
      const slots = slotsFor(b.id);
      const idx = slots.findIndex((s) => s.am > 0 || s.pm > 0);
      if (idx < 0) return null;
      const s = slots[idx];
      const period = s.am > 0 ? 'am' : 'pm';
      return { ...b, slot: { date: s.date, period, left: s[period] }, waitDays: idx + 1, score: b.km + idx * 4 };
    })
    .filter(Boolean)
    .sort((a, b) => a.score - b.score)
    .slice(0, 3);
  const confidence = mode === 'low' || !here.exact ? 0.48 : 0.9;
  return { picks: ranked, exact: here.exact && mode !== 'low', area: here.label, confidence };
}
