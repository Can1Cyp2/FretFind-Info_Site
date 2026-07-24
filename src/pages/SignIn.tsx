import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Callout from '../components/Callout';
import NotConfigured from '../components/NotConfigured';
import Spinner from '../components/Spinner';
import { SITE } from '../lib/config';
import { useAuth } from '../lib/AuthContext';
import { describeError, isSupabaseConfigured, requireSupabase } from '../lib/supabase';
import { routeUrl } from '../lib/urls';

type Mode = 'signin' | 'signup' | 'forgot';

const MODE_LABELS: Record<Mode, string> = {
  signin: 'Sign in',
  signup: 'Create account',
  forgot: 'Reset password',
};

export default function SignIn() {
  const { user, loading, signOut } = useAuth();

  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
    setNotice(null);
    setNeedsConfirmation(false);
    setPassword('');
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    setNeedsConfirmation(false);

    const supabase = requireSupabase();

    try {
      if (mode === 'signin') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          const message = describeError(signInError);
          if (message.toLowerCase().includes('not confirmed')) {
            setNeedsConfirmation(true);
          }
          setError(message);
        } else {
          setPassword('');
        }
      } else if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: routeUrl('confirm') }, // Where the email link sends them back to.
        });
        if (signUpError) {
          setError(describeError(signUpError));
        } else if (data.session) {
          setPassword('');
        } else {
          setNotice(
            `Check ${email.trim()} for a confirmation link. Open it and your account is ready. The link expires, so use it soon.`
          );
          setPassword('');
        }
      } else {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          { redirectTo: routeUrl('reset-password') }
        );
        if (resetError) {
          setError(describeError(resetError));
        } else {
          setNotice(
            `If an account exists for ${email.trim()}, a password reset link is on its way. It is valid for one hour.`
          );
        }
      }
    } catch (caught) {
      setError(describeError(caught));
    } finally {
      setBusy(false);
    }
  }

  async function resendConfirmation() {
    setBusy(true);
    setError(null);
    try {
      const { error: resendError } = await requireSupabase().auth.resend({
        type: 'signup',
        email: email.trim(),
        options: { emailRedirectTo: routeUrl('confirm') },
      });
      if (resendError) {
        setError(describeError(resendError));
      } else {
        setNeedsConfirmation(false);
        setNotice(`A new confirmation link is on its way to ${email.trim()}.`);
      }
    } finally {
      setBusy(false);
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <>
        <h1>Sign in</h1>
        <NotConfigured />
      </>
    );
  }

  if (loading) {
    return (
      <>
        <h1>Account</h1>
        <Spinner />
      </>
    );
  }

  if (user) {
    return (
      <>
        <h1>Your account</h1>
        <div className="card">
          <p>
            Signed in as <strong>{user.email}</strong>
          </p>
          <p className="muted">
            Account created{' '}
            {new Date(user.created_at).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
          <div className="button-row">
            <button type="button" className="button button--secondary" onClick={signOut}>
              Sign out
            </button>
            <Link to="/delete-account" className="button button--danger">
              Delete account
            </Link>
          </div>
        </div>
        <p className="muted">
          This website only handles account admin. To use {SITE.appName} itself, open the
          app on your phone.
        </p>
      </>
    );
  }

  return (
    <>
      <h1>{MODE_LABELS[mode]}</h1>
      <p className="lede">
        Your {SITE.appName} account is what lets your saved tunings and progressions
        follow you between devices. It is the same account you use in the app.
      </p>

      <div className="tab-row" role="tablist" aria-label="Account actions">
        {(['signin', 'signup'] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={mode === value}
            onClick={() => switchMode(value)}
          >
            {MODE_LABELS[value]}
          </button>
        ))}
      </div>

      {error && (
        <Callout tone="danger">
          <p>{error}</p>
          {needsConfirmation && (
            <p>
              <button
                type="button"
                className="button--link"
                onClick={resendConfirmation}
                disabled={busy}
              >
                Send me a new confirmation email
              </button>
            </p>
          )}
        </Callout>
      )}

      {notice && (
        <Callout tone="success">
          <p>{notice}</p>
        </Callout>
      )}

      <form onSubmit={handleSubmit} className="card">
        <label className="field">
          <span>Email address</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="email"
            disabled={busy}
          />
        </label>

        {mode !== 'forgot' && (
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={mode === 'signup' ? 8 : undefined}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              disabled={busy}
            />
            {mode === 'signup' && <small>At least 8 characters.</small>}
          </label>
        )}

        <button type="submit" className="button button--full" disabled={busy}>
          {busy ? 'Working…' : MODE_LABELS[mode]}
        </button>
      </form>

      <p className="muted">
        {mode === 'forgot' ? (
          <button type="button" className="button--link" onClick={() => switchMode('signin')}>
            Back to sign in
          </button>
        ) : (
          <button type="button" className="button--link" onClick={() => switchMode('forgot')}>
            Forgot your password?
          </button>
        )}
      </p>

      {mode === 'signup' && (
        <p className="muted">
          Creating an account means you accept the <Link to="/terms">terms of service</Link>{' '}
          and the <Link to="/privacy">privacy policy</Link>.
        </p>
      )}
    </>
  );
}
