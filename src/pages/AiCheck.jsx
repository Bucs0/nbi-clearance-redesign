import { useCallback, useEffect, useRef, useState } from 'react';
import { useStore } from '../store.jsx';
import { runPrecheck, FIELD_LABELS, FIELD_STEP } from '../ai.js';
import { AIBadge, Confidence, Fix } from '../ui.jsx';
import * as I from '../icons.jsx';

// AI Pre-Submission Check: runs before the user certifies their details (fixes F1: mistakes used to be permanent).
export default function AiCheck({ onOpenFlags }) {
  const { state, update, notify } = useStore();
  const mode = state.demo.aiMode;
  const kept = state.aiKept || [];
  const [status, setStatus] = useState('loading'); // loading | done | error | off
  const [flags, setFlags] = useState([]);
  const [resolved, setResolved] = useState({}); // id -> { how: 'fixed'|'kept', prev }
  const [slow, setSlow] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const run = useRef(0);
  const profileRef = useRef(state.profile);
  profileRef.current = state.profile;

  const start = useCallback(() => {
    const id = ++run.current;
    setStatus('loading'); setSlow(false); setResolved({});
    const slowT = setTimeout(() => run.current === id && setSlow(true), 3000);
    runPrecheck(profileRef.current, mode)
      .then((r) => { if (run.current !== id) return; setFlags(r.flags); setStatus('done'); })
      .catch((e) => { if (run.current !== id) return; setErrMsg(e.message); setStatus('error'); })
      .finally(() => clearTimeout(slowT));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  useEffect(() => { start(); return () => { run.current++; }; }, [start, state.checkNonce]); // eslint-disable-line

  const visible = flags.filter((f) => !kept.includes(f.id) || resolved[f.id]);
  const open = visible.filter((f) => !resolved[f.id]);
  useEffect(() => { onOpenFlags?.(status === 'done' ? open.map((f) => f.field) : []); }, [status, flags, resolved, kept.length]); // eslint-disable-line

  const applyFix = (f) => {
    const prev = Object.fromEntries(Object.keys(f.patch).map((k) => [k, state.profile[k]]));
    update((s) => ({ profile: { ...s.profile, ...f.patch }, savedAt: Date.now() }));
    setResolved((r) => ({ ...r, [f.id]: { how: 'fixed', prev } }));
    notify(`Fixed: ${f.title.toLowerCase()}`, { label: 'Undo', run: () => undo(f, prev) });
  };
  const keep = (f) => {
    update((s) => ({ aiKept: [...(s.aiKept || []), f.id] }));
    setResolved((r) => ({ ...r, [f.id]: { how: 'kept' } }));
  };
  const undo = (f, prev) => {
    if (prev) update((s) => ({ profile: { ...s.profile, ...prev } }));
    update((s) => ({ aiKept: (s.aiKept || []).filter((x) => x !== f.id) }));
    setResolved((r) => { const n = { ...r }; delete n[f.id]; return n; });
  };
  const edit = (f) => { window.__focusField = f.field; update({ applyStep: FIELD_STEP[f.field] ?? 0, editReturn: true }); };

  if (status === 'off') {
    return (
      <div className="alert alert-info">
        <I.Info />
        <span><strong>Automatic check is off</strong>Compare your details with your ID below. <br /><button className="btn btn-secondary btn-sm" style={{ marginTop: '.5rem' }} onClick={start}>Turn the check back on</button></span>
      </div>
    );
  }

  return (
    <section className="ai-panel" aria-live="polite" aria-busy={status === 'loading'} aria-labelledby="ai-check-h">
      <div className="ai-head">
        <div>
          <h2 id="ai-check-h">Check before you submit <AIBadge /> <Fix f="F1" h="H5" /></h2>
          <p className="small muted mb0">Looks for common mistakes that can delay your clearance.</p>
        </div>
        {status !== 'loading' && (
          <div className="actions">
            <button className="btn btn-ai-outline btn-sm" onClick={start}><I.Refresh /> Check again</button>
            <button className="btn btn-ghost btn-sm" onClick={() => { run.current++; setStatus('off'); }}>Turn off</button>
          </div>
        )}
      </div>

      {status === 'loading' && (
        <div className="mt">
          <div style={{ display: 'flex', gap: '.6rem', alignItems: 'center' }}>
            <span className="spinner" aria-hidden="true" />
            <b>Checking 26 answers</b>
            <span className="small muted">Usually takes about 2 seconds</span>
          </div>
          <div className="skeleton" style={{ width: '90%' }} /><div className="skeleton" style={{ width: '70%' }} /><div className="skeleton" style={{ width: '80%' }} />
          {slow && (
            <div className="alert alert-warn mt mb0">
              <I.Clock />
              <span><strong>This is taking longer than usual</strong>You don't have to wait for it.<br /><button className="btn btn-secondary btn-sm" style={{ marginTop: '.5rem' }} onClick={() => { run.current++; setStatus('off'); }}>Skip and check manually</button></span>
            </div>
          )}
        </div>
      )}

      {status === 'error' && (
        <div className="alert alert-err mt mb0" role="alert">
          <I.Alert />
          <span>
            <strong>The automatic check isn't available right now</strong>
            {errMsg} This doesn't affect your application, and you can still submit. Check these common mistakes yourself:
            <ul style={{ margin: '.5rem 0', paddingLeft: '1.1rem' }}>
              <li>Suffix (Jr., III) is in the Suffix field, not in First name</li>
              <li>Middle name is written in full, not an initial</li>
              <li>Height is in centimeters (for example 165), not feet</li>
              <li>Mother's name is her maiden name</li>
            </ul>
            <button className="btn btn-secondary btn-sm" onClick={start}>Try again</button>
          </span>
        </div>
      )}

      {status === 'done' && (
        <>
          {visible.length === 0 ? (
            <div className="alert alert-ok mt mb0"><I.Check /><span><strong>No likely mistakes found</strong>The check can miss things, so still compare your details with your ID.</span></div>
          ) : (
            <p className="mt mb0">
              <b>{open.length === 0 ? 'All suggestions reviewed' : `${open.length} ${open.length > 1 ? 'items' : 'item'} to double-check`}</b>
              <span className="small muted"> ({visible.length - open.length} of {visible.length} reviewed)</span>
            </p>
          )}
          {visible.map((f) => <FlagCard key={f.id} f={f} r={resolved[f.id]} onFix={applyFix} onKeep={keep} onEdit={edit} onUndo={undo} />)}
        </>
      )}

      <p className="ai-disclose">Items tagged AI are generated automatically and can be wrong. Nothing changes unless you choose it.</p>
    </section>
  );
}

function FlagCard({ f, r, onFix, onKeep, onEdit, onUndo }) {
  const low = f.confidence < 0.6;
  if (r) {
    return (
      <div className="flag resolved">
        <div className="flag-top" style={{ alignItems: 'center' }}>
          <span className="status ok"><I.Check /><span style={{ color: 'var(--text)' }}><b>{r.how === 'fixed' ? 'Fixed' : 'Kept as typed'}:</b> {f.title}</span></span>
          <button className="btn btn-ghost btn-sm" onClick={() => onUndo(f, r.prev)}>Undo</button>
        </div>
      </div>
    );
  }
  return (
    <article className={`flag${low ? ' low' : ''}`}>
      <div className="flag-top">
        <b>{f.title}</b>
        <Confidence value={f.confidence} />
      </div>
      <div className="small muted">{FIELD_LABELS[f.field] || f.field}</div>
      {f.to
        ? <div className="diff"><span className="from">{f.from}</span><I.ArrowRight className="icon arrow" /><span className="to">{f.to}</span></div>
        : <div className="diff"><span className="muted">You typed:</span> <b>{f.from}</b></div>}
      <p className="why"><b>Why:</b> {f.why}</p>
      {low && <p className="small" style={{ color: 'var(--warning)', display: 'flex', gap: '.4rem', fontWeight: 600 }}><I.Alert /> Uncertain: this may be correct as typed. Change it only if it doesn't match your ID.</p>}
      <div className="actions">
        {f.patch && <button className="btn btn-ai btn-sm" onClick={() => onFix(f)}>Apply fix</button>}
        <button className="btn btn-secondary btn-sm" onClick={() => onEdit(f)}>Edit myself</button>
        <button className="btn btn-ghost btn-sm" onClick={() => onKeep(f)}>It's correct</button>
      </div>
    </article>
  );
}
