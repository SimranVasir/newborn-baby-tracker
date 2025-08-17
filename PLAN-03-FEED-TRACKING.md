# PLAN-03: Feed Tracking Feature

## Overview
Comprehensive feed tracking system with real-time updates, analytics, and pattern recognition for optimal infant nutrition monitoring.

## Database Schema

### Feed Table
```prisma
model Feed {
  id              String    @id @default(cuid())
  babyId          String
  userId          String    // Who logged the feed
  timestamp       DateTime
  amountMl        Float
  feedType        FeedType
  method          FeedMethod
  handExpression  Boolean   @default(false)
  duration        Int?      // Duration in minutes for breastfeeding
  side            BreastSide? // For direct breastfeeding
  temperature     FeedTemp?
  notes           String?
  
  // Metadata
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  deletedAt       DateTime? // Soft delete
  
  // Relations
  baby            Baby      @relation(fields: [babyId], references: [id])
  user            User      @relation(fields: [userId], references: [id])
  attachments     FeedAttachment[]
  
  @@index([babyId, timestamp])
  @@index([userId])
}

enum FeedType {
  BREASTMILK
  FORMULA
  MIXED
  PUMPED
  DONOR_MILK
  FORTIFIED
}

enum FeedMethod {
  BOTTLE
  DIRECT_BREAST
  SYRINGE
  CUP
  TUBE
  SNS  // Supplemental Nursing System
  OTHER
}

enum BreastSide {
  LEFT
  RIGHT
  BOTH
}

enum FeedTemp {
  ROOM_TEMP
  WARMED
  COLD
  BODY_TEMP
}

model FeedAttachment {
  id        String   @id @default(cuid())
  feedId    String
  type      String   // image, document
  url       String
  caption   String?
  
  feed      Feed     @relation(fields: [feedId], references: [id])
}
```

### Analytics Tables
```prisma
model FeedAnalytics {
  id              String   @id @default(cuid())
  babyId          String
  date            DateTime @db.Date
  totalMl         Float
  feedCount       Int
  avgMlPerFeed    Float
  avgInterval     Float    // Hours between feeds
  longestGap      Float    // Hours
  nightFeeds      Int      // Feeds between 10pm-6am
  
  baby            Baby     @relation(fields: [babyId], references: [id])
  
  @@unique([babyId, date])
  @@index([babyId])
}

model FeedPattern {
  id              String   @id @default(cuid())
  babyId          String
  pattern         String   // JSON of identified pattern
  confidence      Float    // 0-1 confidence score
  startDate       DateTime
  endDate         DateTime?
  
  baby            Baby     @relation(fields: [babyId], references: [id])
}
```

## API Endpoints

### CRUD Operations
```typescript
// Create feed entry
POST /api/babies/:babyId/feeds
{
  timestamp: DateTime,
  amountMl: number,
  feedType: FeedType,
  method: FeedMethod,
  handExpression?: boolean,
  duration?: number,
  side?: BreastSide,
  temperature?: FeedTemp,
  notes?: string
}

// Get feed history
GET /api/babies/:babyId/feeds
Query params:
- startDate: DateTime
- endDate: DateTime
- limit: number
- offset: number
- groupBy: 'day' | 'week' | 'month'

// Update feed entry
PATCH /api/feeds/:feedId

// Delete feed entry
DELETE /api/feeds/:feedId

// Bulk operations
POST /api/babies/:babyId/feeds/bulk
DELETE /api/babies/:babyId/feeds/bulk
```

### Analytics Endpoints
```typescript
// Daily summary
GET /api/babies/:babyId/feeds/summary/daily?date=YYYY-MM-DD

// Weekly trends
GET /api/babies/:babyId/feeds/trends/weekly

// Monthly statistics
GET /api/babies/:babyId/feeds/stats/monthly

// Pattern detection
GET /api/babies/:babyId/feeds/patterns

// Feeding intervals
GET /api/babies/:babyId/feeds/intervals

// Growth correlation
GET /api/babies/:babyId/feeds/growth-correlation
```

