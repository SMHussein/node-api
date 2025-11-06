import type { Response } from 'express'
import type { AuthenticatedRequest } from '../middleware/auth.ts'
import db from '../db/connection.ts'
import { eq } from 'drizzle-orm'
import { users } from '../db/schema.ts'

export const getUsers = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const users = await db.query.users.findMany({
      columns: {
        username: true,
        email: true,
        role: true,
      },
    })

    if (!users) {
      throw new Error()
    }

    res.json({
      message: 'Users were fetched',
      users,
    })
  } catch {
    res.status(500).json({
      error: 'failed getting users',
    })
  }
}

export const getSpecificUser = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const { id } = req.params
    const user = await db.query.users.findFirst({
      where: eq(users.id, id),
      columns: {
        password: false,
      },
    })

    res.json({
      message: 'user fetched',
      user,
    })
  } catch (e) {
    res.status(500).json({
      error: 'failed getting user',
    })
  }
}
