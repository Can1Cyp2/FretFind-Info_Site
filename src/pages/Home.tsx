import { Link } from 'react-router-dom';
import { SITE } from '../lib/config';

export default function Home() {
  return (
    <>
      <h1>{SITE.appName}</h1>
      <p className="lede">
        A reverse chord finder for guitarists: pick notes on a fretboard and it tells you what
        you are playing. This site holds the legal and account pages for the app.
      </p>

      <div className="card-grid">
        <Link to="/privacy" className="card">
          <strong>Privacy policy</strong>
          <p>What the app collects, why, and for how long.</p>
        </Link>
        <Link to="/delete-account" className="card">
          <strong>Delete your account</strong>
          <p>Erase your account and everything stored with it.</p>
        </Link>
        <Link to="/terms" className="card">
          <strong>Terms of service</strong>
          <p>The rules that apply when you use the app.</p>
        </Link>
        <Link to="/support" className="card">
          <strong>Support</strong>
          <p>Bugs, questions and privacy requests.</p>
        </Link>
      </div>

      <p className="muted">
        An account is optional. {SITE.appName} works entirely on your device without one.
        Signing in only exists so your saved tunings and progressions follow you to a new
        phone.
      </p>
    </>
  );
}
