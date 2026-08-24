import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServer';

// Google redirects here after login. We exchange the code for a Supabase
// session, then save the refresh token, then redirect. If anything fails,
// we send the user back to /login with the real error message.
export async function GET(request) {
    const { searchParams, origin } = new URL(request.url);
    const code = searchParams.get('code');

  if (!code) {
        return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent('No code returned from Google')}`);
  }

  const supabase = supabaseServer();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data?.session) {
        return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(error?.message || 'No session created')}`);
  }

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
        await supabase.from('profiles').upsert(
          { id: user.id, email: user.email, updated_at: new Date().toISOString() },
          { onConflict: 'id', ignoreDuplicates: true }
              );
  }

  return NextResponse.redirect(`${origin}/dashboard`);
}
