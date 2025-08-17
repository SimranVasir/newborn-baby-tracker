# PLAN-02: Authentication & User Management

## Overview
Comprehensive authentication system supporting multiple providers, secure session management, and family sharing capabilities.

## Authentication Architecture

### NextAuth.js Configuration
```typescript
// lib/auth/config.ts
export const authConfig = {
  providers: [
    GoogleProvider,
    GitHubProvider,
    EmailProvider,
    CredentialsProvider
  ],
  adapter: PrismaAdapter,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    jwt, session, signIn
  }
}
```

### Database Schema
```prisma
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  emailVerified DateTime?
  name          String?
  image         String?
  password      String?   // For email/password auth
  role          Role      @default(USER)
  isActive      Boolean   @default(true)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  // Relations
  accounts      Account[]
  sessions      Session[]
  babies        Baby[]
  sharedBabies  BabyAccess[]
  feeds         Feed[]
  diapers       Diaper[]
  // ... other relations
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?
  
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@unique([provider, providerAccountId])
}

enum Role {
  USER
  PREMIUM
  ADMIN
  SUPER_ADMIN
}
```

## Authentication Flows

### 1. OAuth Flow (Google/GitHub)
```typescript
// Sign in flow
1. User clicks "Sign in with Google"
2. Redirect to Google OAuth
3. Callback to /api/auth/callback/google
4. Create/update user record
5. Generate JWT token
6. Redirect to dashboard
```

### 2. Email/Password Flow
```typescript
// Registration
POST /api/auth/register
{
  email: string,
  password: string,
  name: string
}

// Sign in
POST /api/auth/credentials
{
  email: string,
  password: string
}

// Password reset
POST /api/auth/forgot-password
POST /api/auth/reset-password
```

### 3. Magic Link Flow
```typescript
// Request magic link
POST /api/auth/magic-link
{
  email: string
}

// Verify magic link
GET /api/auth/verify?token=xxx
```

## Session Management

### JWT Token Structure
```typescript
interface JWTPayload {
  sub: string          // User ID
  email: string
  name: string
  role: Role
  iat: number          // Issued at
  exp: number          // Expiration
  jti: string          // JWT ID for revocation
}
```

### Session Storage Strategy
```typescript
// Client-side
- Secure, httpOnly cookies for tokens
- SessionStorage for temporary data
- React Context for user state

// Server-side
- Redis for session storage
- JWT for stateless auth
- Database for refresh tokens
```

## Multi-Tenancy & Family Sharing

### Baby Profile Access Model
```prisma
model Baby {
  id          String   @id @default(cuid())
  name        String
  dateOfBirth DateTime
  gender      Gender?
  ownerId     String
  isActive    Boolean  @default(true)
  
  owner       User     @relation(fields: [ownerId], references: [id])
  sharedWith  BabyAccess[]
  feeds       Feed[]
  diapers     Diaper[]
  // ... other relations
}

model BabyAccess {
  id         String   @id @default(cuid())
  babyId     String
  userId     String
  role       AccessRole
  invitedBy  String
  acceptedAt DateTime?
  expiresAt  DateTime?
  
  baby       Baby     @relation(fields: [babyId], references: [id])
  user       User     @relation(fields: [userId], references: [id])
  inviter    User     @relation("Inviter", fields: [invitedBy], references: [id])
}

enum AccessRole {
  VIEWER    // Read-only access
  EDITOR    // Can add/edit entries
  ADMIN     // Can manage sharing
  OWNER     // Full control
}
```

### Invitation Flow
```typescript
// Send invitation
POST /api/babies/:babyId/invite
{
  email: string,
  role: AccessRole,
  message?: string
}

// Accept invitation
POST /api/invitations/:token/accept

// List pending invitations
GET /api/invitations/pending

// Revoke access
DELETE /api/babies/:babyId/access/:userId
```

## Security Implementation

### Password Security
```typescript
// Password hashing
import bcrypt from 'bcryptjs'

const SALT_ROUNDS = 12

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

// Password validation
const passwordSchema = z.string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain uppercase letter")
  .regex(/[a-z]/, "Password must contain lowercase letter")
  .regex(/[0-9]/, "Password must contain number")
  .regex(/[^A-Za-z0-9]/, "Password must contain special character")
```

