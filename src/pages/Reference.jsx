import { useEffect, useState } from 'react';
import { useStore, useT, useBusy } from '../store.jsx';
import { CHANNELS, CLEARANCE_FEE, BRANCHES, fmtDate } from '../data.js';
import { BackLink, Busy, Fix, Stepper, peso } from '../ui.jsx';
import * as I from '../icons.jsx';
import { deadlineFor } from './Payment.jsx';

function useCountdown(to) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const ms = Math.max(0, to - now);
  const h = Math.floor(ms / 3.6e6), m = Math.floor((ms % 3.6e6) / 6e4), s = Math.floor((ms % 6e4) / 1000);
  return { ms, text: `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s` };
}

export const journeySteps = (t) => [t('Application', 'Aplikasyon'), t('Appointment', 'Appointment'), t('Payment', 'Bayad'), t('Visit branch', 'Pumunta sa branch')];

export default function Reference() {
  const { state, update, notify } = useStore();
  const t = useT();
  const fil = state.lang === 'fil';
  const loc = fil ? 'fil-PH' : 'en-PH';
  const pay = state.payment;
  const appt = state.appointment;
  const deadline = pay ? deadlineFor(pay.createdAt) : Date.now();
  const cd = useCountdown(deadline);
  const [busy, run] = useBusy(1200);
  if (!pay || !appt) return <div className="narrow card"><h1>{t('No reference number yet', 'Wala pang reference number')}</h1><a className="btn btn-primary" href="#/payment">{t('Choose a payment channel', 'Pumili ng paraan ng pagbabayad')}</a></div>;
  const ch = CHANNELS.find((c) => c.id === pay.channelId);
  const branch = BRANCHES.find((b) => b.id === appt.branchId);
  const total = CLEARANCE_FEE + ch.fee;
  const copy = async () => { try { await navigator.clipboard.writeText(pay.ref); } catch { /* ignore */ } notify(t('Reference number copied', 'Nakopya ang reference number')); };
  const markPaid = () => run(() => { update((s) => ({ payment: { ...s.payment, paid: true, paidAt: Date.now() } })); notify(t('Payment received', 'Natanggap ang bayad')); });

  const when = `${fmtDate(appt.date, { weekday: 'long', month: 'long', day: 'numeric' }, state.lang)}, ${appt.period === 'am' ? t('8 AM to 12 NN', '8 AM hanggang 12 NN') : t('1 to 5 PM', '1 hanggang 5 PM')}`;
  const waiting = t('Waiting for confirmation…', 'Hinihintay ang kumpirmasyon…');
  return (
    <div className="narrow">
      {pay.paid
        ? <BackLink href="#/dashboard" label={t('Back to my application', 'Bumalik sa aking aplikasyon')} />
        : <BackLink href="#/payment" label={t('Back to payment', 'Bumalik sa pagbabayad')} />}
      <div className="page-head">
        <span className="eyebrow">{t(`Step ${pay.paid ? 4 : 3} of 4`, `Hakbang ${pay.paid ? 4 : 3} sa 4`)}</span>
        <h1>{pay.paid ? t('Payment received', 'Natanggap ang bayad') : t('Pay with this reference number', 'Magbayad gamit ang reference number na ito')}</h1>
      </div>
      <Stepper steps={journeySteps(t)} current={pay.paid ? 3 : 2} />

      {pay.paid ? (
        <div className="alert alert-ok"><I.Check /><span><strong>{t('Your payment is confirmed', 'Kumpirmado na ang iyong bayad')}</strong>{t('Received', 'Natanggap noong')} {new Date(pay.paidAt).toLocaleString(loc, { dateStyle: 'medium', timeStyle: 'short' })}. {t('A receipt was sent to your email.', 'Ipinadala ang resibo sa iyong email.')}</span></div>
      ) : (
        <div className="alert alert-warn"><I.Clock /><span><strong>{t('Pay within', 'Magbayad sa loob ng')} <span className="countdown">{cd.text}</span></strong>{t('Deadline', 'Huling araw')}: {new Date(deadline).toLocaleString(loc, { weekday: 'long', hour: 'numeric', minute: '2-digit' })}. {t('After that, this number expires and you\'ll need a new one. Your appointment is held for 24 hours.', 'Pagkatapos nito, mag-e-expire ang numerong ito at kailangan mo ng bago. Nakareserba ang iyong appointment nang 24 oras.')} <Fix f="F4" h="H1·H5" /></span></div>
      )}

      <section className="ref-box">
        <span className="small muted">Reference number</span>
        <div className="ref-code" aria-label={`Reference number ${pay.ref.split('').join(' ')}`}>{pay.ref}</div>
        <p className="mb0" style={{ color: 'var(--text-2)' }}>{peso(total)} {t('via', 'sa')} {ch.name}</p>
        <div className="actions" style={{ marginTop: '1rem' }}>
          <button className="btn btn-secondary btn-sm" onClick={copy}><I.Copy /> {t('Copy', 'Kopyahin')}</button>
          <button className="btn btn-secondary btn-sm" onClick={() => window.print()}><I.Printer /> {t('Print or save', 'I-print o i-save')}</button>
          <button className="btn btn-secondary btn-sm" onClick={() => notify(t('Demo: sent to your mobile and email', 'Demo: ipinadala sa iyong mobile at email'))}><I.Mail /> {t('Send to my phone and email', 'Ipadala sa phone at email ko')}</button>
        </div>
      </section>

      <section className="section" style={{ marginTop: '2rem' }}>
        <h2>{t('What happens next', 'Ano ang susunod')} <Fix f="F5" h="H6" /></h2>
        <ol className="checklist">
          <li><span className={`num ${pay.paid ? 'done' : 'now'}`}>{pay.paid ? <I.Check /> : 1}</span><span style={{ flex: 1 }}><b>{t(`Pay ${peso(total)} via ${ch.name}`, `Magbayad ng ${peso(total)} sa ${ch.name}`)}</b><br /><span className="small muted">{fil ? ch.howFil : ch.how}</span>
            {!pay.paid && <div className="actions mt">
              {ch.instant
                ? <button className="btn btn-primary btn-sm" onClick={markPaid} aria-busy={busy || undefined}><Busy on={busy} label={waiting}>{t(`Pay with ${ch.name} (demo)`, `Magbayad gamit ang ${ch.name} (demo)`)}</Busy></button>
                : <button className="btn btn-secondary btn-sm" onClick={markPaid} aria-busy={busy || undefined}><Busy on={busy} label={waiting}>{t('Simulate counter payment (demo)', 'Kunwaring magbayad sa counter (demo)')}</Busy></button>}
            </div>}
          </span></li>
          <li><span className={`num ${pay.paid ? 'done' : ''}`}>{pay.paid ? <I.Check /> : 2}</span><span><b>{t('Your payment is confirmed automatically', 'Awtomatikong makukumpirma ang iyong bayad')}</b><br /><span className="small muted">{t('Usually within a few minutes, by SMS and email. You don\'t need to sign in and confirm it.', 'Kadalasan sa loob ng ilang minuto, sa SMS at email. Hindi mo na kailangang mag-sign in para kumpirmahin ito.')}</span></span></li>
          <li><span className={`num ${pay.paid ? 'now' : ''}`}>3</span><span><b>{t(`Visit ${branch.name}`, `Pumunta sa ${branch.name}`)}</b><br /><span className="small muted">{when}. {t(`Bring this reference number, your ${state.profile.idType || 'valid ID'}, and one more valid ID.`, `Dalhin ang reference number na ito, ang iyong ${state.profile.idType || 'valid ID'}, at isa pang valid ID.`)}</span></span></li>
        </ol>
      </section>
      <Rating />
      <div className="actions between mt">
        {!pay.paid ? <a className="btn btn-ghost" href="#/payment">{t('Change payment channel', 'Palitan ang paraan ng pagbabayad')}</a> : <span />}
        <a className="btn btn-primary" href="#/dashboard">{t('Go to my application', 'Pumunta sa aking aplikasyon')}</a>
      </div>
    </div>
  );
}

