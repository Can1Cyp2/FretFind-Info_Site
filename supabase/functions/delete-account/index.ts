// Runs on Deno, not in the browser. Deploy with: supabase functions deploy delete-account
import { createClient } from 'jsr:@supabase/supabase-js@2';

// Add every table holding user rows here, children first, or its rows survive deletion.
const USER_DATA_TABLES: ReadonlyArray<{ table: string; userIdColumn: string }> = [
  // { table: 'saved_progressions', userIdColumn: 'user_id' },
  // { table: 'saved_tunings', userIdColumn: 'user_id' },
];

const USER_STORAGE_BUCKETS: readonly string[] = [];

const ALLOWED_ORIGINS = [
  'https://can1cyp2.github.io',
  'http://localhost:5173',
] as const;

function corsHeaders(origin: string | null): Record<string, string> {
  const allowed =
    origin && (ALLOWED_ORIGINS as readonly string[]).includes(origin)
      ? origin
      : ALLOWED_ORIGINS[0];

  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

function json(body: unknown, status: number, origin: string | null): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(origin), 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (request: Request): Promise<Response> => {
  const origin = request.headers.get('Origin');

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }

  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405, origin);
  }

  const authHeader = request.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return json({ error: 'Missing sign-in token. Please sign in again.' }, 401, origin);
  }
  const accessToken = authHeader.slice('Bearer '.length);

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const secretKey =
    Deno.env.get('SUPABASE_SECRET_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!supabaseUrl || !secretKey) {
    console.error('delete-account is missing SUPABASE_URL or the secret key');
    return json({ error: 'The server is misconfigured. Nothing was deleted.' }, 500, origin);
  }

  const admin = createClient(supabaseUrl, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Identity comes from the verified token, never the request body, so nobody can
  // ask us to delete somebody else's account.
  const { data: userData, error: userError } = await admin.auth.getUser(accessToken);
  const user = userData?.user;
  if (userError || !user) {
    return json({ error: 'Your session has expired. Please sign in again.' }, 401, origin);
  }

  const userId = user.id;
  const deleted: Record<string, number> = {};

  for (const { table, userIdColumn } of USER_DATA_TABLES) {
    const { data, error } = await admin
      .from(table)
      .delete()
      .eq(userIdColumn, userId)
      .select('*');

    if (error) {
      console.error(`delete-account: failed clearing ${table} for ${userId}`, error);
      return json(
        { error: `Could not delete your ${table} data, so nothing was removed.` },
        500,
        origin
      );
    }
    deleted[table] = data?.length ?? 0;
  }

  for (const bucket of USER_STORAGE_BUCKETS) {
    const { data: files, error: listError } = await admin.storage.from(bucket).list(userId);
    if (listError) {
      console.error(`delete-account: failed listing ${bucket} for ${userId}`, listError);
      return json({ error: 'Could not delete your files, so nothing was removed.' }, 500, origin);
    }
    if (files && files.length > 0) {
      const paths = files.map((file) => `${userId}/${file.name}`);
      const { error: removeError } = await admin.storage.from(bucket).remove(paths);
      if (removeError) {
        console.error(`delete-account: failed removing files in ${bucket}`, removeError);
        return json({ error: 'Could not delete your files, so nothing was removed.' }, 500, origin);
      }
      deleted[`storage:${bucket}`] = paths.length;
    }
  }

  // false means a hard delete, so the email address is genuinely free to sign up again.
  const { error: deleteError } = await admin.auth.admin.deleteUser(userId, false);
  if (deleteError) {
    console.error(`delete-account: failed deleting auth user ${userId}`, deleteError);
    return json({ error: 'Could not delete your account. Please contact support.' }, 500, origin);
  }

  return json({ success: true, deleted }, 200, origin);
});
