import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import prisma from '@/lib/db/prisma'
import { babies } from '../route'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    // In development without auth, return test baby
    if (process.env.NODE_ENV === 'development' && !session) {
      return NextResponse.json({
        id: 'test-baby-id',
        name: 'Test Baby',
        dateOfBirth: new Date('2024-01-01').toISOString(),
        isActive: true,
      })
    }

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Use Prisma in production, in-memory for development
    if (process.env.NODE_ENV === 'production' || process.env.USE_DATABASE === 'true') {
      const baby = await prisma.baby.findFirst({
        where: {
          userId: session.user.id,
          isActive: true,
        },
      })

      if (!baby) {
        // No active baby found, might need onboarding
        return NextResponse.json({ error: 'No active baby found' }, { status: 404 })
      }

      return NextResponse.json(baby)
    } else {
      // Development: Use in-memory storage
      const userBaby = babies.find(b => b.userId === session.user.id && b.isActive)
      
      if (!userBaby) {
        // Create a default baby for development
        const newBaby = {
          id: `baby-${Date.now()}`,
          userId: session.user.id,
          name: 'My Baby',
          dateOfBirth: new Date().toISOString(),
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        babies.push(newBaby)
        return NextResponse.json(newBaby)
      }

      return NextResponse.json(userBaby)
    }
  } catch (error) {
    console.error('Error fetching active baby:', error)
    return NextResponse.json(
      { error: 'Failed to fetch active baby' },
      { status: 500 }
    )
  }
}