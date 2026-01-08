import { PrismaClient } from '@prisma/client';
import { startOfDay, endOfDay, subDays, format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { calculateStreak, isHabitDueToday } from '../utils/streak.js';
import type { CreateHabitInput, UpdateHabitInput } from '../utils/validation.js';
import type { Frequency, HabitWithStats } from '../types/index.js';

const prisma = new PrismaClient();

export async function getHabits(userId: string, includeArchived = false): Promise<HabitWithStats[]> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const timezone = user?.timezone || 'UTC';

  const now = toZonedTime(new Date(), timezone);
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);

  const habits = await prisma.habit.findMany({
    where: {
      userId,
      ...(includeArchived ? {} : { isArchived: false }),
    },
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
    orderBy: { sortOrder: 'asc' },
  });

  // Get all completions for streak calculation
  const habitsWithAllCompletions = await prisma.habit.findMany({
    where: { id: { in: habits.map(h => h.id) } },
    include: {
      completions: {
        orderBy: { completedAt: 'desc' },
        take: 365, // Last year's worth of data
      },
    },
  });

  const completionsMap = new Map(
    habitsWithAllCompletions.map(h => [h.id, h.completions])
  );

  return habits.map((habit) => {
    const completions = completionsMap.get(habit.id) || [];
    const frequency = habit.frequency as Frequency;
    const streakData = calculateStreak(completions, frequency, timezone);

    const todayCompletions = habit.completions.reduce((sum, c) => sum + c.count, 0);

    return {
      id: habit.id,
      name: habit.name,
      description: habit.description,
      icon: habit.icon,
      color: habit.color,
      frequency,
      targetCount: habit.targetCount,
      reminderTime: habit.reminderTime,
      isArchived: habit.isArchived,
      sortOrder: habit.sortOrder,
      createdAt: habit.createdAt,
      streak: {
        current: streakData.current,
        longest: Math.max(streakData.longest, habit.streak?.longestStreak || 0),
      },
      completedToday: todayCompletions >= habit.targetCount,
      completionCountToday: todayCompletions,
    };
  });
}

export async function getHabit(habitId: string, userId: string): Promise<HabitWithStats | null> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const timezone = user?.timezone || 'UTC';

  const now = toZonedTime(new Date(), timezone);
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);

  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId },
    include: {
      completions: {
        orderBy: { completedAt: 'desc' },
        take: 365,
      },
      streak: true,
    },
  });

  if (!habit) return null;

  const frequency = habit.frequency as Frequency;
  const streakData = calculateStreak(habit.completions, frequency, timezone);

  const todayCompletions = habit.completions
    .filter(c => {
      const date = new Date(c.completedAt);
      return date >= todayStart && date <= todayEnd;
    })
    .reduce((sum, c) => sum + c.count, 0);

  return {
    id: habit.id,
    name: habit.name,
    description: habit.description,
    icon: habit.icon,
    color: habit.color,
    frequency,
    targetCount: habit.targetCount,
    reminderTime: habit.reminderTime,
    isArchived: habit.isArchived,
    sortOrder: habit.sortOrder,
    createdAt: habit.createdAt,
    streak: {
      current: streakData.current,
      longest: Math.max(streakData.longest, habit.streak?.longestStreak || 0),
    },
    completedToday: todayCompletions >= habit.targetCount,
    completionCountToday: todayCompletions,
  };
}

export async function createHabit(userId: string, input: CreateHabitInput) {
  const maxSortOrder = await prisma.habit.aggregate({
    where: { userId },
    _max: { sortOrder: true },
  });

  const habit = await prisma.habit.create({
    data: {
      userId,
      name: input.name,
      description: input.description,
      icon: input.icon,
      color: input.color,
      frequency: input.frequency,
      targetCount: input.targetCount,
      reminderTime: input.reminderTime,
      sortOrder: (maxSortOrder._max.sortOrder || 0) + 1,
    },
  });

  // Create streak record
  await prisma.habitStreak.create({
    data: {
      habitId: habit.id,
    },
  });

  return habit;
}

export async function updateHabit(habitId: string, userId: string, input: UpdateHabitInput) {
  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId },
  });

  if (!habit) {
    throw new Error('Habit not found');
  }

  return prisma.habit.update({
    where: { id: habitId },
    data: input,
  });
}

export async function deleteHabit(habitId: string, userId: string) {
  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId },
  });

  if (!habit) {
    throw new Error('Habit not found');
  }

  return prisma.habit.delete({
    where: { id: habitId },
  });
}

export async function archiveHabit(habitId: string, userId: string, archive = true) {
  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId },
  });

  if (!habit) {
    throw new Error('Habit not found');
  }

  return prisma.habit.update({
    where: { id: habitId },
    data: { isArchived: archive },
  });
}

export async function reorderHabits(userId: string, habitIds: string[]) {
  const updates = habitIds.map((id, index) =>
    prisma.habit.updateMany({
      where: { id, userId },
      data: { sortOrder: index },
    })
  );

  await prisma.$transaction(updates);
}

export async function completeHabit(
  habitId: string,
  userId: string,
  date: string,
  count: number,
  notes?: string
) {
  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId },
  });

  if (!habit) {
    throw new Error('Habit not found');
  }

  const completedAt = new Date(date);

  // Upsert completion
  const completion = await prisma.habitCompletion.upsert({
    where: {
      habitId_completedAt: {
        habitId,
        completedAt,
      },
    },
    update: {
      count: { increment: count },
      notes: notes || undefined,
    },
    create: {
      habitId,
      completedAt,
      count,
      notes,
    },
  });

  // Update streak
  await updateStreakCache(habitId, userId);

  return completion;
}

export async function uncompleteHabit(habitId: string, userId: string, date: string) {
  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId },
  });

  if (!habit) {
    throw new Error('Habit not found');
  }

  const completedAt = new Date(date);

  await prisma.habitCompletion.deleteMany({
    where: {
      habitId,
      completedAt,
    },
  });

  // Update streak
  await updateStreakCache(habitId, userId);
}

export async function getCompletions(
  habitId: string,
  userId: string,
  startDate?: string,
  endDate?: string
) {
  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId },
  });

  if (!habit) {
    throw new Error('Habit not found');
  }

  const where: any = { habitId };

  if (startDate || endDate) {
    where.completedAt = {};
    if (startDate) where.completedAt.gte = new Date(startDate);
    if (endDate) where.completedAt.lte = new Date(endDate);
  }

  return prisma.habitCompletion.findMany({
    where,
    orderBy: { completedAt: 'desc' },
  });
}

async function updateStreakCache(habitId: string, userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const timezone = user?.timezone || 'UTC';

  const habit = await prisma.habit.findUnique({
    where: { id: habitId },
    include: {
      completions: {
        orderBy: { completedAt: 'desc' },
        take: 365,
      },
      streak: true,
    },
  });

  if (!habit) return;

  const frequency = habit.frequency as Frequency;
  const streakData = calculateStreak(habit.completions, frequency, timezone);

  await prisma.habitStreak.upsert({
    where: { habitId },
    update: {
      currentStreak: streakData.current,
      longestStreak: Math.max(
        streakData.longest,
        habit.streak?.longestStreak || 0
      ),
      lastCompletedAt: streakData.lastCompletedAt,
    },
    create: {
      habitId,
      currentStreak: streakData.current,
      longestStreak: streakData.longest,
      lastCompletedAt: streakData.lastCompletedAt,
    },
  });
}
