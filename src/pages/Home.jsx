import { useStore } from '../store.jsx';
import { Fix } from '../ui.jsx';

export default function Home() {
  const { state } = useStore();
  const signedIn = state.account?.verified;
  return (
    <>
      <section className="hero">
        <div>
          <span className="badge badge-muted">Online application · Appointment · Payment</span>
          <h1 style={{ marginTop: '.6rem' }}>Get your clearance in 4 clear steps <Fix f="F12" h="H8" /></h1>
          <p className="lead">Create an account, fill in your details once, book a branch visit, and pay. You'll always see where you are and what's next.</p>
          <div className="actions">
            {signedIn
              ? <a className="btn btn-primary" href="#/dashboard">Continue my application →</a>
              : <a className="btn btn-primary" href="#/register">Start a new application</a>}
            <a className="btn btn-secondary" href="#/register?mode=signin">I already have an account</a>
          </div>
        </div>
        <div className="card">
          <h2>Which one are you?</h2>
          <p className="muted small">Pick the option that matches you. You can't pick the wrong path. <Fix f="F11" h="H2" /></p>
          <div className="grid-2" style={{ gap: '.75rem' }}>
            <a href="#/register" className="card path" style={{ textDecoration: 'none', color: 'inherit', margin: 0 }}>
              <span className="icon" aria-hidden="true">＋</span>
              <b>First time applying</b>
              <p className="mb0">Never had a clearance, or yours was issued before 2014.</p>
            </a>
            <a href="#/register?renew=1" className="card path" style={{ textDecoration: 'none', color: 'inherit', margin: 0 }}>
              <span className="icon" aria-hidden="true">↻</span>
              <b>Renewing</b>
              <p className="mb0">You have a clearance from 2014 or later. We'll reuse your details.</p>
            </a>
          </div>
          <div className="alert alert-info mt mb0">
            <span aria-hidden="true">ⓘ</span>
            <span><strong>First-time jobseeker?</strong> You may get your first clearance free under RA 11261. You'll be asked in the application.</span>
          </div>
        </div>
      </section>

      <h2>How it works</h2>
      <div className="steps-row">
        <div><span className="badge badge-muted">Step 1</span><b>Create account</b><span className="muted small">Email + mobile, verified by a 6-digit code</span></div>
        <div><span className="badge badge-muted">Step 2</span><b>Fill in your details</b><span className="muted small">Saved as you go. Checked before you submit.</span></div>
        <div><span className="badge badge-muted">Step 3</span><b>Book a branch visit</b><span className="muted small">Nearest branches with open slots shown first</span></div>
        <div><span className="badge badge-muted">Step 4</span><b>Pay &amp; visit</b><span className="muted small">GCash, Maya, card, 7-Eleven, banks &amp; more</span></div>
      </div>

      <div className="grid-3 mt">
        <div className="card"><b>Verify a clearance</b><p className="muted small mb0">Employers can check if a clearance is authentic and valid.</p></div>
        <div className="card"><b>Help &amp; contact</b><p className="muted small mb0">Hotline 0917-000-0000 (demo) · 6:00 AM–6:00 PM · <a href="#/changes">Contact page</a> <Fix f="F13" h="H10" /></p></div>
        <div className="card"><b>Your privacy</b><p className="muted small mb0">Your data is used only to process your clearance (Data Privacy Act of 2012). You'll be asked for consent when you sign up, not on arrival. <Fix f="F7" h="H3" /></p></div>
      </div>
    </>
  );
}
