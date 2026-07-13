'use client';

import { supabaseBrowser } from '@/lib/supabaseClient';

export default function LoginPage() {
  const handleLogin = async () => {
    const supabase = supabaseBrowser();
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        // calendar.events scope lets the app create events on your behalf.
        // access_type=offline + prompt=consent makes Google hand back a refresh
        // token every time, which we need for the server to push events later.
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
