import { PrismaClient } from '@prisma/client';
import { startOfDay, endOfDay, subDays, format, eachDayOfInterval, startOfMonth, endOfMonth, getDay } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import type { OverviewStats, HabitStats, Frequency } from '../types/index.js';

const prisma = new PrismaClient();

export async function getOverviewStats(userId: string): Promise<OverviewStats> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const timezone = user?.timezone || 'UTC';

  const now = toZonedTime(new Date(), timezone);
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const weekStart = subDays(todayStart, 6);

  // Get all habits
  const habits = await prisma.habit.findMany({
    where: { userId, isArchived: false },
    include: {
      completions: {
        where: {
          completedAt: {
            gte: todayStart,
            lte: todayEnd,
          },
        },
      },
      streak: true,
    },
  });

  // Calculate today's completion
  const completedToday = habits.filter(habit => {
    const todayCompletions = habit.completions.reduce((sum, c) => sum + c.count, 0);
    return todayCompletions >= habit.targetCount;
  }).length;

  // Get best current streak
  const currentBestStreak = habits.reduce(
    (max, h) => Math.max(max, h.streak?.currentStreak || 0),
    0
  );

  // Get total completions
  const totalCompletions = await prisma.habitCompletion.count({
    where: {
      habit: { userId },
    },
  });

  // Calculate overall completion rate (last 30 days)
  const thirtyDaysAgo = subDays(todayStart, 30);
  const allCompletions = await prisma.habitCompletion.findMany({
    where: {
      habit: { userId, isArchived: false },
      completedAt: { gte: thirtyDaysAgo },
    },
    include: { habit: true },
  });

  // Group by date and calculate rate
  const days = eachDayOfInterval({ start: thirtyDaysAgo, end: now });
  let totalPossible = 0;
  let totalCompleted = 0;

  for (const day of days) {
    for (const habit of habits) {
      const frequency = habit.frequency as Frequency;
      if (isHabitDueOnDate(frequency, day)) {
        totalPossible++;
        const completed = allCompletions.some(
          c => c.habitId === habit.id &&
               format(new Date(c.completedAt), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd') &&
               c.count >= habit.targetCount
        );
        if (completed) totalCompleted++;
      }
    }
  }

  const overallCompletionRate = totalPossible > 0 ? totalCompleted / totalPossible : 0;

  // Weekly trend
  const weeklyCompletions = await prisma.habitCompletion.findMany({
    where: {
      habit: { userId, isArchived: false },
      completedAt: { gte: weekStart, lte: todayEnd },
    },
    include: { habit: true },
  });

  const weeklyTrend = eachDayOfInterval({ start: weekStart, end: now }).map(day => {
    const dateStr = format(day, 'yyyy-MM-dd');
    const habitsForDay = habits.filter(h => isHabitDueOnDate(h.frequency as Frequency, day));
    const completedHabits = habitsForDay.filter(habit => {
      const completions = weeklyCompletions.filter(
        c => c.habitId === habit.id && format(new Date(c.completedAt), 'yyyy-MM-dd') === dateStr
      );
      return completions.reduce((sum, c) => sum + c.count, 0) >= habit.targetCount;
    });

    return {
      date: dateStr,
      completed: completedHabits.length,
      total: habitsForDay.length,
    };
  });

  return {
    totalHabits: habits.length,
    completedToday,
    overallCompletionRate,
    currentBestStreak,
    totalCompletions,
    weeklyTrend,
  };
}

