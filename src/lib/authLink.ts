import type { EmailOtpType } from '@supabase/supabase-js';
import { requireSupabase, describeError } from './supabase';

const VALID_OTP_TYPES: readonly EmailOtpType[] = [
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email_change',
  'email',
];

export type AuthLinkParams = {
  errorMessage: string | null;
  expired: boolean;
  tokenHash: string | null;
  otpType: EmailOtpType | null;
  code: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  hasToken: boolean;
};

// A Supabase email link carries its token as ?token_hash=, ?code= or #access_token=,
// depending on the email template and auth flow, so all three are read here.
export function readAuthLinkParams(): AuthLinkParams {
  const query = new URLSearchParams(window.location.search);
  const fragment = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const read = (key: string) => query.get(key) ?? fragment.get(key);

  const errorCode = read('error_code') ?? read('error');
  const errorDescription = read('error_description');
  const rawType = read('type');

  const tokenHash = read('token_hash');
  const code = read('code');
  const accessToken = read('access_token');
  const refreshToken = read('refresh_token');

  const combined = `${errorCode ?? ''} ${errorDescription ?? ''}`.toLowerCase();

  return {
    errorMessage: errorCode ? (errorDescription ?? errorCode).replace(/\+/g, ' ') : null,
    expired: combined.includes('expired') || combined.includes('otp_expired'),
    tokenHash,
    otpType: VALID_OTP_TYPES.includes(rawType as EmailOtpType)
      ? (rawType as EmailOtpType)
      : null,
    code,
    accessToken,
    refreshToken,
    hasToken: Boolean(tokenHash || code || (accessToken && refreshToken)),
  };
}

export type ConsumeResult = { ok: true } | { ok: false; message: string; expired: boolean };

// Tokens are single-use, so this must run exactly once per page load.
export async function consumeAuthLink(params: AuthLinkParams): Promise<ConsumeResult> {
  const supabase = requireSupabase();

  try {
    if (params.tokenHash) {
      const type = params.otpType ?? 'email';
      const { error } = await supabase.auth.verifyOtp({ token_hash: params.tokenHash, type });
      return error ? failure(error) : { ok: true };
    }

    if (params.code) {
      const { error } = await supabase.auth.exchangeCodeForSession(params.code);
      return error ? failure(error) : { ok: true };
    }

    if (params.accessToken && params.refreshToken) {
      const { error } = await supabase.auth.setSession({
        access_token: params.accessToken,
        refresh_token: params.refreshToken,
      });
      return error ? failure(error) : { ok: true };
    }

    return {
      ok: false,
      message: 'This link does not contain a confirmation token.',
      expired: false,
    };
  } catch (error) {
    return { ok: false, message: describeError(error), expired: false };
  }
}

function failure(error: unknown): ConsumeResult {
  const message = describeError(error);
  const lowered = message.toLowerCase();
  return {
    ok: false,
    message,
    expired:
      lowered.includes('expired') ||
      lowered.includes('invalid') ||
      lowered.includes('already been used'),
  };
}

export function clearAuthParamsFromUrl(): void {
  window.history.replaceState(null, '', window.location.pathname);
}
