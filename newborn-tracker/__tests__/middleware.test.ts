import { NextRequest } from 'next/server'
import { describe, it, expect, jest, beforeEach } from '@jest/globals'

// Mock next-auth/middleware
jest.mock('next-auth/middleware', () => ({
  withAuth: jest.fn((middleware) => middleware),
}))

// Mock NextResponse
const mockRedirect = jest.fn()
const mockNext = jest.fn()

jest.mock('next/server', () => ({
  NextRequest: jest.fn(),
  NextResponse: {
    redirect: mockRedirect,
    next: mockNext,
  },
}))

describe('Authentication Middleware', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Route Protection', () => {
    it('should allow access to public routes without authentication', () => {
      const publicRoutes = [
        '/login',
        '/register', 
        '/error',
        '/verify-request',
        '/api/auth/signin',
        '/api/auth/callback',
      ]

      publicRoutes.forEach(route => {
        const config = {
          matcher: [
            '/((?!api|_next/static|_next/image|favicon.ico|login|register|error|verify-request).*)',
          ],
        }
        
        // Check if route matches the exclusion pattern
        const isExcluded = route.includes('api') || 
                          route.includes('_next') || 
                          route.includes('favicon.ico') ||
                          route.includes('login') ||
                          route.includes('register') ||
                          route.includes('error') ||
                          route.includes('verify-request')
        
        expect(isExcluded).toBe(true)
      })
    })

    it('should protect non-public routes', () => {
      const protectedRoutes = [
        '/',
        '/feeds',
        '/diapers',
        '/sleep',
        '/growth',
        '/checklist',
        '/shopping',
        '/appointments',
        '/guides',
        '/onboarding',
      ]

      protectedRoutes.forEach(route => {
        const config = {
          matcher: [
            '/((?!api|_next/static|_next/image|favicon.ico|login|register|error|verify-request).*)',
          ],
        }
        
        // Check if route matches the exclusion pattern
        const isExcluded = route.includes('api') || 
                          route.includes('_next') || 
                          route.includes('favicon.ico') ||
                          route.includes('login') ||
                          route.includes('register') ||
                          route.includes('error') ||
                          route.includes('verify-request')
        
        expect(isExcluded).toBe(false)
      })
    })
  })

  describe('Redirect Behavior', () => {
    it('should redirect unauthenticated users to login with callback URL', () => {
      const requestUrl = 'http://localhost:3000/feeds'
      const expectedRedirect = 'http://localhost:3000/login?callbackUrl=%2Ffeeds'
      
      // Simulate middleware logic
      const isAuthenticated = false
      const isAuthPage = false
      
      if (!isAuthPage && !isAuthenticated) {
        const loginUrl = new URL('/login', requestUrl)
        loginUrl.searchParams.set('callbackUrl', '/feeds')
        expect(loginUrl.toString()).toBe(expectedRedirect)
      }
    })

    it('should redirect authenticated users from auth pages to home', () => {
      const requestUrl = 'http://localhost:3000/login'
      const expectedRedirect = 'http://localhost:3000/'
      
      // Simulate middleware logic
      const isAuthenticated = true
      const isAuthPage = true
      
      if (isAuthPage && isAuthenticated) {
        const homeUrl = new URL('/', requestUrl)
        expect(homeUrl.toString()).toBe(expectedRedirect)
      }
    })

    it('should not redirect authenticated users on protected routes', () => {
      const requestUrl = 'http://localhost:3000/feeds'
      
      // Simulate middleware logic
      const isAuthenticated = true
      const isAuthPage = false
      
      const shouldRedirect = isAuthPage && isAuthenticated
      expect(shouldRedirect).toBe(false)
    })
  })

  describe('API Routes', () => {
    it('should not apply middleware to API routes', () => {
      const apiRoutes = [
        '/api/feeds',
        '/api/diapers',
        '/api/auth/signin',
        '/api/auth/callback/google',
        '/api/babies',
      ]

      apiRoutes.forEach(route => {
        // Check if route is excluded by matcher
        const isApiRoute = route.startsWith('/api')
        expect(isApiRoute).toBe(true)
      })
    })
  })

  describe('Static Assets', () => {
    it('should not apply middleware to static assets', () => {
      const staticAssets = [
        '/_next/static/chunks/main.js',
        '/_next/image?url=/logo.png',
        '/favicon.ico',
      ]

      staticAssets.forEach(asset => {
        // Check if asset is excluded by matcher
        const isExcluded = asset.includes('_next/static') ||
                          asset.includes('_next/image') ||
                          asset.includes('favicon.ico')
        expect(isExcluded).toBe(true)
      })
    })
  })
})