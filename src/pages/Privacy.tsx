import { Link } from 'react-router-dom';
import { SITE } from '../lib/config';

export default function Privacy() {
  return (
    <>
      <h1>Privacy policy</h1>
      <p className="page-meta">
        Effective {SITE.policyEffectiveDate} · Applies to the {SITE.appName} mobile app
        and this website
      </p>

      <p className="lede">
        The short version: {SITE.appName} works out chords on your device. An account is
        optional, and if you make one, the only personal information involved is your
        email address and whatever you choose to save. Nothing is sold, there are no
        advertising or analytics trackers, and the app is safe for all ages to use.
      </p>

      <h2>1. Who is responsible</h2>
      <p>
        {SITE.appName} is made and operated by {SITE.developer}, based in Canada, who is
        the data controller for the purposes of the GDPR and equivalent laws. For
        anything in this policy, write to{' '}
        <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>.
      </p>

      <h2>2. What is collected</h2>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Information</th>
              <th scope="col">When</th>
              <th scope="col">Why</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Email address</td>
              <td>Only if you create an account</td>
              <td>
                To identify your account, confirm that the address is yours, and let you
                reset your password
              </td>
            </tr>
            <tr>
              <td>Password</td>
              <td>Only if you create an account</td>
              <td>
                To sign you in. It is stored as a salted hash by our authentication
                provider and is never visible to us in readable form
              </td>
            </tr>
            <tr>
              <td>
                Saved app content: tunings, chord progressions and similar preferences
              </td>
              <td>Only if you save it while signed in</td>
              <td>So it is still there on your next device or after a reinstall</td>
            </tr>
            <tr>
              <td>Technical request logs: IP address, timestamp, user agent</td>
              <td>Whenever your app or browser talks to our server</td>
              <td>
                Kept briefly by our hosting provider to keep the service running and to
                block abuse
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>What is not collected</h3>
      <ul>
        <li>No advertising identifiers, and no ad networks.</li>
        <li>No analytics or behavioural tracking SDKs.</li>
        <li>No location, contacts, photos, microphone or camera access.</li>
        <li>No purchase or payment information, because the app takes no payments.</li>
      </ul>

      <h2>3. Using the app without an account</h2>
      <p>
        Chord identification, alternate tunings and progression playback all run locally.
        If you never sign in, the app does not send your musical work anywhere, and
        anything you save stays in your device's own storage until you delete the app.
      </p>

      <h2>4. Legal basis and consent</h2>
      <p>
        Under Canada's PIPEDA, creating an account is your meaningful consent to the
        processing described above, and you may withdraw it at any time by deleting the
        account. If you are covered by the GDPR or a similar law, the same processing
        rests on two grounds: performing the contract you enter by creating an account
        (your email, password and saved content), and our legitimate interest in keeping
        the service available and secure (technical logs). You are never asked to consent
        to marketing, because none is sent.
      </p>

      <h2>5. Who your data is shared with</h2>
      <p>
        Your information is not sold, rented or traded, and it is not shared for
        advertising. It is handled by exactly two categories of provider:
      </p>
      <ul>
        <li>
          <strong>Supabase</strong> hosts the database and the authentication service.
          Your email address, password hash and saved content live there.
        </li>
        <li>
          <strong>GitHub Pages</strong> serves this website. GitHub receives the ordinary
          request logs any web host does.
        </li>
      </ul>
      <p>
        Beyond that, information is disclosed only where the law requires it, or where it
        is genuinely necessary to investigate abuse of the service.
      </p>

      <h2>6. Where your data is stored</h2>
      <p>
        Data is stored in the region chosen for our Supabase project and may be processed
        in a country other than yours. Where information is transferred out of the
        UK or European Economic Area, it is covered by the standard contractual clauses
        our provider has in place.
      </p>

      <h2>7. How long it is kept</h2>
      <ul>
        <li>
          <strong>Account data</strong> is kept for as long as your account exists.
          Delete the account and it goes with it.
        </li>
        <li>
          <strong>Deleted accounts</strong> are removed from the live database
          immediately. Encrypted backups roll off after about{' '}
          {SITE.backupRetentionDays} days, after which no copy remains.
        </li>
        <li>
          <strong>Technical logs</strong> are retained for a short period by the hosting
          provider, then discarded.
        </li>
      </ul>

      <h2>8. Your rights</h2>
      <p>Wherever you live, you can:</p>
      <ul>
        <li>ask what information is held about you and get a copy of it</li>
        <li>have inaccurate information corrected</li>
        <li>
          have everything deleted, which you can do yourself on the{' '}
          <Link to="/delete-account">deletion page</Link> without asking us
        </li>
        <li>object to processing, or ask that it be restricted</li>
        <li>withdraw from the service entirely by deleting your account</li>
      </ul>
      <p>
        Email <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a> to exercise
        any of these. Requests are answered within 30 days, and you are never charged for
        making one.
      </p>

      <h2>9. Security</h2>
      <p>
        Traffic to and from the app and this site is encrypted with TLS. Passwords are
        stored only as salted hashes. Database access is restricted by row-level security
        policies so that one account cannot read another's data. No system is perfectly
        secure, but if a breach ever affects your information you will be told promptly
        and directly.
      </p>

      <h2>10. Children and younger users</h2>
      <p>
        {SITE.appName} is an educational music tool and its content is suitable for all
        ages. There are no advertisements, no in-app purchases, no messaging or social
        features, no user-generated content from strangers, and no analytics or
        advertising trackers. Every feature of the app is safe for a child to use.
      </p>
      <p>
        The app works fully without an account, and used that way it collects no personal
        information at all. Nothing leaves the device.
      </p>
      <p>
        Accounts are the one exception, because creating one means giving us an email
        address. For that reason accounts are limited to users aged 13 and over, and we
        do not knowingly create them for younger children. If you are a parent or
        guardian and believe your child has created an account, email{' '}
        <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a> and it will be
        deleted along with all of its data.
      </p>
      <p>
        Children under 13 are welcome to use {SITE.appName}, simply without signing in.
      </p>

      <h2>11. Changes to this policy</h2>
      <p>
        If this policy changes, the effective date at the top changes with it, and
        material changes will be announced in the app before they take effect. The
        current version is always at{' '}
        <a href={`${SITE.siteUrl}/privacy`}>{SITE.siteUrl}/privacy</a>.
      </p>

      <h2>12. Contact</h2>
      <p>
        {SITE.developer}, <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>
      </p>
      <p className="muted">
        If you are in the EEA or UK and are unhappy with our response, you have the right
        to complain to your local data protection authority.
      </p>
    </>
  );
}
