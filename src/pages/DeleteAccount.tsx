import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Callout from '../components/Callout';
import NotConfigured from '../components/NotConfigured';
import Spinner from '../components/Spinner';
import { SITE } from '../lib/config';
import { useAuth } from '../lib/AuthContext';
import { describeError, isSupabaseConfigured, requireSupabase } from '../lib/supabase';

const CONFIRMATION_PHRASE = 'DELETE MY ACCOUNT'; // Typed by hand as the last step before deleting.

export default function DeleteAccount() {
  const { user, loading, signOut } = useAuth();

  const [password, setPassword] = useState('');
  const [phrase, setPhrase] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleted, setDeleted] = useState(false);

  const phraseMatches = phrase.trim().toUpperCase() === CONFIRMATION_PHRASE;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!user?.email || !phraseMatches) return;

    setBusy(true);
    setError(null);

    const supabase = requireSupabase();

    try {
      // Re-authenticate: a session left open on a borrowed device should not be enough.
      const { error: reauthError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password,
      });
      if (reauthError) {
        setError('That password is not correct. Nothing has been deleted.');
        return;
      }

      const { error: functionError } = await supabase.functions.invoke('delete-account', {
        method: 'POST',
      });

      if (functionError) {
        setError(await readFunctionError(functionError));
        return;
      }

      await signOut(); // The account is gone, so the session in this tab is meaningless.
      setDeleted(true);
    } catch (caught) {
      setError(describeError(caught));
    } finally {
      setBusy(false);
    }
  }

  if (deleted) {
    return (
      <>
        <p className="result-icon" aria-hidden="true">
          ✅
        </p>
        <h1>Your account has been deleted</h1>
        <Callout tone="success">
          <p>
            Your {SITE.appName} account, your email address and everything saved with it
            have been erased from our database.
          </p>
        </Callout>
        <p>
          Encrypted backups are kept for about {SITE.backupRetentionDays} days for
          disaster recovery and then expire on their own. After that no copy of your data
          remains anywhere.
        </p>
        <p>
          Anything the app saved on your phone itself is still on your phone. Uninstalling{' '}
          {SITE.appName} removes it.
        </p>
        <p>
          <Link to="/">Back to the home page</Link>
        </p>
      </>
    );
  }

  return (
    <>
      <h1>Delete your account</h1>
      <p className="lede">
        This erases your {SITE.appName} account and everything stored with it. It is
        immediate, and it cannot be undone.
      </p>

      <div className="card">
        <h2>What gets deleted</h2>
        <ul>
          <li>Your email address and password</li>
          <li>Your saved tunings, chord progressions and app preferences</li>
          <li>Your account record itself, so the address can be used to sign up again</li>
        </ul>
        <h3>What does not</h3>
        <ul>
          <li>
            Anything {SITE.appName} saved locally on your phone. Uninstall the app to
            clear that
          </li>
          <li>
            Encrypted backups, which expire on their own after about{' '}
            {SITE.backupRetentionDays} days
          </li>
          <li>
            Emails you have sent to support, unless you ask for those to be deleted too
          </li>
        </ul>
      </div>

      {!isSupabaseConfigured ? (
        <NotConfigured />
      ) : loading ? (
        <Spinner />
      ) : !user ? (
        <>
          <Callout tone="info">
            <p>
              <strong>Sign in first.</strong> We can only delete an account once we know
              it is yours.
            </p>
          </Callout>
          <p>
            <Link to="/signin" className="button">
              Sign in to continue
            </Link>
          </p>
          <p className="muted">
            Cannot sign in, because of a forgotten password or lost access to the email?
            Write to{' '}
            <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a> from the
            address on the account and it will be deleted for you within 30 days.
          </p>
        </>
      ) : (
        <>
          <Callout tone="danger">
            <p>
              <strong>This cannot be undone.</strong> Deleting{' '}
              <strong>{user.email}</strong> permanently removes the account and its data.
              There is no recovery and no grace period.
            </p>
          </Callout>

          {error && (
            <Callout tone="danger">
              <p>{error}</p>
            </Callout>
          )}

          <form onSubmit={handleSubmit} className="card">
            <label className="field">
              <span>Confirm your password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                autoComplete="current-password"
                disabled={busy}
              />
              <small>
                Signed in with a magic link and never set a password? Use{' '}
                <Link to="/signin">Forgot password</Link> to set one first.
              </small>
            </label>

            <label className="field">
              <span>
                Type <span className="mono">{CONFIRMATION_PHRASE}</span> to confirm
              </span>
              <input
                type="text"
                value={phrase}
                onChange={(event) => setPhrase(event.target.value)}
                required
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                disabled={busy}
              />
            </label>

            <div className="button-row">
              <button
                type="submit"
                className="button button--danger"
                disabled={busy || !phraseMatches || password.length === 0}
              >
                {busy ? 'Deleting…' : 'Permanently delete my account'}
              </button>
              <Link to="/signin" className="button button--secondary">
                Cancel
              </Link>
            </div>
          </form>
        </>
      )}
    </>
  );
}

// invoke() leaves the server's message unread in error.context, which is a raw Response.
async function readFunctionError(error: unknown): Promise<string> {
  if (error && typeof error === 'object' && 'context' in error) {
    const context = (error as { context: unknown }).context;
    if (context instanceof Response) {
      try {
        const body = (await context.clone().json()) as { error?: string };
        if (body.error) return body.error;
      } catch {
        // Not JSON, so fall through to the generic message.
      }
    }
  }
  return `${describeError(error)} Your account has not been deleted. Please try again, or email ${SITE.supportEmail}.`;
}
