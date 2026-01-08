export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  timezone: string;
  createdAt?: string;
}

export interface Frequency {
  type: 'daily' | 'weekly' | 'custom';
  days?: number[];
  timesPerWeek?: number;
}

export interface Habit {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  color: string;
  frequency: Frequency;
  targetCount: number;
  reminderTime: string | null;
  isArchived: boolean;
  sortOrder: number;
  createdAt: string;
  streak: {
    current: number;
    longest: number;
  };
  completedToday: boolean;
  completionCountToday: number;
}

export interface HabitCompletion {
  id: string;
  habitId: string;
  completedAt: string;
  count: number;
  notes: string | null;
}

export interface OverviewStats {
  totalHabits: number;
  completedToday: number;
  overallCompletionRate: number;
  currentBestStreak: number;
  totalCompletions: number;
  weeklyTrend: {
    date: string;
    completed: number;
    total: number;
  }[];
}

export interface HabitStats {
  habitId: string;
  name: string;
  completionRate: number;
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  averagePerWeek: number;
  completionsByDay: {
    day: number;
    count: number;
  }[];
  monthlyData: {
    date: string;
    completed: boolean;
    count: number;
  }[];
}

export interface WeeklyDayStats {
  date: string;
  dayOfWeek: number;
  habits: {
    id: string;
    name: string;
    completed: boolean;
    count: number;
    targetCount: number;
  }[];
  completedCount: number;
  totalCount: number;
}

export interface HeatmapData {
  date: string;
  value: number;
  completed: number;
  total: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface CreateHabitInput {
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  frequency?: Frequency;
  targetCount?: number;
  reminderTime?: string;
}

export interface UpdateHabitInput extends Partial<CreateHabitInput> {}

export interface CompleteHabitInput {
  date?: string;
  count?: number;
  notes?: string;
}
