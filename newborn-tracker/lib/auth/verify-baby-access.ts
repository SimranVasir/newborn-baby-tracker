import { getServerSession } from 'next-auth'
import { authOptions } from './config'
import prisma from '@/lib/db/prisma'
import { babies } from '@/app/api/babies/route'

/**
 * Verifies that the authenticated user has access to the specified baby
 * @param babyId - The ID of the baby to check access for
 * @returns true if the user has access, false otherwise
 */
export async function verifyBabyAccess(babyId: string): Promise<boolean> {
  try {
    const session = await getServerSession(authOptions)
    
    // In development without auth, allow access to test baby
    if (process.env.NODE_ENV === 'development' && !session) {
      return babyId === 'test-baby-id'
    }

    if (!session?.user?.id) {
      return false
    }

    // Use Prisma in production, in-memory for development
    if (process.env.NODE_ENV === 'production' || process.env.USE_DATABASE === 'true') {
      const baby = await prisma.baby.findFirst({
        where: {
          id: babyId,
          OR: [
            { userId: session.user.id },
            {
              sharedWith: {
                some: {
                  userId: session.user.id,
                },
              },
            },
          ],
        },
      })

      return !!baby
    } else {
      // Development: Check in-memory storage
      const baby = babies.find(b => 
        b.id === babyId && 
        (b.userId === session.user.id || b.userId === 'test-user-id')
      )
      
      return !!baby
    }
  } catch (error) {
    console.error('Error verifying baby access:', error)
    return false
  }
}

/**
 * Gets the authenticated session and verifies baby access in one call
 * @param babyId - The ID of the baby to check access for
 * @returns Object with session and hasAccess boolean
 */
export async function getSessionWithBabyAccess(babyId: string) {
  const session = await getServerSession(authOptions)
  
  // In development without auth, allow access to test baby
  if (process.env.NODE_ENV === 'development' && !session) {
    return {
      session: null,
      hasAccess: babyId === 'test-baby-id',
    }
  }

  if (!session?.user?.id) {
    return {
      session: null,
      hasAccess: false,
    }
  }

  const hasAccess = await verifyBabyAccess(babyId)
  
  return {
    session,
    hasAccess,
  }
}