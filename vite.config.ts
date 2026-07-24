import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const SECRET_KEY_MARKERS = ['sb_secret_', 'service_role'];

// VITE_ variables are inlined into the bundle, so a secret key here would be public.
function assertNoSecretKeys(env: Record<string, string>): void {
  const leaked = Object.entries(env)
    .filter(([name]) => name.startsWith('VITE_'))
    .filter(([, value]) => SECRET_KEY_MARKERS.some((marker) => value.includes(marker)))
    .map(([name]) => name);

  if (leaked.length > 0) {
    throw new Error(
      `Refusing to build: ${leaked.join(', ')} looks like a Supabase secret key, which would ` +
        'be published to every visitor. Only the publishable key may go in a VITE_ variable.'
    );
  }
}

export default defineConfig(({ mode }) => {
  assertNoSecretKeys(loadEnv(mode, process.cwd(), 'VITE_'));

  return {
    plugins: [react()],
    base: '/FretFind-Info_Site/',
    build: { outDir: 'dist', sourcemap: false },
  };
});
