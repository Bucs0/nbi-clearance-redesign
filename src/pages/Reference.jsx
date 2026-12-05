import { useEffect, useState } from 'react';
import { useStore } from '../store.jsx';
import { CHANNELS, CLEARANCE_FEE, BRANCHES, fmtDate } from '../data.js';
import { Fix, Stepper, peso } from '../ui.jsx';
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
  const markPaid = () => { update((s) => ({ payment: { ...s.payment, paid: true, paidAt: Date.now() } })); notify('Payment received ✓'); };

  return (
    <div className="narrow">
      <Stepper steps={['Application', 'Appointment', 'Payment', 'Visit branch']} current={pay.paid ? 3 : 2} />
      <div className="card">
        {pay.paid ? (
          <div className="alert alert-ok"><span>✓</span><span><strong>Payment received: you're all set</strong>Confirmed automatically on {new Date(pay.paidAt).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })}. A copy was sent to your email.</span></div>
        ) : (
          <div className="alert alert-warn"><span>⏳</span><span><strong>Pay within <span className="countdown">{cd.text}</span></strong>Deadline: {new Date(deadline).toLocaleString('en-PH', { weekday: 'short', hour: 'numeric', minute: '2-digit' })}. After that this number expires and you'll need a new one (your appointment is kept for 24 hours). <Fix f="F4" h="H1·H5" /></span></div>
        )}
        <div className="ref-box">
          <div className="small muted">Your reference number</div>
          <div className="ref-code" aria-label={`Reference number ${pay.ref.split('').join(' ')}`}>{pay.ref}</div>
          <div className="small">Pay <b>{peso(total)}</b> via <b>{ch.name}</b></div>
          <div className="actions" style={{ justifyContent: 'center', marginTop: '.8rem' }}>
            <button className="btn btn-secondary btn-sm" onClick={copy}>⧉ Copy</button>
            <button className="btn btn-secondary btn-sm" onClick={() => window.print()}>⤓ Save / print</button>
            <button className="btn btn-secondary btn-sm" onClick={() => notify('Demo: reference number sent by SMS and email')}>✉ Send to my phone &amp; email</button>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>What to do next <Fix f="F5" h="H6" /></h2>
        <ol className="checklist">
          <li><span className={`num ${pay.paid ? 'done' : 'now'}`}>{pay.paid ? '✓' : 1}</span><span style={{ flex: 1 }}><b>Pay {peso(total)} via {ch.name}</b><br /><span className="small muted">{ch.how}</span>
            {!pay.paid && <div className="actions mt">
              {ch.instant ? <button className="btn btn-primary btn-sm" onClick={markPaid}>Pay now with {ch.name} (demo)</button> : <button className="btn btn-secondary btn-sm" onClick={markPaid}>Simulate: paid at the counter (demo)</button>}
            </div>}
          </span></li>
          <li><span className={`num ${pay.paid ? 'done' : ''}`}>{pay.paid ? '✓' : 2}</span><span><b>We confirm your payment automatically</b><br /><span className="small muted">Usually within minutes. You'll get an SMS and email. No need to log in and press "Confirm".</span></span></li>
          <li><span className={`num ${pay.paid ? 'now' : ''}`}>3</span><span><b>Visit {branch.name}</b><br /><span className="small muted">{fmtDate(appt.date, { weekday: 'long', month: 'long', day: 'numeric' })}, {appt.period === 'am' ? '8:00 AM–12:00 NN' : '1:00–5:00 PM'}. Bring your reference number and your {state.profile.idType || 'valid ID'} + one more valid ID.</span></span></li>
        </ol>
      </div>
      <div className="actions between">
        <a className="btn btn-ghost" href="#/payment">Change payment channel</a>
        <a className="btn btn-primary" href="#/dashboard">Go to my dashboard</a>
      </div>
    </div>
  );
}
