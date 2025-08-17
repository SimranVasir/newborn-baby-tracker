import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import prisma from '@/lib/db/prisma'
import { z } from 'zod'

const babySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  dateOfBirth: z.string().transform(str => new Date(str)),
  weight: z.number().optional().nullable(),
  length: z.number().optional().nullable(),
  gender: z.string().optional().nullable(),
  timeOfBirth: z.string().optional().nullable(),
})

// In-memory storage for demo
export let babies: any[] = [
  {
    id: 'test-baby-id',
    userId: 'test-user-id',
    name: 'Test Baby',
    dateOfBirth: new Date('2024-01-01').toISOString(),
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
]

export async function GET(request: NextRequest) {
  try {
    // In production, get session and filter by user
    // const session = await getServerSession(authOptions)
    // if (!session?.user?.id) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    // }

    // For demo, return all babies
    return NextResponse.json(babies)
  } catch (error) {
    console.error('Error fetching babies:', error)
    return NextResponse.json(
      { error: 'Failed to fetch babies' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input
    const validationResult = babySchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: validationResult.error.errors[0].message },
        { status: 400 }
      )
    }

    const data = validationResult.data

    // In production, get session to associate with user
    // const session = await getServerSession(authOptions)
    // if (!session?.user?.id) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    // }

    // Create baby (in-memory for demo)
    const newBaby = {
      id: `baby-${Date.now()}`,
      userId: 'test-user-id', // Would use session.user.id in production
      name: data.name,
      dateOfBirth: data.dateOfBirth.toISOString(),
      weight: data.weight || null,
      length: data.length || null,
      gender: data.gender || null,
      timeOfBirth: data.timeOfBirth || null,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    babies.push(newBaby)

    // In production:
    // const baby = await prisma.baby.create({
    //   data: {
    //     userId: session.user.id,
    //     name: data.name,
    //     dateOfBirth: data.dateOfBirth,
    //     weight: data.weight,
    //     length: data.length,
    //     gender: data.gender,
    //     timeOfBirth: data.timeOfBirth,
    //     isActive: true,
    //   },
    // })

    return NextResponse.json(newBaby, { status: 201 })
  } catch (error) {
    console.error('Error creating baby:', error)
    return NextResponse.json(
      { error: 'Failed to create baby profile' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const babyId = searchParams.get('id')
    
    if (!babyId) {
      return NextResponse.json(
        { error: 'Baby ID is required' },
        { status: 400 }
      )
    }

    const body = await request.json()

    // Find and update baby (in-memory for demo)
    const babyIndex = babies.findIndex(b => b.id === babyId)
    if (babyIndex === -1) {
      return NextResponse.json(
        { error: 'Baby not found' },
        { status: 404 }
      )
    }

    babies[babyIndex] = {
      ...babies[babyIndex],
      ...body,
      updatedAt: new Date().toISOString(),
    }

    return NextResponse.json(babies[babyIndex])
  } catch (error) {
    console.error('Error updating baby:', error)
    return NextResponse.json(
      { error: 'Failed to update baby profile' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const babyId = searchParams.get('id')
    
    if (!babyId) {
      return NextResponse.json(
        { error: 'Baby ID is required' },
        { status: 400 }
      )
    }

    // Remove baby (in-memory for demo)
    const initialLength = babies.length
    babies = babies.filter(b => b.id !== babyId)
    
    if (babies.length === initialLength) {
      return NextResponse.json(
        { error: 'Baby not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ message: 'Baby deleted successfully' })
  } catch (error) {
    console.error('Error deleting baby:', error)
    return NextResponse.json(
      { error: 'Failed to delete baby profile' },
      { status: 500 }
    )
  }
}