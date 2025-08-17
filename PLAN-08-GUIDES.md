# PLAN-08: Guides & Educational Content

## Overview
Comprehensive educational content system with personalized guidance, expert-reviewed articles, and interactive learning resources.

## Database Schema

### Content Tables
```prisma
model Guide {
  id              String    @id @default(cuid())
  slug            String    @unique
  title           String
  subtitle        String?
  category        GuideCategory
  subcategory     String?
  content         String    // Markdown or rich text
  excerpt         String?
  coverImage      String?
  
  // Metadata
  author          String?
  reviewedBy      String?
  publishedAt     DateTime?
  lastReviewedAt  DateTime?
  version         Int       @default(1)
  
  // Age relevance
  minAgeMonths    Int?
  maxAgeMonths    Int?
  
  // Organization
  tags            String[]
  difficulty      Difficulty?
  readTime        Int?      // Minutes
  priority        Int       @default(0)
  featured        Boolean   @default(false)
  
  // Tracking
  views           Int       @default(0)
  likes           Int       @default(0)
  shares          Int       @default(0)
  
  // Relations
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  
  sections        GuideSection[]
  resources       GuideResource[]
  faqs            GuideFAQ[]
  relatedGuides   Guide[]   @relation("RelatedGuides")
  translations    GuideTranslation[]
  feedback        GuideFeedback[]
  
  @@index([category])
  @@index([minAgeMonths, maxAgeMonths])
  @@index([featured])
}

enum GuideCategory {
  FEEDING
  SLEEP
  DEVELOPMENT
  HEALTH
  SAFETY
  BEHAVIOR
  PLAY
  MILESTONES
  PARENTING
  EMERGENCY
}

enum Difficulty {
  BEGINNER
  INTERMEDIATE
  ADVANCED
}

model GuideSection {
  id          String   @id @default(cuid())
  guideId     String
  title       String
  content     String
  order       Int
  type        SectionType
  
  guide       Guide    @relation(fields: [guideId], references: [id])
}

enum SectionType {
  TEXT
  VIDEO
  IMAGE
  CHECKLIST
  QUIZ
  INTERACTIVE
}

model GuideResource {
  id          String   @id @default(cuid())
  guideId     String
  title       String
  type        ResourceType
  url         String
  description String?
  trusted     Boolean  @default(false)
  
  guide       Guide    @relation(fields: [guideId], references: [id])
}

enum ResourceType {
  PDF
  VIDEO
  WEBSITE
  APP
  BOOK
  TOOL
}

model GuideFAQ {
  id          String   @id @default(cuid())
  guideId     String
  question    String
  answer      String
  order       Int
  helpful     Int      @default(0)
  
  guide       Guide    @relation(fields: [guideId], references: [id])
}

model GuideTranslation {
  id          String   @id @default(cuid())
  guideId     String
  locale      String
  title       String
  content     String
  
  guide       Guide    @relation(fields: [guideId], references: [id])
  
  @@unique([guideId, locale])
}

model GuideFeedback {
  id          String   @id @default(cuid())
  guideId     String
  userId      String
  rating      Int      // 1-5
  comment     String?
  helpful     Boolean?
  createdAt   DateTime @default(now())
  
  guide       Guide    @relation(fields: [guideId], references: [id])
  user        User     @relation(fields: [userId], references: [id])
  
  @@unique([guideId, userId])
}
```

### Content Management
```prisma
model ContentVersion {
  id          String   @id @default(cuid())
  guideId     String
  version     Int
  content     String
  changes     String?
  createdBy   String
  createdAt   DateTime @default(now())
  
  @@index([guideId, version])
}

model ExpertReview {
  id          String   @id @default(cuid())
  guideId     String
  reviewerId  String
  status      ReviewStatus
  comments    String?
  approvedAt  DateTime?
  
  @@index([guideId])
}

enum ReviewStatus {
  PENDING
  APPROVED
  REJECTED
  REVISION_NEEDED
}
```

## Content Structure