### Rate Limiting
```typescript
// lib/auth/rate-limit.ts
export const rateLimiter = {
  login: rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 attempts
    handler: (req, res) => {
      res.status(429).json({
        error: "Too many login attempts"
      })
    }
  }),
  
  register: rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3, // 3 registrations per hour
  }),
  
  passwordReset: rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3, // 3 reset attempts
  })
}
```

### Account Security Features
```typescript
// Two-factor authentication
interface TwoFactorAuth {
  enabled: boolean
  secret?: string
  backupCodes?: string[]
  verifiedAt?: Date
}

// Login notifications
interface LoginNotification {
  userId: string
  ip: string
  userAgent: string
  location?: string
  timestamp: Date
  suspicious: boolean
}

// Account lockout
interface AccountLockout {
  attempts: number
  lockedUntil?: Date
  lastAttempt: Date
}
```

## User Profile Management

### Profile Schema
```prisma
model UserProfile {
  id              String   @id @default(cuid())
  userId          String   @unique
  timezone        String   @default("UTC")
  locale          String   @default("en-US")
  notifications   Json     // Notification preferences
  privacy         Json     // Privacy settings
  theme           Theme    @default(LIGHT)
  
  user            User     @relation(fields: [userId], references: [id])
}

enum Theme {
  LIGHT
  DARK
  SYSTEM
}
```

### Profile API Endpoints
```typescript
// Get profile
GET /api/profile

// Update profile
PATCH /api/profile
{
  name?: string,
  timezone?: string,
  locale?: string,
  notifications?: NotificationSettings,
  privacy?: PrivacySettings
}

// Upload avatar
POST /api/profile/avatar

// Delete account
DELETE /api/profile
```

## Middleware Implementation

### Authentication Middleware
```typescript
// middleware.ts
export function middleware(request: NextRequest) {
  const token = await getToken({ req: request })
  
  const isAuth = !!token
  const isAuthPage = authPages.includes(request.nextUrl.pathname)
  
  if (isAuthPage && isAuth) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }
  
  if (!isAuth && !isAuthPage) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
```

### Permission Checks
```typescript
// lib/auth/permissions.ts
export async function checkBabyAccess(
  userId: string,
  babyId: string,
  requiredRole: AccessRole
): Promise<boolean> {
  const access = await prisma.babyAccess.findFirst({
    where: {
      userId,
      babyId,
      role: {
        in: getHigherRoles(requiredRole)
      }
    }
  })
  
  return !!access
}
```

## Tasks

### High Priority
- [ ] Set up NextAuth.js with Prisma adapter
- [ ] Implement OAuth providers (Google, GitHub)
- [ ] Create registration/login pages
- [ ] Implement JWT token management
- [ ] Set up password hashing
- [ ] Create user profile schema
- [ ] Implement session management
- [ ] Add rate limiting

### Medium Priority
- [ ] Implement email verification
- [ ] Create password reset flow
- [ ] Add magic link authentication
- [ ] Implement family sharing
- [ ] Create invitation system
- [ ] Add role-based permissions
- [ ] Implement account settings
- [ ] Add login notifications

### Low Priority
- [ ] Implement 2FA
- [ ] Add social login (Apple, Facebook)
- [ ] Create SSO support
- [ ] Add biometric authentication
- [ ] Implement session replay protection
- [ ] Add device management
- [ ] Create audit logging
- [ ] Add GDPR compliance tools

## Security Checklist
- [ ] Passwords hashed with bcrypt (12+ rounds)
- [ ] Rate limiting on auth endpoints
- [ ] CSRF protection enabled
- [ ] Secure session cookies (httpOnly, secure, sameSite)
- [ ] Account lockout after failed attempts
- [ ] Email verification required
- [ ] Strong password requirements
- [ ] SQL injection prevention
- [ ] XSS protection
- [ ] Session timeout configuration
- [ ] Secure password reset tokens
- [ ] Login anomaly detection