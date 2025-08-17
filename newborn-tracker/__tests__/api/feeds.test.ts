import { GET, POST } from '@/app/api/feeds/route'
import { DELETE } from '@/app/api/feeds/[id]/route'
import prisma from '@/lib/db/prisma'

// Mock Prisma
jest.mock('@/lib/db/prisma', () => ({
  __esModule: true,
  default: {
    feed: {
      findMany: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
  },
}))

// Mock NextAuth
jest.mock('next-auth', () => ({
  getServerSession: jest.fn(() => Promise.resolve({
    user: { id: 'test-user-id', email: 'test@example.com' }
  })),
}))

describe('Feeds API', () => {
  const mockFeed = {
    id: 'test-feed-id',
    babyId: 'test-baby-id',
    userId: 'test-user-id',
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
      const mockFeeds = [mockFeed]
      ;(prisma.feed.findMany as jest.Mock).mockResolvedValue(mockFeeds)

      const request = {
        url: 'http://localhost:3000/api/feeds?babyId=test-baby-id',
      } as any

      const response = await GET(request)
      const data = await response.json()

      expect(prisma.feed.findMany).toHaveBeenCalledWith({
        where: { babyId: 'test-baby-id' },
        orderBy: { timestamp: 'desc' },
      })
      expect(data).toEqual(mockFeeds)
    })

    it('should return 400 if babyId is missing', async () => {
      const request = {
        url: 'http://localhost:3000/api/feeds',
      } as any

      const response = await GET(request)
      
      expect(response._getStatusCode()).toBe(400)
    })
  })

  describe('POST /api/feeds', () => {
    it('should create a new feed', async () => {
      ;(prisma.feed.create as jest.Mock).mockResolvedValue(mockFeed)

      const request = {
        json: async () => ({
          babyId: 'test-baby-id',
          timestamp: '2025-01-01T10:00:00Z',
          amountMl: 120,
          feedType: 'Formula',
          method: 'Bottle',
          handExpression: false,
          notes: 'Test feed',
        }),
      } as any

      const response = await POST(request)
      const data = await response.json()

      expect(prisma.feed.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          babyId: 'test-baby-id',
          amountMl: 120,
        }),
      })
      expect(data).toEqual(mockFeed)
    })
  })

  describe('DELETE /api/feeds/[id]', () => {
    it('should delete a feed', async () => {
      ;(prisma.feed.delete as jest.Mock).mockResolvedValue(mockFeed)

      const request = {} as any
      const params = { params: { id: 'test-feed-id' } }

      const response = await DELETE(request, params)
      const data = await response.json()

      expect(prisma.feed.delete).toHaveBeenCalledWith({
        where: { id: 'test-feed-id' },
      })
      expect(data.message).toBe('Feed deleted successfully')
    })
  })
})