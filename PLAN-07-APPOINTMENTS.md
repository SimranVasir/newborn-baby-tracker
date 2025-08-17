# PLAN-07: Appointments Feature

## Overview
Comprehensive appointment management system with calendar integration, reminders, document storage, and medical history tracking.

## Database Schema

### Appointment Tables
```prisma
model Appointment {
  id              String    @id @default(cuid())
  babyId          String
  userId          String    // Who created
  title           String
  type            AppointmentType
  status          AppointmentStatus @default(SCHEDULED)
  
  // Scheduling
  scheduledAt     DateTime
  duration        Int?      // Minutes
  endAt           DateTime?
  timezone        String    @default("UTC")
  
  // Provider info
  provider        String?
  providerType    ProviderType?
  location        String?
  address         String?
  phone           String?
  email           String?
  
  // Notes
  notesBefore     String?   // Questions, concerns
  notesAfter      String?   // Outcomes, follow-ups
  
  // Reminders
  reminderEnabled Boolean   @default(true)
  reminderTimes   Int[]     // Minutes before appointment
  
  // Relations
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  cancelledAt     DateTime?
  completedAt     DateTime?
  
  baby            Baby      @relation(fields: [babyId], references: [id])
  user            User      @relation(fields: [userId], references: [id])
  documents       AppointmentDocument[]
  measurements    AppointmentMeasurement[]
  vaccinations    Vaccination[]
  prescriptions   Prescription[]
  followUps       Appointment[] @relation("FollowUp")
  parentAppt      Appointment?  @relation("FollowUp", fields: [parentId], references: [id])
  parentId        String?
  
  @@index([babyId])
  @@index([scheduledAt])
  @@index([status])
  @@index([type])
}

enum AppointmentType {
  CHECKUP
  VACCINATION
  SICK_VISIT
  EMERGENCY
  SPECIALIST
  DENTAL
  VISION
  HEARING
  THERAPY
  LACTATION
  OTHER
}

enum AppointmentStatus {
  SCHEDULED
  CONFIRMED
  REMINDED
  CHECKED_IN
  IN_PROGRESS
  COMPLETED
  CANCELLED
  NO_SHOW
  RESCHEDULED
}

enum ProviderType {
  PEDIATRICIAN
  FAMILY_DOCTOR
  NURSE_PRACTITIONER
  SPECIALIST
  DENTIST
  THERAPIST
  LACTATION_CONSULTANT
  OTHER
}

model AppointmentDocument {
  id              String    @id @default(cuid())
  appointmentId   String
  name            String
  type            DocumentType
  url             String
  size            Int       // bytes
  uploadedBy      String
  uploadedAt      DateTime  @default(now())
  
  appointment     Appointment @relation(fields: [appointmentId], references: [id])
  uploader        User      @relation(fields: [uploadedBy], references: [id])
}

enum DocumentType {
  MEDICAL_RECORD
  LAB_RESULT
  PRESCRIPTION
  REFERRAL
  INSURANCE
  VACCINATION_RECORD
  GROWTH_CHART
  IMAGE
  OTHER
}

model AppointmentMeasurement {
  id              String    @id @default(cuid())
  appointmentId   String
  type            MeasurementType
  value           Float
  unit            String
  percentile      Float?
  
  appointment     Appointment @relation(fields: [appointmentId], references: [id])
}

enum MeasurementType {
  WEIGHT
  HEIGHT
  HEAD_CIRCUMFERENCE
  TEMPERATURE
  BLOOD_PRESSURE
  HEART_RATE
  OXYGEN_LEVEL
}

model Vaccination {
  id              String    @id @default(cuid())
  appointmentId   String?
  babyId          String
  vaccine         String
  dose            String
  givenAt         DateTime
  nextDueDate     DateTime?
  batchNumber     String?
  site            String?   // Injection site
  reactions       String?
  
  appointment     Appointment? @relation(fields: [appointmentId], references: [id])
  baby            Baby      @relation(fields: [babyId], references: [id])
}

model Prescription {
  id              String    @id @default(cuid())
  appointmentId   String?
  babyId          String
  medication      String
  dosage          String
  frequency       String
  duration        String
  startDate       DateTime
  endDate         DateTime?
  prescribedBy    String
  pharmacy        String?
  refills         Int?
  instructions    String?
  
  appointment     Appointment? @relation(fields: [appointmentId], references: [id])
  baby            Baby      @relation(fields: [babyId], references: [id])
}
```

