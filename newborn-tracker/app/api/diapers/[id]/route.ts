import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import prisma from '@/lib/db/prisma'
import { diapersMemoryStore } from '../route'

// Environment-based storage configuration
const USE_IN_MEMORY_STORAGE = process.env.NODE_ENV === 'development'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      const index = diapersMemoryStore.findIndex(d => d.id === params.id)
      
      if (index === -1) {
        return NextResponse.json({ error: 'Diaper not found' }, { status: 404 })
      }

      diapersMemoryStore.splice(index, 1)
      return NextResponse.json({ message: 'Diaper entry deleted successfully' })
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await prisma.diaper.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: 'Diaper entry deleted successfully' })
  } catch (error) {
    console.error('Error deleting diaper:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}