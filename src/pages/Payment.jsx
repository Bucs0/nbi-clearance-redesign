import { useState } from 'react';
import { useStore, go, makeRef } from '../store.jsx';
import { CHANNELS, CLEARANCE_FEE, BRANCHES, fmtDate } from '../data.js';
import { Fix, Stepper, peso } from '../ui.jsx';
import * as I from '../icons.jsx';

export function deadlineFor(createdAt) {
  const d = new Date(createdAt);
  const dl = new Date(d); dl.setHours(17, 0, 0, 0);
  if (d.getHours() >= 15) dl.setDate(dl.getDate() + 1); // created late: give until 5 PM tomorrow
  return dl.getTime();
}

export default function Payment() {
  const { state, update } = useStore();
  const [pick, setPick] = useState(state.payment?.channelId || null);
  const appt = state.appointment;
  if (!appt) return <div className="narrow card"><h1>Book a branch visit first</h1><p className="muted">Payment comes after you choose your appointment.</p><a className="btn btn-primary" href="#/appointment">Book appointment</a></div>;
  const branch = BRANCHES.find((b) => b.id === appt.branchId);
  const ch = CHANNELS.find((c) => c.id === pick);
  const fee = ch?.fee ?? 25;

  const generate = () => {
    const now = Date.now();
    update({ payment: { channelId: pick, ref: state.payment?.ref || makeRef(), createdAt: now, paid: false } });
    go('/reference');
  };

  return (
    <div className="split">
      <div>
        <div className="page-head">
          <span className="eyebrow">Step 3 of 4</span>
          <h1>Choose how to pay</h1>
          <p className="lead mb0">You'll get a reference number to pay with. Payments are confirmed automatically. <Fix f="F5" h="H6" /></p>
        </div>
        <Stepper steps={['Application', 'Appointment', 'Payment', 'Visit branch']} current={2} />
        <section className="card">
          <h2>Payment channel <Fix f="F20" h="H1·H8" /></h2>
          <p className="muted">Channels under maintenance are shown but can't be selected.</p>
          <div className="channels" role="radiogroup" aria-label="Payment channel">
            {CHANNELS.map((c) => {
              const down = c.status !== 'ok';
              return (
                <button key={c.id} role="radio" aria-checked={pick === c.id} disabled={down} className={`channel${pick === c.id ? ' on' : ''}`} onClick={() => setPick(c.id)}>
                  <span className="row"><b>{c.name}</b>{down && <span className="badge badge-err">Unavailable</span>}</span>
                  <span className="small muted">{c.kind} · {peso(c.fee)} fee</span>
                  <span className="small" style={{ color: down ? 'var(--text-3)' : 'var(--text-2)' }}>{down ? `Under maintenance. ${c.back}.` : c.how}</span>
                  {c.instant && !down && <span className="status ok small"><I.Check /> Confirmed within a minute</span>}
                </button>
              );
            })}
          </div>
        </section>
      </div>
      <aside className="sticky"><div className="card">
        <h2 style={{ fontSize: '1.0625rem' }}>Summary</h2>
        <p className="small"><b>{branch?.name}</b><br />{fmtDate(appt.date, { weekday: 'long', month: 'long', day: 'numeric' })} · {appt.period === 'am' ? 'Morning' : 'Afternoon'}<br /><a href="#/appointment">Change</a></p>
        <table className="fee-table">
          <tbody>
            <tr><td>Clearance fee</td><td>{peso(CLEARANCE_FEE)}</td></tr>
            <tr><td>Channel fee {ch ? `(${ch.name})` : ''}</td><td>{ch ? peso(fee) : '-'}</td></tr>
            <tr className="total"><td>Total</td><td>{ch ? peso(CLEARANCE_FEE + fee) : '-'}</td></tr>
          </tbody>
        </table>
        <p className="small muted mt">Pay by 5:00 PM. Reference numbers issued after 3:00 PM are valid until 5:00 PM the next day.</p>
        <button className="btn btn-primary btn-block" disabled={!pick} onClick={generate}>Get reference number</button>
        {!pick && <p className="small muted mt mb0">Choose a channel to continue.</p>}
      </div></aside>
    </div>
  );
}
