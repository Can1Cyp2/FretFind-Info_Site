import { Link } from 'react-router-dom';
import { SITE } from '../lib/config';

export default function Terms() {
  return (
    <>
      <h1>Terms of service</h1>
      <p className="page-meta">Effective {SITE.policyEffectiveDate}</p>

      <p className="lede">
        By using {SITE.appName} you agree to these terms. If you do not agree, please do
        not use the app.
      </p>

      <h2>The app</h2>
      <p>
        {SITE.appName} identifies chords from notes chosen on a fretboard, supports
        alternate tunings, and plays back chord progressions. It is free, for personal,
        non-commercial use, and provided by {SITE.developer}.
      </p>

      <h2>Accounts</h2>
      <p>
        An account is optional, and the app works fully without one, at any age. If you do
        create one, give a real email address, keep your password to yourself, and be at
        least 13 years old, since an account means giving us your email. You can close
        your account at any time on the <Link to="/delete-account">deletion page</Link>.
        We may suspend accounts used to abuse the service.
      </p>

      <h2>Acceptable use</h2>
      <p>
        Do not attempt to disrupt the service, reach accounts or data that are not yours,
        or use the app for anything unlawful.
      </p>

      <h2>Your content</h2>
      <p>
        Tunings and progressions you create stay yours. Saving them while signed in gives
        us permission to store them for the sole purpose of giving them back to you, and
        that permission ends when you delete them or your account.
      </p>

      <h2>Accuracy</h2>
      <p>
        The same set of notes can legitimately go by more than one chord name depending
        on musical context, and {SITE.appName} picks the reading it judges most likely.
        Treat its output as a suggestion rather than a final answer.
      </p>

      <h2>Availability and warranties</h2>
      <p>
        {SITE.appName} is provided "as is" and "as available", with no promise of uptime
        and no warranties of any kind, express or implied. Features may change or be
        withdrawn. If the account service is ever shut down, reasonable notice will be
        given in the app.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        To the fullest extent the law allows, {SITE.developer} is not liable for
        indirect, incidental or consequential damages, or for lost data, arising from
        your use of the app. Nothing here limits liability that cannot lawfully be
        limited.
      </p>

      <h2>Changes and governing law</h2>
      <p>
        These terms may be updated; the effective date above will change and material
        changes will be announced in the app. They are governed by the laws of{' '}
        {SITE.governingLaw}, without affecting any protection you have under the consumer
        law of the country you live in.
      </p>

      <h2>Contact</h2>
      <p>
        {SITE.developer}, <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>
      </p>
    </>
  );
}