## Component Architecture

### Feed Form Component
```typescript
// components/features/feeds/FeedForm.tsx
interface FeedFormProps {
  babyId: string
  onSuccess?: (feed: Feed) => void
  defaultValues?: Partial<Feed>
  mode?: 'create' | 'edit' | 'quick'
}

export function FeedForm({ babyId, onSuccess, defaultValues, mode }: FeedFormProps) {
  // Form state with react-hook-form
  // Validation with Zod
  // Optimistic updates with React Query
  // Auto-save draft to localStorage
}
```

### Feed List Component
```typescript
// components/features/feeds/FeedList.tsx
interface FeedListProps {
  babyId: string
  view?: 'list' | 'timeline' | 'calendar'
  groupBy?: 'day' | 'none'
  filters?: FeedFilters
}

export function FeedList({ babyId, view, groupBy, filters }: FeedListProps) {
  // Infinite scroll with React Query
  // Real-time updates with WebSocket
  // Sorting and filtering
  // Export functionality
}
```

### Analytics Dashboard
```typescript
// components/features/feeds/FeedAnalytics.tsx
interface FeedAnalyticsProps {
  babyId: string
  dateRange: DateRange
  metrics?: MetricType[]
}

export function FeedAnalytics({ babyId, dateRange, metrics }: FeedAnalyticsProps) {
  // Charts with Recharts
  // Statistics calculations
  // Pattern recognition display
  // Recommendations engine
}
```

## Business Logic

### Feed Validation Rules
```typescript
const feedSchema = z.object({
  timestamp: z.date().max(new Date(), "Cannot log future feeds"),
  amountMl: z.number()
    .min(0, "Amount cannot be negative")
    .max(500, "Amount seems too high"),
  feedType: z.enum(['BREASTMILK', 'FORMULA', 'MIXED']),
  method: z.enum(['BOTTLE', 'DIRECT_BREAST', 'SYRINGE']),
  duration: z.number().min(0).max(120).optional(),
  notes: z.string().max(500).optional()
})

// Business rules
- Cannot log feeds more than 24 hours in the past (configurable)
- Warning if gap between feeds > 4 hours
- Alert if daily total < recommended minimum
- Validation against baby's age-appropriate amounts
```

### Analytics Calculations
```typescript
// services/feeds/analytics.ts
export class FeedAnalyticsService {
  // Daily totals
  calculateDailyTotal(feeds: Feed[]): number
  
  // Average intervals
  calculateAverageInterval(feeds: Feed[]): number
  
  // Feeding patterns
  detectPatterns(feeds: Feed[]): Pattern[]
  
  // Growth correlation
  correlateWithGrowth(feeds: Feed[], weights: Weight[]): Correlation
  
  // Recommendations
  generateRecommendations(analytics: Analytics): Recommendation[]
}
```

### Quick Add Features
```typescript
// Quick add presets
const quickAddPresets = [
  { label: "30ml Formula", amountMl: 30, feedType: "FORMULA" },
  { label: "60ml Breastmilk", amountMl: 60, feedType: "BREASTMILK" },
  { label: "90ml Mixed", amountMl: 90, feedType: "MIXED" },
  { label: "Direct Breast 15min", duration: 15, method: "DIRECT_BREAST" }
]

// Voice input
interface VoiceCommand {
  parse(input: string): Partial<Feed>
  examples: string[]
}

// Barcode scanning (formula)
interface BarcodeScanner {
  scan(): Promise<FormulaProduct>
  autofill(product: FormulaProduct): Partial<Feed>
}
```

## Real-time Features

### WebSocket Events
```typescript
// Real-time feed updates
interface FeedEvents {
  'feed:created': (feed: Feed) => void
  'feed:updated': (feed: Feed) => void
  'feed:deleted': (feedId: string) => void
  'feed:bulk': (feeds: Feed[]) => void
}

// Implementation with Socket.io
io.on('connection', (socket) => {
  // Join baby-specific room
  socket.join(`baby:${babyId}`)
  
  // Broadcast feed updates
  socket.on('feed:create', async (data) => {
    const feed = await createFeed(data)
    io.to(`baby:${babyId}`).emit('feed:created', feed)
  })
})
```

