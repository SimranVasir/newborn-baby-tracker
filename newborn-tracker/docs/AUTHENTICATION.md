# Authentication Setup Guide

## Overview

The Newborn Tracker uses NextAuth.js for authentication with support for:
- Email/Password authentication (credentials)
- OAuth providers (Google, GitHub)
- Session management with JWT
- Protected routes via middleware
- User-specific data isolation

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

### Required Variables

```bash
# NextAuth Configuration
NEXTAUTH_URL="http://localhost:3000"  # Your app URL
NEXTAUTH_SECRET="..."  # Generate with: openssl rand -base64 32
```

### Optional OAuth Providers

```bash
# Google OAuth (optional)
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."

# GitHub OAuth (optional)
GITHUB_CLIENT_ID="..."
GITHUB_CLIENT_SECRET="..."
```

### Database Configuration

```bash
# PostgreSQL Database
DATABASE_URL="postgresql://user:password@localhost:5432/newborn_tracker"
USE_DATABASE="true"  # Set to true for production
```

## Setting Up OAuth Providers

### Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth client ID"
5. Configure:
   - Application type: Web application
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
6. Copy Client ID and Client Secret to `.env.local`

### GitHub OAuth

1. Go to [GitHub Settings > Developer settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Configure:
   - Application name: Your app name
   - Homepage URL: `http://localhost:3000`
   - Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
4. Copy Client ID and Client Secret to `.env.local`

## Protected Routes

### Middleware Configuration

The middleware (`middleware.ts`) protects all routes except:
- `/login` - Sign in page
- `/register` - Sign up page
- `/error` - Error page
- `/verify-request` - Email verification page
- `/api/*` - API routes (protected individually)
- `/_next/*` - Next.js assets
- `/favicon.ico` - Favicon

### Route Protection Behavior

- **Unauthenticated users** accessing protected routes → Redirected to `/login`
- **Authenticated users** accessing `/login` or `/register` → Redirected to home (`/`)
- **API routes** check authentication individually and return 401 if unauthorized

## User Registration Flow

1. User visits `/register`
2. Fills out registration form (name, email, password)
3. Password is hashed with bcrypt
4. User record created in database
5. Default baby profile created automatically
6. User is auto-signed in
7. Redirected to `/onboarding` for baby profile setup

## Sign In Flow

### Email/Password
1. User visits `/login`
2. Enters email and password
3. Credentials verified against database
4. JWT session created
5. Redirected to home or callback URL

### OAuth
1. User clicks OAuth provider button
2. Redirected to provider's auth page
3. After authorization, redirected back to app
4. User account created if first time
5. JWT session created
6. Redirected to home

## Session Management

- Sessions use JWT tokens (not database sessions)
- Session duration: 30 days
- Session includes user ID for data queries
- Session checked on every protected route access

## API Authentication

### Protected API Endpoints

All feature APIs require authentication in production:
- `/api/feeds/*`
- `/api/diapers/*`
- `/api/sleep/*`
- `/api/growth/*`
- `/api/checklist/*`
- `/api/shopping/*`
- `/api/appointments/*`
- `/api/babies/*`

### API Authentication Check

```typescript
// Production mode
const session = await getServerSession(authOptions)
if (!session?.user) {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}
```

### Baby Ownership Verification

APIs verify that the user owns or has access to the requested baby:

```typescript
const hasAccess = await verifyBabyAccess(babyId)
if (!hasAccess) {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
}
```

## Development Mode

In development (`NODE_ENV=development`):
- APIs use in-memory storage by default
- Test baby ID (`test-baby-id`) available without auth
- Can switch to database with `USE_DATABASE=true`
- Auth checks still enforced if session exists

## Production Deployment

### Required Steps

1. **Set environment variables** in production:
   ```bash
   NEXTAUTH_URL="https://yourdomain.com"
   NEXTAUTH_SECRET="<strong-random-secret>"
   DATABASE_URL="<production-database-url>"
   NODE_ENV="production"
   USE_DATABASE="true"
   ```

2. **Configure OAuth redirect URLs** for production domain

3. **Run database migrations**:
   ```bash
   npx prisma migrate deploy
   ```

4. **Verify HTTPS** is configured (required for secure cookies)

### Security Checklist

- [ ] Strong `NEXTAUTH_SECRET` (32+ characters)
- [ ] HTTPS enabled in production
- [ ] Database credentials secured
- [ ] OAuth secrets not exposed in code
- [ ] CORS configured if needed
- [ ] Rate limiting on auth endpoints
- [ ] Password requirements enforced
- [ ] SQL injection prevention (Prisma handles this)

## Troubleshooting

### Common Issues

**"Unauthorized" errors on API calls**
- Check if user is signed in
- Verify session exists
- Check middleware configuration

**OAuth redirect errors**
- Verify redirect URLs match exactly
- Check OAuth app is not in test mode
- Ensure client ID/secret are correct

**Session not persisting**
- Check `NEXTAUTH_SECRET` is set
- Verify cookies are enabled
- Check HTTPS in production

**Database connection errors**
- Verify `DATABASE_URL` is correct
- Check database is running
- Run `npx prisma generate`

## Testing Authentication

### Manual Testing

1. **Registration**: Create new account at `/register`
2. **Login**: Sign in at `/login`
3. **Protected routes**: Try accessing `/feeds` when logged out
4. **OAuth**: Test Google/GitHub sign in
5. **Sign out**: Click sign out and verify redirect

### Automated Tests

Run authentication tests:
```bash
# Unit tests
npm test __tests__/middleware.test.ts

# E2E tests
npm run test:e2e e2e/auth.spec.ts
```

## API Usage Examples

### Get Active Baby
```javascript
const response = await fetch('/api/babies/active', {
  credentials: 'include'
})
const baby = await response.json()
```

### Create Feed Entry
```javascript
const response = await fetch('/api/feeds', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    babyId: baby.id,
    feedType: 'Breastmilk',
    amountMl: 120,
    timestamp: new Date().toISOString()
  })
})
```