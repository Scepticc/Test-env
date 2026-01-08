import { Request } from 'express';

export interface JwtPayload {
  userId: string;
  email: string;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface Frequency {
  type: 'daily' | 'weekly' | 'custom';
  days?: number[]; // 0-6 for Sunday-Saturday
  timesPerWeek?: number;
}

export interface HabitWithStats {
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
  createdAt: Date;
  streak: {
    current: number;
    longest: number;
  };
  completedToday: boolean;
  completionCountToday: number;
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
