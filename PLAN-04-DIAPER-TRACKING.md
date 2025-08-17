# PLAN-04: Diaper Tracking Feature

## Overview
Comprehensive diaper tracking system with health monitoring, pattern analysis, and early detection of potential issues.

## Database Schema

### Diaper Table
```prisma
model Diaper {
  id              String    @id @default(cuid())
  babyId          String
  userId          String    // Who logged the change
  timestamp       DateTime
  type            DiaperType
  
  // Poop details
  poopColor       PoopColor?
  poopConsistency Consistency?
  poopAmount      Amount?
  
  // Pee details
  urineColor      UrineColor?
  urineAmount     Amount?
  
  // Health indicators
  hasRash         Boolean   @default(false)
  rashSeverity    Severity?
  hasMucus        Boolean   @default(false)
  hasBlood        Boolean   @default(false)
  
  // Additional details
  weight          Float?    // Diaper weight in grams
  temperature     Float?    // Baby temp if taken
  notes           String?
  photos          DiaperPhoto[]
  
  // Metadata
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  deletedAt       DateTime? // Soft delete
  
  // Relations
  baby            Baby      @relation(fields: [babyId], references: [id])
  user            User      @relation(fields: [userId], references: [id])
  
  @@index([babyId, timestamp])
  @@index([type])
  @@index([hasRash])
  @@index([hasBlood])
}

enum DiaperType {
  PEE
  POOP
  BOTH
  DRY  // For tracking dry diapers
}

enum PoopColor {
  BLACK_MECONIUM      // First few days
  DARK_GREEN          // Transitional
  YELLOW_SEEDY        // Breastfed normal
  YELLOW              // Formula normal
  BROWN               // Normal
  GREEN               // May be normal or indicate issue
  RED                 // Potential blood
  WHITE_GRAY          // Concerning - bile issue
  ORANGE              // May indicate issue
}

enum Consistency {
  LIQUID
  RUNNY
  SOFT
  SEEDY
  PASTY
  FORMED
  HARD
  PELLETS
}

enum UrineColor {
  CLEAR
  PALE_YELLOW
  YELLOW
  DARK_YELLOW
  AMBER
  PINK_ORANGE  // Urate crystals
  RED          // Blood
}

enum Amount {
  TINY
  SMALL
  MEDIUM
  LARGE
  EXPLOSIVE
}

enum Severity {
  MILD
  MODERATE
  SEVERE
}

model DiaperPhoto {
  id        String   @id @default(cuid())
  diaperId  String
  url       String
  caption   String?
  
  diaper    Diaper   @relation(fields: [diaperId], references: [id])
}
```

### Analytics Tables
```prisma
model DiaperAnalytics {
  id              String   @id @default(cuid())
  babyId          String
  date            DateTime @db.Date
  wetCount        Int
  dirtyCount      Int
  bothCount       Int
  dryCount        Int
  totalChanges    Int
  avgInterval     Float    // Hours between changes
  longestDry      Float    // Longest dry period
  rashDays        Int      // Days with rash
  concerningCount Int      // Blood, mucus, unusual color
  
  baby            Baby     @relation(fields: [babyId], references: [id])
  
  @@unique([babyId, date])
}

model DiaperAlert {
  id              String   @id @default(cuid())
  babyId          String
  type            AlertType
  severity        Severity
  message         String
  detectedAt      DateTime
  resolvedAt      DateTime?
  acknowledged    Boolean  @default(false)
  
  baby            Baby     @relation(fields: [babyId], references: [id])
}

enum AlertType {
  NO_WET_DIAPER     // No wet diaper in X hours
  DEHYDRATION_RISK  // Pattern suggests dehydration
  CONSTIPATION      // No poop in X days
  DIARRHEA          // Frequent loose stools
  BLOOD_DETECTED    // Blood in stool/urine
  RASH_WORSENING    // Rash getting worse
  UNUSUAL_COLOR     // Concerning color detected
}
```

## API Endpoints

