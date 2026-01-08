import { Router } from 'express';
import * as statsController from '../controllers/stats.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/overview', statsController.getOverview);
router.get('/weekly', statsController.getWeeklyStats);
router.get('/monthly', statsController.getMonthlyHeatmap);
router.get('/habits/:id', statsController.getHabitStats);

export default router;
