'use client';

import { useSearchParams } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabaseClient';

export default function LoginForm() {
  const searchParams = useSearchParams();
  const error = searchParams.get('error');

const handleLogin = async () => {
  const supabase = supabaseBrowser();
  await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      scopes:
        'https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/userinfo.email',
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
  });
};

return (
  <main className="min-h-screen flex flex-col items-center justify-center bg-cream px-6 text-center">
  <h1 className="text-2xl font-bold text-ink mb-2">Newt & Ollie</h1>
  <p className="text-sm text-ink/60 mb-8">Darcy + Bryan&apos;s household hub</p>
  {error && (
    <div className="mb-6 max-w-xs bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg p-3">
    Sign-in failed: {error}
   </div>
   )}
  <button
  onClick={handleLogin}
  className="bg-ink text-white px-6 py-3 rounded-full font-semibold text-sm"
  >
    Sign in with Google
    </button>
  <p className="text-xs text-ink/40 mt-6 max-w-xs">
    Only darcysprague96@gmail.com and Bryan&apos;s Google account can sign in —
  access is locked down in the Google Cloud OAuth consent screen.
    </p>
    </main>
  );
}
