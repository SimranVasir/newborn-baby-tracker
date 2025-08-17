import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import prisma from '@/lib/db/prisma'
import { checklistMemoryStore } from '../route'

// Environment-based storage configuration
const USE_IN_MEMORY_STORAGE = process.env.NODE_ENV === 'development'

export async function POST(request: NextRequest) {
  try {
    const { babyId } = await request.json()

    if (!babyId) {
      return NextResponse.json({ error: 'Baby ID is required' }, { status: 400 })
    }

    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      let count = 0
      checklistMemoryStore.forEach(item => {
        if (item.babyId === babyId && item.daily) {
          item.done = false
          item.updatedAt = new Date()
          count++
        }
      })
      
      return NextResponse.json({ message: `${count} daily tasks reset` })
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const result = await prisma.checklistItem.updateMany({
      where: {
        babyId,
        daily: true,
      },
      data: {
        done: false,
      },
    })

    return NextResponse.json({ message: `${result.count} daily tasks reset` })
  } catch (error) {
    console.error('Error resetting daily tasks:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}