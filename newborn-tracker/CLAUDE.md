# Newborn Baby Tracker - Claude AI Assistant Knowledge Base

## 🎯 Project Overview
A comprehensive web application for tracking newborn baby care activities. Originally designed as a single-file React app, now rebuilt as an enterprise-grade Next.js application with TypeScript, following test-driven development (TDD) principles.

## 🏗️ Architecture Overview

### Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Query (TanStack Query) + Zustand
- **Database**: PostgreSQL with Prisma ORM (currently using in-memory storage for demo)
- **Authentication**: NextAuth.js (configured but not enforced)
- **Validation**: Zod schemas
- **Testing**: Jest, React Testing Library, Playwright
- **Package Manager**: npm

### Project Structure
```
newborn-tracker/
├── app/                      # Next.js App Router
│   ├── api/                 # API Routes
│   │   ├── feeds/          # Feed tracking endpoints
│   │   ├── diapers/        # Diaper tracking endpoints
│   │   ├── checklist/      # Checklist endpoints
│   │   ├── shopping/       # Shopping list endpoints
│   │   ├── appointments/   # Appointments endpoints
│   │   └── auth/           # NextAuth endpoints
│   ├── feeds/              # Feed tracking page
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Homepage
│   └── providers.tsx       # Client providers
├── components/
│   ├── features/           # Feature-specific components
│   │   └── feeds/         # Feed tracking components
│   └── shared/            # Shared/reusable components
├── lib/
│   ├── auth/              # Authentication config
│   ├── db/                # Database utilities
│   ├── validation/        # Zod schemas
│   └── utils.ts           # Utility functions
├── prisma/
│   └── schema.prisma      # Database schema
├── __tests__/             # Test files
├── e2e/                   # Playwright E2E tests
└── public/                # Static assets
```

## 📊 Database Schema (Prisma)

### Core Models
1. **User** - Authentication and user management
2. **Baby** - Baby profiles (multi-baby support)
3. **Feed** - Feeding records
4. **Diaper** - Diaper change records
5. **ChecklistItem** - Daily tasks and reminders
6. **ShoppingItem** - Shopping list items
7. **Appointment** - Medical appointments
8. **BabyAccess** - Sharing and permissions
9. **Account/Session** - NextAuth models

### Key Relationships
- User → many Babies (one-to-many)
- Baby → many Feeds/Diapers/etc (one-to-many)
- BabyAccess enables sharing between users

## 🔌 API Endpoints

### Pattern for All Features
Each feature follows RESTful conventions:
```
GET    /api/{feature}       # List all items
POST   /api/{feature}       # Create new item
PATCH  /api/{feature}/[id]  # Update item
DELETE /api/{feature}/[id]  # Delete item
```

### Special Endpoints
- `POST /api/checklist/reset-daily` - Reset daily tasks
- `GET /api/appointments/upcoming-reminders` - Get 24hr reminders
- `POST /api/diapers` with `quickLog` - Quick diaper logging

### Current API Status
- ✅ All APIs implemented with in-memory storage
- ⚠️ Authentication disabled for demo
- ⚠️ Database not connected (using in-memory arrays)

## 🎨 UI Components Pattern

### Component Structure
```typescript
// Feature Component Pattern
'use client'  // For client components

import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/shared/Button'

export default function FeatureName({ babyId }: { babyId: string }) {
  // State management
  const [formData, setFormData] = useState({...})
  
  // React Query for data fetching
  const { data, isLoading } = useQuery({
    queryKey: ['feature', babyId],
    queryFn: async () => {...}
  })
  
  // Mutations for updates
  const mutation = useMutation({...})
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Component JSX */}
    </div>
  )
}
```

### Styling Conventions
- Use Tailwind CSS classes exclusively
- Common patterns:
  - Cards: `bg-white rounded-lg shadow p-6`
  - Buttons: Use shared Button component
  - Forms: `space-y-4` for spacing
  - Grid layouts: `grid grid-cols-1 md:grid-cols-2 gap-4`

## 🧪 Testing Strategy

### Test File Locations
- Unit tests: `__tests__/api/` and `__tests__/components/`
- E2E tests: `e2e/`
- Test utilities: `jest.setup.js`, `jest.config.js`

### Testing Pattern
```typescript
// API Test Pattern
describe('Feature API', () => {
  it('should handle GET request', async () => {
    const response = await GET(mockRequest)
    expect(response.status).toBe(200)
  })
})

// Component Test Pattern
describe('Component', () => {
  it('should render correctly', () => {
    render(<Component />, { wrapper })
    expect(screen.getByText('...')).toBeInTheDocument()
  })
})
```

### Current Test Coverage
- Feed API: 78% coverage
- Other APIs: Tests written but disabled
- Components: Basic rendering tests only

## 🚀 Implementation Guide

### Adding a New Feature Page

1. **Create the API** (if not exists):
```typescript
// app/api/[feature]/route.ts
import { NextRequest, NextResponse } from 'next/server'

export let items: any[] = []  // In-memory storage

export async function GET(request: NextRequest) {
  // Implementation
}

export async function POST(request: NextRequest) {
  // Implementation
}
```

