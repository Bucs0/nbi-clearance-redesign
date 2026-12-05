import { useState } from 'react';
import { useStore, go } from '../store.jsx';
import { useTests, saveSurvey, PARTICIPANTS, SUS, AI_ITEMS } from '../usability.js';
import * as I from '../icons.jsx';
import { BackLink, goBack } from '../ui.jsx';

const AGREE = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'];

function Scale({ id, name, value, onChange }) {
  return (
    <div className="likert" role="radiogroup" aria-labelledby={`${id}-q`}>
      {AGREE.map((l, i) => (
        <label key={l} className={value === i + 1 ? 'on' : ''}>
          <input type="radio" name={name} checked={value === i + 1} onChange={() => onChange(i + 1)} />
          <b>{i + 1}</b><span>{l}</span>
        </label>
      ))}
    </div>
  );
}

// Post-test questionnaire, filled in by the participant on the test device after the last task.
export default function Survey() {
  const { notify } = useStore();
  const tests = useTests();
  const last = tests.sessions[tests.sessions.length - 1]?.participant;
  const [who, setWho] = useState(last || 'P1');
  const [answers, setAnswers] = useState(Array(SUS.length).fill(0));
  const [ai, setAi] = useState(Array(AI_ITEMS.length).fill(0));
  const [confusing, setConfusing] = useState('');
  const [change, setChange] = useState('');
  const [err, setErr] = useState('');
  const done = tests.survey[who];

  const submit = (e) => {
    e.preventDefault();
    const missing = answers.findIndex((v) => !v);
    if (missing >= 0) {
      setErr(`Please answer statement ${missing + 1}.`);
      document.getElementById(`sus-${missing}`)?.scrollIntoView({ block: 'center' });
      return;
    }
    saveSurvey(who, { answers, ai, confusing: confusing.trim(), change: change.trim() });
    notify('Answers saved. Thank you!');
    go('/results');
  };

  return (
    <div className="narrow">
      <BackLink onClick={() => goBack('/')} />
      <div className="page-head">
        <span className="eyebrow">Usability test · facilitator tool</span>
        <h1>After-test questionnaire</h1>
        <p className="lead mb0">Answer from your own experience just now. There are no right or wrong answers, and we are testing the website, not you.</p>
      </div>

      <form onSubmit={submit} noValidate>
        <div className="card">
          <div className="field" style={{ maxWidth: 220 }}>
            <label htmlFor="sv-who">Participant code</label>
            <select id="sv-who" className="input" value={who} onChange={(e) => setWho(e.target.value)}>
              {PARTICIPANTS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          {done && <div className="alert alert-warn mb0"><I.Alert /><span><strong>{who} already answered</strong>Sending again replaces the earlier answers.</span></div>}
        </div>

        <div className="card">
          <h2>Part 1: Using the website</h2>
          <p className="small muted">1 = strongly disagree, 5 = strongly agree.</p>
          <ol className="survey-list">
            {SUS.map((q, i) => (
              <li key={q} id={`sus-${i}`}>
                <p id={`sus-${i}-q`} className="q">{q}</p>
                <Scale id={`sus-${i}`} name={`sus-${i}`} value={answers[i]} onChange={(v) => { setErr(''); setAnswers((a) => a.map((x, j) => (j === i ? v : x))); }} />
              </li>
            ))}
          </ol>
        </div>

        <div className="card">
          <h2>Part 2: The AI features</h2>
          <p className="small muted">The automatic check on the review step and the suggested branches. Skip any you didn't see.</p>
          <ol className="survey-list">
            {AI_ITEMS.map((q, i) => (
              <li key={q}>
                <p id={`ai-${i}-q`} className="q">{q}</p>
                <Scale id={`ai-${i}`} name={`ai-${i}`} value={ai[i]} onChange={(v) => setAi((a) => a.map((x, j) => (j === i ? v : x)))} />
              </li>
            ))}
          </ol>
        </div>

        <div className="card">
          <h2>Part 3: In your own words</h2>
          <div className="field">
            <label htmlFor="sv-c">What was the most confusing part? <span className="opt">(optional)</span></label>
            <textarea id="sv-c" className="input" rows={3} value={confusing} onChange={(e) => setConfusing(e.target.value)} />
          </div>
          <div className="field mb0">
            <label htmlFor="sv-ch">If you could change one thing, what would it be? <span className="opt">(optional)</span></label>
            <textarea id="sv-ch" className="input" rows={3} value={change} onChange={(e) => setChange(e.target.value)} />
          </div>
        </div>

        {err && <p className="error-msg mt" role="alert"><I.Alert />{err}</p>}
        <div className="actions between mt">
          <a className="btn btn-ghost" href="#/results">See results</a>
          <button className="btn btn-primary" type="submit">Save answers</button>
        </div>
      </form>
    </div>
  );
}
