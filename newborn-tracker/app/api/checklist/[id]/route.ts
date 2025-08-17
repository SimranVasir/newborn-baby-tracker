import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import prisma from '@/lib/db/prisma'
import { checklistMemoryStore } from '../route'

// Environment-based storage configuration
const USE_IN_MEMORY_STORAGE = process.env.NODE_ENV === 'development'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()

    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      const index = checklistMemoryStore.findIndex(item => item.id === params.id)
      
      if (index === -1) {
        return NextResponse.json({ error: 'Checklist item not found' }, { status: 404 })
      }

      checklistMemoryStore[index] = {
        ...checklistMemoryStore[index],
        ...body,
        updatedAt: new Date(),
      }
      
      return NextResponse.json(checklistMemoryStore[index])
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const item = await prisma.checklistItem.update({
      where: { id: params.id },
      data: body,
    })

    return NextResponse.json(item)
  } catch (error) {
    console.error('Error updating checklist item:', error)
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
      const index = checklistMemoryStore.findIndex(item => item.id === params.id)
      
      if (index === -1) {
        return NextResponse.json({ error: 'Checklist item not found' }, { status: 404 })
      }

      checklistMemoryStore.splice(index, 1)
      return NextResponse.json({ message: 'Checklist item deleted successfully' })
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await prisma.checklistItem.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: 'Checklist item deleted successfully' })
  } catch (error) {
    console.error('Error deleting checklist item:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}