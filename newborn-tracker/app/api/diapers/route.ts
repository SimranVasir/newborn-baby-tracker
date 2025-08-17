import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import prisma from '@/lib/db/prisma'
import { createDiaperSchema } from '@/lib/validation/schemas'

// Environment-based storage configuration
const USE_IN_MEMORY_STORAGE = process.env.NODE_ENV === 'development'

// In-memory storage for development
export let diapersMemoryStore: any[] = []

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const babyId = searchParams.get('babyId')
    const summary = searchParams.get('summary')

    if (!babyId) {
      return NextResponse.json({ error: 'Baby ID is required' }, { status: 400 })
    }

    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      const babyDiapers = diapersMemoryStore.filter(d => d.babyId === babyId)
      
      if (summary === 'today') {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        
        const todaysDiapers = babyDiapers.filter(d => 
          new Date(d.timestamp) >= today
        )

        const wetCount = todaysDiapers.filter(d => d.type === 'pee' || d.type === 'both').length
        const dirtyCount = todaysDiapers.filter(d => d.type === 'poop' || d.type === 'both').length
        
        return NextResponse.json({
          wetCount,
          dirtyCount,
          totalCount: todaysDiapers.length,
        })
      }

      // Sort by timestamp descending
      babyDiapers.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      return NextResponse.json(babyDiapers)
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (summary === 'today') {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      const todaysDiapers = await prisma.diaper.findMany({
        where: {
          babyId,
          timestamp: {
            gte: today,
          },
        },
      })

      const wetCount = todaysDiapers.filter(d => d.type === 'pee' || d.type === 'both').length
      const dirtyCount = todaysDiapers.filter(d => d.type === 'poop' || d.type === 'both').length
      
      return NextResponse.json({
        wetCount,
        dirtyCount,
        totalCount: todaysDiapers.length,
      })
    }

    const diapers = await prisma.diaper.findMany({
      where: { babyId },
      orderBy: { timestamp: 'desc' },
    })

    return NextResponse.json(diapers)
  } catch (error) {
    console.error('Error fetching diapers:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      // Handle quick log
      if (body.quickLog) {
        const newDiaper = {
          id: `diaper-${Date.now()}`,
          babyId: body.babyId,
          type: body.type || body.quickLog, // Support both quickLog and type fields
          timestamp: new Date().toISOString(),
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        diapersMemoryStore.push(newDiaper)
        return NextResponse.json(newDiaper, { status: 201 })
      }

      // Validate the input
      const validationResult = createDiaperSchema.safeParse(body)
      if (!validationResult.success) {
        return NextResponse.json(
          { error: validationResult.error.flatten().fieldErrors },
          { status: 400 }
        )
      }

      // Create new diaper entry
      const newDiaper = {
        id: `diaper-${Date.now()}`,
        ...body,
        timestamp: body.timestamp ? new Date(body.timestamp).toISOString() : new Date().toISOString(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      diapersMemoryStore.push(newDiaper)
      return NextResponse.json(newDiaper, { status: 201 })
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    // Handle quick log
    if (body.quickLog) {
      const diaper = await prisma.diaper.create({
        data: {
          babyId: body.babyId,
          userId: session.user.id,
          type: body.quickLog,
          timestamp: new Date(),
        },
      })
      return NextResponse.json(diaper, { status: 201 })
    }

    // Validate the input
    const validationResult = createDiaperSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: validationResult.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { babyId, ...diaperData } = body

    const diaper = await prisma.diaper.create({
      data: {
        babyId,
        userId: session.user.id,
        ...diaperData,
      },
    })

    return NextResponse.json(diaper, { status: 201 })
  } catch (error) {
    console.error('Error creating diaper:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}