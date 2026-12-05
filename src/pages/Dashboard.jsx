import { useStore, useT, go } from '../store.jsx';
import { BRANCHES, CHANNELS, fmtDate } from '../data.js';
import { stepNames } from './Apply.jsx';
import { BackLink, Fix } from '../ui.jsx';
import * as I from '../icons.jsx';

export default function Dashboard() {
  const { state, update, notify } = useStore();
  const t = useT();
  const STEPS = stepNames(t);
  const { profile: p, submitted, appointment: appt, payment: pay } = state;
  const branch = appt && BRANCHES.find((b) => b.id === appt.branchId);
  const started = Object.entries(p).some(([k, v]) => k !== 'citizenship' && k !== 'mobile' && v && v !== false);

  const items = [
    { t: t('Account created', 'Nagawa na ang account'), d: `${t('Verified mobile', 'Na-verify na mobile')} ${state.account?.mobile?.slice(0, 4)}•••${state.account?.mobile?.slice(-4)}`, s: 'done' },
    {
      t: t('Application details', 'Detalye ng aplikasyon'), s: submitted ? 'done' : 'now',
      d: submitted ? t('Submitted. You can still edit until you pay.', 'Naisumite na. Puwede mo pa itong baguhin hanggang magbayad ka.') : started ? t(`In progress: step ${(state.applyStep ?? 0) + 1} of 5 (${STEPS[state.applyStep ?? 0]}). Saved automatically.`, `Ginagawa pa: hakbang ${(state.applyStep ?? 0) + 1} sa 5 (${STEPS[state.applyStep ?? 0]}). Awtomatikong naka-save.`) : t('About 10 minutes. Keep your ID nearby.', 'Mga 10 minuto. Ihanda ang iyong ID.'),
      a: submitted ? (!pay?.paid && [t('Edit details', 'Baguhin'), () => { update({ applyStep: 4 }); go('/apply'); }]) : [started ? t('Continue', 'Ituloy') : t('Start', 'Simulan'), () => go('/apply')],
    },
    {
      t: t('Branch appointment', 'Appointment sa branch'), s: appt ? 'done' : submitted ? 'now' : 'todo',
      d: appt ? `${branch?.name} · ${fmtDate(appt.date, { weekday: 'short', month: 'short', day: 'numeric' })}, ${appt.period === 'am' ? t('morning', 'umaga') : t('afternoon', 'hapon')}` : t('Choose the branch and time that suits you.', 'Piliin ang branch at oras na bagay sa iyo.'),
      a: appt ? [t('Reschedule', 'Ilipat ang petsa'), () => go('/appointment')] : submitted && [t('Book now', 'Mag-book na'), () => go('/appointment')],
    },
    {
      t: t('Payment', 'Bayad'), s: pay?.paid ? 'done' : appt ? 'now' : 'todo',
      d: pay?.paid ? `${t('Paid via', 'Binayaran sa')} ${CHANNELS.find((c) => c.id === pay.channelId)?.name}. Ref ${pay.ref}` : pay ? `${t('Reference', 'Reference')} ${pay.ref}: ${t('waiting for payment', 'hinihintay ang bayad')}` : t('GCash, Maya, card, 7-Eleven, banks & more', 'GCash, Maya, card, 7-Eleven, bangko at iba pa'),
      a: pay ? [t('View reference', 'Tingnan ang reference'), () => go('/reference')] : appt && [t('Pay now', 'Magbayad na'), () => go('/payment')],
    },
    { t: t('Visit branch & get clearance', 'Pumunta sa branch at kunin ang clearance'), s: pay?.paid ? 'now' : 'todo', d: pay?.paid ? t('Bring your reference number and 2 valid IDs. Biometrics take about 15 minutes.', 'Dalhin ang reference number at 2 valid ID. Mga 15 minuto ang biometrics.') : t('Last step: photo, fingerprints and release.', 'Huling hakbang: litrato, fingerprint at pagkuha ng clearance.') },
  ];

  const nextStep = items.find((x) => x.s === 'now');
  return (
    <div className="narrow">
      <BackLink href="#/" label={t('Back to home', 'Bumalik sa home')} />
      <div className="page-head">
        <span className="eyebrow">{t('Signed in as', 'Naka-sign in bilang')} {state.account?.email}</span>
        <h1>{t('Your application', 'Ang iyong aplikasyon')}</h1>
        <p className="lead mb0">{nextStep ? <>{t('Next:', 'Susunod:')} <b style={{ color: 'var(--text)' }}>{nextStep.t.toLowerCase()}</b>.</> : t('All steps are complete.', 'Tapos na ang lahat ng hakbang.')} <Fix f="F17" h="H1" /></p>
      </div>
      <div className="card">
        <ol className="timeline">
          {items.map((it, i) => (
            <li key={it.t} className={it.s} aria-current={it.s === 'now' ? 'step' : undefined}>
              <span className={`num ${it.s === 'done' ? 'done' : it.s === 'now' ? 'now' : ''}`}>{it.s === 'done' ? <I.Check /> : i + 1}</span>
              <span>
                <span className="t">{it.t}</span>
                <span className="d">{it.d}</span>
              </span>
              {it.a ? <button className={`btn btn-sm ${it.s === 'now' ? 'btn-primary' : 'btn-secondary'}`} onClick={it.a[1]}>{it.a[0]}</button> : <span />}
            </li>
          ))}
        </ol>
      </div>
      <div className="actions between mt">
        <span className="small muted">{t('Questions? Call 0917 000 0000 (demo), 6 AM to 6 PM', 'May tanong? Tumawag sa 0917 000 0000 (demo), 6 AM hanggang 6 PM')}</span>
        <button className="btn btn-ghost btn-sm" onClick={() => { update({ account: null }); notify(t('Signed out. Your progress is saved', 'Naka-sign out na. Naka-save ang iyong progreso')); go('/'); }}>{t('Sign out', 'Mag-sign out')}</button>
      </div>
    </div>
  );
}