2. **Create the Page Component**:
```typescript
// app/[feature]/page.tsx
'use client'

export default function FeaturePage() {
  // Copy pattern from app/feeds/page.tsx
}
```

3. **Create Feature Components**:
```typescript
// components/features/[feature]/FeatureForm.tsx
// Copy pattern from components/features/feeds/FeedForm.tsx
```

4. **Add Validation Schema**:
```typescript
// lib/validation/schemas.ts
export const featureSchema = z.object({
  // Add validation rules
})
```

5. **Add Navigation Link**:
```typescript
// Update app/page.tsx to include new feature
```

### Code Patterns to Follow

#### API Response Pattern
```typescript
// Success
return NextResponse.json(data, { status: 200 })

// Error
return NextResponse.json({ error: 'Error message' }, { status: 400 })
```

#### Form Handling Pattern
```typescript
const [formData, setFormData] = useState(initialState)
const [error, setError] = useState('')

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  // Validate and submit
}
```

#### Data Fetching Pattern
```typescript
const { data, isLoading } = useQuery({
  queryKey: ['feature', id],
  queryFn: async () => {
    const response = await fetch(`/api/feature?id=${id}`)
    if (!response.ok) throw new Error('Failed')
    return response.json()
  }
})
```

## 🔥 Current Implementation Status

### ✅ Fully Implemented
- Feed Tracking (API + UI)
- Homepage with navigation

### 🔧 API Ready (Need UI)
- Diaper Tracking
- Checklist
- Shopping List
- Appointments

### ❌ Not Implemented
- Guides feature
- Data Import/Export
- Login/Register UI
- Real database connection

## 🐛 Known Issues & Workarounds

1. **Database Not Connected**
   - Using in-memory arrays instead of Prisma
   - Data lost on server restart
   - Fix: Run `npx prisma generate` and connect to PostgreSQL

2. **Authentication Disabled**
   - NextAuth configured but not enforced
   - All API endpoints publicly accessible
   - Fix: Uncomment auth checks in API routes

3. **TypeScript Errors**
   - Some `any` types used for rapid development
   - Fix: Add proper types from Prisma client

## 📝 Important Files

### Configuration Files
- `prisma/schema.prisma` - Database schema
- `lib/validation/schemas.ts` - All Zod validation schemas
- `lib/auth/config.ts` - NextAuth configuration
- `jest.config.js` - Test configuration
- `.env.example` - Environment variables template

### Key Components
- `app/feeds/page.tsx` - Reference implementation for feature pages
- `components/features/feeds/FeedForm.tsx` - Reference form component
- `components/shared/Button.tsx` - Reusable button component
- `lib/utils.ts` - Utility functions (cn, formatDate, etc.)

### API Routes
- `app/api/feeds/route.ts` - Reference API implementation
- All other APIs follow same pattern

## 🛠️ Development Commands

```bash
# Start development server
npm run dev

# Run tests
npm test
npm run test:coverage
npm run test:e2e

# Database
npx prisma generate    # Generate Prisma client
npx prisma migrate dev  # Run migrations
npx prisma studio      # Open database GUI

# Type checking
npm run typecheck

# Linting
npm run lint
```

## 🎯 Next Steps for New Sessions

1. **Check current status**: Review which features have UI implemented
2. **Run the app**: `npm run dev` and check http://localhost:3000
3. **Implement missing UIs**: Follow the Feed tracking pattern
4. **Add persistence**: Implement localStorage or connect database
5. **Enable authentication**: Uncomment auth checks when ready
6. **Improve tests**: Add more comprehensive test coverage

## 📋 Quick Reference

### Adding Quick Features
- Copy `app/feeds/` folder structure for new features
- Use in-memory storage pattern from feeds API
- Follow the 3-column layout: Summary | Form | History

### Common Tailwind Classes
- Container: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- Card: `bg-white rounded-lg shadow p-6`
- Grid: `grid grid-cols-1 lg:grid-cols-3 gap-8`
- Form: `space-y-4`
- Input: `mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm`

### State Management
- Use React Query for server state
- Use useState for local form state
- Use Zustand for global client state (not yet implemented)

### Error Handling
- Always wrap async operations in try-catch
- Show user-friendly error messages
- Log errors to console for debugging

## 🚨 Critical Information

1. **TEMP_BABY_ID**: Currently hardcoded as 'test-baby-id' in all components
2. **No persistence**: Data is lost on page refresh or server restart
3. **No authentication**: Anyone can access all features
4. **Tests use mocks**: Not testing against real database

## 📞 Support & Documentation

- Original specs: `/NEWBORN_TRACKER_SPECS.md`
- Architecture plans: `/PLAN-*.md` files
- Test files: `/__tests__/` directory
- This file: `/CLAUDE.md`

---

**Remember**: This is a demo application with simplified implementations. Production deployment requires:
1. Real database connection
2. Authentication enforcement
3. Data validation and sanitization
4. Error tracking and monitoring
5. Performance optimization
6. Security hardening