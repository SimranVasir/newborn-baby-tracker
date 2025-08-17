import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import prisma from '@/lib/db/prisma'
import { feedsMemoryStore } from '../route'
import { updateFeedSchema } from '@/lib/validation/schemas'

// Environment-based storage configuration
const USE_IN_MEMORY_STORAGE = process.env.NODE_ENV === 'development'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      const feed = feedsMemoryStore.find(f => f.id === params.id)
      
      if (!feed) {
        return NextResponse.json({ error: 'Feed not found' }, { status: 404 })
      }
      
      return NextResponse.json(feed)
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const feed = await prisma.feed.findUnique({
      where: { id: params.id },
    })

    if (!feed) {
      return NextResponse.json({ error: 'Feed not found' }, { status: 404 })
    }

    return NextResponse.json(feed)
  } catch (error) {
    console.error('Error fetching feed:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      const index = feedsMemoryStore.findIndex(f => f.id === params.id)
      
      if (index === -1) {
        return NextResponse.json({ error: 'Feed not found' }, { status: 404 })
      }

      feedsMemoryStore.splice(index, 1)
      return NextResponse.json({ message: 'Feed deleted successfully' })
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await prisma.feed.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: 'Feed deleted successfully' })
  } catch (error) {
    console.error('Error deleting feed:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()

    // Validate the input
    const validationResult = updateFeedSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: validationResult.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      const index = feedsMemoryStore.findIndex(f => f.id === params.id)
      
      if (index === -1) {
        return NextResponse.json({ error: 'Feed not found' }, { status: 404 })
      }

      // Update the feed
      feedsMemoryStore[index] = {
        ...feedsMemoryStore[index],
        ...body,
        updatedAt: new Date(),
      }
      
      return NextResponse.json(feedsMemoryStore[index])
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const feed = await prisma.feed.update({
      where: { id: params.id },
      data: body,
    })

    return NextResponse.json(feed)
  } catch (error) {
    console.error('Error updating feed:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}