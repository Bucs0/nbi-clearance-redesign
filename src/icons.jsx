// Minimal stroke icon set (24px grid, 1.8 stroke). Decorative by default.
const base = (paths, label) => function Icon({ title = label, className = 'icon', ...rest }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden={title ? undefined : 'true'} role={title ? 'img' : undefined} {...rest}>
      {title && <title>{title}</title>}
      {paths}
    </svg>
  );
};

export const Check = base(<path d="M5 12.5l4.5 4.5L19 7.5" />);
export const Alert = base(<><path d="M12 3.5L2.5 20h19L12 3.5z" /><path d="M12 10v4.5" /><path d="M12 17.4v.1" /></>);
export const Info = base(<><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5" /><path d="M12 7.6v.1" /></>);
export const Clock = base(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>);
export const Copy = base(<><rect x="8.5" y="8.5" width="11" height="11" rx="2" /><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5" /></>);
export const Printer = base(<><path d="M7 9V4h10v5" /><rect x="4" y="9" width="16" height="7" rx="1.5" /><path d="M7 14h10v6H7z" /></>);
export const Mail = base(<><rect x="3.5" y="5.5" width="17" height="13" rx="1.5" /><path d="M4 7l8 6 8-6" /></>);
export const Refresh = base(<><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" /><path d="M19.5 4.5v4h-4" /></>);
export const Sun = base(<><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.6 4.6L6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" /></>);
export const Moon = base(<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />);
export const Monitor = base(<><rect x="3" y="4.5" width="18" height="12" rx="1.5" /><path d="M9 20h6M12 16.5V20" /></>);
export const Sliders = base(<><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></>);
export const X = base(<path d="M6 6l12 12M18 6L6 18" />);
export const ArrowRight = base(<path d="M5 12h14M13 6l6 6-6 6" />);
export const ArrowLeft = base(<path d="M19 12H5M11 6l-6 6 6 6" />);
export const Pin = base(<><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>);
export const Lock = base(<><rect x="5" y="10.5" width="14" height="10" rx="1.5" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></>);
export const Circle = base(<circle cx="12" cy="12" r="5" />);
export const Shield = base(<><path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6L12 3z" /><path d="M8.8 12.2l2.2 2.2 4.3-4.3" /></>);

// Text tag used everywhere AI-assisted content appears (affordance & disclosure).
export function AiTag({ children = 'AI' }) {
  return <span className="ai-tag" title="Generated automatically. Check before relying on it.">{children}</span>;
}
