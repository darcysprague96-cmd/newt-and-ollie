'use client';

import { useEffect, useState } from 'react';

function fmtDate(dt) {
  return new Date(dt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}
function fmtTime(dt) {
  return new Date(dt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export default function CalendarPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pushing, setPushing] = useState(false);
  const [pushResult, setPushResult] = useState(null);
  const [form, setForm] = useState({
    summary: '',
    date: new Date().toISOString().slice(0, 10),
    time: '18:00',
    durationMins: 30,
  });

  useEffect(() => {
    loadEvents();
  }, []);

  async function loadEvents() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/calendar/list');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load');
      setEvents(data.events || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handlePush(e) {
    e.preventDefault();
    setPushing(true);
    setPushResult(null);

    const start = new Date(`${form.date}T${form.time}:00`);
    const end = new Date(start.getTime() + form.durationMins * 60 * 1000);

    try {
      const res = await fetch('/api/calendar/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          summary: form.summary,
          startISO: start.toISOString(),
          endISO: end.toISOString(),
          allDay: false,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to push');
      setPushResult({ ok: true, message: `Added "${form.summary}" to the calendar.` });
      setForm((f) => ({ ...f, summary: '' }));
      loadEvents();
    } catch (err) {
      setPushResult({ ok: false, message: err.message });
    } finally {
      setPushing(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-black/5 p-4">
        <p className="font-bold text-sm mb-3">Upcoming on Darcy+Bryan</p>
        {loading ? (
          <p className="text-sm text-ink/40">Loading…</p>
        ) : error ? (
          <p className="text-sm text-red-500">{error}</p>
        ) : events.length === 0 ? (
          <p className="text-sm text-ink/40">Nothing in the next 3 weeks.</p>
        ) : (
          <div className="space-y-2">
            {events.map((ev) => (
              <div key={ev.id} className="flex gap-3 text-sm border-b border-black/5 pb-2 last:border-0">
                <div className="w-20 shrink-0 text-xs text-ink/40 pt-0.5">
                  {fmtDate(ev.start.dateTime || ev.start.date)}
                </div>
                <div>
                  <p className="font-medium">{ev.summary || '(untitled)'}</p>
                  {ev.start.dateTime && (
                    <p className="text-xs text-ink/40">
                      {fmtTime(ev.start.dateTime)} – {fmtTime(ev.end.dateTime)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={handlePush} className="bg-white rounded-2xl border border-black/5 p-4 space-y-3">
        <p className="font-bold text-sm">Push something to the calendar</p>
        <p className="text-xs text-ink/40">
          Only fires when you tap "Add" — nothing here syncs automatically.
        </p>
        <input
          type="text"
          placeholder="Title"
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          className="w-full border border-black/10 rounded-lg px-3 py-2 text-sm"
          required
        />
        <div className="flex gap-2">
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="flex-1 border border-black/10 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="time"
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
            className="flex-1 border border-black/10 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={pushing}
          className="w-full bg-amber text-white py-2 rounded-lg text-sm font-semibold disabled:opacity-50"
        >
          {pushing ? 'Adding…' : 'Add to calendar'}
        </button>
        {pushResult && (
          <p className={`text-xs ${pushResult.ok ? 'text-amber' : 'text-red-500'}`}>{pushResult.message}</p>
        )}
      </form>
    </div>
  );
}
