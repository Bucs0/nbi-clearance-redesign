import { useCallback, useEffect, useRef, useState } from 'react';
import { useStore } from '../store.jsx';
import { runPrecheck, FIELD_LABELS, FIELD_STEP } from '../ai.js';
import { AIBadge, Confidence, Fix } from '../ui.jsx';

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
        <span aria-hidden="true">✦</span>
        <span><strong>AI check turned off</strong>Review your details manually below. <button className="btn btn-ghost btn-sm" onClick={start}>Turn back on</button></span>
      </div>
    );
  }

  const lowConf = status === 'done' && open.some((f) => f.confidence < 0.6);

  return (
    <section className="ai-panel" aria-live="polite" aria-busy={status === 'loading'}>
      <div className="ai-head">
        <div style={{ display: 'flex', gap: '.7rem' }}>
          <span className="ai-icon" aria-hidden="true">✦</span>
          <div>
            <h2 className="mb0" style={{ fontSize: '1.12rem' }}>Pre-submission check <AIBadge>AI-assisted</AIBadge> <Fix f="F1" h="H5" /></h2>
            <span className="small muted">Looks for common mistakes that can delay your clearance, before you submit.</span>
          </div>
        </div>
        {status !== 'loading' && (
          <div className="actions">
            <button className="btn btn-ai-outline btn-sm" onClick={start}>↻ Check again</button>
            <button className="btn btn-ghost btn-sm" onClick={() => { run.current++; setStatus('off'); }}>Turn off</button>
          </div>
        )}
      </div>

      {status === 'loading' && (
        <div className="mt">
          <div style={{ display: 'flex', gap: '.6rem', alignItems: 'center' }}>
            <span className="spinner" aria-hidden="true" />
            <b>Checking your 26 answers…</b>
            <span className="small muted">usually takes 2 seconds</span>
          </div>
          <div className="skeleton" style={{ width: '90%' }} /><div className="skeleton" style={{ width: '70%' }} /><div className="skeleton" style={{ width: '80%' }} />
          {slow && (
            <div className="alert alert-warn small mt mb0">
              <span aria-hidden="true">⏳</span>
              <span><strong>This is taking longer than usual.</strong>You don't have to wait. <button className="btn btn-secondary btn-sm" style={{ marginTop: '.4rem' }} onClick={() => { run.current++; setStatus('off'); }}>Skip and review manually</button></span>
            </div>
          )}
        </div>
      )}

      {status === 'error' && (
        <div className="alert alert-err mt mb0" role="alert">
          <span aria-hidden="true">⚠</span>
          <span>
            <strong>The AI check isn't available right now</strong>
            {errMsg} Your application is <b>not affected</b>, and you can still submit. Please check these common mistakes yourself:
            <ul style={{ margin: '.4rem 0', paddingLeft: '1.1rem' }}>
              <li>Suffix (Jr., III) is in the <b>Suffix</b> field, not in First name</li>
              <li>Middle name is spelled in full, not an initial</li>
              <li>Height is in <b>centimeters</b> (e.g. 165), not feet</li>
              <li>Mother's name is her <b>maiden</b> name</li>
            </ul>
            <button className="btn btn-secondary btn-sm" onClick={start}>Try again</button>
          </span>
        </div>
      )}

      {status === 'done' && (
        <>
          {visible.length === 0 ? (
            <div className="alert alert-ok mt mb0"><span aria-hidden="true">✓</span><span><strong>No likely mistakes found</strong>The check can miss things, so still compare your details with your ID below.</span></div>
          ) : (
            <p className="mt mb0"><b>{open.length === 0 ? 'All suggestions reviewed ✓' : `${open.length} thing${open.length > 1 ? 's' : ''} to double-check`}</b> <span className="small muted">· {visible.length - open.length} of {visible.length} reviewed</span></p>
          )}
          {lowConf && (
            <div className="alert alert-warn small mt mb0">
              <span aria-hidden="true">⚠</span>
              <span><strong>Some suggestions are low-confidence</strong>The AI isn't sure about these. They may be correct as typed. Only change them if they don't match your ID.</span>
            </div>
          )}
          {visible.map((f) => <FlagCard key={f.id} f={f} r={resolved[f.id]} onFix={applyFix} onKeep={keep} onEdit={edit} onUndo={undo} />)}
        </>
      )}

      <p className="ai-disclose">✦ Suggestions are generated automatically and can be wrong. You decide what to change; nothing is changed without your click.</p>
    </section>
  );
}

function FlagCard({ f, r, onFix, onKeep, onEdit, onUndo }) {
  const low = f.confidence < 0.6;
  if (r) {
    return (
      <div className="flag resolved">
        <div className="flag-top">
          <span><b>✓ {r.how === 'fixed' ? 'Fixed' : 'Kept as typed'}:</b> {f.title}</span>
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
      <div className="small muted">Field: {FIELD_LABELS[f.field] || f.field}</div>
      {f.to
        ? <div className="diff"><span className="from">{f.from}</span><span aria-hidden="true">→</span><span className="to">{f.to}</span></div>
        : <div className="diff"><span className="badge badge-muted">You typed: {f.from}</span></div>}
      <div className="why"><b>Why flagged:</b> {f.why}</div>
      <div className="actions">
        {f.patch && <button className="btn btn-ai btn-sm" onClick={() => onFix(f)}>Apply fix</button>}
        <button className={`btn btn-sm ${f.patch ? 'btn-secondary' : 'btn-ai-outline'}`} onClick={() => onEdit(f)}>Edit myself</button>
        <button className="btn btn-ghost btn-sm" onClick={() => onKeep(f)}>It's correct, keep it</button>
      </div>
    </article>
  );
}
