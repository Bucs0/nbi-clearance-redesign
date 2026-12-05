import { useStore } from './store.jsx';

export function Fix({ f, h }) {
  const { state } = useStore();
  if (!state.demo.showTags) return null;
  return <span className="htag" title={`Fixes audit finding ${f} (${h})`}>✓ {f} · {h}</span>;
}

export function Field({ label, required, optional, hint, error, children, id, tag }) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}{required && <span className="req" aria-hidden="true">*</span>}
        {optional && <span className="opt"> (optional)</span>}
        {tag}
      </label>
      {children}
      {hint && !error && <span className="hint" id={`${id}-hint`}>{hint}</span>}
      {error && <span className="error-msg" id={`${id}-err`} role="alert"><span aria-hidden="true">⚠</span>{error}</span>}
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
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

export function Stepper({ steps, current, onJump, maxReached = current }) {
  return (
    <ol className="stepper" aria-label="Progress">
      {steps.map((s, i) => (
        <li key={s} className={i < current ? 'done' : i === current ? 'current' : ''}>
          <button type="button" disabled={i > maxReached || !onJump} onClick={() => onJump?.(i)} aria-current={i === current ? 'step' : undefined}>
            <div className="bar" />
            <span className="lbl">{i < current ? '✓ ' : `${i + 1}. `}{s}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

export function AIBadge({ children = 'AI suggestion' }) {
  return <span className="badge badge-ai"><span aria-hidden="true">✦</span> {children}</span>;
}

export function Confidence({ value }) {
  const pct = Math.round(value * 100);
  const low = value < 0.6;
  const word = value >= 0.85 ? 'High' : value >= 0.6 ? 'Medium' : 'Low';
  return (
    <span className="conf" title={`Model confidence: ${pct}%`}>
      <span className={`conf-bar${low ? ' low' : ''}`} aria-hidden="true"><i style={{ width: `${pct}%` }} /></span>
      {word} confidence · {pct}%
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
