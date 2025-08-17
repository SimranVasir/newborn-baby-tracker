import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import prisma from '@/lib/db/prisma'
import { z } from 'zod'

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

// In-memory user storage for development
let devUsers: any[] = []

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input
    const validationResult = registerSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: validationResult.error.errors[0].message },
        { status: 400 }
      )
    }

    const { name, email, password } = validationResult.data

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Use Prisma in production, in-memory for development
    if (process.env.NODE_ENV === 'production' || process.env.USE_DATABASE === 'true') {
      try {
        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
          where: { email }
        })

        if (existingUser) {
          return NextResponse.json(
            { error: 'Email already registered' },
            { status: 409 }
          )
        }

        // Create user with Prisma
        const user = await prisma.user.create({
          data: {
            name,
            email,
            password: hashedPassword,
          },
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            createdAt: true,
          }
        })

        // Create default baby profile
        await prisma.baby.create({
          data: {
            userId: user.id,
            name: 'My Baby',
            dateOfBirth: new Date(),
            isActive: true,
          }
        })

        return NextResponse.json(
          {
            user,
            message: 'Account created successfully',
          },
          { status: 201 }
        )
      } catch (dbError: any) {
        if (dbError?.code === 'P2002') {
          return NextResponse.json(
            { error: 'Email already registered' },
            { status: 409 }
          )
        }
        throw dbError
      }
    } else {
      // Development: Use in-memory storage
      const existingUser = devUsers.find(u => u.email === email)
      if (existingUser) {
        return NextResponse.json(
          { error: 'Email already registered' },
          { status: 409 }
        )
      }

      const newUser = {
        id: `user-${Date.now()}`,
        name,
        email,
        password: hashedPassword,
        image: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      devUsers.push(newUser)

      // Create default baby profile (in-memory)
      const baby = {
        id: `baby-${Date.now()}`,
        userId: newUser.id,
        name: 'My Baby',
        dateOfBirth: new Date().toISOString(),
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      const { password: _, ...userWithoutPassword } = newUser

      return NextResponse.json(
        {
          user: userWithoutPassword,
          message: 'Account created successfully',
        },
        { status: 201 }
      )
    }
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { error: 'An error occurred during registration' },
      { status: 500 }
    )
  }
}

// Export for development testing
export { devUsers }