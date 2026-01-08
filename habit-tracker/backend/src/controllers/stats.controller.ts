import { Response } from 'express';
import * as statsService from '../services/stats.service.js';
import type { AuthRequest, ApiResponse } from '../types/index.js';

export async function getOverview(req: AuthRequest, res: Response<ApiResponse>) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }

    const stats = await statsService.getOverviewStats(req.user.userId);
    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get overview stats' });
  }
}

export async function getHabitStats(req: AuthRequest, res: Response<ApiResponse>) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }

    const stats = await statsService.getHabitStats(req.params.id, req.user.userId);
    if (!stats) {
      res.status(404).json({ success: false, error: 'Habit not found' });
      return;
    }

    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get habit stats' });
  }
}

export async function getWeeklyStats(req: AuthRequest, res: Response<ApiResponse>) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }

    const stats = await statsService.getWeeklyStats(req.user.userId);
    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get weekly stats' });
  }
}

export async function getMonthlyHeatmap(req: AuthRequest, res: Response<ApiResponse>) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }

    const year = parseInt(req.query.year as string) || new Date().getFullYear();
    const month = parseInt(req.query.month as string) || new Date().getMonth() + 1;

    const data = await statsService.getMonthlyHeatmap(req.user.userId, year, month);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get monthly heatmap' });
  }
}
