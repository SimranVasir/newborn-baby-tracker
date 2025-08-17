# PLAN-05: Checklist Feature

## Overview
Flexible task management system with daily routines, one-off tasks, templates, and shared family checklists.

## Database Schema

### Checklist Tables
```prisma
model ChecklistItem {
  id              String    @id @default(cuid())
  babyId          String?
  userId          String
  text            String
  description     String?
  category        TaskCategory
  priority        Priority  @default(MEDIUM)
  isDaily         Boolean   @default(false)
  isRecurring     Boolean   @default(false)
  recurrenceRule  String?   // RRULE format
  dueDate         DateTime?
  dueTime         String?   // HH:MM format
  completed       Boolean   @default(false)
  completedAt     DateTime?
  completedBy     String?
  order           Int       @default(0)
  tags            String[]  @default([])
  reminder        Boolean   @default(false)
  reminderTime    String?   // Minutes before due
  
  // Metadata
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  deletedAt       DateTime?
  
  // Relations
  baby            Baby?     @relation(fields: [babyId], references: [id])
  user            User      @relation(fields: [userId], references: [id])
  completedUser   User?     @relation("CompletedBy", fields: [completedBy], references: [id])
  template        ChecklistTemplate? @relation(fields: [templateId], references: [id])
  templateId      String?
  history         ChecklistHistory[]
  
  @@index([babyId])
  @@index([userId])
  @@index([isDaily])
  @@index([dueDate])
  @@index([category])
}

enum TaskCategory {
  FEEDING
  HEALTH
  HYGIENE
  SLEEP
  DEVELOPMENT
  APPOINTMENT
  SHOPPING
  HOUSEHOLD
  CUSTOM
}

enum Priority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

model ChecklistTemplate {
  id              String    @id @default(cuid())
  name            String
  description     String?
  category        String
  isPublic        Boolean   @default(false)
  createdBy       String
  items           Json      // Array of template items
  usageCount      Int       @default(0)
  rating          Float?    @default(0)
  
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  
  creator         User      @relation(fields: [createdBy], references: [id])
  checklistItems  ChecklistItem[]
  
  @@index([isPublic])
  @@index([category])
}

model ChecklistHistory {
  id              String    @id @default(cuid())
  itemId          String
  action          HistoryAction
  performedBy     String
  performedAt     DateTime  @default(now())
  details         Json?
  
  item            ChecklistItem @relation(fields: [itemId], references: [id])
  user            User     @relation(fields: [performedBy], references: [id])
  
  @@index([itemId])
  @@index([performedAt])
}

enum HistoryAction {
  CREATED
  COMPLETED
  UNCOMPLETED
  UPDATED
  DELETED
  RESET
}
```

## API Endpoints

### CRUD Operations
```typescript
// Create checklist item
POST /api/babies/:babyId/checklist
{
  text: string,
  description?: string,
  category: TaskCategory,
  priority?: Priority,
  isDaily: boolean,
  isRecurring?: boolean,
  recurrenceRule?: string,
  dueDate?: DateTime,
  dueTime?: string,
  tags?: string[],
  reminder?: boolean,
  reminderTime?: string
}

// Get checklist items
GET /api/babies/:babyId/checklist
Query params:
- date: DateTime (for daily tasks)
- category: TaskCategory
- completed: boolean
- priority: Priority
- tags: string[]

// Update checklist item
PATCH /api/checklist/:itemId

// Toggle completion
POST /api/checklist/:itemId/toggle

// Delete checklist item
DELETE /api/checklist/:itemId

// Bulk operations
POST /api/checklist/bulk-create
POST /api/checklist/bulk-update
POST /api/checklist/bulk-delete
```

### Daily Tasks Management
```typescript
// Reset daily tasks
POST /api/babies/:babyId/checklist/reset-daily

// Get daily summary
GET /api/babies/:babyId/checklist/daily-summary

// Set daily routine
POST /api/babies/:babyId/checklist/daily-routine
{
  items: ChecklistItem[]
}

// Get completion stats
GET /api/babies/:babyId/checklist/stats
```

