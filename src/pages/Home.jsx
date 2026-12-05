import { useStore, useT } from '../store.jsx';
import { Fix } from '../ui.jsx';
import * as I from '../icons.jsx';

export default function Home() {
  const { state } = useStore();
  const t = useT();
  const signedIn = state.account?.verified;
  return (
    <>
      <header className="home-head">
        <span className="eyebrow">{t('Online application', 'Online na aplikasyon')}</span>
        <h1>{t('Apply for a clearance', 'Mag-apply ng clearance')} <Fix f="F12" h="H8" /></h1>
        <p className="lead">{t('Fill in your details online, book a branch visit, and pay. You\'ll need about 15 minutes and one valid ID.',
          'Punan ang iyong detalye online, pumili ng branch at oras, at magbayad. Mga 15 minuto at isang valid ID ang kailangan.')}</p>
        {signedIn && <a className="btn btn-primary" href="#/dashboard">{t('Continue my application', 'Ituloy ang aking aplikasyon')} <I.ArrowRight /></a>}
      </header>

      {!signedIn && <>
        <h2 className="sr-only">{t('Choose how to start', 'Piliin kung paano magsisimula')}</h2>
        <div className="choices">
          <a href="#/register" className="choice">
            <h2>{t('First-time applicant', 'Unang beses mag-apply')} <I.ArrowRight /></h2>
            <p>{t('You\'ve never had a clearance, or your last one was issued before 2014.', 'Wala ka pang clearance, o bago pa ng 2014 inilabas ang huli mo.')}</p>
          </a>
          <a href="#/register?renew=1" className="choice">
            <h2>{t('Renewal', 'Pag-renew')} <I.ArrowRight /></h2>
            <p>{t('You have a clearance issued in 2014 or later. Your saved details will be reused.', 'May clearance ka na inilabas noong 2014 o pagkatapos. Gagamitin ulit ang naka-save mong detalye.')} <Fix f="F11" h="H2" /></p>
          </a>
        </div>
        <p>{t('Already started?', 'Nakapagsimula ka na?')} <a href="#/register?mode=signin">{t('Sign in to continue', 'Mag-sign in para ituloy')}</a>.</p>
      </>}

      <section className="section">
        <h2>{t('How it works', 'Paano ito gumagana')}</h2>
        <ol className="steps-list">
          <li><b>{t('Create an account', 'Gumawa ng account')}</b><span>{t('Email and mobile number, confirmed with a 6-digit code.', 'Email at mobile number, kinukumpirma gamit ang 6-digit code.')}</span></li>
          <li><b>{t('Fill in your details', 'Punan ang iyong detalye')}</b><span>{t('Saved as you go. Checked for common mistakes before you submit.', 'Awtomatikong naka-save. Sinusuri para sa karaniwang mali bago mo i-submit.')}</span></li>
          <li><b>{t('Book a branch visit', 'Pumili ng branch at oras')}</b><span>{t('Branches near your address are listed first.', 'Unang nakalista ang mga branch na malapit sa iyong address.')}</span></li>
          <li><b>{t('Pay and visit', 'Magbayad at pumunta')}</b><span>{t('GCash, Maya, card, 7-Eleven, banks and more.', 'GCash, Maya, card, 7-Eleven, bangko at iba pa.')}</span></li>
        </ol>
      </section>

      <div className="split section">
        <section>
          <h2>{t('Before you start', 'Bago ka magsimula')}</h2>
          <ul style={{ paddingLeft: '1.2rem', color: 'var(--text-2)', margin: 0 }}>
            <li>{t('Have one valid government ID ready. Your details must match it exactly.', 'Ihanda ang isang valid na government ID. Dapat eksaktong tugma ang iyong detalye rito.')}</li>
            <li>{t('First-time jobseekers may get their first clearance free (RA 11261). You\'ll be asked during the application.', 'Maaaring libre ang unang clearance ng mga first-time jobseeker (RA 11261). Tatanungin ka nito sa aplikasyon.')}</li>
            <li>{t('Your personal data is used only to process your clearance, under the Data Privacy Act of 2012. You give consent when you create your account.',
              'Gagamitin lang ang iyong personal na datos para sa iyong clearance, ayon sa Data Privacy Act of 2012. Magbibigay ka ng pahintulot kapag gumawa ka ng account.')} <Fix f="F7" h="H3" /></li>
          </ul>
        </section>
        <aside className="aside">
          <h2>{t('Other services', 'Iba pang serbisyo')}</h2>
          <ul className="links-list" style={{ margin: 0 }}>
            <li><b>{t('Verify a clearance', 'I-verify ang clearance')}</b><span>{t('For employers checking authenticity (not included in this prototype)', 'Para sa employer na nagsusuri kung tunay (wala sa prototype na ito)')}</span></li>
            <li><b>{t('Help and contact', 'Tulong at kontak')}</b><span>{t('0917 000 0000 (demo), 6 AM to 6 PM', '0917 000 0000 (demo), 6 AM hanggang 6 PM')} <Fix f="F13" h="H10" /></span></li>
          </ul>
        </aside>
      </div>
    </>
  );
}
