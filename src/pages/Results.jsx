import { useTests, TASKS, AI_ITEMS, susGrade, toCSV, clearResults, deleteSession } from '../usability.js';
import { useStore } from '../store.jsx';
import { BackLink, goBack } from '../ui.jsx';
import { BRANCHES, fmtDate } from '../data.js';

const mmss = (s) => (s == null ? '-' : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`);
const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const fmt = (n, d = 1) => (n == null ? '-' : n.toFixed(d).replace(/\.0$/, ''));
const OUTCOME = { success: 'Completed', 'gave-up': 'Gave up' };
const booked = (b) => { const [id, date, per] = b.split(' '); return `${BRANCHES.find((x) => x.id === id)?.name || id}, ${fmtDate(date)} ${per.toUpperCase()}`; };

// Facilitator view of the recorded usability sessions. Everything here comes from real test runs in this browser.
export default function Results() {
  const { notify } = useStore();
  const { sessions, survey } = useTests();
  const surveys = Object.entries(survey).sort(([a], [b]) => a.localeCompare(b));
  const susAll = surveys.map(([, s]) => s.sus).filter((x) => x != null);
  const susMean = avg(susAll);

  const download = () => {
    const blob = new Blob([toCSV()], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `usability-results-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const clear = () => {
    if (window.confirm('Delete all recorded tasks and questionnaire answers in this browser? This cannot be undone. Download the CSV first if you need it.')) {
      clearResults();
      notify('Results cleared');
    }
  };

  return (
    <>
      <BackLink onClick={() => goBack('/')} />
      <div className="page-head">
        <span className="eyebrow">Usability test · facilitator tool</span>
        <h1>Test results</h1>
        <p className="lead mb0">Recorded in this browser from real test sessions. Participants are listed by code only.</p>
      </div>

      {sessions.length === 0 && surveys.length === 0 ? (
        <div className="card">
          <h2>No sessions yet</h2>
          <p className="mb0" style={{ color: 'var(--text-2)' }}>Open <b>Demo controls</b>, choose a participant and a task, and press <b>Set up and start</b>. The timer stops by itself when the participant finishes the task.</p>
        </div>
      ) : <>
        <section className="section" style={{ marginTop: 0 }}>
          <h2>By task</h2>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Task</th><th>Attempts</th><th>Completed</th><th>Average time</th><th>Average errors</th><th>Notes</th></tr></thead>
              <tbody>
                {TASKS.map((t) => {
                  const rows = sessions.filter((s) => s.task === t.id);
                  const ok = rows.filter((s) => s.outcome === 'success');
                  let note = '';
                  if (t.id === 'T2' && ok.length) note = `Mistakes fixed: ${fmt(avg(ok.map((s) => s.fixed)))} of 5 on average`;
                  if (t.id === 'T3' && ok.length) note = `${ok.filter((s) => s.aiBranch).length} of ${ok.length} used the AI suggestion`;
                  return (
                    <tr key={t.id}>
                      <td><b>{t.id}</b><br />{t.title}</td>
                      <td>{rows.length}</td>
                      <td>{rows.length ? `${ok.length} of ${rows.length} (${Math.round((ok.length / rows.length) * 100)}%)` : '-'}</td>
                      <td>{mmss(avg(ok.map((s) => s.seconds)))}</td>
                      <td>{fmt(avg(rows.map((s) => s.errors)))}</td>
                      <td>{note}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section">
          <h2>Every attempt</h2>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Participant</th><th>Task</th><th>Result</th><th>Time</th><th>Errors</th><th>AI actions</th><th>T2 fixed / T3 booked</th><th></th></tr></thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.start}>
                    <td><b>{s.participant}</b></td>
                    <td>{s.task}</td>
                    <td>{OUTCOME[s.outcome] || s.outcome}</td>
                    <td>{mmss(s.seconds)}</td>
                    <td>{s.errors}</td>
                    <td>{['fix', 'edit', 'keep', 'undo', 'off'].filter((k) => s.ai[k]).map((k) => `${{ fix: 'Apply fix', edit: 'Edit myself', keep: "It's correct", undo: 'Undo', off: 'Turned off' }[k]} ×${s.ai[k]}`).join(', ') || (s.task === 'T3' ? (s.aiBranch ? 'Used suggestion' : 'Picked own branch') : '-')}</td>
                    <td>{s.fixed != null ? `${s.fixed}/5` : s.booked ? booked(s.booked) : '-'}</td>
                    <td><button className="btn btn-secondary btn-sm" onClick={() => deleteSession(s.start)}>Delete<span className="sr-only"> {s.participant} {s.task}</span></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section">
          <h2>Questionnaire</h2>
          {surveys.length === 0 ? <p className="muted">No answers yet. Open <a href="#/survey">the questionnaire</a> after a participant's last task.</p> : <>
            <p style={{ color: 'var(--text-2)' }}>Average SUS score: <b style={{ color: 'var(--text)', fontSize: '1.25rem' }}>{fmt(susMean)}</b> ({susGrade(susMean)}). The usual benchmark is 68.</p>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Participant</th><th>SUS score</th><th>Rating</th>{AI_ITEMS.map((q, i) => <th key={q} title={q}>AI {i + 1}</th>)}<th>Most confusing</th><th>Would change</th></tr></thead>
                <tbody>
                  {surveys.map(([p, s]) => (
                    <tr key={p}>
                      <td><b>{p}</b></td>
                      <td>{fmt(s.sus)}</td>
                      <td>{susGrade(s.sus)}</td>
                      {s.ai.map((v, i) => <td key={i}>{v || '-'}</td>)}
                      <td>{s.confusing || '-'}</td>
                      <td>{s.change || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="small muted mt">AI items (1 to 5, 5 = strongly agree): {AI_ITEMS.map((q, i) => `${i + 1}. ${q}`).join(' ')}</p>
          </>}
        </section>
      </>}

      <div className="actions mt">
        <button className="btn btn-primary" onClick={download} disabled={!sessions.length && !surveys.length}>Download CSV</button>
        <a className="btn btn-secondary" href="#/survey">Open questionnaire</a>
        <button className="btn btn-ghost" onClick={clear} disabled={!sessions.length && !surveys.length}>Clear all results</button>
      </div>
    </>
  );
}