### Default Guide Categories
```typescript
const guideStructure = {
  feeding: {
    subcategories: [
      'breastfeeding_basics',
      'bottle_feeding',
      'pumping_storage',
      'formula_guide',
      'introducing_solids',
      'feeding_problems',
      'nutrition_guidelines'
    ]
  },
  sleep: {
    subcategories: [
      'safe_sleep',
      'sleep_training',
      'sleep_schedules',
      'sleep_problems',
      'nap_transitions',
      'bedtime_routines'
    ]
  },
  development: {
    subcategories: [
      'milestones',
      'tummy_time',
      'motor_skills',
      'language_development',
      'social_emotional',
      'cognitive_development',
      'sensory_play'
    ]
  },
  health: {
    subcategories: [
      'common_illnesses',
      'vaccination_guide',
      'growth_charts',
      'teething',
      'skin_conditions',
      'digestive_issues',
      'when_to_call_doctor'
    ]
  },
  safety: {
    subcategories: [
      'baby_proofing',
      'car_seat_safety',
      'water_safety',
      'choking_hazards',
      'poison_prevention',
      'first_aid',
      'emergency_preparedness'
    ]
  }
}
```

### Core Content Library
```typescript
const coreGuides = [
  // Feeding Cues Guide
  {
    title: "Understanding Your Baby's Feeding Cues",
    category: "FEEDING",
    minAgeMonths: 0,
    maxAgeMonths: 12,
    sections: [
      { title: "Early Hunger Cues", type: "TEXT" },
      { title: "Active Hunger Cues", type: "TEXT" },
      { title: "Late Hunger Cues", type: "TEXT" },
      { title: "Fullness Cues", type: "TEXT" },
      { title: "Video Examples", type: "VIDEO" }
    ],
    resources: [
      { title: "AAP Feeding Guidelines", type: "WEBSITE" },
      { title: "Feeding Log Template", type: "PDF" }
    ]
  },
  // Safe Sleep Guide
  {
    title: "Safe Sleep Guidelines",
    category: "SLEEP",
    priority: 1,
    featured: true,
    sections: [
      { title: "ABCs of Safe Sleep", type: "TEXT" },
      { title: "Sleep Environment Checklist", type: "CHECKLIST" },
      { title: "Common Mistakes", type: "TEXT" },
      { title: "SIDS Prevention", type: "TEXT" }
    ]
  }
  // ... more guides
]
```

## API Endpoints

### Content Retrieval
```typescript
// Get guides
GET /api/guides
Query params:
- category: GuideCategory
- ageMonths: number
- search: string
- featured: boolean
- limit: number
- offset: number

// Get single guide
GET /api/guides/:slug

// Get personalized guides
GET /api/babies/:babyId/guides/recommended

// Search guides
GET /api/guides/search
{
  query: string,
  filters: FilterOptions
}
```

### User Interaction
```typescript
// Track view
POST /api/guides/:guideId/view

// Rate guide
POST /api/guides/:guideId/rate
{
  rating: number,
  comment?: string,
  helpful?: boolean
}

// Save guide
POST /api/guides/:guideId/save

// Share guide
POST /api/guides/:guideId/share
{
  method: 'email' | 'sms' | 'social'
}
```

### Content Management
```typescript
// Create guide (admin)
POST /api/admin/guides

// Update guide (admin)
PATCH /api/admin/guides/:guideId

// Submit for review (admin)
POST /api/admin/guides/:guideId/review

// Approve guide (expert)
POST /api/admin/guides/:guideId/approve
```

## Component Architecture

### Guide Browser
```typescript
// components/features/guides/GuideBrowser.tsx
interface GuideBrowserProps {
  babyId?: string
  category?: GuideCategory
  view?: 'grid' | 'list'
}

export function GuideBrowser({ babyId, category, view }: GuideBrowserProps) {
  // Category navigation
  // Search functionality
  // Filter by age
  // Personalized recommendations
  // Recently viewed
}
```

### Guide Viewer
```typescript
// components/features/guides/GuideViewer.tsx
interface GuideViewerProps {
  guide: Guide
  onRate?: (rating: number) => void
  onSave?: () => void
}

export function GuideViewer({ guide, onRate, onSave }: GuideViewerProps) {
  // Rich content display
  // Table of contents
  // Progress tracking
  // Interactive elements
  // Related guides
  // Share functionality
}
```

