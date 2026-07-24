import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Callout from '../components/Callout';
import NotConfigured from '../components/NotConfigured';
import Spinner from '../components/Spinner';
import { SITE } from '../lib/config';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { clearAuthParamsFromUrl, consumeAuthLink, readAuthLinkParams } from '../lib/authLink';

type State =
  | { kind: 'working' }
  | { kind: 'confirmed'; email: string | null }
  | { kind: 'alreadySignedIn'; email: string | null }
  | { kind: 'noToken' }
  | { kind: 'failed'; message: string; expired: boolean };

export default function Confirm() {
  const [state, setState] = useState<State>({ kind: 'working' });
  const navigate = useNavigate();

  // Tokens are single-use, and StrictMode runs effects twice in development.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    if (!isSupabaseConfigured || !supabase) return;
    const client = supabase; // Local copy so the null check still holds inside the callbacks.

    const params = readAuthLinkParams();

    if (params.otpType === 'recovery') {
      navigate(`/reset-password${window.location.search}${window.location.hash}`, {
        replace: true,
      });
      return;
    }

    if (params.errorMessage) {
      setState({ kind: 'failed', message: params.errorMessage, expired: params.expired });
      clearAuthParamsFromUrl();
      return;
    }

    if (!params.hasToken) {
      client.auth.getSession().then(({ data }) => {
        setState(
          data.session
            ? { kind: 'alreadySignedIn', email: data.session.user.email ?? null }
            : { kind: 'noToken' }
        );
      });
      return;
    }

    consumeAuthLink(params).then(async (result) => {
      clearAuthParamsFromUrl();
      if (!result.ok) {
        setState({ kind: 'failed', message: result.message, expired: result.expired });
        return;
      }
      const { data } = await client.auth.getUser();
      setState({ kind: 'confirmed', email: data.user?.email ?? null });
    });
  }, [navigate]);

  if (!isSupabaseConfigured) {
    return (
      <>
        <h1>Confirm your email</h1>
        <NotConfigured />
      </>
    );
  }

  if (state.kind === 'working') {
    return (
      <>
        <h1>Confirming your email…</h1>
        <Spinner label="Checking your confirmation link" />
      </>
    );
  }

  if (state.kind === 'confirmed' || state.kind === 'alreadySignedIn') {
    const isNew = state.kind === 'confirmed';
    return (
      <>
        <p className="result-icon" aria-hidden="true">
          ✅
        </p>
        <h1>Your account is confirmed</h1>
        <Callout tone="success">
          <p>
            {isNew
              ? `${state.email ?? 'Your email address'} is confirmed. Your ${SITE.appName} account is ready to use.`
              : `${state.email ?? 'Your email address'} is already confirmed.`}
          </p>
        </Callout>
        <p>
          You can close this page and go back to the {SITE.appName} app, then sign in
          there with the email and password you just registered.
        </p>
        <div className="card">
          <h2>While you are here</h2>
          <ul>
            <li>
              <Link to="/privacy">What the app does with your data</Link>
            </li>
            <li>
              <Link to="/delete-account">Delete your account and all of its data</Link>
            </li>
            <li>
              <Link to="/support">Get help</Link>
            </li>
          </ul>
        </div>
      </>
    );
  }

  if (state.kind === 'noToken') {
    return (
      <>
        <h1>Confirm your email</h1>
        <p>
          This page confirms a new {SITE.appName} account, but the address you opened has
          no confirmation link in it.
        </p>
        <p>
          Open the link in the email we sent you instead. If it has expired, you can{' '}
          <Link to="/signin">send yourself a new one</Link>.
        </p>
      </>
    );
  }

  return (
    <>
      <p className="result-icon" aria-hidden="true">
        ⚠️
      </p>
      <h1>{state.expired ? 'That link has expired' : 'Could not confirm your email'}</h1>
      <Callout tone="danger">
        <p>{state.message}</p>
      </Callout>
      {state.expired ? (
        <p>
          Confirmation links stop working after a while, and each one can only be used
          once. <Link to="/signin">Request a fresh link</Link> and it will arrive within a
          minute or two.
        </p>
      ) : (
        <p>
          Try <Link to="/signin">requesting a new confirmation email</Link>. If it still
          will not work, email{' '}
          <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a> and your account
          will be confirmed by hand.
        </p>
      )}
    </>
  );
}
