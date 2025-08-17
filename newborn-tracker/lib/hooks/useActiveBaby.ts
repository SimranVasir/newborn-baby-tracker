import { useQuery } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export interface Baby {
  id: string
  name: string
  dateOfBirth: string
  isActive: boolean
  weight?: number | null
  length?: number | null
  gender?: string | null
  timeOfBirth?: string | null
}

export function useActiveBaby() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const { data: baby, isLoading, error } = useQuery<Baby>({
    queryKey: ['activeBaby', session?.user?.id],
    queryFn: async () => {
      const response = await fetch('/api/babies/active')
      
      if (response.status === 404) {
        // No active baby, redirect to onboarding
        router.push('/onboarding')
        throw new Error('No active baby found')
      }
      
      if (!response.ok) {
        throw new Error('Failed to fetch active baby')
      }
      
      return response.json()
    },
    enabled: status === 'authenticated' || process.env.NODE_ENV === 'development',
    retry: false,
  })

  // In development, return test baby if not authenticated
  if (process.env.NODE_ENV === 'development' && status === 'unauthenticated') {
    return {
      babyId: 'test-baby-id',
      baby: {
        id: 'test-baby-id',
        name: 'Test Baby',
        dateOfBirth: new Date('2024-01-01').toISOString(),
        isActive: true,
      } as Baby,
      isLoading: false,
      error: null,
    }
  }

  return {
    babyId: baby?.id || null,
    baby,
    isLoading: isLoading || status === 'loading',
    error,
  }
}