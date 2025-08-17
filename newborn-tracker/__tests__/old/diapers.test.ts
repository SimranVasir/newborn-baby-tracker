import { createMocks } from 'node-mocks-http'
import { Diaper } from '@prisma/client'
import { prismaMock } from '../../lib/db/prisma.mock'

// Mock NextAuth
jest.mock('next-auth', () => ({
  getServerSession: jest.fn(() => ({
    user: { id: 'test-user-id', email: 'test@example.com' }
  }))
}))

describe('/api/diapers', () => {
  const mockBabyId = 'test-baby-id'
  const mockUserId = 'test-user-id'
  
  const mockDiaper: Diaper = {
    id: 'test-diaper-id',
    babyId: mockBabyId,
    userId: mockUserId,
    timestamp: new Date('2025-01-01T10:00:00Z'),
    type: 'both',
    poopColor: 'Brown',
    consistency: 'Normal',
    amount: 'Medium',
    urineColor: 'Light yellow',
    rash: false,
    mucusBlood: false,
    notes: 'Normal diaper change',
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/diapers', () => {
    it('should return diapers for a baby', async () => {
      const diapers = [mockDiaper]
      prismaMock.diaper.findMany.mockResolvedValue(diapers)

      const { req, res } = createMocks({
        method: 'GET',
        query: { babyId: mockBabyId },
      })

      const handler = (await import('../../app/api/diapers/route')).GET
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData).toEqual(diapers)
      expect(prismaMock.diaper.findMany).toHaveBeenCalledWith({
        where: { babyId: mockBabyId },
        orderBy: { timestamp: 'desc' },
      })
    })

    it('should return today\'s summary', async () => {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      const todaysDiapers = [
        { ...mockDiaper, type: 'pee' },
        { ...mockDiaper, type: 'poop', id: 'diaper-2' },
        { ...mockDiaper, type: 'both', id: 'diaper-3' },
      ]
      
      prismaMock.diaper.findMany.mockResolvedValue(todaysDiapers)

      const { req, res } = createMocks({
        method: 'GET',
        query: { babyId: mockBabyId, summary: 'today' },
      })

      const handler = (await import('../../app/api/diapers/route')).GET
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.wetCount).toBe(2) // pee + both
      expect(jsonData.dirtyCount).toBe(2) // poop + both
      expect(jsonData.totalCount).toBe(3)
    })
  })

  describe('POST /api/diapers', () => {
    it('should create a new diaper entry', async () => {
      prismaMock.diaper.create.mockResolvedValue(mockDiaper)

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          babyId: mockBabyId,
          timestamp: '2025-01-01T10:00:00Z',
          type: 'both',
          poopColor: 'Brown',
          consistency: 'Normal',
          amount: 'Medium',
          urineColor: 'Light yellow',
          rash: false,
          mucusBlood: false,
          notes: 'Normal diaper change',
        },
      })

      const handler = (await import('../../app/api/diapers/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(201)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData).toEqual(mockDiaper)
      expect(prismaMock.diaper.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          babyId: mockBabyId,
          userId: mockUserId,
          type: 'both',
        }),
      })
    })

    it('should handle quick log for pee', async () => {
      const peeDiaper = { ...mockDiaper, type: 'pee' }
      prismaMock.diaper.create.mockResolvedValue(peeDiaper)

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          babyId: mockBabyId,
          quickLog: 'pee',
        },
      })

      const handler = (await import('../../app/api/diapers/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(201)
      expect(prismaMock.diaper.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          babyId: mockBabyId,
          type: 'pee',
          timestamp: expect.any(Date),
        }),
      })
    })

    it('should handle quick log for poop', async () => {
      const poopDiaper = { ...mockDiaper, type: 'poop' }
      prismaMock.diaper.create.mockResolvedValue(poopDiaper)

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          babyId: mockBabyId,
          quickLog: 'poop',
        },
      })

      const handler = (await import('../../app/api/diapers/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(201)
      expect(prismaMock.diaper.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          babyId: mockBabyId,
          type: 'poop',
          timestamp: expect.any(Date),
        }),
      })
    })

    it('should validate required fields', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {
          babyId: mockBabyId,
          // Missing required type field
        },
      })

      const handler = (await import('../../app/api/diapers/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(400)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.error).toBeDefined()
    })
  })

  describe('DELETE /api/diapers/[id]', () => {
    it('should delete a diaper entry', async () => {
      prismaMock.diaper.delete.mockResolvedValue(mockDiaper)

      const { req, res } = createMocks({
        method: 'DELETE',
        query: { id: 'test-diaper-id' },
      })

      const handler = (await import('../../app/api/diapers/[id]/route')).DELETE
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.message).toBe('Diaper entry deleted successfully')
      expect(prismaMock.diaper.delete).toHaveBeenCalledWith({
        where: { id: 'test-diaper-id' },
      })
    })
  })
})