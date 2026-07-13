// Server-only helpers for talking to the Google Calendar API using the
// refresh token we saved on the user's profile row when they first logged in.

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const CALENDAR_ID = process.env.GOOGLE_CALENDAR_ID;

export async function getAccessToken(refreshToken) {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to refresh Google token: ${res.status} ${text}`);
  }

  const data = await res.json();
  return data.access_token;
}

export async function listUpcomingEvents(accessToken, { maxResults = 15 } = {}) {
  const now = new Date();
  const in21Days = new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000);

  const url = new URL(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(CALENDAR_ID)}/events`
  );
  url.searchParams.set('timeMin', now.toISOString());
  url.searchParams.set('timeMax', in21Days.toISOString());
  url.searchParams.set('singleEvents', 'true');
  url.searchParams.set('orderBy', 'startTime');
  url.searchParams.set('maxResults', String(maxResults));

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to list events: ${res.status} ${text}`);
  }

  const data = await res.json();
  return data.items || [];
}

export async function createEvent(accessToken, { summary, description, startISO, endISO, allDay }) {
  const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(CALENDAR_ID)}/events`;

  const body = allDay
    ? {
        summary,
        description,
        start: { date: startISO.slice(0, 10) },
        end: { date: endISO.slice(0, 10) },
      }
    : {
        summary,
        description,
        start: { dateTime: startISO },
        end: { dateTime: endISO },
      };

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to create event: ${res.status} ${text}`);
  }

  return res.json();
}
