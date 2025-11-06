import { Router } from 'express'
import { authenticateToken, hasAdminPermission } from '../middleware/auth.ts'
import { getSpecificUser, getUsers } from '../controllers/userController.ts'

const router = Router()
router.use(authenticateToken)

router.get('/', authenticateToken, hasAdminPermission, getUsers)
router.get('/:id', authenticateToken, hasAdminPermission, getSpecificUser)

router.patch('/:id', (req, res) => {
  res.json({ message: 'user updated' })
})

router.delete('/:id', (req, res) => {
  res.json({ message: 'user deleted' })
})

export default router
