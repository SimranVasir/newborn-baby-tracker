# Newborn Baby Tracker - Complete Specifications

## Overview
A comprehensive web application for tracking newborn baby care activities, designed as a shared organizer for families. The app works both offline (localStorage) and online (Supabase cloud sync) with OAuth authentication support.

## Technical Architecture

### Core Technologies
- **Framework**: React with hooks (useState, useEffect, useMemo)
- **Database**: Supabase (optional) with PostgreSQL
- **Storage**: 
  - Local: Browser localStorage with key `nbb_v6_data`
  - Cloud: Supabase tables with Row Level Security (RLS)
- **Authentication**: OAuth via Supabase (Google, GitHub)
- **Styling**: Tailwind CSS classes

### Data Persistence Strategy
- **Dual-mode operation**: Works fully offline or with cloud sync
- **Automatic fallback**: If cloud fails, falls back to localStorage
- **Real-time sync**: When authenticated, all changes sync to cloud immediately
- **Per-user data isolation**: Each user's data is isolated via `user_id` field

## Feature Specifications

### 1. Feed Tracking

#### Data Structure
```javascript
{
  id: string,
  tsISO: datetime,
  amountMl: number,
  feedType: "Breastmilk" | "Formula" | "Mixed",
  method: "Bottle" | "Direct breast" | "Syringe" | "Other",
  handExpression: boolean,
  notes: string
}
```

#### Functionality
- **Add Feed Entry**: 
  - Date/time picker (defaults to current time)
  - Amount in milliliters (required field)
  - Feed type selection
  - Method selection
  - Hand expression checkbox
  - Optional notes field
  - Quick-add buttons: +30 mL, +60 mL

- **Feed History Display**:
  - Grouped by date (newest first)
  - Daily totals (mL count and number of feeds)
  - Entries sorted by time within each day
  - Shows time, amount, type, method, hand expression status
  - Delete capability for each entry

- **Today's Summary**: 
  - Real-time calculation of total mL consumed today
  - Displayed in feed section header

### 2. Diaper Tracking

#### Data Structure
```javascript
{
  id: string,
  tsISO: datetime,
  type: "pee" | "poop" | "both",
  poopColor: string, // Multiple options
  consistency: string, // Multiple options
  amount: "Small" | "Medium" | "Large",
  urineColor: string, // Multiple options
  rash: boolean,
  mucusBlood: boolean,
  notes: string
}
```

#### Functionality
- **Add Diaper Entry**:
  - Date/time picker
  - Type selection (pee/poop/both)
  - Conditional fields based on type:
    - Poop: Color, consistency, amount
    - Pee: Urine color
  - Health indicators: Rash checkbox, Mucus/blood checkbox
  - Notes field for additional context
  - Quick-add buttons: "+ Pee now", "+ Poop now"

- **Diaper History Display**:
  - Grouped by date
  - Daily counts (wet, dirty, total)
  - Detailed entry information
  - Color-coded health indicators
  - Delete capability

- **Today's Summary**:
  - Wet diaper count
  - Dirty diaper count
  - Total count
  - Time of last diaper change

### 3. Checklist Management

#### Data Structure
```javascript
{
  id: string,
  text: string,
  daily: boolean,
  done: boolean
}
```

#### Functionality
- **Task Management**:
  - Add new tasks with text description
  - Mark tasks as daily (recurring) or one-off
  - Toggle completion status
  - Visual strike-through for completed items
  - Daily tasks marked with blue badge

- **Bulk Actions**:
  - "Reset daily" button to uncheck all daily tasks
  - Delete individual tasks

- **Default Tasks** (pre-populated):
  - Hand expression (daily)
  - Sterilize bottles (daily)
  - Vitamin D (if advised) (daily)
  - Tummy time (daily)

### 4. Shopping List

#### Data Structure
```javascript
{
  id: string,
  name: string,
  qty: number,
  est: number, // Estimated price
  store: string,
  purchased: boolean,
  category: string
}
```

#### Functionality
- **Item Management**:
  - Add items with name, quantity, estimated price
  - Optional store and category fields
  - Toggle purchased status
  - Inline editing of all fields
  - Delete items

- **Budget Tracking**:
  - Total estimated cost calculation
  - Purchased items cost calculation
  - Visual strike-through for purchased items

- **Default Items** (pre-populated):
  - Newborn diapers (Diapering category)
  - Water-based wipes (Diapering category)

### 5. Appointments

#### Data Structure
```javascript
{
  id: string,
  dtISO: datetime,
  title: string,
  type: "Checkup" | "Vaccination" | "Lactation" | "Specialist" | "Other",
  provider: string,
  location: string,
  notesBefore: string,
  notesAfter: string,
  status: "Upcoming" | "Done"
}
```

