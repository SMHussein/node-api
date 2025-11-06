import { Router } from 'express'
import type { Request, Response } from 'express'
import { validateBody, validateparams } from '../middleware/validation.ts'
import { z } from 'zod'
import { authenticateToken } from '../middleware/auth.ts'
import {
  createHabit,
  deleteHabit,
  getUserHabits,
  updateHabit,
} from '../controllers/habitsController.ts'

const createHabitSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  frequency: z.string(),
  targetCount: z.number().optional(),
  tagIds: z.array(z.string()).optional(),
})

const router = Router()
router.use(authenticateToken)

router.get('/', getUserHabits)
router.post('/', validateBody(createHabitSchema), createHabit)
router.patch('/:id', updateHabit)
router.delete('/:id', deleteHabit)

export default router
