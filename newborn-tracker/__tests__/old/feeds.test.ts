import { createMocks } from 'node-mocks-http'
import { Feed } from '@prisma/client'
import { prismaMock } from '../../lib/db/prisma.mock'

// Mock NextAuth
jest.mock('next-auth', () => ({
  getServerSession: jest.fn(() => ({
    user: { id: 'test-user-id', email: 'test@example.com' }
  }))
}))

describe('/api/feeds', () => {
  const mockBabyId = 'test-baby-id'
  const mockUserId = 'test-user-id'
  
  const mockFeed: Feed = {
    id: 'test-feed-id',
    babyId: mockBabyId,
    userId: mockUserId,
    timestamp: new Date('2025-01-01T10:00:00Z'),
    amountMl: 120,
    feedType: 'Formula',
    method: 'Bottle',
    handExpression: false,
    notes: 'Test feed',
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/feeds', () => {
    it('should return feeds for a baby', async () => {
      const feeds = [mockFeed]
      prismaMock.feed.findMany.mockResolvedValue(feeds)

      const { req, res } = createMocks({
        method: 'GET',
        query: { babyId: mockBabyId },
      })

      // Import handler dynamically to avoid module initialization issues
      const handler = (await import('../../app/api/feeds/route')).GET
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData).toEqual(feeds)
      expect(prismaMock.feed.findMany).toHaveBeenCalledWith({
        where: { babyId: mockBabyId },
        orderBy: { timestamp: 'desc' },
      })
    })

    it('should return 400 if babyId is missing', async () => {
      const { req, res } = createMocks({
        method: 'GET',
        query: {},
      })

      const handler = (await import('../../app/api/feeds/route')).GET
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(400)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.error).toBe('Baby ID is required')
    })
  })

  describe('POST /api/feeds', () => {
    it('should create a new feed', async () => {
      prismaMock.feed.create.mockResolvedValue(mockFeed)

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          babyId: mockBabyId,
          timestamp: '2025-01-01T10:00:00Z',
          amountMl: 120,
          feedType: 'Formula',
          method: 'Bottle',
          handExpression: false,
          notes: 'Test feed',
        },
      })

      const handler = (await import('../../app/api/feeds/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(201)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData).toEqual(mockFeed)
      expect(prismaMock.feed.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          babyId: mockBabyId,
          userId: mockUserId,
          amountMl: 120,
        }),
      })
    })

    it('should return 400 for invalid data', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {
          babyId: mockBabyId,
          // Missing required fields
        },
      })

      const handler = (await import('../../app/api/feeds/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(400)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.error).toBeDefined()
    })
  })

  describe('DELETE /api/feeds/[id]', () => {
    it('should delete a feed', async () => {
      prismaMock.feed.delete.mockResolvedValue(mockFeed)

      const { req, res } = createMocks({
        method: 'DELETE',
        query: { id: 'test-feed-id' },
      })

      const handler = (await import('../../app/api/feeds/[id]/route')).DELETE
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.message).toBe('Feed deleted successfully')
      expect(prismaMock.feed.delete).toHaveBeenCalledWith({
        where: { id: 'test-feed-id' },
      })
    })
  })
})