#### Functionality
- **Appointment Creation**:
  - Date/time picker
  - Title field (defaults to "Well-baby visit")
  - Type selection
  - Provider and location fields
  - Pre-visit notes (defaults to "Questions: feeds, diapers, sleep")

- **Appointment Management**:
  - Two-column layout: Upcoming | Completed
  - Upcoming sorted ascending by date
  - Completed sorted descending by date
  - Mark appointments as done
  - Edit pre-visit and post-visit notes
  - Move completed appointments back to upcoming
  - Delete appointments

### 6. Guides & Resources

#### Structure
- **Age-based guidance sections**:
  - Feeding cues (early → late) & fullness
  - Week 0 (days 1-7)
  - Week 1-2
  - Month 1
  - Months 2-6
  - Months 6-12
  - Around 12 months

- **Each section contains**:
  - Title
  - Bullet points with key information
  - External links to trusted resources

- **Popular resources section**:
  - Links to AAP, CDC, NHS, Canadian health resources
  - Government infant care guides
  - Immunization schedules

### 7. Data Import/Export

#### Functionality
- **Export**:
  - Copy all data to clipboard as JSON
  - Display JSON in textarea
  - Pretty-printed format for readability

- **Import**:
  - Paste JSON data
  - Validates JSON format
  - Merges with default data structure

- **Clear All**:
  - Confirmation dialog required
  - Resets to default data

## Authentication & Cloud Sync

### Configuration
- **Supabase Integration**:
  - URL and Anonymous Key storage in localStorage
  - Keys: `nbb_v6_supabase_url`, `nbb_v6_supabase_anon`

### Authentication Flow
1. Configure Supabase credentials
2. OAuth options: Google, GitHub
3. Auto-refresh tokens enabled
4. Persistent sessions

### Database Schema
```sql
Tables:
- feeds (id, user_id, ts, amount_ml, feed_type, method, hand_expression, notes)
- diapers (id, user_id, ts, type, poop_color, consistency, amount, urine_color, rash, mucus_blood, notes)
- checklist_items (id, user_id, text, daily, done)
- shopping_items (id, user_id, name, qty, est, store, purchased, category)
- appointments (id, user_id, dt, title, type, provider, location, notes_before, notes_after, status)
```

### Sync Behavior
- **On Sign-in**: Loads all data from cloud
- **On Changes**: Immediate upsert/delete to cloud
- **On Sign-out**: Reverts to local-only mode
- **Error Handling**: Falls back to local storage on cloud failures

## UI/UX Specifications

### Layout
- **Sticky Header**:
  - App title and tagline
  - Authentication status and controls
  - Tab navigation

- **Tab Navigation**:
  - Feed, Diapers, Checklist, Shopping, Appointments, Guides, Export/Import
  - Active tab highlighted in black
  - Rounded pill-style buttons

### Component Design
- **Sections**: White rounded cards with shadows
- **Forms**: Grid layouts, responsive (md: breakpoint)
- **Buttons**: 
  - Primary: Black background, white text
  - Secondary: Gray background
  - Danger: Red background/text
- **Lists**: Alternating backgrounds, dividers
- **Responsive**: Mobile-first, tablet/desktop optimized

### Visual Feedback
- **Loading states**: Not explicitly implemented (potential improvement)
- **Success indicators**: "Copied!" button state
- **Error handling**: Alert dialogs for validation
- **Confirmations**: Native confirm dialog for destructive actions

## Data Validation

### Required Fields
- Feed: Date/time, amount
- Diaper: Date/time
- Checklist: Task text
- Shopping: Item name
- Appointment: Date/time, title

### Input Constraints
- Numeric fields: min=0 for amounts
- Date/time: ISO format (YYYY-MM-DDTHH:mm)
- Text fields: Trimmed, non-empty

## Performance Optimizations

### Implemented
- `useMemo` for expensive calculations:
  - Today's feed total
  - Today's diaper summary
  - Shopping totals
  - Grouped date entries

### Data Management
- Shallow cloning for state updates
- Efficient array operations
- Local storage caching

## Security Considerations

### Current Implementation
- Row Level Security (RLS) when using Supabase
- User data isolation via user_id
- OAuth authentication (no password storage)

### Recommendations for Production
- Add input sanitization
- Implement rate limiting
- Add data encryption for sensitive notes
- Regular security audits
- HTTPS enforcement

## Browser Compatibility
- Modern browsers with:
  - localStorage support
  - ES6+ JavaScript
  - CSS Grid/Flexbox
  - datetime-local input support

## Disclaimer
"For education only. Always follow your clinician's advice."