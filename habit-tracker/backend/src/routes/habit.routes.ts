import { Router } from 'express';
import * as habitController from '../controllers/habit.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createHabitSchema, updateHabitSchema, completeHabitSchema } from '../utils/validation.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', habitController.getHabits);
router.post('/', validate(createHabitSchema), habitController.createHabit);
router.post('/reorder', habitController.reorderHabits);
router.get('/:id', habitController.getHabit);
router.put('/:id', validate(updateHabitSchema), habitController.updateHabit);
router.delete('/:id', habitController.deleteHabit);
router.post('/:id/archive', habitController.archiveHabit);
router.post('/:id/complete', validate(completeHabitSchema), habitController.completeHabit);
router.delete('/:id/complete', habitController.uncompleteHabit);
router.get('/:id/completions', habitController.getCompletions);

export default router;
