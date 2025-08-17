import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import prisma from '@/lib/db/prisma'
import { sleepMemoryStore } from '../route'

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
      const sessionIndex = sleepMemoryStore.findIndex(s => s.id === params.id)
      
      if (sessionIndex === -1) {
        return NextResponse.json({ error: 'Sleep session not found' }, { status: 404 })
      }
      
      // If ending a session, calculate duration
      if (body.endTime && !sleepMemoryStore[sessionIndex].endTime) {
        const start = new Date(sleepMemoryStore[sessionIndex].startTime).getTime()
        const end = new Date(body.endTime).getTime()
        body.duration = Math.round((end - start) / 1000 / 60) // Convert to minutes
        body.isActive = false
      }
      
      sleepMemoryStore[sessionIndex] = {
        ...sleepMemoryStore[sessionIndex],
        ...body
      }
      
      return NextResponse.json(sleepMemoryStore[sessionIndex])
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const sleepSession = await prisma.sleepSession.findUnique({
      where: { id: params.id }
    })

    if (!sleepSession) {
      return NextResponse.json({ error: 'Sleep session not found' }, { status: 404 })
    }

    // If ending a session, calculate duration
    let updateData = { ...body }
    if (body.endTime && !sleepSession.endTime) {
      const start = new Date(sleepSession.startTime).getTime()
      const end = new Date(body.endTime).getTime()
      updateData.duration = Math.round((end - start) / 1000 / 60) // Convert to minutes
      updateData.isActive = false
    }

    const updated = await prisma.sleepSession.update({
      where: { id: params.id },
      data: updateData
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Error updating sleep session:', error)
    return NextResponse.json({ error: 'Failed to update sleep session' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      const sessionIndex = sleepMemoryStore.findIndex(s => s.id === params.id)
      
      if (sessionIndex === -1) {
        return NextResponse.json({ error: 'Sleep session not found' }, { status: 404 })
      }
      
      sleepMemoryStore.splice(sessionIndex, 1)
      
      return NextResponse.json({ success: true })
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await prisma.sleepSession.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting sleep session:', error)
    return NextResponse.json({ error: 'Failed to delete sleep session' }, { status: 500 })
  }
}