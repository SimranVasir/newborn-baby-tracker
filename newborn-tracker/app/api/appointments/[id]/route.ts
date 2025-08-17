import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import prisma from '@/lib/db/prisma'
import { appointmentsMemoryStore } from '../route'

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
      const index = appointmentsMemoryStore.findIndex(a => a.id === params.id)
      
      if (index === -1) {
        return NextResponse.json({ error: 'Appointment not found' }, { status: 404 })
      }

      appointmentsMemoryStore[index] = {
        ...appointmentsMemoryStore[index],
        ...body,
        updatedAt: new Date(),
      }
      
      return NextResponse.json(appointmentsMemoryStore[index])
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const appointment = await prisma.appointment.update({
      where: { id: params.id },
      data: body,
    })

    return NextResponse.json(appointment)
  } catch (error) {
    console.error('Error updating appointment:', error)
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
      const index = appointmentsMemoryStore.findIndex(a => a.id === params.id)
      
      if (index === -1) {
        return NextResponse.json({ error: 'Appointment not found' }, { status: 404 })
      }

      appointmentsMemoryStore.splice(index, 1)
      return NextResponse.json({ message: 'Appointment deleted successfully' })
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await prisma.appointment.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: 'Appointment deleted successfully' })
  } catch (error) {
    console.error('Error deleting appointment:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}