import {
  startOfDay,
  subDays,
  isSameDay,
  differenceInDays,
  getDay,
  startOfWeek,
  endOfWeek,
  isWithinInterval
} from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import type { Frequency } from '../types/index.js';

interface Completion {
  completedAt: Date;
  count: number;
}

export function calculateStreak(
  completions: Completion[],
  frequency: Frequency,
  timezone: string = 'UTC'
): { current: number; longest: number; lastCompletedAt: Date | null } {
  if (completions.length === 0) {
    return { current: 0, longest: 0, lastCompletedAt: null };
  }

  // Sort completions by date descending
  const sortedCompletions = [...completions].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );

  const now = toZonedTime(new Date(), timezone);
  const today = startOfDay(now);
  const yesterday = subDays(today, 1);

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  let lastCompletedAt: Date | null = null;

  if (frequency.type === 'daily') {
    // Check if today or yesterday is completed (grace period)
    const mostRecentCompletion = new Date(sortedCompletions[0].completedAt);
    lastCompletedAt = mostRecentCompletion;

    const isCurrentlyActive =
      isSameDay(mostRecentCompletion, today) ||
      isSameDay(mostRecentCompletion, yesterday);

    if (!isCurrentlyActive) {
      // Streak is broken, but still calculate longest
      currentStreak = 0;
    }

    // Calculate streaks
    let expectedDate = isSameDay(mostRecentCompletion, today) ? today : yesterday;

    for (const completion of sortedCompletions) {
      const completionDate = startOfDay(new Date(completion.completedAt));

      if (isSameDay(completionDate, expectedDate)) {
        tempStreak++;
        expectedDate = subDays(expectedDate, 1);
      } else if (differenceInDays(expectedDate, completionDate) === 0) {
        // Same day, skip
        continue;
      } else {
        // Gap in streak
        if (tempStreak > longestStreak) {
          longestStreak = tempStreak;
        }
        if (isCurrentlyActive && currentStreak === 0) {
          currentStreak = tempStreak;
        }
        tempStreak = 1;
        expectedDate = subDays(completionDate, 1);
      }
    }

    // Final check
    if (tempStreak > longestStreak) {
      longestStreak = tempStreak;
    }
    if (isCurrentlyActive && currentStreak === 0) {
      currentStreak = tempStreak;
    }

  } else if (frequency.type === 'weekly' && frequency.timesPerWeek) {
    // For weekly habits, count completions per week
    const weeksMap = new Map<string, number>();

    for (const completion of sortedCompletions) {
      const completionDate = new Date(completion.completedAt);
      const weekStart = startOfWeek(completionDate, { weekStartsOn: 1 }); // Monday
      const weekKey = weekStart.toISOString();
      weeksMap.set(weekKey, (weeksMap.get(weekKey) || 0) + completion.count);
    }

    // Convert to sorted array
    const weeks = Array.from(weeksMap.entries())
      .map(([weekStart, count]) => ({ weekStart: new Date(weekStart), count }))
      .sort((a, b) => b.weekStart.getTime() - a.weekStart.getTime());

    if (weeks.length > 0) {
      lastCompletedAt = new Date(sortedCompletions[0].completedAt);
    }

    // Check current week
    const currentWeekStart = startOfWeek(today, { weekStartsOn: 1 });
    const lastWeekStart = subDays(currentWeekStart, 7);

    const isCurrentlyActive = weeks.some(w =>
      (isSameDay(w.weekStart, currentWeekStart) || isSameDay(w.weekStart, lastWeekStart)) &&
      w.count >= (frequency.timesPerWeek || 1)
    );

    let expectedWeekStart = currentWeekStart;

    for (const week of weeks) {
      if (week.count >= (frequency.timesPerWeek || 1)) {
        if (isSameDay(week.weekStart, expectedWeekStart) ||
            differenceInDays(expectedWeekStart, week.weekStart) <= 7) {
          tempStreak++;
          expectedWeekStart = subDays(week.weekStart, 7);
        } else {
          if (tempStreak > longestStreak) longestStreak = tempStreak;
          if (isCurrentlyActive && currentStreak === 0) currentStreak = tempStreak;
          tempStreak = 1;
          expectedWeekStart = subDays(week.weekStart, 7);
        }
      }
    }

    if (tempStreak > longestStreak) longestStreak = tempStreak;
    if (isCurrentlyActive && currentStreak === 0) currentStreak = tempStreak;

  } else if (frequency.type === 'custom' && frequency.days) {
    // For custom frequency (specific days of the week)
    const targetDays = new Set(frequency.days);

    if (sortedCompletions.length > 0) {
      lastCompletedAt = new Date(sortedCompletions[0].completedAt);
    }

    // Get all target days since the first completion
    const firstCompletion = new Date(sortedCompletions[sortedCompletions.length - 1].completedAt);
    const completionDates = new Set(
      sortedCompletions.map(c => startOfDay(new Date(c.completedAt)).toISOString())
    );

    // Check if current/last target day was completed
    let checkDate = today;
    let foundTargetDay = false;

    for (let i = 0; i < 7 && !foundTargetDay; i++) {
      if (targetDays.has(getDay(checkDate))) {
        foundTargetDay = true;
        const isCompleted = completionDates.has(startOfDay(checkDate).toISOString());
        if (!isCompleted && !isSameDay(checkDate, today)) {
          // Last target day was not completed (and it's not today yet)
          currentStreak = 0;
        }
        break;
      }
      checkDate = subDays(checkDate, 1);
    }

    // Count consecutive completed target days
    let date = today;
    let consecutiveTargetDays = 0;
    let missedTargetDay = false;

    while (!missedTargetDay && differenceInDays(date, firstCompletion) >= 0) {
      if (targetDays.has(getDay(date))) {
        if (completionDates.has(startOfDay(date).toISOString())) {
          consecutiveTargetDays++;
        } else if (!isSameDay(date, today)) {
          missedTargetDay = true;
        }
      }
      date = subDays(date, 1);
    }

    currentStreak = consecutiveTargetDays;

    // Calculate longest streak (simplified - count all completed target days)
    longestStreak = Math.max(currentStreak, completionDates.size);
  }

  return {
    current: currentStreak,
    longest: Math.max(longestStreak, currentStreak),
    lastCompletedAt,
  };
}

export function isHabitDueToday(frequency: Frequency, timezone: string = 'UTC'): boolean {
  const now = toZonedTime(new Date(), timezone);
  const today = getDay(now); // 0-6 (Sunday-Saturday)

  switch (frequency.type) {
    case 'daily':
      return true;
    case 'weekly':
      return true; // Weekly habits are always "due" (can be done any day)
    case 'custom':
      return frequency.days?.includes(today) ?? false;
    default:
      return true;
  }
}
