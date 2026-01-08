import { create } from 'zustand';
import type { Habit, CreateHabitInput, UpdateHabitInput } from '../types';
import * as habitApi from '../api/habits';
import { format } from 'date-fns';

interface HabitState {
  habits: Habit[];
  isLoading: boolean;
  error: string | null;
  fetchHabits: (includeArchived?: boolean) => Promise<void>;
  createHabit: (data: CreateHabitInput) => Promise<Habit | null>;
  updateHabit: (id: string, data: UpdateHabitInput) => Promise<boolean>;
  deleteHabit: (id: string) => Promise<boolean>;
  archiveHabit: (id: string, archive?: boolean) => Promise<boolean>;
  toggleComplete: (id: string, completed: boolean) => Promise<boolean>;
  reorderHabits: (habitIds: string[]) => Promise<void>;
  clearError: () => void;
}

export const useHabitStore = create<HabitState>((set, get) => ({
  habits: [],
  isLoading: false,
  error: null,

  fetchHabits: async (includeArchived = false) => {
    set({ isLoading: true, error: null });
    const response = await habitApi.getHabits(includeArchived);
    if (response.success && response.data) {
      set({ habits: response.data, isLoading: false });
    } else {
      set({ error: response.error || 'Failed to fetch habits', isLoading: false });
    }
  },

  createHabit: async (data: CreateHabitInput) => {
    const response = await habitApi.createHabit(data);
    if (response.success && response.data) {
      // Refetch to get full habit with stats
      await get().fetchHabits();
      return response.data;
    }
    set({ error: response.error || 'Failed to create habit' });
    return null;
  },

  updateHabit: async (id: string, data: UpdateHabitInput) => {
    const response = await habitApi.updateHabit(id, data);
    if (response.success) {
      await get().fetchHabits();
      return true;
    }
    set({ error: response.error || 'Failed to update habit' });
    return false;
  },

  deleteHabit: async (id: string) => {
    const response = await habitApi.deleteHabit(id);
    if (response.success) {
      set({ habits: get().habits.filter((h) => h.id !== id) });
      return true;
    }
    set({ error: response.error || 'Failed to delete habit' });
    return false;
  },

  archiveHabit: async (id: string, archive = true) => {
    const response = await habitApi.archiveHabit(id, archive);
    if (response.success) {
      await get().fetchHabits();
      return true;
    }
    set({ error: response.error || 'Failed to archive habit' });
    return false;
  },

  toggleComplete: async (id: string, completed: boolean) => {
    const today = format(new Date(), 'yyyy-MM-dd');

    // Optimistic update
    set({
      habits: get().habits.map((h) =>
        h.id === id
          ? {
              ...h,
              completedToday: completed,
              completionCountToday: completed ? h.targetCount : 0,
              streak: {
                ...h.streak,
                current: completed ? h.streak.current + 1 : Math.max(0, h.streak.current - 1),
              },
            }
          : h
      ),
    });

    const response = completed
      ? await habitApi.completeHabit(id, { date: today })
      : await habitApi.uncompleteHabit(id, today);

    if (!response.success) {
      // Revert on failure
      await get().fetchHabits();
      set({ error: response.error || 'Failed to update completion' });
      return false;
    }

    // Refresh to get accurate streak
    await get().fetchHabits();
    return true;
  },

  reorderHabits: async (habitIds: string[]) => {
    // Optimistic update
    const currentHabits = get().habits;
    const reorderedHabits = habitIds
      .map((id) => currentHabits.find((h) => h.id === id))
      .filter((h): h is Habit => h !== undefined);
    set({ habits: reorderedHabits });

    const response = await habitApi.reorderHabits(habitIds);
    if (!response.success) {
      // Revert on failure
      set({ habits: currentHabits });
    }
  },

  clearError: () => set({ error: null }),
}));
