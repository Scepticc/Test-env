import { create } from 'zustand';
import type { OverviewStats, HabitStats, WeeklyDayStats, HeatmapData } from '../types';
import * as statsApi from '../api/stats';

interface StatsState {
  overview: OverviewStats | null;
  habitStats: HabitStats | null;
  weeklyStats: WeeklyDayStats[] | null;
  monthlyHeatmap: HeatmapData[] | null;
  isLoading: boolean;
  error: string | null;
  fetchOverview: () => Promise<void>;
  fetchHabitStats: (id: string) => Promise<void>;
  fetchWeeklyStats: () => Promise<void>;
  fetchMonthlyHeatmap: (year?: number, month?: number) => Promise<void>;
  clearError: () => void;
}

export const useStatsStore = create<StatsState>((set) => ({
  overview: null,
  habitStats: null,
  weeklyStats: null,
  monthlyHeatmap: null,
  isLoading: false,
  error: null,

  fetchOverview: async () => {
    set({ isLoading: true, error: null });
    const response = await statsApi.getOverviewStats();
    if (response.success && response.data) {
      set({ overview: response.data, isLoading: false });
    } else {
      set({ error: response.error || 'Failed to fetch overview', isLoading: false });
    }
  },

  fetchHabitStats: async (id: string) => {
    set({ isLoading: true, error: null });
    const response = await statsApi.getHabitStats(id);
    if (response.success && response.data) {
      set({ habitStats: response.data, isLoading: false });
    } else {
      set({ error: response.error || 'Failed to fetch habit stats', isLoading: false });
    }
  },

  fetchWeeklyStats: async () => {
    set({ isLoading: true, error: null });
    const response = await statsApi.getWeeklyStats();
    if (response.success && response.data) {
      set({ weeklyStats: response.data, isLoading: false });
    } else {
      set({ error: response.error || 'Failed to fetch weekly stats', isLoading: false });
    }
  },

  fetchMonthlyHeatmap: async (year?: number, month?: number) => {
    set({ isLoading: true, error: null });
    const response = await statsApi.getMonthlyHeatmap(year, month);
    if (response.success && response.data) {
      set({ monthlyHeatmap: response.data, isLoading: false });
    } else {
      set({ error: response.error || 'Failed to fetch heatmap', isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
