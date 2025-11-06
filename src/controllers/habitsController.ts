import type { Response } from 'express'
import { habitTags, habits } from '../db/schema.ts'
import db from '../db/connection.ts'
import type { AuthenticatedRequest } from '../middleware/auth.ts'
import { desc, eq, and } from 'drizzle-orm'

export const createHabit = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, description, frequency, targetCount, tagIds } = req.body
    const result = await db.transaction(async (tx) => {
      const [newHabit] = await tx
        .insert(habits)
        .values({
          userId: req.user.id,
          name,
          description,
          frequency,
          targetCount,
        })
        .returning()

      if (tagIds && tagIds.length > 0) {
        const habitTagsValues = tagIds.map((tagId) => ({
          habitId: newHabit.id,
          tagId,
        }))

        await tx.insert(habitTags).values(habitTagsValues)
      }

      return newHabit
    })

    res.status(201).json({
      message: 'habit created',
      habit: result,
    })
  } catch (e) {
    console.error('failed to create habit', e)
    res.status(500).json({
      error: 'Failed to create habit',
    })
  }
}

export const getUserHabits = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const userHabitsWithTags = await db.query.habits.findMany({
      where: eq(habits.userId, req.user.id),
      with: {
        habitTags: {
          with: {
            tag: true,
          },
        },
      },
      orderBy: [desc(habits.createdAt)],
    })

    const habitsWithTags = userHabitsWithTags.map((habit) => ({
      ...habit,
      tags: habit.habitTags.map((ht) => ht.tag),
      habitTags: undefined,
    }))

    res.json({ habits: habitsWithTags })
  } catch (e) {
    console.error('failed to get user habits', e)
    res.status(500).json({ message: 'Error getting habtis ' })
  }
}

export const updateHabit = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params
    const { tagIds, ...updates } = req.body

    const result = await db.transaction(async (tx) => {
      const [updatedHabit] = await tx
        .update(habits)
        .set({
          ...updates,
          updateAt: new Date(),
        })
        .where(and(eq(habits.id, id), eq(habits.userId, req.user.id)))
        .returning()

      if (!updatedHabit) {
        return res.status(401).end()
      }

      if (tagIds !== undefined) {
        await tx.delete(habitTags).where(eq(habitTags.habitId, id))

        if (tagIds.length > 0) {
          const habitTagsValues = tagIds.map((tagId) => ({
            habitId: updatedHabit.id,
            tagId,
          }))

          await tx.insert(habitTags).values(habitTagsValues)
        }
      }

      return updatedHabit
    })

    res.json({
      message: 'habit was updated saio',
      habit: result,
    })
  } catch (e) {
    console.error('failed to update habit', e)
    res.status(500).json({
      error: 'Failed to update habit',
    })
  }
}

export const deleteHabit = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params

    const result = await db.transaction(async (tx) => {
      const [deletedHabit] = await tx
        .delete(habits)
        .where(and(eq(habits.id, id), eq(habits.userId, req.user.id)))
        .returning()

      if (!deletedHabit) {
        return res.status(401).end()
      }

      await tx.delete(habitTags).where(eq(habitTags.habitId, id))

      return deleteHabit
    })

    res.json({
      message: 'habit deleted',
      habit: result,
    })
  } catch (e) {
    console.error('failed to delete habit', e)
    res.status(500).json({
      error: 'Failed to delete habit',
    })
  }
}
