import { useEffect, useState } from 'react';
import { useStore } from '../store.jsx';
import { CHANNELS, CLEARANCE_FEE, BRANCHES, fmtDate } from '../data.js';
import { Fix, Stepper, peso } from '../ui.jsx';
import * as I from '../icons.jsx';
import { deadlineFor } from './Payment.jsx';

function useCountdown(to) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const ms = Math.max(0, to - now);
  const h = Math.floor(ms / 3.6e6), m = Math.floor((ms % 3.6e6) / 6e4), s = Math.floor((ms % 6e4) / 1000);
  return { ms, text: `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s` };
}

export default function Reference() {
  const { state, update, notify } = useStore();
  const pay = state.payment;
  const appt = state.appointment;
  const deadline = pay ? deadlineFor(pay.createdAt) : Date.now();
  const cd = useCountdown(deadline);
  if (!pay || !appt) return <div className="narrow card"><h1>No reference number yet</h1><a className="btn btn-primary" href="#/payment">Choose a payment channel</a></div>;
  const ch = CHANNELS.find((c) => c.id === pay.channelId);
  const branch = BRANCHES.find((b) => b.id === appt.branchId);
  const total = CLEARANCE_FEE + ch.fee;
  const copy = async () => { try { await navigator.clipboard.writeText(pay.ref); } catch { /* ignore */ } notify('Reference number copied'); };
  const markPaid = () => { update((s) => ({ payment: { ...s.payment, paid: true, paidAt: Date.now() } })); notify('Payment received'); };

  const when = `${fmtDate(appt.date, { weekday: 'long', month: 'long', day: 'numeric' })}, ${appt.period === 'am' ? '8 AM to 12 NN' : '1 to 5 PM'}`;
  return (
    <div className="narrow">
      <div className="page-head">
        <span className="eyebrow">Step {pay.paid ? 4 : 3} of 4</span>
        <h1>{pay.paid ? 'Payment received' : 'Pay with this reference number'}</h1>
      </div>
      <Stepper steps={['Application', 'Appointment', 'Payment', 'Visit branch']} current={pay.paid ? 3 : 2} />

      {pay.paid ? (
        <div className="alert alert-ok"><I.Check /><span><strong>Your payment is confirmed</strong>Received {new Date(pay.paidAt).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })}. A receipt was sent to your email.</span></div>
      ) : (
        <div className="alert alert-warn"><I.Clock /><span><strong>Pay within <span className="countdown">{cd.text}</span></strong>Deadline: {new Date(deadline).toLocaleString('en-PH', { weekday: 'long', hour: 'numeric', minute: '2-digit' })}. After that, this number expires and you'll need a new one. Your appointment is held for 24 hours. <Fix f="F4" h="H1·H5" /></span></div>
      )}

      <section className="ref-box">
        <span className="small muted">Reference number</span>
        <div className="ref-code" aria-label={`Reference number ${pay.ref.split('').join(' ')}`}>{pay.ref}</div>
        <p className="mb0" style={{ color: 'var(--text-2)' }}>{peso(total)} via {ch.name}</p>
        <div className="actions" style={{ marginTop: '1rem' }}>
          <button className="btn btn-secondary btn-sm" onClick={copy}><I.Copy /> Copy</button>
          <button className="btn btn-secondary btn-sm" onClick={() => window.print()}><I.Printer /> Print or save</button>
          <button className="btn btn-secondary btn-sm" onClick={() => notify('Demo: sent to your mobile and email')}><I.Mail /> Send to my phone and email</button>
        </div>
      </section>

      <section className="section" style={{ marginTop: '2rem' }}>
        <h2>What happens next <Fix f="F5" h="H6" /></h2>
        <ol className="checklist">
          <li><span className={`num ${pay.paid ? 'done' : 'now'}`}>{pay.paid ? <I.Check /> : 1}</span><span style={{ flex: 1 }}><b>Pay {peso(total)} via {ch.name}</b><br /><span className="small muted">{ch.how}</span>
            {!pay.paid && <div className="actions mt">
              {ch.instant ? <button className="btn btn-primary btn-sm" onClick={markPaid}>Pay with {ch.name} (demo)</button> : <button className="btn btn-secondary btn-sm" onClick={markPaid}>Simulate counter payment (demo)</button>}
            </div>}
          </span></li>
          <li><span className={`num ${pay.paid ? 'done' : ''}`}>{pay.paid ? <I.Check /> : 2}</span><span><b>Your payment is confirmed automatically</b><br /><span className="small muted">Usually within a few minutes, by SMS and email. You don't need to sign in and confirm it.</span></span></li>
          <li><span className={`num ${pay.paid ? 'now' : ''}`}>3</span><span><b>Visit {branch.name}</b><br /><span className="small muted">{when}. Bring this reference number, your {state.profile.idType || 'valid ID'}, and one more valid ID.</span></span></li>
        </ol>
      </section>
      <div className="actions between mt">
        {!pay.paid ? <a className="btn btn-ghost" href="#/payment">Change payment channel</a> : <span />}
        <a className="btn btn-primary" href="#/dashboard">Go to my application</a>
      </div>
    </div>
  );
}
