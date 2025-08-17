import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import prisma from '@/lib/db/prisma'
import { createChecklistItemSchema } from '@/lib/validation/schemas'

// Environment-based storage configuration
const USE_IN_MEMORY_STORAGE = process.env.NODE_ENV === 'development'

// In-memory storage for development
export let checklistMemoryStore: any[] = []

const defaultChecklistItems = [
  { text: 'Hand expression', daily: true, done: false },
  { text: 'Sterilize bottles', daily: true, done: false },
  { text: 'Vitamin D (if advised)', daily: true, done: false },
  { text: 'Tummy time', daily: true, done: false },
]

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const babyId = searchParams.get('babyId')

    if (!babyId) {
      return NextResponse.json({ error: 'Baby ID is required' }, { status: 400 })
    }

    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      const items = checklistMemoryStore.filter(item => item.babyId === babyId)
      
      // Sort items: daily first, then by creation order
      items.sort((a, b) => {
        if (a.daily !== b.daily) return b.daily ? 1 : -1
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      })
      
      return NextResponse.json(items)
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const items = await prisma.checklistItem.findMany({
      where: { babyId },
      orderBy: [
        { daily: 'desc' },
        { createdAt: 'asc' },
      ],
    })

    return NextResponse.json(items)
  } catch (error) {
    console.error('Error fetching checklist items:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      // Handle creating default items
      if (body.createDefaults) {
        const babyId = body.babyId
        const existingItems = checklistMemoryStore.filter(item => item.babyId === babyId)
        
        if (existingItems.length === 0) {
          const timestamp = Date.now()
          const newItems = defaultChecklistItems.map((item, index) => ({
            id: `checklist-${timestamp}-${index}`,
            ...item,
            babyId,
            createdAt: new Date(),
            updatedAt: new Date(),
          }))
          checklistMemoryStore.push(...newItems)
        }
        return NextResponse.json({ message: 'Default checklist items created' }, { status: 201 })
      }

      // Validate the input
      const validationResult = createChecklistItemSchema.safeParse(body)
      if (!validationResult.success) {
        return NextResponse.json(
          { error: Object.values(validationResult.error.flatten().fieldErrors).join(', ') },
          { status: 400 }
        )
      }

      const newItem = {
        id: `checklist-${Date.now()}`,
        ...body,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      checklistMemoryStore.push(newItem)
      return NextResponse.json(newItem, { status: 201 })
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Handle creating default items
    if (body.createDefaults) {
      const result = await prisma.checklistItem.createMany({
        data: defaultChecklistItems.map(item => ({
          ...item,
          babyId: body.babyId,
          userId: session.user.id,
        })),
      })
      return NextResponse.json({ message: 'Default checklist items created' }, { status: 201 })
    }

    // Validate the input
    const validationResult = createChecklistItemSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: Object.values(validationResult.error.flatten().fieldErrors).join(', ') },
        { status: 400 }
      )
    }

    const { babyId, ...itemData } = body

    const item = await prisma.checklistItem.create({
      data: {
        babyId,
        userId: session.user.id,
        ...itemData,
      },
    })

    return NextResponse.json(item, { status: 201 })
  } catch (error) {
    console.error('Error creating checklist item:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}