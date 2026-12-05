import { useStore, go } from '../store.jsx';
import { BRANCHES, CHANNELS, fmtDate } from '../data.js';
import { STEPS } from './Apply.jsx';
import { Fix } from '../ui.jsx';

export default function Dashboard() {
  const { state, update, notify } = useStore();
  const { profile: p, submitted, appointment: appt, payment: pay } = state;
  const branch = appt && BRANCHES.find((b) => b.id === appt.branchId);
  const name = [p.firstName].filter(Boolean).join(' ') || state.account?.email?.split('@')[0];
  const started = Object.entries(p).some(([k, v]) => k !== 'citizenship' && k !== 'mobile' && v && v !== false);

  const items = [
    { t: 'Account created', d: `Verified mobile ${state.account?.mobile?.slice(0, 4)}•••${state.account?.mobile?.slice(-4)}`, s: 'done' },
    {
      t: 'Application details', s: submitted ? 'done' : 'now',
      d: submitted ? 'Submitted. You can still edit until you pay.' : started ? `In progress: step ${(state.applyStep ?? 0) + 1} of 5 (${STEPS[state.applyStep ?? 0]}). Saved automatically.` : 'About 10 minutes. Keep your ID nearby.',
      a: submitted ? (!pay?.paid && ['Edit details', () => { update({ applyStep: 4 }); go('/apply'); }]) : [started ? 'Continue' : 'Start', () => go('/apply')],
    },
    {
      t: 'Branch appointment', s: appt ? 'done' : submitted ? 'now' : 'todo',
      d: appt ? `${branch?.name} · ${fmtDate(appt.date, { weekday: 'short', month: 'short', day: 'numeric' })}, ${appt.period === 'am' ? 'morning' : 'afternoon'}` : 'Choose the branch and time that suits you.',
      a: appt ? ['Reschedule', () => go('/appointment')] : submitted && ['Book now', () => go('/appointment')],
    },
    {
      t: 'Payment', s: pay?.paid ? 'done' : appt ? 'now' : 'todo',
      d: pay?.paid ? `Paid via ${CHANNELS.find((c) => c.id === pay.channelId)?.name}. Ref ${pay.ref}` : pay ? `Reference ${pay.ref}: waiting for payment` : 'GCash, Maya, card, 7-Eleven, banks & more',
      a: pay ? ['View reference', () => go('/reference')] : appt && ['Pay now', () => go('/payment')],
    },
    { t: 'Visit branch & get clearance', s: pay?.paid ? 'now' : 'todo', d: pay?.paid ? 'Bring your reference number and 2 valid IDs. Biometrics take about 15 minutes.' : 'Last step: photo, fingerprints and release.' },
  ];

  return (
    <div className="narrow">
      <h1>Hi{name ? `, ${name}` : ''} 👋</h1>
      <p className="muted">Here's where your clearance application stands. <Fix f="F17" h="H1" /></p>
      <div className="card">
        <ol className="timeline">
          {items.map((it, i) => (
            <li key={it.t}>
              <span className={`num ${it.s === 'done' ? 'done' : it.s === 'now' ? 'now' : ''}`}>{it.s === 'done' ? '✓' : i + 1}</span>
              <span>
                <b>{it.t}</b> {it.s === 'now' && <span className="badge badge-warn">Next step</span>}
                <br /><span className="small muted">{it.d}</span>
              </span>
              {it.a ? <button className={`btn btn-sm ${it.s === 'now' ? 'btn-primary' : 'btn-secondary'}`} onClick={it.a[1]}>{it.a[0]}</button> : <span />}
            </li>
          ))}
        </ol>
      </div>
      <div className="actions between mt">
        <span className="small muted">Questions? Hotline 0917-000-0000 (demo) · 6 AM–6 PM</span>
        <button className="btn btn-ghost btn-sm" onClick={() => { update({ account: null }); notify('Signed out. Your progress is saved'); go('/'); }}>Sign out</button>
      </div>
    </div>
  );
}