### Templates
```typescript
// Get available templates
GET /api/checklist/templates
Query params:
- category: string
- isPublic: boolean
- search: string

// Create template from items
POST /api/checklist/templates
{
  name: string,
  description: string,
  category: string,
  items: ChecklistItem[],
  isPublic: boolean
}

// Apply template
POST /api/babies/:babyId/checklist/apply-template
{
  templateId: string,
  customizations?: Map<string, any>
}

// Rate template
POST /api/checklist/templates/:templateId/rate
{
  rating: number
}
```

## Component Architecture

### Checklist Component
```typescript
// components/features/checklist/Checklist.tsx
interface ChecklistProps {
  babyId: string
  date?: Date
  view?: 'list' | 'kanban' | 'calendar'
  filters?: ChecklistFilters
}

export function Checklist({ babyId, date, view, filters }: ChecklistProps) {
  // Drag and drop reordering
  // Inline editing
  // Quick add
  // Bulk actions
  // Search and filter
}
```

### Task Item Component
```typescript
// components/features/checklist/TaskItem.tsx
interface TaskItemProps {
  item: ChecklistItem
  onToggle: (id: string) => void
  onEdit: (item: ChecklistItem) => void
  onDelete: (id: string) => void
  showDetails?: boolean
}

export function TaskItem({ item, onToggle, onEdit, onDelete, showDetails }: TaskItemProps) {
  // Checkbox with animation
  // Priority indicator
  // Due date/time display
  // Tag chips
  // Quick actions menu
  // Swipe gestures (mobile)
}
```

### Daily Routine Builder
```typescript
// components/features/checklist/RoutineBuilder.tsx
interface RoutineBuilderProps {
  babyId: string
  existingRoutine?: ChecklistItem[]
  onSave: (routine: ChecklistItem[]) => void
}

export function RoutineBuilder({ babyId, existingRoutine, onSave }: RoutineBuilderProps) {
  // Time-based scheduler
  // Drag to reorder
  // Category grouping
  // Template suggestions
  // Preview mode
}
```

## Business Logic

### Task Management Service
```typescript
// services/checklist/task-manager.ts
export class TaskManagementService {
  // Daily reset logic
  async resetDailyTasks(babyId: string): Promise<void> {
    // Find all daily tasks
    // Reset completion status
    // Update history
    // Send notifications
  }
  
  // Smart suggestions
  async getSuggestions(baby: Baby, time: Date): Promise<ChecklistItem[]> {
    // Age-appropriate tasks
    // Time-based suggestions
    // Based on completion history
    // Weather-based (outdoor activities)
  }
  
  // Completion tracking
  async trackCompletion(itemId: string, userId: string): Promise<void> {
    // Update item status
    // Record in history
    // Update statistics
    // Check achievements
  }
  
  // Recurring tasks
  async processRecurringTasks(): Promise<void> {
    // Parse RRULE
    // Create next occurrence
    // Handle exceptions
  }
}
```

### Template System
```typescript
// services/checklist/templates.ts
export class ChecklistTemplateService {
  // Default templates by age
  getAgeAppropriateTemplates(ageInMonths: number): Template[] {
    if (ageInMonths < 1) return newbornTemplates
    if (ageInMonths < 3) return infantTemplates
    if (ageInMonths < 6) return baby3to6Templates
    if (ageInMonths < 12) return baby6to12Templates
    return toddlerTemplates
  }
  
  // Popular templates
  async getPopularTemplates(): Promise<Template[]> {
    // Most used templates
    // Highest rated
    // Recently created
  }
  
  // Custom template builder
  async createFromHistory(userId: string): Promise<Template> {
    // Analyze completion patterns
    // Extract common tasks
    // Generate template
  }
}
```

### Smart Reminders
```typescript
// services/checklist/reminders.ts
export class ChecklistReminderService {
  // Intelligent reminder timing
  calculateReminderTime(item: ChecklistItem, userPrefs: Preferences): Date {
    // Based on priority
    // Historical completion time
    // User's daily schedule
    // Task dependencies
  }
  
  // Batch reminders
  async sendBatchReminder(items: ChecklistItem[]): Promise<void> {
    // Group by time
    // Combine similar tasks
    // Prioritize display
  }
  
  // Adaptive reminders
  async adjustReminderFrequency(userId: string): Promise<void> {
    // Track dismissal rate
    // Adjust frequency
    // Learn preferences
  }
}
```

