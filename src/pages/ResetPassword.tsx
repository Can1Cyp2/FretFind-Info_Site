import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Callout from '../components/Callout';
import NotConfigured from '../components/NotConfigured';
import Spinner from '../components/Spinner';
import { SITE } from '../lib/config';
import {
  describeError,
  isSupabaseConfigured,
  requireSupabase,
  supabase,
} from '../lib/supabase';
import { clearAuthParamsFromUrl, consumeAuthLink, readAuthLinkParams } from '../lib/authLink';

type Stage =
  | { kind: 'checking' }
  | { kind: 'ready' }
  | { kind: 'done' }
  | { kind: 'failed'; message: string; expired: boolean };

export default function ResetPassword() {
  const [stage, setStage] = useState<Stage>({ kind: 'checking' });
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    if (!isSupabaseConfigured || !supabase) return;
    const client = supabase; // Local copy so the null check still holds inside the callbacks.

    const params = readAuthLinkParams();

    if (params.errorMessage) {
      setStage({ kind: 'failed', message: params.errorMessage, expired: params.expired });
      clearAuthParamsFromUrl();
      return;
    }

    if (!params.hasToken) {
      client.auth.getSession().then(({ data }) => {
        setStage(
          data.session
            ? { kind: 'ready' }
            : {
                kind: 'failed',
                message: 'This page needs the reset link from your email.',
                expired: false,
              }
        );
      });
      return;
    }

    consumeAuthLink(params).then((result) => {
      clearAuthParamsFromUrl();
      setStage(
        result.ok
          ? { kind: 'ready' }
          : { kind: 'failed', message: result.message, expired: result.expired }
      );
    });
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (password !== confirmation) {
      setError('The two passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const client = requireSupabase();
      const { error: updateError } = await client.auth.updateUser({ password });
      if (updateError) {
        setError(describeError(updateError));
        return;
      }
      await client.auth.signOut(); // Closes the temporary session the reset link created.
      setStage({ kind: 'done' });
    } catch (caught) {
      setError(describeError(caught));
    } finally {
      setBusy(false);
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <>
        <h1>Reset your password</h1>
        <NotConfigured />
      </>
    );
  }

  if (stage.kind === 'checking') {
    return (
      <>
        <h1>Reset your password</h1>
        <Spinner label="Checking your reset link" />
      </>
    );
  }

  if (stage.kind === 'done') {
    return (
      <>
        <p className="result-icon" aria-hidden="true">
          ✅
        </p>
        <h1>Password changed</h1>
        <Callout tone="success">
          <p>Your new password is active. Use it the next time you sign in.</p>
        </Callout>
        <p>
          Go back to the {SITE.appName} app and sign in, or{' '}
          <Link to="/signin">sign in here</Link>.
        </p>
      </>
    );
  }

  if (stage.kind === 'failed') {
    return (
      <>
        <h1>{stage.expired ? 'That reset link has expired' : 'Could not reset your password'}</h1>
        <Callout tone="danger">
          <p>{stage.message}</p>
        </Callout>
        <p>
          Reset links last one hour and work only once.{' '}
          <Link to="/signin">Request a new one</Link> and it will arrive shortly.
        </p>
      </>
    );
  }

  return (
    <>
      <h1>Choose a new password</h1>
      <p className="lede">
        Pick something you do not use anywhere else. You will be signed out of this page
        once it is saved.
      </p>

      {error && (
        <Callout tone="danger">
          <p>{error}</p>
        </Callout>
      )}

      <form onSubmit={handleSubmit} className="card">
        <label className="field">
          <span>New password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={8}
            autoComplete="new-password"
            disabled={busy}
          />
          <small>At least 8 characters.</small>
        </label>

        <label className="field">
          <span>Repeat new password</span>
          <input
            type="password"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            required
            minLength={8}
            autoComplete="new-password"
            disabled={busy}
          />
        </label>

        <button type="submit" className="button button--full" disabled={busy}>
          {busy ? 'Saving…' : 'Save new password'}
        </button>
      </form>
    </>
  );
}
