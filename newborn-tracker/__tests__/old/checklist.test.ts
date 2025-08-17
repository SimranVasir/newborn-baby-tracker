import { createMocks } from 'node-mocks-http'
import { ChecklistItem } from '@prisma/client'
import { prismaMock } from '../../lib/db/prisma.mock'

// Mock NextAuth
jest.mock('next-auth', () => ({
  getServerSession: jest.fn(() => ({
    user: { id: 'test-user-id', email: 'test@example.com' }
  }))
}))

describe('/api/checklist', () => {
  const mockBabyId = 'test-baby-id'
  const mockUserId = 'test-user-id'
  
  const mockChecklistItem: ChecklistItem = {
    id: 'test-item-id',
    babyId: mockBabyId,
    userId: mockUserId,
    text: 'Hand expression',
    daily: true,
    done: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const defaultChecklistItems: Partial<ChecklistItem>[] = [
    { text: 'Hand expression', daily: true, done: false },
    { text: 'Sterilize bottles', daily: true, done: false },
    { text: 'Vitamin D (if advised)', daily: true, done: false },
    { text: 'Tummy time', daily: true, done: false },
  ]

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/checklist', () => {
    it('should return checklist items for a baby', async () => {
      const items = [mockChecklistItem]
      prismaMock.checklistItem.findMany.mockResolvedValue(items)

      const { req, res } = createMocks({
        method: 'GET',
        query: { babyId: mockBabyId },
      })

      const handler = (await import('../../app/api/checklist/route')).GET
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData).toEqual(items)
      expect(prismaMock.checklistItem.findMany).toHaveBeenCalledWith({
        where: { babyId: mockBabyId },
        orderBy: [
          { daily: 'desc' },
          { createdAt: 'asc' },
        ],
      })
    })

    it('should return empty array for new baby', async () => {
      prismaMock.checklistItem.findMany.mockResolvedValue([])

      const { req, res } = createMocks({
        method: 'GET',
        query: { babyId: 'new-baby-id' },
      })

      const handler = (await import('../../app/api/checklist/route')).GET
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData).toEqual([])
    })
  })

  describe('POST /api/checklist', () => {
    it('should create a new checklist item', async () => {
      prismaMock.checklistItem.create.mockResolvedValue(mockChecklistItem)

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          babyId: mockBabyId,
          text: 'Hand expression',
          daily: true,
          done: false,
        },
      })

      const handler = (await import('../../app/api/checklist/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(201)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData).toEqual(mockChecklistItem)
      expect(prismaMock.checklistItem.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          babyId: mockBabyId,
          userId: mockUserId,
          text: 'Hand expression',
          daily: true,
          done: false,
        }),
      })
    })

    it('should validate required text field', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {
          babyId: mockBabyId,
          text: '', // Empty text
          daily: true,
        },
      })

      const handler = (await import('../../app/api/checklist/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(400)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.error).toContain('text')
    })

    it('should create default items when requested', async () => {
      prismaMock.checklistItem.createMany.mockResolvedValue({ count: 4 })

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          babyId: mockBabyId,
          createDefaults: true,
        },
      })

      const handler = (await import('../../app/api/checklist/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(201)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.message).toBe('Default checklist items created')
      expect(prismaMock.checklistItem.createMany).toHaveBeenCalledWith({
        data: expect.arrayContaining([
          expect.objectContaining({ text: 'Hand expression', daily: true }),
          expect.objectContaining({ text: 'Sterilize bottles', daily: true }),
          expect.objectContaining({ text: 'Vitamin D (if advised)', daily: true }),
          expect.objectContaining({ text: 'Tummy time', daily: true }),
        ]),
      })
    })
  })

  describe('PATCH /api/checklist/[id]', () => {
    it('should update checklist item completion status', async () => {
      const updatedItem = { ...mockChecklistItem, done: true }
      prismaMock.checklistItem.update.mockResolvedValue(updatedItem)

      const { req, res } = createMocks({
        method: 'PATCH',
        query: { id: 'test-item-id' },
        body: { done: true },
      })

      const handler = (await import('../../app/api/checklist/[id]/route')).PATCH
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.done).toBe(true)
      expect(prismaMock.checklistItem.update).toHaveBeenCalledWith({
        where: { id: 'test-item-id' },
        data: { done: true },
      })
    })

    it('should update checklist item text', async () => {
      const updatedItem = { ...mockChecklistItem, text: 'Updated task' }
      prismaMock.checklistItem.update.mockResolvedValue(updatedItem)

      const { req, res } = createMocks({
        method: 'PATCH',
        query: { id: 'test-item-id' },
        body: { text: 'Updated task' },
      })

      const handler = (await import('../../app/api/checklist/[id]/route')).PATCH
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.text).toBe('Updated task')
    })
  })

  describe('DELETE /api/checklist/[id]', () => {
    it('should delete a checklist item', async () => {
      prismaMock.checklistItem.delete.mockResolvedValue(mockChecklistItem)

      const { req, res } = createMocks({
        method: 'DELETE',
        query: { id: 'test-item-id' },
      })

      const handler = (await import('../../app/api/checklist/[id]/route')).DELETE
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.message).toBe('Checklist item deleted successfully')
      expect(prismaMock.checklistItem.delete).toHaveBeenCalledWith({
        where: { id: 'test-item-id' },
      })
    })
  })

  describe('POST /api/checklist/reset-daily', () => {
    it('should reset all daily tasks', async () => {
      prismaMock.checklistItem.updateMany.mockResolvedValue({ count: 4 })

      const { req, res } = createMocks({
        method: 'POST',
        body: { babyId: mockBabyId },
      })

      const handler = (await import('../../app/api/checklist/reset-daily/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.message).toBe('4 daily tasks reset')
      expect(prismaMock.checklistItem.updateMany).toHaveBeenCalledWith({
        where: {
          babyId: mockBabyId,
          daily: true,
        },
        data: {
          done: false,
        },
      })
    })

    it('should handle no daily tasks', async () => {
      prismaMock.checklistItem.updateMany.mockResolvedValue({ count: 0 })

      const { req, res } = createMocks({
        method: 'POST',
        body: { babyId: mockBabyId },
      })

      const handler = (await import('../../app/api/checklist/reset-daily/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.message).toBe('0 daily tasks reset')
    })
  })
})