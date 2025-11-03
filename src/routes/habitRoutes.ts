import { Router } from 'express'
import type { Request, Response } from 'express'
import { validateBody, validateparams } from '../middleware/validation.ts'
import { z } from 'zod'

const createHabitSchema = z.object({
  name: z.string(),
})

const createParamSchema = z.object({
  id: z.string().min(3),
})

const router = Router()

router.get('/', (req: Request, res: Response) => {
  res.json({ message: 'habits' })
})

router.get('/:id', (req: Request, res: Response) => {
  res.json({ message: 'got one habit' })
})

router.post(
  '/',
  validateBody(createHabitSchema),
  (req: Request, res: Response) => {
    res.json({ message: 'created habit' }).status(201)
  }
)

router.delete('/:id', (req: Request, res: Response) => {
  res.json({ message: 'deleted habit' })
})

router.post(
  '/:id/complete',
  [validateparams(createParamSchema), validateBody(createHabitSchema)],
  (req: Request, res: Response) => {
    res.json({ message: 'habit completed' }).status(201)
  }
)

export default router
