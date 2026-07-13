import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServer';
import { getAccessToken, listUpcomingEvents } from '@/lib/google';

export async function GET() {
  const supabase = supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('google_refresh_token')
    .eq('id', user.id)
    .single();

  if (!profile?.google_refresh_token) {
    return NextResponse.json(
      { error: 'No Google refresh token on file. Sign out and sign back in to grant calendar access.' },
      { status: 400 }
    );
  }

  try {
    const accessToken = await getAccessToken(profile.google_refresh_token);
    const events = await listUpcomingEvents(accessToken);
    return NextResponse.json({ events });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