export async function getHabitStats(habitId: string, userId: string): Promise<HabitStats | null> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const timezone = user?.timezone || 'UTC';

  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId },
    include: {
      completions: {
        orderBy: { completedAt: 'desc' },
      },
      streak: true,
    },
  });

  if (!habit) return null;

  const now = toZonedTime(new Date(), timezone);
  const thirtyDaysAgo = subDays(now, 30);
  const frequency = habit.frequency as Frequency;

  // Completion rate (last 30 days)
  const days = eachDayOfInterval({ start: thirtyDaysAgo, end: now });
  let totalPossible = 0;
  let totalCompleted = 0;

  for (const day of days) {
    if (isHabitDueOnDate(frequency, day)) {
      totalPossible++;
      const completed = habit.completions.some(
        c => format(new Date(c.completedAt), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd') &&
             c.count >= habit.targetCount
      );
      if (completed) totalCompleted++;
    }
  }

  const completionRate = totalPossible > 0 ? totalCompleted / totalPossible : 0;

  // Completions by day of week
  const completionsByDay: { day: number; count: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const count = habit.completions.filter(c => getDay(new Date(c.completedAt)) === i).length;
    completionsByDay.push({ day: i, count });
  }

  // Average per week (last 12 weeks)
  const twelveWeeksAgo = subDays(now, 84);
  const recentCompletions = habit.completions.filter(
    c => new Date(c.completedAt) >= twelveWeeksAgo
  );
  const averagePerWeek = recentCompletions.length / 12;

  // Monthly data (current month)
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const monthlyData = monthDays.map(day => {
    const dateStr = format(day, 'yyyy-MM-dd');
    const completion = habit.completions.find(
      c => format(new Date(c.completedAt), 'yyyy-MM-dd') === dateStr
    );
    return {
      date: dateStr,
      completed: completion ? completion.count >= habit.targetCount : false,
      count: completion?.count || 0,
    };
  });

  return {
    habitId: habit.id,
    name: habit.name,
    completionRate,
    currentStreak: habit.streak?.currentStreak || 0,
    longestStreak: habit.streak?.longestStreak || 0,
    totalCompletions: habit.completions.length,
    averagePerWeek,
    completionsByDay,
    monthlyData,
  };
}

export async function getWeeklyStats(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const timezone = user?.timezone || 'UTC';

  const now = toZonedTime(new Date(), timezone);
  const weekStart = subDays(startOfDay(now), 6);

  const habits = await prisma.habit.findMany({
    where: { userId, isArchived: false },
  });

  const completions = await prisma.habitCompletion.findMany({
    where: {
      habit: { userId, isArchived: false },
      completedAt: { gte: weekStart },
    },
    include: { habit: true },
  });

  const days = eachDayOfInterval({ start: weekStart, end: now });

  return days.map(day => {
    const dateStr = format(day, 'yyyy-MM-dd');
    const habitsForDay = habits.filter(h => isHabitDueOnDate(h.frequency as Frequency, day));

    const habitDetails = habitsForDay.map(habit => {
      const dayCompletions = completions.filter(
        c => c.habitId === habit.id && format(new Date(c.completedAt), 'yyyy-MM-dd') === dateStr
      );
      const completionCount = dayCompletions.reduce((sum, c) => sum + c.count, 0);

      return {
        id: habit.id,
        name: habit.name,
        completed: completionCount >= habit.targetCount,
        count: completionCount,
        targetCount: habit.targetCount,
      };
    });

    return {
      date: dateStr,
      dayOfWeek: getDay(day),
      habits: habitDetails,
      completedCount: habitDetails.filter(h => h.completed).length,
      totalCount: habitDetails.length,
    };
  });
}

export async function getMonthlyHeatmap(userId: string, year: number, month: number) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const timezone = user?.timezone || 'UTC';

  const monthStart = new Date(year, month - 1, 1);
  const monthEnd = endOfMonth(monthStart);

  const habits = await prisma.habit.findMany({
    where: { userId, isArchived: false },
  });

  const completions = await prisma.habitCompletion.findMany({
    where: {
      habit: { userId, isArchived: false },
      completedAt: { gte: monthStart, lte: monthEnd },
    },
    include: { habit: true },
  });

  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  return days.map(day => {
    const dateStr = format(day, 'yyyy-MM-dd');
    const habitsForDay = habits.filter(h => isHabitDueOnDate(h.frequency as Frequency, day));

    const completedCount = habitsForDay.filter(habit => {
      const dayCompletions = completions.filter(
        c => c.habitId === habit.id && format(new Date(c.completedAt), 'yyyy-MM-dd') === dateStr
      );
      return dayCompletions.reduce((sum, c) => sum + c.count, 0) >= habit.targetCount;
    }).length;

    return {
      date: dateStr,
      value: habitsForDay.length > 0 ? completedCount / habitsForDay.length : 0,
      completed: completedCount,
      total: habitsForDay.length,
    };
  });
}

function isHabitDueOnDate(frequency: Frequency, date: Date): boolean {
  switch (frequency.type) {
    case 'daily':
      return true;
    case 'weekly':
      return true;
    case 'custom':
      return frequency.days?.includes(getDay(date)) ?? false;
    default:
      return true;
  }
}
