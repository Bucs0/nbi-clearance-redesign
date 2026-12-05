import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore, useT, useBusy, go } from '../store.jsx';
import { journeySteps } from './Reference.jsx';
import { BRANCHES, slotsFor, fmtDate } from '../data.js';
import { suggestBranches, branchDistances } from '../ai.js';
import { AIBadge, BackLink, Busy, Confidence, Fix, Stepper } from '../ui.jsx';
import * as I from '../icons.jsx';


export default function Appointment() {
  const { state, update, notify } = useStore();
  const t = useT();
  const PERIOD = { am: t('Morning, 8 AM to 12 NN', 'Umaga, 8 AM hanggang 12 NN'), pm: t('Afternoon, 1 to 5 PM', 'Hapon, 1 hanggang 5 PM') };
  const p = state.profile;
  const [sel, setSel] = useState(state.appointment || { branchId: null, date: null, period: null });
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('near');
  const [ai, setAi] = useState({ status: 'loading' });
  const run = useRef(0);
  const mode = state.demo.aiMode;
  const slotsRef = useRef(null);
  const [busy, runBusy] = useBusy();

  const loadAi = () => {
    const id = ++run.current;
    setAi({ status: 'loading' });
    const slowT = setTimeout(() => run.current === id && setAi((a) => (a.status === 'loading' ? { ...a, slow: true } : a)), 3000);
    suggestBranches(p, mode)
      .then((r) => run.current === id && setAi({ status: 'done', ...r }))
      .catch((e) => run.current === id && setAi({ status: 'error', msg: e.message }))
      .finally(() => clearTimeout(slowT));
  };
  useEffect(() => { loadAi(); return () => { run.current++; }; }, [mode]); // eslint-disable-line

  const list = useMemo(() => {
    const withKm = branchDistances(p);
    const term = q.trim().toLowerCase();
    const f = withKm.filter((b) => !term || (b.name + ' ' + b.address + ' ' + b.city).toLowerCase().includes(term));
    return f.sort((a, b) => (sort === 'near' && a.km != null ? a.km - b.km : a.name.localeCompare(b.name)));
  }, [p, q, sort]);

  const branch = BRANCHES.find((b) => b.id === sel.branchId);
  // Usability test round 1: participants booked farther or later slots without noticing a nearer, earlier one.
  const best = ai.status === 'done' && ai.picks?.[0];
  const selKm = branch ? branchDistances(p).find((b) => b.id === branch.id)?.km : null;
  const betterSlot = best && sel.date && (best.slot.date < sel.date || (best.id !== sel.branchId && selKm != null && best.km + 0.5 < selKm));
  const slots = sel.branchId ? slotsFor(sel.branchId) : [];

  const pickBranch = (id) => { setSel({ branchId: id, date: null, period: null }); setTimeout(() => slotsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); };
  const acceptAi = (pick) => {
    setSel({ branchId: pick.id, date: pick.slot.date, period: pick.slot.period, viaAI: true });
    notify(`${t('Selected', 'Napili')} ${pick.name}, ${fmtDate(pick.slot.date, undefined, state.lang)} ${pick.slot.period.toUpperCase()}`);
  };
  const confirm = () => runBusy(() => {
    update({ appointment: sel });
    go('/payment');
  });

  // Before paying, Back returns to the review step; when rescheduling a paid booking, to the dashboard.
  const back = state.payment
    ? <BackLink href="#/dashboard" label={t('Back to my application', 'Bumalik sa aking aplikasyon')} />
    : <BackLink onClick={() => { update({ applyStep: 4, editReturn: false }); go('/apply'); }} label={t('Back to review', 'Bumalik sa pagsusuri')} />;
  return (
    <div className="split">
      <div>
        {back}
        <div className="page-head">
          <span className="eyebrow">{t('Step 2 of 4', 'Hakbang 2 sa 4')}</span>
          <h1>{t('Book a branch visit', 'Pumili ng branch at oras')}</h1>
          <p className="lead mb0">{t('Choose where and when to have your photo and fingerprints taken.', 'Piliin kung saan at kailan kukunan ng litrato at fingerprint.')}</p>
        </div>
        <Stepper steps={journeySteps(t)} current={1} />

        {ai.status !== 'off' && (
          <section className="ai-panel" aria-live="polite" aria-busy={ai.status === 'loading'} aria-labelledby="ai-sug-h">
            <div className="ai-head">
              <div>
                <h2 id="ai-sug-h">{t('Suggested branches', 'Mga mungkahing branch')} <AIBadge /> <Fix f="F18" h="H7" /></h2>
                <p className="small muted mb0">{t(`Closest to ${p.city || 'your address'}, with the earliest open slots.`, `Pinakamalapit sa ${p.city || 'iyong address'}, na may pinakamaagang bakanteng slot.`)}</p>
              </div>
              {ai.status !== 'loading' && <div className="actions"><button className="btn btn-ai-outline btn-sm" onClick={loadAi}><I.Refresh /> {t('Refresh', 'I-refresh')}</button><button className="btn btn-ghost btn-sm" onClick={() => setAi({ status: 'off' })}>{t('Hide', 'Itago')}</button></div>}
            </div>
            {ai.status === 'loading' && <>
              <div className="mt" style={{ display: 'flex', gap: '.6rem', alignItems: 'center' }}><span className="spinner" aria-hidden="true" /><b>{t('Finding branches near you', 'Hinahanap ang mga branch na malapit sa iyo')}</b></div>
              <div className="skeleton" style={{ height: 48 }} /><div className="skeleton" style={{ height: 48 }} />
              {ai.slow && <div className="alert alert-warn mt mb0"><I.Clock /><span><strong>{t('This is taking longer than usual', 'Mas matagal ito kaysa karaniwan')}</strong>{t('You can choose a branch yourself from the list below.', 'Puwede kang pumili ng branch sa listahan sa ibaba.')}</span></div>}
            </>}
            {ai.status === 'error' && (
              <div className="alert alert-err mt mb0" role="alert"><I.Alert /><span><strong>{t('Suggestions aren\'t available right now', 'Hindi available ngayon ang mga mungkahi')}</strong>{t(`${ai.msg} Search or browse all branches below; booking works the same way.`, 'Hindi tumugon ang serbisyo. Maghanap o tingnan ang lahat ng branch sa ibaba; pareho lang ang pag-book.')}<br /><button className="btn btn-secondary btn-sm" style={{ marginTop: '.5rem' }} onClick={loadAi}>{t('Try again', 'Subukan ulit')}</button></span></div>
            )}
            {ai.status === 'done' && (ai.picks.length === 0 ? (
              <div className="alert alert-warn mt mb0"><I.Alert /><span><strong>{t('We couldn\'t match your address', 'Hindi namin matukoy ang iyong address')}</strong>{t('Search for a branch by city below.', 'Maghanap ng branch ayon sa lungsod sa ibaba.')}</span></div>
            ) : <>
              {!ai.exact && <div className="alert alert-warn mt mb0"><I.Alert /><span><strong>{t('Low confidence', 'Mababang kumpiyansa')}</strong>{t(`Your address was matched only to ${ai.area || 'your province'}, so distances are approximate. Check the branch address before you accept.`, `Sa ${ai.area || 'iyong probinsya'} lang natukoy ang iyong address, kaya tantiya lang ang layo. Suriin ang address ng branch bago tanggapin.`)}</span></div>}
              {ai.picks.map((b, i) => {
                const chosen = sel.branchId === b.id && sel.date === b.slot.date && sel.period === b.slot.period;
                return (
                  <article key={b.id} className="flag">
                    <div className="flag-top">
                      <b>{b.name}{i === 0 && <span className="small muted" style={{ fontWeight: 400 }}> · {t('Best match', 'Pinakaangkop')}</span>}</b>
                      {i === 0 && <Confidence value={ai.confidence} />}
                    </div>
                    <div className="small muted">{b.address}</div>
                    <p className="why mt"><b>{fmtDate(b.slot.date, { weekday: 'long', month: 'short', day: 'numeric' }, state.lang)}, {b.slot.period === 'am' ? t('morning', 'umaga') : t('afternoon', 'hapon')}</b> · {t(`${b.slot.left} slots left`, `${b.slot.left} slot na lang`)} · {t(`about ${b.km.toFixed(1)} km away`, `mga ${b.km.toFixed(1)} km ang layo`)}</p>
                    <div className="actions">
                      {chosen ? <span className="status ok"><I.Check /> {t('Selected', 'Napili')}</span> : <button className={`btn btn-sm ${i === 0 && !sel.date ? 'btn-ai' : 'btn-secondary'}`} onClick={() => acceptAi(b)}>{t('Use this slot', 'Gamitin ang slot na ito')}</button>}
                      <button className="btn btn-ghost btn-sm" onClick={() => pickBranch(b.id)}>{t('Other times at this branch', 'Ibang oras sa branch na ito')}</button>
                    </div>
                  </article>
                );
              })}
            </>)}
            <p className="ai-disclose">{t('Suggestions are generated automatically and only use your home address. If you\'ll be near work or school instead, choose any branch below.', 'Awtomatikong ginawa ang mga mungkahi at address ng bahay mo lang ang ginamit. Kung malapit ka sa trabaho o paaralan sa araw na iyon, pumili ng kahit anong branch sa ibaba.')}</p>
          </section>
        )}
        {ai.status === 'off' && <p className="small"><button className="btn btn-secondary btn-sm" onClick={loadAi}>{t('Show suggested branches', 'Ipakita ang mga mungkahing branch')}</button></p>}

        <section className="card">
          <h2>{t('Choose a branch', 'Pumili ng branch')}</h2>
          <div className="grid-2" style={{ alignItems: 'end' }}>
            <div className="field"><label htmlFor="bq">{t('Search by branch, mall or city', 'Maghanap ayon sa branch, mall o lungsod')}</label><input id="bq" className="input" placeholder={t('For example: Bacoor', 'Halimbawa: Bacoor')} value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <div className="field"><label htmlFor="bs">{t('Sort by', 'Ayusin ayon sa')}</label>
              <select id="bs" className="input" value={sort} onChange={(e) => setSort(e.target.value)}><option value="near">{t('Distance from my address', 'Layo mula sa aking address')}</option><option value="az">{t('Name (A to Z)', 'Pangalan (A hanggang Z)')}</option></select>
            </div>
          </div>
          <div className="branch-list" role="listbox" aria-label={t('Branches', 'Mga branch')}>
            {list.length === 0 && <p className="muted" style={{ padding: '1rem' }}>{t(`No branch matches "${q}". Try a city name.`, `Walang branch na tugma sa "${q}". Subukan ang pangalan ng lungsod.`)}</p>}
            {list.map((b) => (
              <button key={b.id} role="option" aria-selected={sel.branchId === b.id} className={`branch${sel.branchId === b.id ? ' on' : ''}`} onClick={() => pickBranch(b.id)}>
                <span><b>{b.name}</b><small>{b.address}</small></span>
                {sel.branchId === b.id ? <span className="sel"><I.Check /> {t('Selected', 'Napili')}</span> : b.km != null && <span className="km">{b.km.toFixed(1)} km</span>}
              </button>
            ))}
          </div>
        </section>

        <section className="card" ref={slotsRef}>
          <h2>{t('Choose a date and time', 'Pumili ng petsa at oras')} <Fix f="F19" h="H6" /></h2>
          {!branch ? <p className="muted mb0">{t('Choose a branch first to see open times.', 'Pumili muna ng branch para makita ang bakanteng oras.')}</p> : <>
            <p className="muted">{t(`Next 10 open days at ${branch.name}. Morning is 8 AM to 12 NN; afternoon is 1 to 5 PM.`, `Susunod na 10 bukas na araw sa ${branch.name}. Umaga ay 8 AM hanggang 12 NN; hapon ay 1 hanggang 5 PM.`)}</p>
            <div className="days">
              {slots.map((d) => (
                <div key={d.date}>
                  <div className="day-h">{fmtDate(d.date, { weekday: 'long' }, state.lang)}<small>{fmtDate(d.date, { month: 'long', day: 'numeric' }, state.lang)}</small></div>
                  {['am', 'pm'].map((per) => {
                    const left = d[per];
                    const on = sel.date === d.date && sel.period === per;
                    return (
                      <button key={per} className={`slot${on ? ' on' : ''}${left > 0 && left < 15 ? ' few' : ''}`} disabled={left === 0} aria-pressed={on}
                        onClick={() => setSel({ branchId: branch.id, date: d.date, period: per })}>
                        <b>{per === 'am' ? t('Morning', 'Umaga') : t('Afternoon', 'Hapon')}</b>
                        <span className="left">{left === 0 ? t('Fully booked', 'Puno na') : t(`${left} slots left`, `${left} slot na lang`)}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </>}
        </section>
      </div>

      <aside className="sticky">
        <div className="card">
          <h2 style={{ fontSize: '1.0625rem' }}>{t('Your appointment', 'Iyong appointment')}</h2>
          {branch ? <p className="mb0"><b>{branch.name}</b><br /><span className="small muted">{branch.address}</span></p> : <p className="muted small mb0">{t('No branch selected', 'Wala pang napiling branch')}</p>}
          {sel.date && <p className="mt mb0"><b>{fmtDate(sel.date, { weekday: 'long', month: 'long', day: 'numeric' }, state.lang)}</b><br /><span className="small muted">{PERIOD[sel.period]}</span></p>}
          {sel.viaAI && <p className="small mt mb0"><span className="ai-tag">AI</span> {t('Chosen from a suggestion', 'Pinili mula sa mungkahi')}</p>}
          {betterSlot && (
            <div className="alert alert-info mt mb0 small">
              <I.Info />
              <span>
                <strong>{t('A nearer or earlier slot is open', 'May mas malapit o mas maagang slot')} <span className="ai-tag">AI</span></strong>
                {best.name}: {fmtDate(best.slot.date, { weekday: 'short', month: 'short', day: 'numeric' }, state.lang)}, {best.slot.period === 'am' ? t('morning', 'umaga') : t('afternoon', 'hapon')} · {best.km.toFixed(1)} km
                {selKm != null && <> ({t('your choice', 'napili mo')}: {selKm.toFixed(1)} km)</>}
                <br />
                <button className="btn btn-secondary btn-sm" style={{ marginTop: '.5rem' }} onClick={() => acceptAi(best)}>{t('Switch to this slot', 'Lumipat sa slot na ito')}</button>
              </span>
            </div>
          )}
          <hr className="rule" style={{ margin: '1rem 0' }} />
          <p className="small" style={{ color: 'var(--text-2)' }}>{t('Can\'t make it? You can reschedule once for free from your dashboard.', 'Hindi makakarating? Puwede mong ilipat nang isang beses nang libre mula sa iyong dashboard.')} <Fix f="F6" h="H3" /></p>
          <button className="btn btn-primary btn-block" disabled={!sel.date} onClick={confirm} aria-busy={busy || undefined}><Busy on={busy} label={t('Holding your slot…', 'Inirereserba ang slot…')}>{t('Continue to payment', 'Magpatuloy sa pagbabayad')}</Busy></button>
          {!sel.date && <p className="small muted mt mb0">{t('Choose a branch and a time to continue.', 'Pumili ng branch at oras para magpatuloy.')}</p>}
        </div>
      </aside>
    </div>
  );
}
