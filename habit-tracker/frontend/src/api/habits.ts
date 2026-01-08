import { api } from './client';
import type { Habit, HabitCompletion, CreateHabitInput, UpdateHabitInput, CompleteHabitInput } from '../types';

export async function getHabits(includeArchived = false) {
  return api.get<Habit[]>(`/habits${includeArchived ? '?includeArchived=true' : ''}`);
}

export async function getHabit(id: string) {
  return api.get<Habit>(`/habits/${id}`);
}

export async function createHabit(data: CreateHabitInput) {
  return api.post<Habit>('/habits', data);
}

export async function updateHabit(id: string, data: UpdateHabitInput) {
  return api.put<Habit>(`/habits/${id}`, data);
}

export async function deleteHabit(id: string) {
  return api.delete(`/habits/${id}`);
}

export async function archiveHabit(id: string, archive = true) {
  return api.post<Habit>(`/habits/${id}/archive`, { archive });
}

export async function reorderHabits(habitIds: string[]) {
  return api.post('/habits/reorder', { habitIds });
}

export async function completeHabit(id: string, data: CompleteHabitInput = {}) {
  return api.post<HabitCompletion>(`/habits/${id}/complete`, data);
}

export async function uncompleteHabit(id: string, date?: string) {
  return api.delete(`/habits/${id}/complete${date ? `?date=${date}` : ''}`);
}

export async function getCompletions(id: string, startDate?: string, endDate?: string) {
  const params = new URLSearchParams();
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  const query = params.toString();
  return api.get<HabitCompletion[]>(`/habits/${id}/completions${query ? `?${query}` : ''}`);
}