### Interactive Elements
```typescript
// components/features/guides/InteractiveElements.tsx
export function GuideChecklist({ items }: { items: ChecklistItem[] }) {
  // Interactive checklist
  // Save progress
  // Print option
}

export function GuideQuiz({ questions }: { questions: Question[] }) {
  // Interactive quiz
  // Score tracking
  // Explanations
}

export function GuideCalculator({ type }: { type: CalculatorType }) {
  // Feeding calculator
  // Sleep calculator
  // Growth percentile
}
```

## Personalization Engine

### Recommendation Service
```typescript
// services/guides/recommendations.ts
export class GuideRecommendationService {
  // Age-based recommendations
  getAgeAppropriateGuides(baby: Baby): Guide[] {
    // Current developmental stage
    // Upcoming milestones
    // Preventive guidance
  }
  
  // Behavior-based recommendations
  async getPersonalizedGuides(userId: string, babyId: string): Promise<Guide[]> {
    // Based on tracking data
    // Common concerns
    // Reading history
    // Similar users
  }
  
  // Contextual recommendations
  getContextualGuides(context: Context): Guide[] {
    // Time of day
    // Recent activities
    // Current issues
    // Season/weather
  }
}
```

### Content Adaptation
```typescript
// services/guides/adaptation.ts
export class ContentAdaptationService {
  // Simplify content
  adaptForReadingLevel(content: string, level: ReadingLevel): string {
    // Adjust vocabulary
    // Shorten sentences
    // Add explanations
  }
  
  // Translate content
  async translateGuide(guide: Guide, locale: string): Promise<Translation> {
    // Machine translation
    // Human review queue
    // Cultural adaptation
  }
  
  // Format for different devices
  formatForDevice(content: string, device: DeviceType): string {
    // Mobile optimization
    // Print-friendly
    // Audio narration
  }
}
```

## Expert Review System

### Review Workflow
```typescript
// services/guides/review.ts
export class ExpertReviewService {
  // Submit for review
  async submitForReview(guideId: string): Promise<Review> {
    // Assign to expert
    // Set deadline
    // Track status
  }
  
  // Review process
  async reviewGuide(guideId: string, reviewerId: string): Promise<ReviewResult> {
    // Medical accuracy
    // Current guidelines
    // Clarity check
    // Reference validation
  }
  
  // Update cycle
  async scheduleReview(guide: Guide): Promise<void> {
    // Regular review schedule
    // Guideline updates
    // User feedback triggers
  }
}
```

## Multimedia Support

### Video Integration
```typescript
// services/guides/media.ts
export class GuideMediaService {
  // Video embedding
  embedVideo(url: string): EmbedCode {
    // YouTube integration
    // Vimeo integration
    // Custom player
  }
  
  // Image optimization
  async optimizeImages(images: Image[]): Promise<OptimizedImage[]> {
    // Resize for web
    // Generate thumbnails
    // Lazy loading setup
  }
  
  // Audio narration
  async generateNarration(text: string): Promise<AudioFile> {
    // Text-to-speech
    // Multiple languages
    // Speed control
  }
}
```

## Offline Support

### Content Caching
```typescript
// services/guides/offline.ts
export class OfflineGuideService {
  // Download for offline
  async downloadGuides(guideIds: string[]): Promise<void> {
    // Store in IndexedDB
    // Include media
    // Track versions
  }
  
  // Sync when online
  async syncGuides(): Promise<void> {
    // Check for updates
    // Upload interactions
    // Merge changes
  }
}
```

## Tasks

### High Priority
- [ ] Create Prisma schema for guides
- [ ] Import default guide content
- [ ] Build guide browser component
- [ ] Create guide viewer
- [ ] Implement search functionality
- [ ] Add category navigation
- [ ] Build recommendation engine
- [ ] Add rating system

### Medium Priority
- [ ] Add multimedia support
- [ ] Implement expert review workflow
- [ ] Create interactive elements
- [ ] Add translation support
- [ ] Build offline caching
- [ ] Add sharing functionality
- [ ] Implement version control
- [ ] Create admin interface

### Low Priority
- [ ] Add AI content generation
- [ ] Implement voice search
- [ ] Create AR experiences
- [ ] Add community contributions
- [ ] Build guide creator tool
- [ ] Add gamification
- [ ] Implement A/B testing
- [ ] Create API for partners

## Performance Considerations
- CDN for images and videos
- Lazy load content sections
- Cache popular guides
- Search index optimization
- Compress images
- Progressive enhancement
- Edge caching for static content
- Background sync for offline