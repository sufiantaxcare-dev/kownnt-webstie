// Business email: what kownt.ai does with a connected Gmail or Microsoft 365 account.
// Carried over word for word from the old home page (Dec 2026). Google's OAuth verification
// expects the home page to explain this and to state the Limited Use commitment, so keep it here.

export function Email(): React.JSX.Element {
  return (
    <section className="sec sec-mist email" id="email" aria-labelledby="email-title">
      <div className="wrap">
        <div className="email-card" data-rv="">
          <div className="email-head">
            <span className="eyebrow">Business email</span>
            <h2 className="h1" id="email-title">
              Send from your own Gmail or Microsoft&nbsp;365 address.
            </h2>
            <p className="lead">
              Connecting your business email is optional. If you do, invoices and quotes reach customers from your own address, and
              their replies land next to the invoice they are about. Disconnect any time, in kownt.ai or from your Google or Microsoft
              account. <a href="/privacy#google-microsoft">What we access and why</a>.
            </p>
          </div>
          <div className="email-lists">
            <div>
              <h3>What kownt.ai does</h3>
              <ul className="email-do">
                <li>Sends the invoices, quotes and reminders you ask it to, from your address.</li>
                <li>If you switch on reply tracking, reads replies to those emails so they appear on the right invoice, quote or bill.</li>
                <li>Shows which account is connected, using your name and email address.</li>
              </ul>
            </div>
            <div>
              <h3>What it never does</h3>
              <ul className="email-dont">
                <li>Read or keep your personal or unrelated email.</li>
                <li>Use your email to train AI models.</li>
                <li>Sell your data or use it for advertising.</li>
              </ul>
            </div>
          </div>
          <p className="email-fine">
            kownt.ai’s use and transfer to any other app of information received from Google APIs will adhere to the{' '}
            <a href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</a>, including the
            Limited Use requirements.
          </p>
        </div>
      </div>
    </section>
  );
}
