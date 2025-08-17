import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import prisma from '@/lib/db/prisma'

export interface GrowthRecord {
  id: string
  babyId: string
  date: string
  weight?: number // in kg
  height?: number // in cm
  headCircumference?: number // in cm
  notes?: string
}

// Environment-based storage configuration
const USE_IN_MEMORY_STORAGE = process.env.NODE_ENV === 'development'

// In-memory storage for development
export let growthMemoryStore: GrowthRecord[] = []

// Backward compatibility
export const growthRecords = growthMemoryStore

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const babyId = searchParams.get('babyId')
    
    if (!babyId) {
      return NextResponse.json({ error: 'Baby ID required' }, { status: 400 })
    }
    
    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      const babyGrowthRecords = growthMemoryStore
        .filter(record => record.babyId === babyId)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      
      return NextResponse.json(babyGrowthRecords)
    }
    
    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const records = await prisma.growthRecord.findMany({
      where: { babyId },
      orderBy: { date: 'desc' },
    })
    
    return NextResponse.json(records)
  } catch (error) {
    console.error('Error fetching growth records:', error)
    return NextResponse.json({ error: 'Failed to fetch growth records' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { babyId, date, weight, height, headCircumference, notes } = body
    
    if (!babyId || !date || (!weight && !height && !headCircumference)) {
      return NextResponse.json({ 
        error: 'Baby ID, date, and at least one measurement required' 
      }, { status: 400 })
    }
    
    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      const newGrowthRecord: GrowthRecord = {
        id: `growth-${Date.now()}`,
        babyId,
        date,
        weight,
        height,
        headCircumference,
        notes
      }
      
      growthMemoryStore.push(newGrowthRecord)
      return NextResponse.json(newGrowthRecord, { status: 201 })
    }
    
    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const record = await prisma.growthRecord.create({
      data: {
        babyId,
        userId: session.user.id,
        date: new Date(date),
        weight,
        height,
        headCircumference,
        notes
      },
    })
    
    return NextResponse.json(record, { status: 201 })
  } catch (error) {
    console.error('Error creating growth record:', error)
    return NextResponse.json({ error: 'Failed to create growth record' }, { status: 500 })
  }
}