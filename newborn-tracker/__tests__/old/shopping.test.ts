import { createMocks } from 'node-mocks-http'
import { ShoppingItem } from '@prisma/client'
import { prismaMock } from '../../lib/db/prisma.mock'

// Mock NextAuth
jest.mock('next-auth', () => ({
  getServerSession: jest.fn(() => ({
    user: { id: 'test-user-id', email: 'test@example.com' }
  }))
}))

describe('/api/shopping', () => {
  const mockBabyId = 'test-baby-id'
  const mockUserId = 'test-user-id'
  
  const mockShoppingItem: ShoppingItem = {
    id: 'test-shopping-id',
    babyId: mockBabyId,
    userId: mockUserId,
    name: 'Newborn diapers',
    quantity: 2,
    estimate: 25.99,
    store: 'Target',
    purchased: false,
    category: 'Diapering',
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const defaultShoppingItems: Partial<ShoppingItem>[] = [
    { 
      name: 'Newborn diapers', 
      quantity: 1, 
      category: 'Diapering',
      purchased: false 
    },
    { 
      name: 'Water-based wipes', 
      quantity: 1, 
      category: 'Diapering',
      purchased: false 
    },
  ]

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/shopping', () => {
    it('should return shopping items for a baby', async () => {
      const items = [mockShoppingItem]
      prismaMock.shoppingItem.findMany.mockResolvedValue(items)

      const { req, res } = createMocks({
        method: 'GET',
        query: { babyId: mockBabyId },
      })

      const handler = (await import('../../app/api/shopping/route')).GET
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.items).toEqual(items)
      expect(prismaMock.shoppingItem.findMany).toHaveBeenCalledWith({
        where: { babyId: mockBabyId },
        orderBy: [
          { purchased: 'asc' },
          { category: 'asc' },
          { name: 'asc' },
        ],
      })
    })

    it('should calculate totals correctly', async () => {
      const items = [
        { ...mockShoppingItem, estimate: 20.00, purchased: false },
        { ...mockShoppingItem, id: 'item-2', estimate: 30.00, purchased: false },
        { ...mockShoppingItem, id: 'item-3', estimate: 15.00, purchased: true },
      ]
      prismaMock.shoppingItem.findMany.mockResolvedValue(items)

      const { req, res } = createMocks({
        method: 'GET',
        query: { babyId: mockBabyId },
      })

      const handler = (await import('../../app/api/shopping/route')).GET
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.totals).toEqual({
        total: 65.00,
        purchased: 15.00,
        remaining: 50.00,
      })
    })

    it('should group items by category', async () => {
      const items = [
        { ...mockShoppingItem, category: 'Diapering' },
        { ...mockShoppingItem, id: 'item-2', category: 'Feeding' },
        { ...mockShoppingItem, id: 'item-3', category: 'Diapering' },
      ]
      prismaMock.shoppingItem.findMany.mockResolvedValue(items)

      const { req, res } = createMocks({
        method: 'GET',
        query: { babyId: mockBabyId, groupByCategory: 'true' },
      })

      const handler = (await import('../../app/api/shopping/route')).GET
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.categories).toHaveProperty('Diapering')
      expect(jsonData.categories).toHaveProperty('Feeding')
      expect(jsonData.categories['Diapering']).toHaveLength(2)
      expect(jsonData.categories['Feeding']).toHaveLength(1)
    })
  })

  describe('POST /api/shopping', () => {
    it('should create a new shopping item', async () => {
      prismaMock.shoppingItem.create.mockResolvedValue(mockShoppingItem)

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          babyId: mockBabyId,
          name: 'Newborn diapers',
          quantity: 2,
          estimate: 25.99,
          store: 'Target',
          category: 'Diapering',
        },
      })

      const handler = (await import('../../app/api/shopping/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(201)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData).toEqual(mockShoppingItem)
      expect(prismaMock.shoppingItem.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          babyId: mockBabyId,
          userId: mockUserId,
          name: 'Newborn diapers',
          quantity: 2,
          estimate: 25.99,
        }),
      })
    })

    it('should validate required name field', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {
          babyId: mockBabyId,
          name: '', // Empty name
          quantity: 1,
        },
      })

      const handler = (await import('../../app/api/shopping/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(400)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.error).toContain('name')
    })

    it('should create default items when requested', async () => {
      prismaMock.shoppingItem.createMany.mockResolvedValue({ count: 2 })

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          babyId: mockBabyId,
          createDefaults: true,
        },
      })

      const handler = (await import('../../app/api/shopping/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(201)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.message).toBe('Default shopping items created')
      expect(prismaMock.shoppingItem.createMany).toHaveBeenCalledWith({
        data: expect.arrayContaining([
          expect.objectContaining({ 
            name: 'Newborn diapers', 
            category: 'Diapering' 
          }),
          expect.objectContaining({ 
            name: 'Water-based wipes', 
            category: 'Diapering' 
          }),
        ]),
      })
    })

    it('should validate quantity is positive', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {
          babyId: mockBabyId,
          name: 'Test item',
          quantity: -1,
        },
      })

      const handler = (await import('../../app/api/shopping/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(400)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.error).toContain('quantity')
    })
  })

  describe('PATCH /api/shopping/[id]', () => {
    it('should toggle purchased status', async () => {
      const updatedItem = { ...mockShoppingItem, purchased: true }
      prismaMock.shoppingItem.update.mockResolvedValue(updatedItem)

      const { req, res } = createMocks({
        method: 'PATCH',
        query: { id: 'test-shopping-id' },
        body: { purchased: true },
      })

      const handler = (await import('../../app/api/shopping/[id]/route')).PATCH
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.purchased).toBe(true)
      expect(prismaMock.shoppingItem.update).toHaveBeenCalledWith({
        where: { id: 'test-shopping-id' },
        data: { purchased: true },
      })
    })

    it('should update item details', async () => {
      const updatedItem = { 
        ...mockShoppingItem, 
        quantity: 3, 
        estimate: 35.99 
      }
      prismaMock.shoppingItem.update.mockResolvedValue(updatedItem)

      const { req, res } = createMocks({
        method: 'PATCH',
        query: { id: 'test-shopping-id' },
        body: { 
          quantity: 3,
          estimate: 35.99
        },
      })

      const handler = (await import('../../app/api/shopping/[id]/route')).PATCH
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.quantity).toBe(3)
      expect(jsonData.estimate).toBe(35.99)
    })

    it('should allow inline editing of all fields', async () => {
      const updatedItem = { 
        ...mockShoppingItem, 
        name: 'Updated name',
        store: 'Walmart',
        category: 'Clothing'
      }
      prismaMock.shoppingItem.update.mockResolvedValue(updatedItem)

      const { req, res } = createMocks({
        method: 'PATCH',
        query: { id: 'test-shopping-id' },
        body: { 
          name: 'Updated name',
          store: 'Walmart',
          category: 'Clothing'
        },
      })

      const handler = (await import('../../app/api/shopping/[id]/route')).PATCH
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.name).toBe('Updated name')
      expect(jsonData.store).toBe('Walmart')
      expect(jsonData.category).toBe('Clothing')
    })
  })

  describe('DELETE /api/shopping/[id]', () => {
    it('should delete a shopping item', async () => {
      prismaMock.shoppingItem.delete.mockResolvedValue(mockShoppingItem)

      const { req, res } = createMocks({
        method: 'DELETE',
        query: { id: 'test-shopping-id' },
      })

      const handler = (await import('../../app/api/shopping/[id]/route')).DELETE
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.message).toBe('Shopping item deleted successfully')
      expect(prismaMock.shoppingItem.delete).toHaveBeenCalledWith({
        where: { id: 'test-shopping-id' },
      })
    })
  })
})