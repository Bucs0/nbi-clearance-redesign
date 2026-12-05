import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore, go } from '../store.jsx';
import { BRANCHES, slotsFor, fmtDate } from '../data.js';
import { suggestBranches, branchDistances } from '../ai.js';
import { AIBadge, Confidence, Fix, Stepper } from '../ui.jsx';
import * as I from '../icons.jsx';

const PERIOD = { am: 'Morning, 8 AM to 12 NN', pm: 'Afternoon, 1 to 5 PM' };

export default function Appointment() {
  const { state, update, notify } = useStore();
  const p = state.profile;
  const [sel, setSel] = useState(state.appointment || { branchId: null, date: null, period: null });
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('near');
  const [ai, setAi] = useState({ status: 'loading' });
  const run = useRef(0);
  const mode = state.demo.aiMode;
  const slotsRef = useRef(null);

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
    const t = q.trim().toLowerCase();
    const f = withKm.filter((b) => !t || (b.name + ' ' + b.address + ' ' + b.city).toLowerCase().includes(t));
    return f.sort((a, b) => (sort === 'near' && a.km != null ? a.km - b.km : a.name.localeCompare(b.name)));
  }, [p, q, sort]);

  const branch = BRANCHES.find((b) => b.id === sel.branchId);
  const slots = sel.branchId ? slotsFor(sel.branchId) : [];

  const pickBranch = (id) => { setSel({ branchId: id, date: null, period: null }); setTimeout(() => slotsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); };
  const acceptAi = (pick) => {
    setSel({ branchId: pick.id, date: pick.slot.date, period: pick.slot.period, viaAI: true });
    notify(`Selected ${pick.name}, ${fmtDate(pick.slot.date)} ${pick.slot.period.toUpperCase()}`);
  };
  const confirm = () => {
    update({ appointment: sel });
    go('/payment');
  };

  return (
    <div className="split">
      <div>
        <div className="page-head">
          <span className="eyebrow">Step 2 of 4</span>
          <h1>Book a branch visit</h1>
          <p className="lead mb0">Choose where and when to have your photo and fingerprints taken.</p>
        </div>
        <Stepper steps={['Application', 'Appointment', 'Payment', 'Visit branch']} current={1} />

        {ai.status !== 'off' && (
          <section className="ai-panel" aria-live="polite" aria-busy={ai.status === 'loading'} aria-labelledby="ai-sug-h">
            <div className="ai-head">
              <div>
                <h2 id="ai-sug-h">Suggested branches <AIBadge /> <Fix f="F18" h="H7" /></h2>
                <p className="small muted mb0">Closest to {p.city || 'your address'}, with the earliest open slots.</p>
              </div>
              {ai.status !== 'loading' && <div className="actions"><button className="btn btn-ai-outline btn-sm" onClick={loadAi}><I.Refresh /> Refresh</button><button className="btn btn-ghost btn-sm" onClick={() => setAi({ status: 'off' })}>Hide</button></div>}
            </div>
            {ai.status === 'loading' && <>
              <div className="mt" style={{ display: 'flex', gap: '.6rem', alignItems: 'center' }}><span className="spinner" aria-hidden="true" /><b>Finding branches near you</b></div>
              <div className="skeleton" style={{ height: 48 }} /><div className="skeleton" style={{ height: 48 }} />
              {ai.slow && <div className="alert alert-warn mt mb0"><I.Clock /><span><strong>This is taking longer than usual</strong>You can choose a branch yourself from the list below.</span></div>}
            </>}
            {ai.status === 'error' && (
              <div className="alert alert-err mt mb0" role="alert"><I.Alert /><span><strong>Suggestions aren't available right now</strong>{ai.msg} Search or browse all branches below; booking works the same way.<br /><button className="btn btn-secondary btn-sm" style={{ marginTop: '.5rem' }} onClick={loadAi}>Try again</button></span></div>
            )}
            {ai.status === 'done' && (ai.picks.length === 0 ? (
              <div className="alert alert-warn mt mb0"><I.Alert /><span><strong>We couldn't match your address</strong>Search for a branch by city below.</span></div>
            ) : <>
              {!ai.exact && <div className="alert alert-warn mt mb0"><I.Alert /><span><strong>Low confidence</strong>Your address was matched only to {ai.area || 'your province'}, so distances are approximate. Check the branch address before you accept.</span></div>}
              {ai.picks.map((b, i) => {
                const chosen = sel.branchId === b.id && sel.date === b.slot.date && sel.period === b.slot.period;
                return (
                  <article key={b.id} className="flag">
                    <div className="flag-top">
                      <b>{b.name}{i === 0 && <span className="small muted" style={{ fontWeight: 400 }}> · Best match</span>}</b>
                      {i === 0 && <Confidence value={ai.confidence} />}
                    </div>
                    <div className="small muted">{b.address}</div>
                    <p className="why mt"><b>{fmtDate(b.slot.date, { weekday: 'long', month: 'short', day: 'numeric' })}, {b.slot.period === 'am' ? 'morning' : 'afternoon'}</b> · {b.slot.left} slots left · about {b.km.toFixed(1)} km away</p>
                    <div className="actions">
                      {chosen ? <span className="status ok"><I.Check /> Selected</span> : <button className={`btn btn-sm ${i === 0 ? 'btn-ai' : 'btn-secondary'}`} onClick={() => acceptAi(b)}>Use this slot</button>}
                      <button className="btn btn-ghost btn-sm" onClick={() => pickBranch(b.id)}>Other times at this branch</button>
                    </div>
                  </article>
                );
              })}
            </>)}
            <p className="ai-disclose">Suggestions are generated automatically and only use your home address. If you'll be near work or school instead, choose any branch below.</p>
          </section>
        )}
        {ai.status === 'off' && <p className="small"><button className="btn btn-secondary btn-sm" onClick={loadAi}>Show suggested branches</button></p>}

        <section className="card">
          <h2>Choose a branch</h2>
          <div className="grid-2" style={{ alignItems: 'end' }}>
            <div className="field"><label htmlFor="bq">Search by branch, mall or city</label><input id="bq" className="input" placeholder="For example: Bacoor" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <div className="field"><label htmlFor="bs">Sort by</label>
              <select id="bs" className="input" value={sort} onChange={(e) => setSort(e.target.value)}><option value="near">Distance from my address</option><option value="az">Name (A to Z)</option></select>
            </div>
          </div>
          <div className="branch-list" role="listbox" aria-label="Branches">
            {list.length === 0 && <p className="muted" style={{ padding: '1rem' }}>No branch matches "{q}". Try a city name.</p>}
            {list.map((b) => (
              <button key={b.id} role="option" aria-selected={sel.branchId === b.id} className={`branch${sel.branchId === b.id ? ' on' : ''}`} onClick={() => pickBranch(b.id)}>
                <span><b>{b.name}</b><small>{b.address}</small></span>
                {sel.branchId === b.id ? <span className="sel"><I.Check /> Selected</span> : b.km != null && <span className="km">{b.km.toFixed(1)} km</span>}
              </button>
            ))}
          </div>
        </section>

        <section className="card" ref={slotsRef}>
          <h2>Choose a date and time <Fix f="F19" h="H6" /></h2>
          {!branch ? <p className="muted mb0">Choose a branch first to see open times.</p> : <>
            <p className="muted">Next 10 open days at {branch.name}. Morning is 8 AM to 12 NN; afternoon is 1 to 5 PM.</p>
            <div className="days">
              {slots.map((d) => (
                <div key={d.date}>
                  <div className="day-h">{fmtDate(d.date, { weekday: 'long' })}<small>{fmtDate(d.date, { month: 'long', day: 'numeric' })}</small></div>
                  {['am', 'pm'].map((per) => {
                    const left = d[per];
                    const on = sel.date === d.date && sel.period === per;
                    return (
                      <button key={per} className={`slot${on ? ' on' : ''}${left > 0 && left < 15 ? ' few' : ''}`} disabled={left === 0} aria-pressed={on}
                        onClick={() => setSel({ branchId: branch.id, date: d.date, period: per })}>
                        <b>{per === 'am' ? 'Morning' : 'Afternoon'}</b>
                        <span className="left">{left === 0 ? 'Fully booked' : `${left} slots left`}</span>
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
          <h2 style={{ fontSize: '1.0625rem' }}>Your appointment</h2>
          {branch ? <p className="mb0"><b>{branch.name}</b><br /><span className="small muted">{branch.address}</span></p> : <p className="muted small mb0">No branch selected</p>}
          {sel.date && <p className="mt mb0"><b>{fmtDate(sel.date, { weekday: 'long', month: 'long', day: 'numeric' })}</b><br /><span className="small muted">{PERIOD[sel.period]}</span></p>}
          {sel.viaAI && <p className="small mt mb0"><span className="ai-tag">AI</span> Chosen from a suggestion</p>}
          <hr className="rule" style={{ margin: '1rem 0' }} />
          <p className="small" style={{ color: 'var(--text-2)' }}>Can't make it? You can reschedule once for free from your dashboard. <Fix f="F6" h="H3" /></p>
          <button className="btn btn-primary btn-block" disabled={!sel.date} onClick={confirm}>Continue to payment</button>
          {!sel.date && <p className="small muted mt mb0">Choose a branch and a time to continue.</p>}
        </div>
      </aside>
    </div>
  );
}
