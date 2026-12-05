import { useStore } from '../store.jsx';
import { BackLink, goBack } from '../ui.jsx';

// Before/after map: every audit finding paired with the redesign change that resolves it.
const ROWS = [
  ['F1', 4, 'H3 · H5', 'Details become permanent after one confirmation; one wrong letter means re-registering', 'Review screen with full summary + Edit per section; AI pre-submission check; edits stay open until payment', '#/apply'],
  ['F2', 3, 'H9', 'Generic errors: "Something went wrong", "Validation error occurred"', 'Every error says what is wrong and how to fix it, next to the field', '#/register'],
  ['F3', 3, 'H1', 'Payment channel maintenance shown only after you pick it', 'Availability badge on every channel; unavailable ones are disabled up front', '#/payment'],
  ['F4', 3, 'H1 · H5', 'Reference number expires at 5 PM with no warning', 'Live countdown and deadline on the reference screen; copy, save and send buttons', '#/reference'],
  ['F5', 3, 'H6', 'Must remember to return and press CONFIRM PAYMENT, then print', 'Automatic payment confirmation; numbered "What to do next" checklist', '#/reference'],
  ['F6', 3, 'H3', 'Fee forfeited if you miss your date; no reschedule path', '"Reschedule once for free" shown at booking and on the dashboard', '#/appointment'],
  ['F7', 2, 'H3', 'Privacy pop-up blocks the site; only "I AGREE"; close (x) nearly invisible', 'No blocking pop-up. Consent is a checkbox at sign-up with a readable notice', '#/register'],
  ['F8', 2, 'H4', 'Label "Gender" vs dropdown "Sex"; "Last Name" vs "Surname"', 'One consistent label per field, always visible above the input', '#/apply'],
  ['F9', 3, 'H5 · H7', 'Unlabeled Year/Month/Day dropdowns; Feb 31 possible; 127-year scroll', 'Native date picker (type or pick), future dates blocked, age shown as feedback', '#/apply'],
  ['F10', 3, 'H6 · H5', 'Suffix must be typed in First Name; hint vanishes while typing', 'Separate Suffix field; persistent hint under First name; AI catches leftovers', '#/apply'],
  ['F11', 2, 'H2 · H10', 'Jargon: "MNU if no middle name", "Type NA", "(2014 onwards)"', 'Plain-language checkboxes ("I have no middle name", "Not known") and helper text', '#/apply'],
  ['F12', 3, 'H8', 'Homepage crams sign-in, banner, video, eServices and the full form', 'Focused home: one main action, two clear paths, 4-step overview', '#/'],
  ['F14', 1, 'H8 · H4', 'Typos and ALL-CAPS text throughout', 'Sentence case, proofread copy, consistent tone', '#/'],
  ['F15', 3, 'H9 · H3', 'Session timeout during the long form loses work', 'Autosave with a visible "Saved just now" indicator; Save & exit', '#/apply'],
  ['F16', 2, 'H4', 'Yes/No question uses checkboxes', 'Radio cards with an explanation of each choice', '#/register'],
  ['F17', 3, 'H1 · H8', 'One long form, no progress; profile page shows no status', '5-step wizard with progress bar; dashboard timeline with "Next step"', '#/dashboard'],
  ['F18', 2, 'H7', '100+ branches in one alphabetical list', 'Search, sort by distance, and AI "Suggested for you"', '#/appointment'],
  ['F19', 3, 'H6 · H10', 'Time picked via tiny "AM/PM N slots" chips; instruction in a footnote', 'Large labeled Morning/Afternoon buttons with slots left; full days disabled', '#/appointment'],
  ['F20', 2, 'H1 · H8', 'Truncated payment labels; steps and fees shown only after choosing', 'Full names, fee, how-it-works and status on every channel card', '#/payment'],
  ['F21', 2, 'H3', 'OTP pop-up offers only "Re-send": no way to fix a mistyped mobile number', '"Wrong number? Change it" link next to the masked number (0917•••4567)', '#/register'],
];

export default function Changes() {
  const { state, update } = useStore();
  return (
    <>
      <BackLink onClick={() => goBack('/')} />
      <div className="page-head">
        <span className="eyebrow">Design rationale</span>
        <h1>What changed, and why</h1>
      </div>
      <p className="lead">Each change in this prototype maps to a finding from the heuristic audit of the current site (Nielsen's 10 heuristics; severity 1 cosmetic to 4 catastrophic).</p>
      <label className="check" style={{ marginBottom: '1rem' }}>
        <input type="checkbox" checked={state.demo.showTags} onChange={(e) => update((s) => ({ demo: { ...s.demo, showTags: e.target.checked } }))} />
        <span>Show these labels (F# · H#) inside the screens</span>
      </label>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>#</th><th>Severity</th><th>Heuristic</th><th>Before (current site)</th><th>After (this redesign)</th><th></th></tr></thead>
          <tbody>
            {ROWS.map(([id, sev, h, before, after, href]) => (
              <tr key={id}>
                <td><b>{id}</b></td>
                <td><span className={`sev s${sev}`} aria-label={`Severity ${sev}`}>{sev}</span></td>
                <td className="small">{h}</td>
                <td className="small">{before}</td>
                <td className="small">{after}</td>
                <td><a className="small" href={href}>See it</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="section">
        <h2>About the AI features</h2>
        <p className="small"><b>Pre-submission check</b> (review step): flags likely mistakes before you certify, such as a suffix inside First name, an initial for middle name, place-name typos, or height typed in feet. Each suggestion shows a confidence level and the reason it was flagged, with <i>Apply fix</i>, <i>Edit myself</i>, <i>Keep it</i> and <i>Undo</i>. If the AI is slow or down, the manual review still works, with a checklist of common mistakes.</p>
        <p className="small"><b>Branch suggestion</b> (appointment step): ranks the nearest branches with the earliest open slots and explains why. You can accept, look at other times, dismiss it, or ignore it and pick any branch.</p>
        <p className="small mb0 muted">In this prototype the "AI" is simulated with pattern rules and fuzzy matching, so the class demo works offline and predictably. A production version would use a trained model behind the same interface and guardrails.</p>
      </section>
    </>
  );
}
