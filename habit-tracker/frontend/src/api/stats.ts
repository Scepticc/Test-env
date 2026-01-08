import { api } from './client';
import type { OverviewStats, HabitStats, WeeklyDayStats, HeatmapData } from '../types';

export async function getOverviewStats() {
  return api.get<OverviewStats>('/stats/overview');
}

export async function getHabitStats(id: string) {
  return api.get<HabitStats>(`/stats/habits/${id}`);
}

export async function getWeeklyStats() {
  return api.get<WeeklyDayStats[]>('/stats/weekly');
}

export async function getMonthlyHeatmap(year?: number, month?: number) {
  const params = new URLSearchParams();
  if (year) params.append('year', year.toString());
  if (month) params.append('month', month.toString());
  const query = params.toString();
  return api.get<HeatmapData[]>(`/stats/monthly${query ? `?${query}` : ''}`);
}
