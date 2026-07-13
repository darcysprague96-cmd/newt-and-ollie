// Shared habit-task definitions, mirroring the original household-hub artifact logic.
// wd: 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat

export function todayKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function tasksForDate(d) {
  const wd = d.getDay();
  const isWeekday = wd >= 1 && wd <= 5;
  const isBryanEarlyDay = wd === 1 || wd === 3 || wd === 5; // Mon/Wed/Fri, Bryan home ~5pm
  const isBryanLateStart = wd === 2 || wd === 4; // Tue/Thu, Bryan starts at 9, free for morning walk

  const tasks = [];

  if (isWeekday) {
    tasks.push({ id: 'wake', label: 'Up by 7:00am', who: 'Darcy' });
  }

  tasks.push({
    id: 'morning',
    label: 'Morning walk (~8:30am)',
    who: isBryanLateStart ? 'Darcy + Bryan' : 'Darcy',
  });

  if (isWeekday) {
    tasks.push({
      id: 'afterwork',
      label: 'After-work walk',
      who: isBryanEarlyDay ? 'Bryan' : 'Darcy',
    });
  }

  tasks.push({ id: 'night', label: 'Night walk (before bed)', who: 'Both' });

  return tasks;
}

export const EXPENSE_CATEGORIES = [
  'Groceries',
  'Dogs',
  'House / Cleaning',
  'Utilities',
  'Rent / Mortgage',
  'Dining out',
  'Fun / Social',
  'Other',
];
