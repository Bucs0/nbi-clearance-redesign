import { useStore } from '../store.jsx';
import { Fix } from '../ui.jsx';
import * as I from '../icons.jsx';

export default function Home() {
  const { state } = useStore();
  const signedIn = state.account?.verified;
  return (
    <>
      <header className="home-head">
        <span className="eyebrow">Online application</span>
        <h1>Apply for a clearance <Fix f="F12" h="H8" /></h1>
        <p className="lead">Fill in your details online, book a branch visit, and pay. You'll need about 15 minutes and one valid ID.</p>
        {signedIn && <a className="btn btn-primary" href="#/dashboard">Continue my application <I.ArrowRight /></a>}
      </header>

      {!signedIn && <>
        <h2 className="sr-only">Choose how to start</h2>
        <div className="choices">
          <a href="#/register" className="choice">
            <h2>First-time applicant <I.ArrowRight /></h2>
            <p>You've never had a clearance, or your last one was issued before 2014.</p>
          </a>
          <a href="#/register?renew=1" className="choice">
            <h2>Renewal <I.ArrowRight /></h2>
            <p>You have a clearance issued in 2014 or later. Your saved details will be reused. <Fix f="F11" h="H2" /></p>
          </a>
        </div>
        <p>Already started? <a href="#/register?mode=signin">Sign in to continue</a>.</p>
      </>}

      <section className="section">
        <h2>How it works</h2>
        <ol className="steps-list">
          <li><b>Create an account</b><span>Email and mobile number, confirmed with a 6-digit code.</span></li>
          <li><b>Fill in your details</b><span>Saved as you go. Checked for common mistakes before you submit.</span></li>
          <li><b>Book a branch visit</b><span>Branches near your address are listed first.</span></li>
          <li><b>Pay and visit</b><span>GCash, Maya, card, 7-Eleven, banks and more.</span></li>
        </ol>
      </section>

      <div className="split section">
        <section>
          <h2>Before you start</h2>
          <ul style={{ paddingLeft: '1.2rem', color: 'var(--text-2)', margin: 0 }}>
            <li>Have one valid government ID ready. Your details must match it exactly.</li>
            <li>First-time jobseekers may get their first clearance free (RA 11261). You'll be asked during the application.</li>
            <li>Your personal data is used only to process your clearance, under the Data Privacy Act of 2012. You give consent when you create your account. <Fix f="F7" h="H3" /></li>
          </ul>
        </section>
        <aside className="aside">
          <h2>Other services</h2>
          <ul className="links-list" style={{ margin: 0 }}>
            <li><b>Verify a clearance</b><span>For employers checking authenticity (not included in this prototype)</span></li>
            <li><b>Help and contact</b><span>0917 000 0000 (demo), 6 AM to 6 PM <Fix f="F13" h="H10" /></span></li>
          </ul>
        </aside>
      </div>
    </>
  );
}
