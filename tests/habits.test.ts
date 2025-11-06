import request from 'supertest'
import app from '../src/server.ts'
import env from '../env.ts'
import {
  cleanupDatabase,
  createTestHabit,
  createTestUser,
} from './setup/dbHelpers.ts'

describe('Habits endpoits', () => {
  afterEach(async () => {
    await cleanupDatabase()
  })

  describe('Creating a habit', () => {
    it('should create a habit with a valid body', async () => {
      const { token } = await createTestUser()

      const testHabit = {
        name: 'Eating',
        description: 'Eating foooood',
        frequency: 'Daily',
        targetCount: 3,
      }

      const response = await request(app)
        .post('/api/habits')
        .set('Authorization', `Bearer ${token}`)
        .send(testHabit)
        .expect(201)

      expect(response.body).toHaveProperty('message')
      expect(response.body).toHaveProperty('habit')
    })
  })
})
