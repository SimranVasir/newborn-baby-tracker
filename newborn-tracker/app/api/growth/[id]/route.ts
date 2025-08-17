import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import prisma from '@/lib/db/prisma'
import { growthMemoryStore } from '../route'

// Environment-based storage configuration
const USE_IN_MEMORY_STORAGE = process.env.NODE_ENV === 'development'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      const recordIndex = growthMemoryStore.findIndex(r => r.id === params.id)
      
      if (recordIndex === -1) {
        return NextResponse.json({ error: 'Growth record not found' }, { status: 404 })
      }
      
      growthMemoryStore.splice(recordIndex, 1)
      
      return NextResponse.json({ success: true })
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await prisma.growthRecord.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting growth record:', error)
    return NextResponse.json({ error: 'Failed to delete growth record' }, { status: 500 })
  }
}