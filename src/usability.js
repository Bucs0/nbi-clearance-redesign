// Usability-test recorder for the facilitator.
// Results are kept in this browser only (separate from the prototype's own data, so "Reset prototype"
// doesn't erase them) and can be exported as CSV. Participants are recorded by code (P1, P2…), never by name.
import { useSyncExternalStore } from 'react';
import { SAMPLE_PROFILE } from './data.js';

const KEY = 'nbi-usability-v1';
const EMPTY = { sessions: [], active: null, survey: {} };
const subs = new Set();
let data = read();

function read() { try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return EMPTY; } }
function write(next) { data = next; localStorage.setItem(KEY, JSON.stringify(data)); subs.forEach((f) => f()); }
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const useTests = () => useSyncExternalStore(subscribe, () => data);

export const PARTICIPANTS = ['P1', 'P2', 'P3', 'P4', 'P5'];

// The applicant on the participant's printed task card ("their ID").
export const PERSONA = {
  ...SAMPLE_PROFILE,
  firstName: 'Juan', suffix: 'Jr.', middleName: 'Dimagiba', birthPlace: 'Bacoor, Cavite',
  heightCm: '170', fatherName: 'Pedro Dela Cruz',
};

export const TASKS = [
  { id: 'T1', title: 'Create an account', goal: (s) => !!s.account?.verified },
  { id: 'T2', title: 'Check a pre-filled application against the ID, fix the mistakes, and submit', goal: (s) => !!s.submitted },
  { id: 'T3', title: 'Book the earliest morning visit at the nearest branch and get a payment reference number', goal: (s) => !!s.payment?.ref },
];

// T2 starts with five planted mistakes. Count how many match the task card at submission.
export function mistakesFixed(p) {
  const n = (s = '') => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
  return [
    n(p.firstName) === 'juan' && p.suffix === 'Jr.',
    n(p.middleName) === 'dimagiba',
    n(p.birthPlace) === 'bacoor, cavite',
    Math.abs(parseFloat(p.heightCm) - 170) <= 3,
    n(p.fatherName).endsWith('dela cruz'),
  ].filter(Boolean).length;
}

export function startTask(participant, task) {
  write({ ...data, active: { participant, task, start: Date.now(), errors: 0, ai: { fix: 0, edit: 0, keep: 0, undo: 0, off: 0 } } });
}

// Called from the screens: kind 'error' (a validation message was shown) or 'ai' with the action taken.
export function track(kind, sub) {
  if (!data.active) return;
  const a = { ...data.active, ai: { ...data.active.ai } };
  if (kind === 'error') a.errors += 1;
  if (kind === 'ai') a.ai[sub] = (a.ai[sub] || 0) + 1;
  write({ ...data, active: a });
}

export function finishTask(outcome, state) {
  const a = data.active;
  if (!a) return null;
  const end = Date.now();
  const session = {
    ...a, end, seconds: Math.round((end - a.start) / 1000), outcome,
    fixed: a.task === 'T2' ? mistakesFixed(state.profile) : null,
    aiBranch: a.task === 'T3' ? !!state.appointment?.viaAI : null,
    booked: a.task === 'T3' && state.appointment ? `${state.appointment.branchId} ${state.appointment.date} ${state.appointment.period}` : null,
    channel: a.task === 'T3' ? state.payment?.channelId ?? null : null,
  };
  write({ ...data, active: null, sessions: [...data.sessions, session] });
  return session;
}
export const cancelTask = () => write({ ...data, active: null });
export const deleteSession = (start) => write({ ...data, sessions: data.sessions.filter((s) => s.start !== start) });
export const clearResults = () => write(EMPTY);

// ---------- Questionnaire ----------
// System Usability Scale (Brooke, 1996), worded for a website.
export const SUS = [
  'I think that I would like to use this website frequently.',
  'I found the website unnecessarily complex.',
  'I thought the website was easy to use.',
  'I think that I would need the support of a technical person to be able to use this website.',
  'I found the various functions in this website were well integrated.',
  'I thought there was too much inconsistency in this website.',
  'I would imagine that most people would learn to use this website very quickly.',
  'I found the website very cumbersome to use.',
  'I felt very confident using the website.',
  'I needed to learn a lot of things before I could get going with this website.',
];
// Extra items for the Human-AI part of the report (same 1–5 agreement scale, not part of the SUS score).
export const AI_ITEMS = [
  'The automatic check helped me find mistakes in my details.',
  'I understood why each item was flagged.',
  'I felt in control of what the AI changed.',
  'The branch suggestion saved me time.',
];

export function susScore(answers) {
  if (answers.length !== 10 || answers.some((v) => !v)) return null;
  const raw = answers.reduce((sum, v, i) => sum + (i % 2 === 0 ? v - 1 : 5 - v), 0);
  return raw * 2.5;
}

export const saveSurvey = (participant, entry) =>
  write({ ...data, survey: { ...data.survey, [participant]: { ...entry, sus: susScore(entry.answers), at: Date.now() } } });

// SUS adjective scale (Bangor, Kortum & Miller, 2009).
export function susGrade(score) {
  if (score == null) return '';
  if (score >= 85) return 'Excellent';
  if (score >= 72) return 'Good';
  if (score >= 52) return 'OK';
  if (score >= 38) return 'Poor';
  return 'Awful';
}

// ---------- Export ----------
const cell = (v) => {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export function toCSV(d = data) {
  const rows = [['participant', 'task', 'outcome', 'seconds', 'validation_errors', 'mistakes_fixed_of_5', 'used_ai_branch', 'ai_apply_fix', 'ai_edit_myself', 'ai_its_correct', 'ai_undo', 'ai_turned_off', 'booked', 'channel', 'started']];
  for (const s of d.sessions) {
    rows.push([s.participant, s.task, s.outcome, s.seconds, s.errors, s.fixed, s.aiBranch == null ? '' : s.aiBranch ? 'yes' : 'no',
      s.ai.fix, s.ai.edit, s.ai.keep, s.ai.undo, s.ai.off, s.booked, s.channel, new Date(s.start).toISOString()]);
  }
  rows.push([]);
  rows.push(['participant', 'sus_score', ...SUS.map((_, i) => `sus_q${i + 1}`), ...AI_ITEMS.map((_, i) => `ai_q${i + 1}`), 'most_confusing', 'would_change']);
  for (const [p, s] of Object.entries(d.survey)) rows.push([p, s.sus, ...s.answers, ...s.ai, s.confusing, s.change]);
  return rows.map((r) => r.map(cell).join(',')).join('\r\n');
}
