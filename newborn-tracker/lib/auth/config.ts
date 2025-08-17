import { NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import GitHubProvider from 'next-auth/providers/github'
import CredentialsProvider from 'next-auth/providers/credentials'
import { PrismaAdapter } from '@auth/prisma-adapter'
import prisma from '@/lib/db/prisma'
import bcrypt from 'bcryptjs'
import { devUsers } from '@/app/api/auth/register/route'

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID || '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
    }),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Invalid credentials')
        }

        // In development, check in-memory store first
        if (process.env.NODE_ENV === 'development' && process.env.USE_DATABASE !== 'true') {
          const devUser = devUsers.find(u => u.email === credentials.email)
          
          if (!devUser || !devUser.password) {
            throw new Error('Invalid credentials')
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            devUser.password
          )

          if (!isPasswordValid) {
            throw new Error('Invalid credentials')
          }

          return {
            id: devUser.id,
            email: devUser.email,
            name: devUser.name,
            image: devUser.image,
          }
        }

        // Production: Use Prisma
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        })

        if (!user || !user.password) {
          throw new Error('Invalid credentials')
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!isPasswordValid) {
          throw new Error('Invalid credentials')
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
        }
      },
    }),
  ],
  pages: {
    signIn: '/login',
    error: '/error',
    verifyRequest: '/verify-request',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.id as string
      }
      return session
    },
  },
  events: {
    async createUser({ user }) {
      // Create a default baby profile for new users
      await prisma.baby.create({
        data: {
          userId: user.id,
          name: 'My Baby',
          dateOfBirth: new Date(),
          isActive: true,
        },
      })
    },
  },
  debug: process.env.NODE_ENV === 'development',
}