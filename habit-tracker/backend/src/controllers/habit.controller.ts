import { Response } from 'express';
import { format } from 'date-fns';
import * as habitService from '../services/habit.service.js';
import type { AuthRequest, ApiResponse } from '../types/index.js';
import type { CreateHabitInput, UpdateHabitInput, CompleteHabitInput } from '../utils/validation.js';

export async function getHabits(req: AuthRequest, res: Response<ApiResponse>) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }

    const includeArchived = req.query.includeArchived === 'true';
    const habits = await habitService.getHabits(req.user.userId, includeArchived);
    res.json({ success: true, data: habits });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get habits' });
  }
}

export async function getHabit(req: AuthRequest, res: Response<ApiResponse>) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }

    const habit = await habitService.getHabit(req.params.id, req.user.userId);
    if (!habit) {
      res.status(404).json({ success: false, error: 'Habit not found' });
      return;
    }

    res.json({ success: true, data: habit });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get habit' });
  }
}

export async function createHabit(
  req: AuthRequest,
  res: Response<ApiResponse>
) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }

    const habit = await habitService.createHabit(req.user.userId, req.body as CreateHabitInput);
    res.status(201).json({ success: true, data: habit });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create habit';
    res.status(400).json({ success: false, error: message });
  }
}

export async function updateHabit(
  req: AuthRequest,
  res: Response<ApiResponse>
) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }

    const habit = await habitService.updateHabit(
      req.params.id,
      req.user.userId,
      req.body as UpdateHabitInput
    );
    res.json({ success: true, data: habit });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update habit';
    res.status(400).json({ success: false, error: message });
  }
}

export async function deleteHabit(req: AuthRequest, res: Response<ApiResponse>) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }

    await habitService.deleteHabit(req.params.id, req.user.userId);
    res.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete habit';
    res.status(400).json({ success: false, error: message });
  }
}

export async function archiveHabit(req: AuthRequest, res: Response<ApiResponse>) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }

    const archive = req.body.archive !== false;
    const habit = await habitService.archiveHabit(req.params.id, req.user.userId, archive);
    res.json({ success: true, data: habit });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to archive habit';
    res.status(400).json({ success: false, error: message });
  }
}

export async function reorderHabits(req: AuthRequest, res: Response<ApiResponse>) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }

    const { habitIds } = req.body as { habitIds: string[] };
    await habitService.reorderHabits(req.user.userId, habitIds);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, error: 'Failed to reorder habits' });
  }
}

export async function completeHabit(
  req: AuthRequest,
  res: Response<ApiResponse>
) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }

    const body = req.body as CompleteHabitInput;
    const date = body.date || format(new Date(), 'yyyy-MM-dd');

    const completion = await habitService.completeHabit(
      req.params.id,
      req.user.userId,
      date,
      body.count || 1,
      body.notes
    );

    res.json({ success: true, data: completion });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to complete habit';
    res.status(400).json({ success: false, error: message });
  }
}

export async function uncompleteHabit(req: AuthRequest, res: Response<ApiResponse>) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }

    const date = (req.query.date as string) || format(new Date(), 'yyyy-MM-dd');
    await habitService.uncompleteHabit(req.params.id, req.user.userId, date);
    res.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to uncomplete habit';
    res.status(400).json({ success: false, error: message });
  }
}

export async function getCompletions(req: AuthRequest, res: Response<ApiResponse>) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }

    const completions = await habitService.getCompletions(
      req.params.id,
      req.user.userId,
      req.query.startDate as string | undefined,
      req.query.endDate as string | undefined
    );

    res.json({ success: true, data: completions });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get completions';
    res.status(400).json({ success: false, error: message });
  }
}