### CRUD Operations
```typescript
// Create diaper entry
POST /api/babies/:babyId/diapers
{
  timestamp: DateTime,
  type: DiaperType,
  poopColor?: PoopColor,
  poopConsistency?: Consistency,
  poopAmount?: Amount,
  urineColor?: UrineColor,
  urineAmount?: Amount,
  hasRash?: boolean,
  rashSeverity?: Severity,
  hasMucus?: boolean,
  hasBlood?: boolean,
  notes?: string,
  photos?: File[]
}

// Get diaper history
GET /api/babies/:babyId/diapers
Query params:
- startDate: DateTime
- endDate: DateTime
- type: DiaperType
- hasIssues: boolean (rash, blood, mucus)
- limit: number
- cursor: string

// Update diaper entry
PATCH /api/diapers/:diaperId

// Delete diaper entry
DELETE /api/diapers/:diaperId

// Quick log endpoints
POST /api/babies/:babyId/diapers/quick-pee
POST /api/babies/:babyId/diapers/quick-poop
POST /api/babies/:babyId/diapers/quick-both
```

### Analytics & Health Monitoring
```typescript
// Daily summary
GET /api/babies/:babyId/diapers/summary/daily

// Health alerts
GET /api/babies/:babyId/diapers/alerts
POST /api/diapers/alerts/:alertId/acknowledge

// Pattern analysis
GET /api/babies/:babyId/diapers/patterns

// Rash tracking
GET /api/babies/:babyId/diapers/rash-history

// Stool analysis
GET /api/babies/:babyId/diapers/stool-analysis

// Hydration monitoring
GET /api/babies/:babyId/diapers/hydration-status
```

## Component Architecture

### Diaper Form Component
```typescript
// components/features/diapers/DiaperForm.tsx
interface DiaperFormProps {
  babyId: string
  onSuccess?: (diaper: Diaper) => void
  mode?: 'full' | 'quick' | 'edit'
  defaultType?: DiaperType
}

export function DiaperForm({ babyId, onSuccess, mode, defaultType }: DiaperFormProps) {
  // Smart defaults based on time of day
  // Photo capture integration
  // Color picker with visual guides
  // Health indicator warnings
}
```

### Quick Log Components
```typescript
// components/features/diapers/QuickLog.tsx
export function QuickDiaperLog({ babyId }: { babyId: string }) {
  // One-tap logging
  // Voice input support
  // Haptic feedback
  // Success animation
}

// Quick log buttons
<QuickLogButton type="pee" onClick={logPee} />
<QuickLogButton type="poop" onClick={logPoop} />
<QuickLogButton type="both" onClick={logBoth} />
```

### Health Monitoring Dashboard
```typescript
// components/features/diapers/HealthMonitor.tsx
interface HealthMonitorProps {
  babyId: string
  showAlerts?: boolean
  timeRange?: TimeRange
}

export function HealthMonitor({ babyId, showAlerts, timeRange }: HealthMonitorProps) {
  // Real-time health indicators
  // Alert notifications
  // Trend analysis
  // Doctor report generation
}
```

## Business Logic

### Health Alert Rules
```typescript
// services/diapers/health-alerts.ts
export class DiaperHealthAlertService {
  // Dehydration detection
  checkDehydration(diapers: Diaper[]): Alert | null {
    // No wet diaper in 6+ hours (newborn)
    // No wet diaper in 8+ hours (older baby)
    // Dark urine color pattern
    // Decreasing wet diaper frequency
  }
  
  // Constipation detection
  checkConstipation(diapers: Diaper[]): Alert | null {
    // No poop in 3+ days (breastfed)
    // No poop in 1+ day (formula fed)
    // Hard/pellet consistency
    // Straining indicators in notes
  }
  
  // Diarrhea detection
  checkDiarrhea(diapers: Diaper[]): Alert | null {
    // 3+ watery stools in 24 hours
    // Increased frequency pattern
    // Liquid consistency trend
  }
  
  // Concerning colors
  checkColorAlerts(diaper: Diaper): Alert | null {
    // White/gray stool (liver/bile issue)
    // Red blood in stool or urine
    // Black stool (after meconium period)
  }
}
```

