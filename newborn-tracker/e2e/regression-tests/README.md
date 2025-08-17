# Regression Test Suite for Newborn Tracker

## Overview
This comprehensive regression test suite ensures all critical functionality of the Newborn Tracker application works correctly. These tests should be run nightly or before any deployment to production.

## Test Coverage

### 1. Feed Tracking
- Add feeds with various amounts
- Quick add functionality (30mL, 60mL, 90mL, 120mL, 150mL)
- Delete feed records
- Calculate daily/weekly averages
- Verify feed history display

### 2. Diaper Changes
- Quick log diaper changes
- Add detailed diaper records
- Delete diaper records
- Verify diaper type selection (wet/dirty/both)

### 3. Sleep Tracking
- Start sleep session
- End sleep session
- Calculate sleep duration
- Delete sleep records
- Verify active session tracking

### 4. Growth Tracking
- Add growth measurements (weight, height, head circumference)
- Verify unit conversions (kg to lbs, cm to inches)
- Delete growth records
- Verify growth trend charts

### 5. Daily Checklist
- Add daily recurring tasks
- Add one-time tasks
- Toggle task completion
- Delete tasks
- Reset daily tasks
- Verify progress percentage calculation

### 6. Shopping List
- Add custom items with price and quantity
- Add starter items
- Mark items as purchased
- Delete items
- Verify budget calculations
- Test category organization

### 7. Appointments
- Schedule new appointments
- Mark appointments as completed
- Delete appointments
- Verify 24-hour reminders
- Test appointment types

### 8. Dashboard
- Verify navigation to all features
- Check quick action buttons
- Verify statistics display
- Test recent activity feeds

## Known Issues to Monitor

1. **Shopping List**: Quantity and price fields not persisting correctly
2. **Appointments**: Type field validation mismatch (UI shows "Regular Checkup" but API expects "Checkup")
3. **ID Generation**: Fixed issue with Math.random() in IDs - verify no decimal points in URLs

## Running Tests

```bash
# Run all regression tests
npm run test:regression

# Run specific feature tests
npm run test:regression -- --grep "Feed Tracking"
npm run test:regression -- --grep "Shopping List"

# Run in headed mode for debugging
npm run test:regression:debug
```

## Test Data
- Baby ID: `test-baby-id` (used across all tests)
- All tests use in-memory storage in development mode
- Tests should clean up after themselves

## Success Criteria
- All CRUD operations work correctly
- Navigation between features works
- Data calculations are accurate
- UI updates reflect data changes
- No console errors during normal operations
- Response times under 2 seconds for all operations