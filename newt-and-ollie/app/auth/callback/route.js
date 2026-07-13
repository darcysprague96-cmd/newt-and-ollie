import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServer';

// Google redirects here after login. We exchange the code for a Supabase
// session, then — if Google handed back a refresh token (first login, or
// after prompt=consent) — save it on the user's profile row so the server
// can push events to Google Calendar later without asking them to log in again.
export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');

  if (code) {
    const supabase = supabaseServer();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data?.session) {
      const providerRefreshToken = data.session.provider_refresh_token;
      const user = data.session.user;

      if (providerRefreshToken) {
        await supabase.from('profiles').upsert({
          id: user.id,
          email: user.email,
          google_refresh_token: providerRefreshToken,
          updated_at: new Date().toISOString(),
        });
      } else {
        // No refresh token this time (e.g. Google decided not to re-issue one).
        // Make sure a profile row still exists so the app doesn't break.
        await supabase.from('profiles').upsert(
          { id: user.id, email: user.email, updated_at: new Date().toISOString() },
          { onConflict: 'id', ignoreDuplicates: true }
        );
      }
    }
  }

  return NextResponse.redirect(`${origin}/dashboard`);
}
