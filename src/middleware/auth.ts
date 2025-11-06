import { getRole } from '../controllers/authController.ts'
import { type JwtPayload, verifyToken } from '../utils/jwt.ts'
import type { Response, Request, NextFunction } from 'express'

export interface AuthenticatedRequest extends Request {
  user: JwtPayload
}

export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]

    if (!token) {
      return res.status(401).json({ error: 'Bad request' })
    }

    const payload = await verifyToken(token)
    payload.role = await getRole(payload.id)
    req.user = payload

    next()
  } catch {
    res.status(401).json({ error: 'Forbidden' })
  }
}

export const hasAdminPermission = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const isAdmin = req.user.role === 'ADMIN'
  if (isAdmin) {
    return next()
  }

  res.status(401).end()
}
