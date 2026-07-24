import { Link } from 'react-router-dom';
import { SITE } from '../lib/config';

export default function Support() {
  return (
    <>
      <h1>Support</h1>
      <p className="lede">
        {SITE.appName} is made by one person. Email is the only support channel, and it
        is read by a human.
      </p>

      <div className="card">
        <p>
          <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>
        </p>
        <p className="muted">
          Replies usually within a few days. Privacy and deletion requests are answered
          within 30 days at the latest.
        </p>
      </div>

      <h2>Common questions</h2>

      <h3>I want my account and data gone</h3>
      <p>
        You do not need to ask. Go to <Link to="/delete-account">Delete account</Link>,
        sign in, and confirm.
      </p>

      <h3>I never got the confirmation email</h3>
      <p>
        Check your spam folder. Links expire, so request a new one from the{' '}
        <Link to="/signin">sign-in page</Link> if the message is old.
      </p>

      <h3>I forgot my password</h3>
      <p>
        Use "Forgot your password?" on the <Link to="/signin">sign-in page</Link>. The
        reset link lasts one hour.
      </p>

      <h3>A chord is named wrong</h3>
      <p>
        Send the tuning, the exact fret positions, and the name you expected. Chord
        naming has real ambiguity in it, so detail helps.
      </p>
    </>
  );
}
