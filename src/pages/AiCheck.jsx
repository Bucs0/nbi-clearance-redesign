import { useCallback, useEffect, useRef, useState } from 'react';
import { useStore, useT } from '../store.jsx';
import { runPrecheck, FIELD_LABELS, FIELD_LABELS_FIL, FIELD_STEP } from '../ai.js';
import { track } from '../usability.js';
import { AIBadge, Confidence, Fix } from '../ui.jsx';
import * as I from '../icons.jsx';

// AI Pre-Submission Check: runs before the user certifies their details (fixes F1: mistakes used to be permanent).
export default function AiCheck({ onOpenFlags }) {
  const { state, update, notify } = useStore();
  const t = useT();
  const fil = state.lang === 'fil';
  const title = (f) => (fil ? f.titleFil : f.title);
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
    track('ai', 'fix');
    notify(`${t('Fixed', 'Naitama')}: ${title(f).toLowerCase()}`, { label: t('Undo', 'I-undo'), run: () => undo(f, prev) });
  };
  const keep = (f) => {
    update((s) => ({ aiKept: [...(s.aiKept || []), f.id] }));
    track('ai', 'keep');
    setResolved((r) => ({ ...r, [f.id]: { how: 'kept' } }));
  };
  const undo = (f, prev) => {
    track('ai', 'undo');
    if (prev) update((s) => ({ profile: { ...s.profile, ...prev } }));
    update((s) => ({ aiKept: (s.aiKept || []).filter((x) => x !== f.id) }));
    setResolved((r) => { const n = { ...r }; delete n[f.id]; return n; });
  };
  const edit = (f) => { track('ai', 'edit'); window.__focusField = f.field; update({ applyStep: FIELD_STEP[f.field] ?? 0, editReturn: true }); };

  if (status === 'off') {
    return (
      <div className="alert alert-info">
        <I.Info />
        <span><strong>{t('Automatic check is off', 'Naka-off ang awtomatikong pagsusuri')}</strong>{t('Compare your details with your ID below.', 'Ikumpara ang iyong detalye sa iyong ID sa ibaba.')} <br /><button className="btn btn-secondary btn-sm" style={{ marginTop: '.5rem' }} onClick={start}>{t('Turn the check back on', 'I-on ulit ang pagsusuri')}</button></span>
      </div>
    );
  }

  return (
    <section className="ai-panel" aria-live="polite" aria-busy={status === 'loading'} aria-labelledby="ai-check-h">
      <div className="ai-head">
        <div>
          <h2 id="ai-check-h">{t('Check before you submit', 'Suriin bago i-submit')} <AIBadge /> <Fix f="F1" h="H5" /></h2>
          <p className="small muted mb0">{t('Looks for common mistakes that can delay your clearance.', 'Hinahanap ang mga karaniwang mali na puwedeng magpaantala sa iyong clearance.')}</p>
        </div>
        {status !== 'loading' && (
          <div className="actions">
            <button className="btn btn-ai-outline btn-sm" onClick={start}><I.Refresh /> {t('Check again', 'Suriin ulit')}</button>
            <button className="btn btn-ghost btn-sm" onClick={() => { run.current++; setStatus('off'); track('ai', 'off'); }}>{t('Turn off', 'I-off')}</button>
          </div>
        )}
      </div>

      {status === 'loading' && (
        <div className="mt">
          <div style={{ display: 'flex', gap: '.6rem', alignItems: 'center' }}>
            <span className="spinner" aria-hidden="true" />
            <b>{t('Checking 26 answers', 'Sinusuri ang 26 na sagot')}</b>
            <span className="small muted">{t('Usually takes about 2 seconds', 'Kadalasang mga 2 segundo')}</span>
          </div>
          <div className="skeleton" style={{ width: '90%' }} /><div className="skeleton" style={{ width: '70%' }} /><div className="skeleton" style={{ width: '80%' }} />
          {slow && (
            <div className="alert alert-warn mt mb0">
              <I.Clock />
              <span><strong>{t('This is taking longer than usual', 'Mas matagal ito kaysa karaniwan')}</strong>{t('You don\'t have to wait for it.', 'Hindi mo kailangang hintayin ito.')}<br /><button className="btn btn-secondary btn-sm" style={{ marginTop: '.5rem' }} onClick={() => { run.current++; setStatus('off'); track('ai', 'off'); }}>{t('Skip and check manually', 'Laktawan at suriin nang mano-mano')}</button></span>
            </div>
          )}
        </div>
      )}

      {status === 'error' && (
        <div className="alert alert-err mt mb0" role="alert">
          <I.Alert />
          <span>
            <strong>{t('The automatic check isn\'t available right now', 'Hindi available ngayon ang awtomatikong pagsusuri')}</strong>
            {fil ? 'Hindi tumugon ang serbisyo. Hindi nito naaapektuhan ang iyong aplikasyon, at puwede ka pa ring mag-submit. Suriin mo mismo ang mga karaniwang maling ito:' : `${errMsg} This doesn't affect your application, and you can still submit. Check these common mistakes yourself:`}
            <ul style={{ margin: '.5rem 0', paddingLeft: '1.1rem' }}>
              <li>{t('Suffix (Jr., III) is in the Suffix field, not in First name', 'Nasa Suffix ang suffix (Jr., III), hindi sa Pangalan')}</li>
              <li>{t('Middle name is written in full, not an initial', 'Buo ang gitnang pangalan, hindi initial')}</li>
              <li>{t('Height is in centimeters (for example 165), not feet', 'Nasa sentimetro ang taas (halimbawa 165), hindi talampakan')}</li>
              <li>{t('Mother\'s name is her maiden name', 'Pangalan ng ina noong dalaga ang nakalagay')}</li>
            </ul>
            <button className="btn btn-secondary btn-sm" onClick={start}>{t('Try again', 'Subukan ulit')}</button>
          </span>
        </div>
      )}

      {status === 'done' && (
        <>
          {visible.length === 0 ? (
            <div className="alert alert-ok mt mb0"><I.Check /><span><strong>{t('No likely mistakes found', 'Walang nakitang posibleng mali')}</strong>{t('The check can miss things, so still compare your details with your ID.', 'Puwedeng may makaligtaan ang pagsusuri, kaya ikumpara pa rin ang detalye sa iyong ID.')}</span></div>
          ) : (
            <p className="mt mb0">
              <b>{open.length === 0 ? t('All suggestions reviewed', 'Nasuri na ang lahat ng mungkahi') : t(`${open.length} ${open.length > 1 ? 'items' : 'item'} to double-check`, `${open.length} dapat suriing muli`)}</b>
              <span className="small muted"> ({t(`${visible.length - open.length} of ${visible.length} reviewed`, `${visible.length - open.length} sa ${visible.length} ang nasuri`)})</span>
            </p>
          )}
          {visible.map((f) => <FlagCard key={f.id} f={f} r={resolved[f.id]} onFix={applyFix} onKeep={keep} onEdit={edit} onUndo={undo} />)}
        </>
      )}

      <p className="ai-disclose">{t('Items tagged AI are generated automatically and can be wrong. Nothing changes unless you choose it.', 'Awtomatikong ginawa ang mga may tatak na AI at puwedeng mali. Walang magbabago hangga\'t hindi mo pinipili.')}</p>
    </section>
  );
}

