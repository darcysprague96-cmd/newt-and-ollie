'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabaseClient';
import { tasksForDate, todayKey } from '@/lib/tasks';

export default function HabitsPage() {
  const supabase = useMemo(() => supabaseBrowser(), []);
  const today = useMemo(() => new Date(), []);
  const todaysTasks = useMemo(() => tasksForDate(today), [today]);

  const [doneMap, setDoneMap] = useState({});
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let channel;

    async function load() {
      const key = todayKey(today);

      const { data: todayRows } = await supabase
        .from('habit_log')
        .select('task_id, done')
        .eq('date', key);

      const map = {};
      (todayRows || []).forEach((row) => {
        map[row.task_id] = row.done;
      });
      setDoneMap(map);

      await computeStreak();
      setLoading(false);

      channel = supabase
        .channel('habit_log_changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'habit_log', filter: `date=eq.${key}` },
          (payload) => {
            setDoneMap((prev) => ({ ...prev, [payload.new.task_id]: payload.new.done }));
          }
        )
        .subscribe();
    }

    async function computeStreak() {
      // Pull the last 30 days of logs and count backward while every
      // applicable task for that day is marked done.
      const start = new Date(today);
      start.setDate(start.getDate() - 30);

      const { data: rows } = await supabase
        .from('habit_log')
        .select('date, task_id, done')
        .gte('date', todayKey(start));

      const byDate = {};
      (rows || []).forEach((r) => {
        byDate[r.date] = byDate[r.date] || {};
        byDate[r.date][r.task_id] = r.done;
      });

      let count = 0;
      const cursor = new Date(today);
      // Only count today if it's already fully done; otherwise start from yesterday.
      const checkDay = (d) => {
        const key = todayKey(d);
        const dayTasks = tasksForDate(d).map((t) => t.id);
        const entry = byDate[key] || {};
        return dayTasks.length > 0 && dayTasks.every((id) => entry[id]);
      };

      if (checkDay(cursor)) count++;
      cursor.setDate(cursor.getDate() - 1);
      while (checkDay(cursor)) {
        count++;
        cursor.setDate(cursor.getDate() - 1);
      }
      setStreak(count);
    }

    load();
    return () => {
      if (channel) supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleTask = async (taskId, checked) => {
    setDoneMap((prev) => ({ ...prev, [taskId]: checked }));
    const key = todayKey(today);
    await supabase.from('habit_log').upsert(
      {
        date: key,
        task_id: taskId,
        done: checked,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'date,task_id' }
    );
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-black/5 p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="font-bold text-sm">Today</span>
          <span className="text-xs font-semibold bg-amber/10 text-amber px-3 py-1 rounded-full">
            {streak} day streak
          </span>
        </div>
        <p className="text-xs text-ink/50 mb-3">
          {today.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
        </p>

        {loading ? (
          <p className="text-sm text-ink/40">Loading…</p>
        ) : (
          <div>
            {todaysTasks.map((t) => (
              <label
                key={t.id}
                className="flex items-center gap-3 py-2 border-b border-black/5 last:border-0"
              >
                <input
                  type="checkbox"
                  checked={!!doneMap[t.id]}
                  onChange={(e) => toggleTask(t.id, e.target.checked)}
                  className="w-5 h-5 accent-amber"
                />
                <span className={`flex-1 text-sm ${doneMap[t.id] ? 'line-through text-ink/30' : ''}`}>
                  {t.label}
                  <span className="block text-[11px] text-ink/40">{t.who}</span>
                </span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
