import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import prisma from '@/lib/db/prisma'
import { createAppointmentSchema } from '@/lib/validation/schemas'

// Environment-based storage configuration
const USE_IN_MEMORY_STORAGE = process.env.NODE_ENV === 'development'

// In-memory storage for development
export let appointmentsMemoryStore: any[] = []

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const babyId = searchParams.get('babyId')
    const status = searchParams.get('status')
    const grouped = searchParams.get('grouped')

    if (!babyId) {
      return NextResponse.json({ error: 'Baby ID is required' }, { status: 400 })
    }

    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      let appointments = appointmentsMemoryStore.filter(a => a.babyId === babyId)
      
      if (status) {
        appointments = appointments.filter(a => a.status === status)
      }
      
      // Sort by datetime ascending
      appointments.sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime())
      
      if (grouped === 'true') {
        const upcoming = appointments.filter(a => a.status === 'Upcoming')
        const completed = appointments.filter(a => a.status === 'Done')
        return NextResponse.json({ upcoming, completed })
      }
      
      return NextResponse.json(appointments)
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const where: any = { babyId }
    if (status) {
      where.status = status
    }

    const appointments = await prisma.appointment.findMany({
      where,
      orderBy: { datetime: 'asc' },
    })

    if (grouped === 'true') {
      const upcoming = appointments.filter(a => a.status === 'Upcoming')
      const completed = appointments.filter(a => a.status === 'Done')
      return NextResponse.json({ upcoming, completed })
    }

    return NextResponse.json(appointments)
  } catch (error) {
    console.error('Error fetching appointments:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Set default notesBefore if not provided
    if (!body.notesBefore) {
      body.notesBefore = 'Questions: feeds, diapers, sleep'
    }

    // Validate the input
    const validationResult = createAppointmentSchema.safeParse(body)
    if (!validationResult.success) {
      const errors = validationResult.error.flatten().fieldErrors
      const errorMessage = Object.entries(errors)
        .map(([field, messages]) => `${field}: ${messages?.join(', ')}`)
        .join('; ')
      return NextResponse.json({ error: errorMessage }, { status: 400 })
    }

    // Development: Use in-memory storage
    if (USE_IN_MEMORY_STORAGE) {
      const newAppointment = {
        id: `appointment-${Date.now()}`,
        ...body,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      appointmentsMemoryStore.push(newAppointment)
      return NextResponse.json(newAppointment, { status: 201 })
    }

    // Production: Use Prisma with authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { babyId, ...appointmentData } = body

    const appointment = await prisma.appointment.create({
      data: {
        babyId,
        userId: session.user.id,
        ...appointmentData,
      },
    })

    return NextResponse.json(appointment, { status: 201 })
  } catch (error) {
    console.error('Error creating appointment:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}