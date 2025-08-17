import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import prisma from '@/lib/db/prisma'
import { appointmentsMemoryStore } from '../route'

// Environment-based storage configuration
const USE_IN_MEMORY_STORAGE = process.env.NODE_ENV === 'development'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const babyId = searchParams.get('babyId')

    if (!babyId) {
      return NextResponse.json({ error: 'Baby ID is required' }, { status: 400 })
    }

    const now = new Date()
    const tomorrow = new Date(now)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      const appointments = appointmentsMemoryStore
        .filter(a => {
          const apptDate = new Date(a.datetime)
          return a.babyId === babyId &&
                 a.status === 'Upcoming' &&
                 apptDate >= now &&
                 apptDate <= tomorrow
        })
        .sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime())
      
      return NextResponse.json(appointments)
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const appointments = await prisma.appointment.findMany({
      where: {
        babyId,
        status: 'Upcoming',
        datetime: {
          gte: now,
          lte: tomorrow,
        },
      },
      orderBy: { datetime: 'asc' },
    })

    return NextResponse.json(appointments)
  } catch (error) {
    console.error('Error fetching upcoming reminders:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}