// One-question satisfaction rating at the end of the online part (plus an optional comment).
function Rating() {
  const { state, update, notify } = useStore();
  const t = useT();
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState('');
  const scale = [t('Very difficult', 'Napakahirap'), t('Difficult', 'Mahirap'), t('Okay', 'Ayos lang'), t('Easy', 'Madali'), t('Very easy', 'Napakadali')];
  if (state.rating?.at) {
    return (
      <section className="card rating">
        <h2>{t('Thanks for your feedback', 'Salamat sa iyong feedback')}</h2>
        <p className="muted mb0">{t('You rated applying online as', 'Ang rating mo sa pag-apply online:')} <b style={{ color: 'var(--text)' }}>{scale[state.rating.score - 1].toLowerCase()}</b>. {t('Feedback is read every week to improve this site.', 'Binabasa ang feedback linggo-linggo para mapabuti ang site.')}</p>
      </section>
    );
  }
  const send = (e) => {
    e.preventDefault();
    update({ rating: { score, comment: comment.trim(), at: Date.now() } });
    notify(t('Thank you. Your feedback was sent', 'Salamat. Naipadala ang iyong feedback'));
  };
  return (
    <form className="card rating" onSubmit={send}>
      <fieldset>
        <legend className="h2">{t('How easy was it to apply online?', 'Gaano kadali ang pag-apply online?')}</legend>
        <p className="small muted">{t('Optional. One tap is enough.', 'Opsyonal. Sapat na ang isang pindot.')}</p>
        <div className="scale">
          {scale.map((label, i) => (
            <label key={i} className={score === i + 1 ? 'on' : ''}>
              <input type="radio" name="rating" value={i + 1} checked={score === i + 1} onChange={() => setScore(i + 1)} />
              <b>{i + 1}</b>
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {score > 0 && (
        <div className="field">
          <label htmlFor="rating-comment">{score <= 3 ? t('What made it hard?', 'Ano ang nagpahirap?') : t('What worked well?', 'Ano ang nagustuhan mo?')} <span className="opt">{t('(optional)', '(opsyonal)')}</span></label>
          <textarea id="rating-comment" className="input" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} />
        </div>
      )}
      <button className="btn btn-secondary" type="submit" disabled={!score}>{t('Send feedback', 'Ipadala ang feedback')}</button>
    </form>
  );
}
