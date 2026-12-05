import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore, go } from '../store.jsx';
import { BRANCHES, slotsFor, fmtDate } from '../data.js';
import { suggestBranches, branchDistances } from '../ai.js';
import { AIBadge, Confidence, Fix, Stepper } from '../ui.jsx';

const PERIOD = { am: 'Morning · 8:00–12:00', pm: 'Afternoon · 1:00–5:00' };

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
        <h1>Book your branch visit</h1>
        <Stepper steps={['Application', 'Appointment', 'Payment', 'Visit branch']} current={1} />

        {/* ---- AI suggestion ---- */}
        {ai.status !== 'off' && (
          <section className="ai-panel" aria-live="polite" aria-busy={ai.status === 'loading'}>
            <div className="ai-head">
              <div style={{ display: 'flex', gap: '.7rem' }}>
                <span className="ai-icon" aria-hidden="true">✦</span>
                <div>
                  <h2 className="mb0" style={{ fontSize: '1.12rem' }}>Suggested for you <AIBadge /> <Fix f="F18" h="H7" /></h2>
                  <span className="small muted">Nearest branches with the earliest open slots, based on your address{p.city ? ` in ${p.city}` : ''}.</span>
                </div>
              </div>
              {ai.status !== 'loading' && <div className="actions"><button className="btn btn-ai-outline btn-sm" onClick={loadAi}>↻ Refresh</button><button className="btn btn-ghost btn-sm" onClick={() => setAi({ status: 'off' })}>Dismiss</button></div>}
            </div>
            {ai.status === 'loading' && <>
              <div className="mt" style={{ display: 'flex', gap: '.6rem', alignItems: 'center' }}><span className="spinner" aria-hidden="true" /><b>Finding branches near you…</b></div>
              <div className="skeleton" style={{ height: 54 }} /><div className="skeleton" style={{ height: 54 }} />
              {ai.slow && <div className="alert alert-warn small mt mb0"><span>⏳</span><span><strong>Taking longer than usual.</strong>You can pick a branch yourself from the list below.</span></div>}
            </>}
            {ai.status === 'error' && (
              <div className="alert alert-err mt mb0" role="alert"><span>⚠</span><span><strong>Suggestions aren't available right now</strong>{ai.msg} Search or browse all branches below; booking works the same. <button className="btn btn-secondary btn-sm" style={{ marginTop: '.4rem' }} onClick={loadAi}>Try again</button></span></div>
            )}
            {ai.status === 'done' && (ai.picks.length === 0 ? (
              <div className="alert alert-warn mt mb0"><span>⚠</span><span><strong>We couldn't place your address</strong>Search for a branch by city below.</span></div>
            ) : <>
              {!ai.exact && <div className="alert alert-warn small mt mb0"><span>⚠</span><span><strong>Low confidence</strong>We matched your address only to {ai.area || 'your province'}, so distances are rough. Check the branch address before accepting.</span></div>}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '.6rem', marginTop: '.75rem' }}>
                {ai.picks.map((b, i) => {
                  const chosen = sel.branchId === b.id && sel.date === b.slot.date && sel.period === b.slot.period;
                  return (
                    <div key={b.id} className={`flag${chosen ? ' resolved' : ''}`} style={{ marginTop: 0 }}>
                      <div className="flag-top">
                        <b>{i === 0 && <span className="badge badge-ai" style={{ marginRight: '.4rem' }}>Best match</span>}{b.name}</b>
                        {i === 0 && <Confidence value={ai.confidence} />}
                      </div>
                      <div className="small muted">{b.address}</div>
                      <div className="why"><b>Why:</b> about {b.km.toFixed(1)} km from {ai.area}; earliest opening <b>{fmtDate(b.slot.date)}, {b.slot.period === 'am' ? 'morning' : 'afternoon'}</b> ({b.slot.left} slots left){b.waitDays <= 2 ? ', available soon' : ''}.</div>
                      <div className="actions">
                        {chosen ? <span className="badge badge-ok">✓ Selected</span> : <button className="btn btn-ai btn-sm" onClick={() => acceptAi(b)}>Use this slot</button>}
                        <button className="btn btn-ghost btn-sm" onClick={() => pickBranch(b.id)}>See other times here</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>)}
            <p className="ai-disclose">✦ Suggestions are automatic and may not fit you (for example, if you'll be near work instead of home). You can always choose any branch below.</p>
          </section>
        )}
        {ai.status === 'off' && <p className="small"><button className="btn btn-ai-outline btn-sm" onClick={loadAi}>✦ Show suggestions</button></p>}

        {/* ---- Manual branch list ---- */}
        <div className="card">
          <div className="card-title"><h2 className="mb0">Choose a branch yourself</h2></div>
          <div className="grid-2" style={{ alignItems: 'end' }}>
            <div className="field"><label htmlFor="bq">Search by branch, mall or city</label><input id="bq" className="input" placeholder="e.g. Bacoor, SM, Manila" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <div className="field"><label htmlFor="bs">Sort</label>
              <select id="bs" className="input" value={sort} onChange={(e) => setSort(e.target.value)}><option value="near">Nearest to my address</option><option value="az">A to Z</option></select>
            </div>
          </div>
          <div className="branch-list" role="listbox" aria-label="Branches">
            {list.length === 0 && <p className="muted">No branch matches "{q}". Try a city name.</p>}
            {list.map((b) => (
              <button key={b.id} role="option" aria-selected={sel.branchId === b.id} className={`branch${sel.branchId === b.id ? ' on' : ''}`} onClick={() => pickBranch(b.id)}>
                <span><b>{b.name}</b><small>{b.address}</small></span>
                {b.km != null && <span className="badge badge-muted">{b.km.toFixed(1)} km</span>}
              </button>
            ))}
          </div>
        </div>

        {/* ---- Slots ---- */}
        <div className="card" ref={slotsRef}>
          <h2>Pick a date and time <Fix f="F19" h="H6" /></h2>
          {!branch ? <p className="muted mb0">Choose a branch first to see available times.</p> : <>
            <p className="small muted">Showing the next 10 open days at <b>{branch.name}</b>. Tap a time block to select it.</p>
            <div className="days">
              {slots.map((d) => (
                <div className="day" key={d.date}>
                  <div className="day-h">{fmtDate(d.date, { weekday: 'long' })}<small>{fmtDate(d.date, { month: 'long', day: 'numeric' })}</small></div>
                  {['am', 'pm'].map((per) => {
                    const left = d[per];
                    const on = sel.date === d.date && sel.period === per;
                    return (
                      <button key={per} className={`slot${on ? ' on' : ''}${left > 0 && left < 15 ? ' few' : ''}`} disabled={left === 0} aria-pressed={on}
                        onClick={() => setSel({ branchId: branch.id, date: d.date, period: per })}>
                        <b>{per === 'am' ? 'Morning' : 'Afternoon'}</b>
                        {left === 0 ? 'Full' : `${left} slots left`}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </>}
        </div>
      </div>

      <aside className="card sticky">
        <h3>Your appointment</h3>
        {branch ? <p className="mb0"><b>{branch.name}</b><br /><span className="small muted">{branch.address}</span></p> : <p className="muted small">No branch selected yet</p>}
        {sel.date && <p className="mt"><b>{fmtDate(sel.date, { weekday: 'long', month: 'long', day: 'numeric' })}</b><br /><span className="small">{PERIOD[sel.period]}</span></p>}
        {sel.viaAI && <span className="badge badge-ai">✦ Picked from AI suggestion</span>}
        <div className="alert alert-info small mt"><span>ⓘ</span><span>Missed your date? You can <b>reschedule once for free</b> from your dashboard. <Fix f="F6" h="H3" /></span></div>
        <button className="btn btn-primary btn-block" disabled={!sel.date} onClick={confirm}>Continue to payment →</button>
        {!sel.date && <p className="small muted mt mb0">Select a branch and a time block to continue.</p>}
      </aside>
    </div>
  );
}