## Default Task Templates

### Newborn (0-1 month)
```typescript
const newbornTasks = [
  { text: "Vitamin D drops", category: "HEALTH", isDaily: true },
  { text: "Tummy time (2-3 min)", category: "DEVELOPMENT", isDaily: true },
  { text: "Cord care", category: "HYGIENE", isDaily: true },
  { text: "Skin-to-skin time", category: "DEVELOPMENT", isDaily: true },
  { text: "Track feeds", category: "FEEDING", isDaily: true },
  { text: "Track diapers", category: "HYGIENE", isDaily: true },
  { text: "Sterilize bottles", category: "HYGIENE", isDaily: true },
  { text: "Pump/express milk", category: "FEEDING", isRecurring: true }
]
```

### Infant (1-6 months)
```typescript
const infantTasks = [
  { text: "Vitamin D drops", category: "HEALTH", isDaily: true },
  { text: "Tummy time (10-15 min)", category: "DEVELOPMENT", isDaily: true },
  { text: "Read a book", category: "DEVELOPMENT", isDaily: true },
  { text: "Sensory play", category: "DEVELOPMENT", isDaily: true },
  { text: "Bath time", category: "HYGIENE", isRecurring: true },
  { text: "Nail trimming", category: "HYGIENE", isRecurring: true },
  { text: "Laundry", category: "HOUSEHOLD", isRecurring: true }
]
```

## Gamification & Achievements

### Achievement System
```prisma
model Achievement {
  id          String   @id @default(cuid())
  userId      String
  type        String
  name        String
  description String
  icon        String
  unlockedAt  DateTime
  progress    Int      @default(0)
  target      Int
  
  user        User     @relation(fields: [userId], references: [id])
}
```

### Achievement Types
```typescript
const achievements = [
  { type: "STREAK_7", name: "Week Warrior", target: 7 },
  { type: "STREAK_30", name: "Monthly Master", target: 30 },
  { type: "DAILY_COMPLETE", name: "Daily Champion", target: 1 },
  { type: "TASKS_100", name: "Century Club", target: 100 },
  { type: "EARLY_BIRD", name: "Early Bird", target: 7 },
  { type: "NIGHT_OWL", name: "Night Owl", target: 7 }
]
```

## Sharing & Collaboration

### Family Sharing
```typescript
// Share checklist with family
interface SharedChecklist {
  babyId: string
  sharedWith: string[] // User IDs
  permissions: Map<string, Permission>
  syncEnabled: boolean
}

// Real-time sync
interface ChecklistSync {
  'item:created': (item: ChecklistItem) => void
  'item:updated': (item: ChecklistItem) => void
  'item:completed': (itemId: string, userId: string) => void
  'item:deleted': (itemId: string) => void
}
```

## Tasks

### High Priority
- [ ] Create Prisma schema for checklist
- [ ] Implement CRUD API endpoints
- [ ] Build checklist component
- [ ] Add task completion toggle
- [ ] Implement daily reset function
- [ ] Create quick add interface
- [ ] Add category filtering
- [ ] Build daily summary view

### Medium Priority
- [ ] Add drag-and-drop reordering
- [ ] Implement recurring tasks
- [ ] Create template system
- [ ] Add reminder notifications
- [ ] Build routine builder
- [ ] Add task search
- [ ] Implement bulk operations
- [ ] Create statistics dashboard

### Low Priority
- [ ] Add gamification/achievements
- [ ] Implement AI suggestions
- [ ] Create voice commands
- [ ] Add calendar integration
- [ ] Build habit tracking
- [ ] Add task dependencies
- [ ] Create workflow automation
- [ ] Implement smart home triggers

## Performance Considerations
- Index on babyId, isDaily, and dueDate
- Cache daily task lists
- Batch completion updates
- Lazy load completed tasks
- Optimize template queries
- Background job for recurring tasks
- Debounce search input
- Virtual scrolling for long lists