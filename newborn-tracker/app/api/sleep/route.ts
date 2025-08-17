import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import prisma from '@/lib/db/prisma'

export interface SleepSession {
  id: string
  babyId: string
  startTime: string
  endTime?: string
  duration?: number // in minutes
  quality?: 'good' | 'fair' | 'poor'
  location?: 'crib' | 'bassinet' | 'arms' | 'stroller' | 'car_seat' | 'other'
  notes?: string
  isActive?: boolean
}

// Environment-based storage configuration
const USE_IN_MEMORY_STORAGE = process.env.NODE_ENV === 'development'

// In-memory storage for development
export let sleepMemoryStore: SleepSession[] = []

// Backward compatibility
export const sleepSessions = sleepMemoryStore

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const babyId = searchParams.get('babyId')
    
    if (!babyId) {
      return NextResponse.json({ error: 'Baby ID required' }, { status: 400 })
    }
    
    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      const babySleepSessions = sleepMemoryStore
        .filter(session => session.babyId === babyId)
        .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
      
      return NextResponse.json(babySleepSessions)
    }
    
    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const sessions = await prisma.sleepSession.findMany({
      where: { babyId },
      orderBy: { startTime: 'desc' },
    })
    
    return NextResponse.json(sessions)
  } catch (error) {
    console.error('Error fetching sleep sessions:', error)
    return NextResponse.json({ error: 'Failed to fetch sleep sessions' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { babyId, startTime, endTime, quality, location, notes } = body
    
    if (!babyId || !startTime) {
      return NextResponse.json({ error: 'Baby ID and start time required' }, { status: 400 })
    }
    
    // Calculate duration if end time is provided
    let duration = undefined
    let isActive = true
    if (endTime) {
      const start = new Date(startTime).getTime()
      const end = new Date(endTime).getTime()
      duration = Math.round((end - start) / 1000 / 60) // Convert to minutes
      isActive = false
    }
    
    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      const newSleepSession: SleepSession = {
        id: `sleep-${Date.now()}`,
        babyId,
        startTime,
        endTime,
        duration,
        quality,
        location,
        notes,
        isActive
      }
      
      sleepMemoryStore.push(newSleepSession)
      return NextResponse.json(newSleepSession, { status: 201 })
    }
    
    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const sleepSession = await prisma.sleepSession.create({
      data: {
        babyId,
        userId: session.user.id,
        startTime: new Date(startTime),
        endTime: endTime ? new Date(endTime) : undefined,
        duration,
        quality,
        location,
        notes,
        isActive
      },
    })
    
    return NextResponse.json(sleepSession, { status: 201 })
  } catch (error) {
    console.error('Error creating sleep session:', error)
    return NextResponse.json({ error: 'Failed to create sleep session' }, { status: 500 })
  }
}