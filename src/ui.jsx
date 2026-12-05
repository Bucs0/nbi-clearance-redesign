import { useStore, useT } from './store.jsx';
import * as I from './icons.jsx';

// Back button shown above each page title, so every screen has a visible way back.
export function BackLink({ href, onClick, label }) {
  const t = useT();
  const inner = <><I.ArrowLeft /> {label || t('Back', 'Bumalik')}</>;
  return href
    ? <a className="btn btn-secondary btn-sm back-btn" href={href}>{inner}</a>
    : <button type="button" className="btn btn-secondary btn-sm back-btn" onClick={onClick}>{inner}</button>;
}

// Go to the previous page in this tab, or to `fallback` when the page was opened directly from a link.
let inAppMoves = 0;
window.addEventListener('hashchange', () => { inAppMoves++; });
export function goBack(fallback) {
  if (inAppMoves > 0) window.history.back();
  else window.location.hash = fallback;
}

export function Fix({ f, h }) {
  const { state } = useStore();
  if (!state.demo.showTags) return null;
  return <span className="htag" title={`Fixes audit finding ${f} (${h})`}>{f} · {h}</span>;
}

export function Field({ label, required, optional, hint, error, children, id, tag }) {
  const t = useT();
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}{required && <span className="req" aria-hidden="true">*</span>}
        {optional && <span className="opt"> {t('(optional)', '(opsyonal)')}</span>}
        {tag}
      </label>
      {children}
      {hint && !error && <span className="hint" id={`${id}-hint`}>{hint}</span>}
      {error && <span className="error-msg" id={`${id}-err`} role="alert"><I.Alert />{error}</span>}
    </div>
  );
}

export function Input({ id, value, onChange, error, hint, ...rest }) {
  return (
    <input
      id={id} className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
      {...rest}
    />
  );
}

export function Select({ id, value, onChange, options, placeholder = 'Select…', error, ...rest }) {
  return (
    <select id={id} className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? 'true' : undefined} {...rest}>
      <option value="" disabled>{placeholder}</option>
      {options.map((o) => {
        const [v, l] = Array.isArray(o) ? o : [o, o];
        return <option key={v} value={v}>{l}</option>;
      })}
    </select>
  );
}

export function Stepper({ steps, current, onJump, maxReached = current }) {
  const t = useT();
  return (
    <ol className="stepper" aria-label={t('Progress', 'Progreso')}>
      {steps.map((s, i) => (
        <li key={s} className={i < current ? 'done' : i === current ? 'current' : ''}>
          <button type="button" disabled={i > maxReached || !onJump} onClick={() => onJump?.(i)} aria-current={i === current ? 'step' : undefined}>
            <div className="bar" />
            <span className="lbl">{i < current ? <I.Check /> : <span>{i + 1}.</span>}{s}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

export const AIBadge = I.AiTag;

export function Confidence({ value }) {
  const t = useT();
  const pct = Math.round(value * 100);
  const low = value < 0.6;
  const word = value >= 0.85 ? t('High', 'Mataas') : value >= 0.6 ? t('Medium', 'Katamtaman') : t('Low', 'Mababa');
  return (
    <span className="conf" title={`Model confidence: ${pct}%`}>
      <span className={`conf-bar${low ? ' low' : ''}`} aria-hidden="true"><i style={{ width: `${pct}%` }} /></span>
      {t(`${word} confidence`, `${word} na kumpiyansa`)} ({pct}%)
    </span>
  );
}

export function Toast() {
  const { toast, setToast } = useStore();
  if (!toast) return null;
  return (
    <div className="toast" role="status" aria-live="polite">
      {toast.msg}
      {toast.action && <button onClick={() => { toast.action.run(); setToast(null); }}>{toast.action.label}</button>}
    </div>
  );
}

export const peso = (n) => `₱${n.toFixed(2)}`;

// Button content that swaps to a spinner and a "working" label while busy.
export function Busy({ on, label, children }) {
  return on ? <><span className="spinner spinner-btn" aria-hidden="true" />{label}</> : children;
}
