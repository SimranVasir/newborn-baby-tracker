import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import prisma from '@/lib/db/prisma'
import { createFeedSchema } from '@/lib/validation/schemas'

// Environment-based storage configuration
const USE_IN_MEMORY_STORAGE = process.env.NODE_ENV === 'development'

// In-memory storage for development
export let feedsMemoryStore: any[] = []

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const babyId = searchParams.get('babyId')

    if (!babyId) {
      return NextResponse.json({ error: 'Baby ID is required' }, { status: 400 })
    }

    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      // Filter feeds for this baby
      const babyFeeds = feedsMemoryStore.filter(f => f.babyId === babyId)
      
      // Sort by timestamp descending (most recent first)
      babyFeeds.sort((a, b) => {
        const dateA = new Date(a.timestamp || a.createdAt).getTime()
        const dateB = new Date(b.timestamp || b.createdAt).getTime()
        return dateB - dateA
      })
      
      return NextResponse.json(babyFeeds)
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const feeds = await prisma.feed.findMany({
      where: { babyId },
      orderBy: { timestamp: 'desc' },
    })

    return NextResponse.json(feeds)
  } catch (error) {
    console.error('Error fetching feeds:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate the input
    const validationResult = createFeedSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: validationResult.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      // Create a new feed with a generated ID
      const newFeed = {
        id: `feed-${Date.now()}`,
        ...body,
        timestamp: body.timestamp ? new Date(body.timestamp).toISOString() : new Date().toISOString(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      // Add to in-memory storage
      feedsMemoryStore.push(newFeed)
      
      return NextResponse.json(newFeed, { status: 201 })
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { babyId, ...feedData } = body

    const feed = await prisma.feed.create({
      data: {
        babyId,
        userId: session.user.id,
        ...feedData,
        timestamp: feedData.timestamp ? new Date(feedData.timestamp) : new Date(),
      },
    })

    return NextResponse.json(feed, { status: 201 })
  } catch (error) {
    console.error('Error creating feed:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Keep backward compatibility with existing code
export const feeds = feedsMemoryStore