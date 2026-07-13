import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServer';
import { getAccessToken, createEvent } from '@/lib/google';

// Called only when the user explicitly taps "Push to calendar" — nothing in
// this app ever writes to Google Calendar automatically.
export async function POST(request) {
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

  const body = await request.json();
  const { summary, description, startISO, endISO, allDay } = body;

  if (!summary || !startISO || !endISO) {
    return NextResponse.json({ error: 'Missing summary, startISO, or endISO' }, { status: 400 });
  }

  try {
    const accessToken = await getAccessToken(profile.google_refresh_token);
    const event = await createEvent(accessToken, { summary, description, startISO, endISO, allDay });
    return NextResponse.json({ event });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
