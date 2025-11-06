import { db } from '../../src/db/connection.ts'
import {
  users,
  habitTags,
  habits,
  tags,
  entries,
  type NewUser,
  type NewHabit,
} from '../../src/db/schema.ts'
import { generateToken } from '../../src/utils/jwt.ts'
import { hashPassword } from '../../src/utils/passwords.ts'

export const createTestUser = async (userData: Partial<NewUser> = {}) => {
  const defaultData = {
    email: `test-${Date.now()}-${Math.random()}@example.com`,
    username: `testuser-${Date.now()}-${Math.random()}`,
    password: 'adminpassword',
    ...userData,
  }

  const hasedPassword = await hashPassword(defaultData.password)
  const [user] = await db
    .insert(users)
    .values({ ...defaultData, password: hasedPassword })
    .returning()

  const token = await generateToken({
    id: user.id,
    email: user.email,
    username: user.username,
  })

  return { token, user, rawPassword: defaultData.password }
}

export const createTestHabit = async (
  userId: string,
  habitData: Partial<NewHabit> = {}
) => {
  const defaultData = {
    name: `test habit ${Date.now()}`,
    description: 'A test Habit',
    frequency: 'Daily',
    targetCound: 1,
    ...habitData,
  }

  const [habit] = await db
    .insert(habits)
    .values({
      userId,
      ...defaultData,
    })
    .returning()

  return habit
}

export const cleanupDatabase = async () => {
  await db.delete(entries)
  await db.delete(habits)
  await db.delete(users)
  await db.delete(tags)
  await db.delete(habitTags)
}