### Optimistic Updates
```typescript
// hooks/useFeeds.ts
export function useCreateFeed() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: createFeed,
    onMutate: async (newFeed) => {
      // Cancel outgoing queries
      await queryClient.cancelQueries(['feeds'])
      
      // Snapshot previous value
      const previous = queryClient.getQueryData(['feeds'])
      
      // Optimistically update
      queryClient.setQueryData(['feeds'], (old) => [...old, newFeed])
      
      return { previous }
    },
    onError: (err, newFeed, context) => {
      // Rollback on error
      queryClient.setQueryData(['feeds'], context.previous)
    }
  })
}
```

## Export & Reporting

### Export Formats
```typescript
// services/feeds/export.ts
export class FeedExportService {
  // CSV export
  exportToCSV(feeds: Feed[]): string
  
  // PDF report
  generatePDFReport(feeds: Feed[], analytics: Analytics): Buffer
  
  // Excel with charts
  exportToExcel(feeds: Feed[]): Buffer
  
  // JSON for backup
  exportToJSON(feeds: Feed[]): string
  
  // Medical report format
  generateMedicalReport(feeds: Feed[], baby: Baby): MedicalReport
}
```

### Report Templates
```typescript
interface ReportTemplate {
  daily: DailyFeedReport
  weekly: WeeklyFeedReport
  monthly: MonthlyFeedReport
  medical: MedicalFeedReport
  custom: CustomReportBuilder
}
```

## Notifications & Alerts

### Alert Rules
```typescript
interface FeedAlert {
  id: string
  type: 'OVERDUE' | 'LOW_INTAKE' | 'PATTERN_CHANGE'
  condition: AlertCondition
  action: AlertAction
}

// Alert conditions
- No feed for > 4 hours (customizable)
- Daily total < age-appropriate minimum
- Sudden pattern change detected
- Feeding frequency outside normal range
- Temperature not logged (if required)
```

### Notification System
```typescript
// services/notifications/feed-notifications.ts
export class FeedNotificationService {
  // Push notifications
  sendPushNotification(userId: string, alert: FeedAlert): Promise<void>
  
  // Email summaries
  sendDailySummary(email: string, summary: DailySummary): Promise<void>
  
  // SMS alerts (critical only)
  sendSMSAlert(phone: string, alert: CriticalAlert): Promise<void>
  
  // In-app notifications
  createInAppNotification(userId: string, notification: Notification): Promise<void>
}
```

## Tasks

### High Priority
- [ ] Create Prisma schema for feeds
- [ ] Implement CRUD API endpoints
- [ ] Build feed form component
- [ ] Create feed list with grouping
- [ ] Add validation rules
- [ ] Implement quick add buttons
- [ ] Calculate daily totals
- [ ] Add delete confirmation

### Medium Priority
- [ ] Build analytics dashboard
- [ ] Implement pattern detection
- [ ] Add export functionality
- [ ] Create feeding intervals chart
- [ ] Add real-time updates
- [ ] Implement bulk operations
- [ ] Add photo attachments
- [ ] Create feeding timer

### Low Priority
- [ ] Add voice input
- [ ] Implement barcode scanning
- [ ] Create Apple Watch app
- [ ] Add ML predictions
- [ ] Build feeding recommendations
- [ ] Add pump tracking
- [ ] Create feeding goals
- [ ] Implement feeding plans

## Performance Considerations
- Index on babyId and timestamp for fast queries
- Pagination for feed history (limit 50 per page)
- Cache daily totals in Redis
- Aggregate analytics in background job
- Use cursor-based pagination for infinite scroll
- Compress images before upload
- Lazy load charts and analytics
- Debounce real-time updates