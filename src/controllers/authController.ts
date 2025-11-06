import type { Response, Request } from 'express'
import db from '../db/connection.ts'
import { users, type NewUser } from '../db/schema.ts'
import { generateToken } from '../utils/jwt.ts'
import { comparePassword, hashPassword } from '../utils/passwords.ts'
import { eq } from 'drizzle-orm'

export const register = async (
  req: Request<any, any, NewUser>,
  res: Response
) => {
  try {
    const hashedPassword = await hashPassword(req.body.password)
    const [user] = await db
      .insert(users)
      .values({
        ...req.body,
        password: hashedPassword,
        role: 'USER',
      })
      .returning({
        id: users.id,
        username: users.username,
        email: users.email,
        role: users.role,
        firstName: users.firstName,
        lastName: users.lastName,
        createdAt: users.createdAt,
      })

    const token = await generateToken({
      id: user.id,
      username: user.username,
      email: user.email,
    })

    return res.status(201).json({
      message: 'user created',
      user,
      token,
    })
  } catch (e) {
    console.error('Registration Failed', e)
    res.status(500).json({ message: 'registration failed' })
  }
}

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body

    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    })

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const isValidPassword = await comparePassword(password, user.password)

    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const token = await generateToken({
      id: user.id,
      username: user.username,
      email: user.email,
    })

    return res.status(201).json({
      message: 'success',
      user: {
        ...user,
        password: undefined,
      },
      token,
    })
  } catch (e) {
    console.log(e)
    res.status(500).json({ message: 'Something went wrong' })
  }
}

export const getRole = async (userId: string): Promise<string> => {
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
    columns: {
      role: true,
    },
  })

  if (!user) throw new Error('user not found')

  return user.role
}