function FlagCard({ f, r, onFix, onKeep, onEdit, onUndo }) {
  const { state } = useStore();
  const t = useT();
  const fil = state.lang === 'fil';
  const title = fil ? f.titleFil : f.title;
  const low = f.confidence < 0.6;
  // Usability test round 1: flags with no automatic fix were dismissed instead of edited,
  // so dismissing one now asks the user to check their ID first.
  const [confirmKeep, setConfirmKeep] = useState(false);
  if (r) {
    return (
      <div className="flag resolved">
        <div className="flag-top" style={{ alignItems: 'center' }}>
          <span className="status ok"><I.Check /><span style={{ color: 'var(--text)' }}><b>{r.how === 'fixed' ? t('Fixed', 'Naitama') : t('Kept as typed', 'Pinanatili')}:</b> {title}</span></span>
          <button className="btn btn-ghost btn-sm" onClick={() => onUndo(f, r.prev)}>{t('Undo', 'I-undo')}</button>
        </div>
      </div>
    );
  }
  return (
    <article className={`flag${low ? ' low' : ''}`}>
      <div className="flag-top">
        <b>{title}</b>
        <Confidence value={f.confidence} />
      </div>
      <div className="small muted">{(fil ? FIELD_LABELS_FIL : FIELD_LABELS)[f.field] || f.field}</div>
      {f.to
        ? <div className="diff"><span className="from">{f.from}</span><I.ArrowRight className="icon arrow" /><span className="to">{f.to}</span></div>
        : <div className="diff"><span className="muted">{t('You typed:', 'Na-type mo:')}</span> <b>{f.from}</b></div>}
      <p className="why"><b>{t('Why:', 'Bakit:')}</b> {fil ? f.whyFil : f.why}</p>
      {low && <p className="small" style={{ color: 'var(--warning)', display: 'flex', gap: '.4rem', fontWeight: 600 }}><I.Alert /> {t('Uncertain: this may be correct as typed. Change it only if it doesn\'t match your ID.', 'Hindi sigurado: baka tama ito. Baguhin lang kung hindi tugma sa iyong ID.')}</p>}
      {confirmKeep ? (
        <div className="confirm-keep" role="group" aria-label={t('Confirm with your ID', 'Kumpirmahin sa iyong ID')}>
          <p className="small"><b>{t('Check your ID first.', 'Tingnan muna ang iyong ID.')}</b> {t(`Does it show "${f.from}" exactly?`, `Eksakto bang "${f.from}" ang nakalagay rito?`)}</p>
          <div className="actions">
            <button className="btn btn-ai btn-sm" onClick={() => { setConfirmKeep(false); onEdit(f); }}>{t('No, let me edit it', 'Hindi, babaguhin ko')}</button>
            <button className="btn btn-secondary btn-sm" onClick={() => { setConfirmKeep(false); onKeep(f); }}>{t('Yes, it matches my ID', 'Oo, tugma sa ID ko')}</button>
          </div>
        </div>
      ) : (
        <div className="actions">
          {f.patch && <button className="btn btn-ai btn-sm" onClick={() => onFix(f)}>{t('Apply fix', 'Itama')}</button>}
          <button className={`btn btn-sm ${f.patch ? 'btn-secondary' : 'btn-ai'}`} onClick={() => onEdit(f)}>{t('Edit myself', 'Ako ang magbabago')}</button>
          <button className="btn btn-ghost btn-sm" onClick={() => (f.patch ? onKeep(f) : setConfirmKeep(true))}>{t('It\'s correct', 'Tama ito')}</button>
        </div>
      )}
    </article>
  );
}
