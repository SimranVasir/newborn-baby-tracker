import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import prisma from '@/lib/db/prisma'
import { createShoppingItemSchema } from '@/lib/validation/schemas'

// Environment-based storage configuration
const USE_IN_MEMORY_STORAGE = process.env.NODE_ENV === 'development'

// In-memory storage for development
export let shoppingMemoryStore: any[] = []

const defaultShoppingItems = [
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

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const babyId = searchParams.get('babyId')
    const groupByCategory = searchParams.get('groupByCategory')

    if (!babyId) {
      return NextResponse.json({ error: 'Baby ID is required' }, { status: 400 })
    }

    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      const items = shoppingMemoryStore.filter(item => item.babyId === babyId)
      
      // Sort items
      items.sort((a, b) => {
        if (a.purchased !== b.purchased) return a.purchased ? 1 : -1
        if (a.category !== b.category) return (a.category || '').localeCompare(b.category || '')
        return a.name.localeCompare(b.name)
      })

      // Calculate totals
      const totals = {
        total: items.reduce((sum, item) => sum + (item.estimate || 0), 0),
        purchased: items.filter(i => i.purchased).reduce((sum, item) => sum + (item.estimate || 0), 0),
        remaining: 0,
      }
      totals.remaining = totals.total - totals.purchased

      if (groupByCategory === 'true') {
        const categories = items.reduce((acc, item) => {
          const category = item.category || 'Uncategorized'
          if (!acc[category]) {
            acc[category] = []
          }
          acc[category].push(item)
          return acc
        }, {} as Record<string, typeof items>)

        return NextResponse.json({ categories, totals })
      }

      return NextResponse.json({ items, totals })
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const items = await prisma.shoppingItem.findMany({
      where: { babyId },
      orderBy: [
        { purchased: 'asc' },
        { category: 'asc' },
        { name: 'asc' },
      ],
    })

    // Calculate totals
    const totals = {
      total: items.reduce((sum, item) => sum + (item.estimate || 0), 0),
      purchased: items.filter(i => i.purchased).reduce((sum, item) => sum + (item.estimate || 0), 0),
      remaining: 0,
    }
    totals.remaining = totals.total - totals.purchased

    if (groupByCategory === 'true') {
      const categories = items.reduce((acc, item) => {
        const category = item.category || 'Uncategorized'
        if (!acc[category]) {
          acc[category] = []
        }
        acc[category].push(item)
        return acc
      }, {} as Record<string, typeof items>)

      return NextResponse.json({ categories, totals })
    }

    return NextResponse.json({ items, totals })
  } catch (error) {
    console.error('Error fetching shopping items:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Initialize with defaults if requested
    if (body.initializeDefaults) {
      if (USE_IN_MEMORY_STORAGE) {
        const babyId = body.babyId
        const existingItems = shoppingMemoryStore.filter(item => item.babyId === babyId)
        
        if (existingItems.length === 0) {
          const timestamp = Date.now()
          const newItems = defaultShoppingItems.map((item, index) => ({
            id: `shopping-${timestamp}-${index}`,
            ...item,
            babyId,
            createdAt: new Date(),
            updatedAt: new Date(),
          }))
          shoppingMemoryStore.push(...newItems)
        }
        return NextResponse.json({ message: 'Defaults initialized' })
      }

      // Production mode initialization would go here
      return NextResponse.json({ message: 'Defaults initialized' })
    }

    // Validate the input
    const validationResult = createShoppingItemSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: validationResult.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      const newItem = {
        id: `shopping-${Date.now()}`,
        ...body,
        purchased: body.purchased || false,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      console.log('Creating shopping item:', newItem)
      shoppingMemoryStore.push(newItem)
      return NextResponse.json(newItem, { status: 201 })
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { babyId, ...itemData } = body

    const item = await prisma.shoppingItem.create({
      data: {
        babyId,
        userId: session.user.id,
        ...itemData,
      },
    })

    return NextResponse.json(item, { status: 201 })
  } catch (error) {
    console.error('Error creating shopping item:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}