### Pattern Recognition
```typescript
// services/diapers/patterns.ts
export class DiaperPatternService {
  // Normal patterns by age
  getNormalPattern(ageInDays: number): Pattern {
    if (ageInDays <= 1) return { wet: 1, dirty: 1 }
    if (ageInDays <= 3) return { wet: 2-3, dirty: 2 }
    if (ageInDays <= 5) return { wet: 4-6, dirty: 3-4 }
    return { wet: 6-8, dirty: 1-4 }
  }
  
  // Detect anomalies
  detectAnomalies(diapers: Diaper[], baby: Baby): Anomaly[] {
    // Compare to age-appropriate norms
    // Identify sudden changes
    // Flag concerning patterns
  }
  
  // Predict next diaper
  predictNext(history: Diaper[]): Prediction {
    // ML model based on patterns
    // Time-based prediction
    // Type prediction
  }
}
```

### Photo Analysis (Future)
```typescript
// services/diapers/photo-analysis.ts
export class DiaperPhotoAnalysisService {
  // Color detection
  async analyzeColor(photo: File): Promise<ColorAnalysis> {
    // Computer vision API
    // Color matching algorithm
    // Confidence scoring
  }
  
  // Rash detection
  async detectRash(photo: File): Promise<RashAnalysis> {
    // ML model for rash detection
    // Severity assessment
    // Progression tracking
  }
  
  // Consistency analysis
  async analyzeConsistency(photo: File): Promise<ConsistencyAnalysis> {
    // Texture analysis
    // Pattern matching
  }
}
```

## Notifications & Reminders

### Notification Rules
```typescript
interface DiaperNotificationRules {
  // Time-based reminders
  checkReminder: {
    enabled: boolean
    intervalHours: number
    quietHours: { start: string, end: string }
  }
  
  // Health alerts
  healthAlerts: {
    dehydration: boolean
    constipation: boolean
    diarrhea: boolean
    blood: boolean
    unusualColor: boolean
  }
  
  // Statistics
  dailySummary: {
    enabled: boolean
    time: string
  }
}
```

### Smart Reminders
```typescript
// services/notifications/diaper-reminders.ts
export class DiaperReminderService {
  // Adaptive reminders based on patterns
  getNextReminderTime(history: Diaper[]): Date {
    // Calculate average interval
    // Adjust for time of day
    // Consider sleep schedule
  }
  
  // Context-aware notifications
  formatReminder(baby: Baby, lastDiaper: Diaper): string {
    // Personalized message
    // Include relevant info
    // Suggest quick action
  }
}
```

## Reporting & Export

### Medical Reports
```typescript
// services/diapers/reports.ts
export class DiaperReportService {
  // Generate doctor report
  generateMedicalReport(diapers: Diaper[], baby: Baby): MedicalReport {
    // Summary statistics
    // Concerning events highlighted
    // Pattern analysis
    // Photo documentation
  }
  
  // Daycare report
  generateDaycareReport(diapers: Diaper[], date: Date): DaycareReport {
    // Daily log format
    // Times and types
    // Health notes
  }
}
```

## Tasks

### High Priority
- [ ] Create Prisma schema for diapers
- [ ] Implement CRUD API endpoints
- [ ] Build diaper form with type selection
- [ ] Create quick log buttons
- [ ] Add daily summary display
- [ ] Implement health alert system
- [ ] Add wet/dirty counters
- [ ] Create diaper history list

### Medium Priority
- [ ] Add photo upload capability
- [ ] Implement pattern detection
- [ ] Create health monitoring dashboard
- [ ] Add rash tracking
- [ ] Build notification system
- [ ] Add color guide visuals
- [ ] Implement export to PDF
- [ ] Create analytics charts

### Low Priority
- [ ] Add ML photo analysis
- [ ] Implement voice logging
- [ ] Create Apple Watch app
- [ ] Add NFC diaper sensors
- [ ] Build prediction model
- [ ] Add barcode scanning
- [ ] Create AR visualization
- [ ] Implement smart home integration

## Performance Considerations
- Index on babyId and timestamp
- Compress photos before upload (max 2MB)
- Cache daily summaries
- Paginate history (50 per page)
- Debounce quick log buttons
- Lazy load photo thumbnails
- Background sync for offline entries
- Optimize alert checking queries