import { getTodayDateString, hasStudyActivity, type StudyLog } from '../db/database';

const MILESTONES = [7, 14, 30, 60, 100];
const WEEKDAYS = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
];

type DayStatus = 'completed' | 'missed' | 'pending' | 'upcoming';

export interface StreakDay {
  date: string;
  name: string;
  status: DayStatus;
  isToday: boolean;
}

function moveByDays(date: Date, amount: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function getStudyStreak(logs: readonly StudyLog[], today: Date) {
  const todayKey = getTodayDateString(today);
  const activeDates = new Set(
    logs.filter((log) => log.date <= todayKey && hasStudyActivity(log)).map((log) => log.date),
  );

  let run = 0;
  let best = 0;
  let previousDate: string | undefined;
  for (const date of [...activeDates].sort()) {
    const yesterday = moveByDays(new Date(`${date}T12:00:00`), -1);
    run = previousDate === getTodayDateString(yesterday) ? run + 1 : 1;
    best = Math.max(best, run);
    previousDate = date;
  }

  const activeToday = activeDates.has(todayKey);
  const yesterdayKey = getTodayDateString(moveByDays(today, -1));
  const current = activeToday || previousDate === yesterdayKey ? run : 0;
  const monday = moveByDays(today, -((today.getDay() + 6) % 7));
  const week: StreakDay[] = WEEKDAYS.map((name, index) => {
    const date = getTodayDateString(moveByDays(monday, index));
    const isToday = date === todayKey;
    const status = activeDates.has(date) ? 'completed'
      : isToday ? 'pending' : date < todayKey ? 'missed' : 'upcoming';
    return { date, name, status, isToday };
  });

  return {
    current,
    best,
    activeToday,
    week,
    nextMilestone: MILESTONES.find((days) => days > current),
    finalMilestone: MILESTONES[MILESTONES.length - 1],
  };
}

export type StudyStreak = ReturnType<typeof getStudyStreak>;