## API Endpoints

### CRUD Operations
```typescript
// Create appointment
POST /api/babies/:babyId/appointments
{
  title: string,
  type: AppointmentType,
  scheduledAt: DateTime,
  duration?: number,
  provider?: string,
  location?: string,
  notesBefore?: string,
  reminderTimes?: number[]
}

// Get appointments
GET /api/babies/:babyId/appointments
Query params:
- status: AppointmentStatus
- type: AppointmentType
- startDate: DateTime
- endDate: DateTime
- provider: string

// Update appointment
PATCH /api/appointments/:appointmentId

// Cancel appointment
POST /api/appointments/:appointmentId/cancel

// Complete appointment
POST /api/appointments/:appointmentId/complete
{
  notesAfter: string,
  measurements?: Measurement[],
  vaccinations?: Vaccination[],
  prescriptions?: Prescription[],
  followUpDate?: DateTime
}
```

### Calendar Integration
```typescript
// Export to calendar
GET /api/appointments/:appointmentId/export
Format: ics, google, outlook

// Sync with external calendar
POST /api/babies/:babyId/appointments/sync
{
  provider: 'google' | 'outlook' | 'apple',
  calendarId: string
}

// Get availability
GET /api/appointments/availability
{
  provider: string,
  date: DateTime,
  duration: number
}
```

### Medical Records
```typescript
// Upload document
POST /api/appointments/:appointmentId/documents
{
  file: File,
  type: DocumentType,
  name?: string
}

// Get medical history
GET /api/babies/:babyId/medical-history

// Growth tracking
GET /api/babies/:babyId/growth-chart

// Vaccination record
GET /api/babies/:babyId/vaccinations

// Export medical records
GET /api/babies/:babyId/medical-records/export
```

## Component Architecture

### Appointment Calendar
```typescript
// components/features/appointments/AppointmentCalendar.tsx
interface AppointmentCalendarProps {
  babyId: string
  view?: 'month' | 'week' | 'day' | 'list'
  onAppointmentClick?: (appointment: Appointment) => void
}

export function AppointmentCalendar({ babyId, view, onAppointmentClick }: AppointmentCalendarProps) {
  // Calendar view with appointments
  // Drag to reschedule
  // Color coding by type
  // Quick add on date click
}
```

### Appointment Form
```typescript
// components/features/appointments/AppointmentForm.tsx
interface AppointmentFormProps {
  babyId: string
  appointment?: Appointment
  onSave: (appointment: Appointment) => void
}

export function AppointmentForm({ babyId, appointment, onSave }: AppointmentFormProps) {
  // Provider autocomplete
  // Location suggestions
  // Recurring appointments
  // Reminder configuration
  // Document upload
}
```

### Medical History Timeline
```typescript
// components/features/appointments/MedicalHistory.tsx
interface MedicalHistoryProps {
  babyId: string
  filter?: AppointmentType[]
}

export function MedicalHistory({ babyId, filter }: MedicalHistoryProps) {
  // Timeline view
  // Expandable details
  // Document viewer
  // Growth chart integration
  // Export options
}
```

## Business Logic

### Reminder Service
```typescript
// services/appointments/reminders.ts
export class AppointmentReminderService {
  // Schedule reminders
  async scheduleReminders(appointment: Appointment): Promise<void> {
    // Email reminders
    // Push notifications
    // SMS reminders
    // Multiple reminder times
  }
  
  // Smart reminder timing
  calculateReminderTimes(appointment: Appointment): Date[] {
    // Based on appointment type
    // Travel time consideration
    // User preferences
    // Previous patterns
  }
  
  // Reminder content
  formatReminder(appointment: Appointment): ReminderContent {
    // Include prep instructions
    // What to bring
    // Forms to complete
    // Fasting requirements
  }
}
```

### Vaccination Tracker
```typescript
// services/appointments/vaccinations.ts
export class VaccinationService {
  // CDC schedule
  getCDCSchedule(ageInMonths: number): Vaccine[] {
    // Age-appropriate vaccines
    // Catch-up schedules
    // Combination vaccines
  }
  
  // Track compliance
  checkVaccinationStatus(baby: Baby, vaccinations: Vaccination[]): Status {
    // On schedule
    // Delayed
    // Missing vaccines
    // Next due dates
  }
  
  // Generate certificate
  generateVaccinationRecord(baby: Baby): PDF {
    // Official format
    // All vaccinations
    // Provider signatures
    // QR code verification
  }
}
```

