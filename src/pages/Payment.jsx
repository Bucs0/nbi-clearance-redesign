import { useState } from 'react';
import { useStore, useT, useBusy, go, makeRef } from '../store.jsx';
import { CHANNELS, CLEARANCE_FEE, BRANCHES, fmtDate } from '../data.js';
import { BackLink, Busy, Fix, Stepper, peso } from '../ui.jsx';
import * as I from '../icons.jsx';
import { journeySteps } from './Reference.jsx';

export function deadlineFor(createdAt) {
  const d = new Date(createdAt);
  const dl = new Date(d); dl.setHours(17, 0, 0, 0);
  if (d.getHours() >= 15) dl.setDate(dl.getDate() + 1); // created late: give until 5 PM tomorrow
  return dl.getTime();
}

export default function Payment() {
  const { state, update } = useStore();
  const t = useT();
  const fil = state.lang === 'fil';
  const [pick, setPick] = useState(state.payment?.channelId || null);
  const [busy, run] = useBusy(900);
  const appt = state.appointment;
  if (!appt) return <div className="narrow card"><h1>{t('Book a branch visit first', 'Pumili muna ng branch at oras')}</h1><p className="muted">{t('Payment comes after you choose your appointment.', 'Magbabayad ka pagkatapos pumili ng appointment.')}</p><a className="btn btn-primary" href="#/appointment">{t('Book appointment', 'Mag-book ng appointment')}</a></div>;
  const branch = BRANCHES.find((b) => b.id === appt.branchId);
  const ch = CHANNELS.find((c) => c.id === pick);
  const fee = ch?.fee ?? 25;

  const generate = () => run(() => {
    update({ payment: { channelId: pick, ref: state.payment?.ref || makeRef(), createdAt: Date.now(), paid: false } });
    go('/reference');
  });

  return (
    <div className="split">
      <div>
        <BackLink href="#/appointment" label={t('Back to appointment', 'Bumalik sa appointment')} />
        <div className="page-head">
          <span className="eyebrow">{t('Step 3 of 4', 'Hakbang 3 sa 4')}</span>
          <h1>{t('Choose how to pay', 'Pumili kung paano magbabayad')}</h1>
          <p className="lead mb0">{t('You\'ll get a reference number to pay with. Payments are confirmed automatically.', 'Makakatanggap ka ng reference number para magbayad. Awtomatikong nakukumpirma ang bayad.')} <Fix f="F5" h="H6" /></p>
        </div>
        <Stepper steps={journeySteps(t)} current={2} />
        <section className="card">
          <h2>{t('Payment channel', 'Paraan ng pagbabayad')} <Fix f="F20" h="H1·H8" /></h2>
          <p className="muted">{t('Channels under maintenance are shown but can\'t be selected.', 'Ipinapakita ang mga naka-maintenance pero hindi mapipili.')}</p>
          <div className="channels" role="radiogroup" aria-label={t('Payment channel', 'Paraan ng pagbabayad')}>
            {CHANNELS.map((c) => {
              const down = c.status !== 'ok';
              return (
                <button key={c.id} role="radio" aria-checked={pick === c.id} disabled={down} className={`channel${pick === c.id ? ' on' : ''}`} onClick={() => setPick(c.id)}>
                  <span className="row"><b>{c.name}</b>{down && <span className="badge badge-err">{t('Unavailable', 'Hindi available')}</span>}</span>
                  <span className="small muted">{fil ? c.kindFil : c.kind} · {peso(c.fee)} {t('fee', 'bayad')}</span>
                  <span className="small" style={{ color: down ? 'var(--text-3)' : 'var(--text-2)' }}>{down ? `${t('Under maintenance.', 'Naka-maintenance.')} ${fil ? c.backFil : c.back}.` : fil ? c.howFil : c.how}</span>
                  {c.instant && !down && <span className="status ok small"><I.Check /> {t('Confirmed within a minute', 'Kumpirmado sa loob ng isang minuto')}</span>}
                </button>
              );
            })}
          </div>
        </section>
      </div>
      <aside className="sticky"><div className="card">
        <h2 style={{ fontSize: '1.0625rem' }}>{t('Summary', 'Buod')}</h2>
        <p className="small"><b>{branch?.name}</b><br />{fmtDate(appt.date, { weekday: 'long', month: 'long', day: 'numeric' }, state.lang)} · {appt.period === 'am' ? t('Morning', 'Umaga') : t('Afternoon', 'Hapon')}<br /><a href="#/appointment">{t('Change', 'Palitan')}</a></p>
        <table className="fee-table">
          <tbody>
            <tr><td>{t('Clearance fee', 'Bayad sa clearance')}</td><td>{peso(CLEARANCE_FEE)}</td></tr>
            <tr><td>{t('Channel fee', 'Bayad sa channel')} {ch ? `(${ch.name})` : ''}</td><td>{ch ? peso(fee) : '-'}</td></tr>
            <tr className="total"><td>{t('Total', 'Kabuuan')}</td><td>{ch ? peso(CLEARANCE_FEE + fee) : '-'}</td></tr>
          </tbody>
        </table>
        <p className="small muted mt">{t('Pay by 5:00 PM. Reference numbers issued after 3:00 PM are valid until 5:00 PM the next day.', 'Magbayad bago mag-5:00 PM. Ang reference number na inilabas pagkalipas ng 3:00 PM ay valid hanggang 5:00 PM kinabukasan.')}</p>
        <button className="btn btn-primary btn-block" disabled={!pick} onClick={generate} aria-busy={busy || undefined}><Busy on={busy} label={t('Generating your number…', 'Ginagawa ang iyong numero…')}>{t('Get reference number', 'Kunin ang reference number')}</Busy></button>
        {!pick && <p className="small muted mt mb0">{t('Choose a channel to continue.', 'Pumili ng channel para magpatuloy.')}</p>}
      </div></aside>
    </div>
  );
}