### Growth Tracking
```typescript
// services/appointments/growth.ts
export class GrowthTrackingService {
  // Calculate percentiles
  calculatePercentile(measurement: Measurement, baby: Baby): number {
    // WHO/CDC growth charts
    // Age and gender specific
    // Adjusted for prematurity
  }
  
  // Growth trends
  analyzeGrowthTrends(measurements: Measurement[]): Analysis {
    // Growth velocity
    // Crossing percentiles
    // Failure to thrive detection
    // Obesity risk
  }
  
  // Generate charts
  generateGrowthChart(baby: Baby, measurements: Measurement[]): Chart {
    // Weight chart
    // Height chart
    // Head circumference
    // BMI chart
  }
}
```

## Provider Management

### Provider Database
```typescript
// services/providers/provider-service.ts
export class ProviderService {
  // Search providers
  async searchProviders(query: ProviderQuery): Promise<Provider[]> {
    // By specialty
    // By location
    // By insurance
    // By ratings
  }
  
  // Provider details
  async getProviderDetails(providerId: string): Promise<ProviderDetails> {
    // Contact info
    // Office hours
    // Insurance accepted
    // Patient reviews
  }
  
  // Book appointment
  async bookAppointment(provider: Provider, slot: TimeSlot): Promise<Booking> {
    // Check availability
    // Reserve slot
    // Send confirmation
  }
}
```

## Integration Features

### Calendar Sync
```typescript
// integrations/calendar/google-calendar.ts
export class GoogleCalendarIntegration {
  // Create event
  async createEvent(appointment: Appointment): Promise<EventId>
  
  // Update event
  async updateEvent(eventId: string, appointment: Appointment): Promise<void>
  
  // Delete event
  async deleteEvent(eventId: string): Promise<void>
  
  // Sync appointments
  async syncAppointments(appointments: Appointment[]): Promise<SyncResult>
}
```

### Telehealth Integration
```typescript
// integrations/telehealth/video-service.ts
export class TelehealthService {
  // Create video session
  async createSession(appointment: Appointment): Promise<VideoSession>
  
  // Join session
  async joinSession(sessionId: string): Promise<VideoRoom>
  
  // Record session
  async recordSession(sessionId: string): Promise<Recording>
}
```

## Notification Templates

### Appointment Reminders
```typescript
const reminderTemplates = {
  day_before: {
    subject: "Appointment Tomorrow: {title}",
    body: "Reminder: {baby_name} has an appointment tomorrow at {time} with {provider} at {location}."
  },
  hour_before: {
    subject: "Appointment in 1 Hour",
    body: "Don't forget: {baby_name}'s appointment is in 1 hour at {location}."
  },
  followup_needed: {
    subject: "Schedule Follow-up Appointment",
    body: "It's time to schedule a follow-up appointment for {baby_name} with {provider}."
  }
}
```

## Tasks

### High Priority
- [ ] Create Prisma schema for appointments
- [ ] Implement CRUD API endpoints
- [ ] Build appointment form
- [ ] Create calendar view
- [ ] Add reminder system
- [ ] Implement status tracking
- [ ] Build appointment list
- [ ] Add quick scheduling

### Medium Priority
- [ ] Add document upload
- [ ] Implement growth tracking
- [ ] Create vaccination tracker
- [ ] Build medical history view
- [ ] Add calendar export
- [ ] Implement provider database
- [ ] Add prescription tracking
- [ ] Create appointment templates

### Low Priority
- [ ] Add telehealth support
- [ ] Implement calendar sync
- [ ] Create provider ratings
- [ ] Add insurance verification
- [ ] Build appointment analytics
- [ ] Add voice scheduling
- [ ] Implement wait time tracking
- [ ] Create appointment sharing

## Performance Considerations
- Index on babyId and scheduledAt
- Cache provider information
- Lazy load documents
- Paginate appointment history
- Background job for reminders
- Optimize calendar queries
- CDN for document storage
- Compress medical images