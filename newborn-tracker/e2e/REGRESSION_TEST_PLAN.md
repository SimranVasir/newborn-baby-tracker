# Comprehensive Regression Test Plan - Newborn Tracker

## Test Environment
- **Base URL**: http://localhost:3002
- **Test Baby ID**: test-baby-id
- **Storage Mode**: In-memory (development)
- **Test Framework**: Playwright
- **Execution**: Nightly and pre-deployment

---

## 1. DASHBOARD / HOMEPAGE TESTS

### Test Cases:
1. **Navigation Verification**
   - ✅ All navigation links work correctly
   - ✅ Each link navigates to the correct page
   - ✅ Back navigation returns to dashboard

2. **Quick Actions Grid**
   - ✅ All 7 quick action cards are displayed
   - ✅ Each card has correct icon and description
   - ✅ Clicking each card navigates to correct feature

3. **Statistics Display**
   - ✅ Today's feeds counter updates correctly
   - ✅ Last feed time displays accurately
   - ✅ Daily average calculations are correct
   - ✅ Care score is displayed

4. **Recent Activity Feed**
   - ✅ Shows last 5 feeds
   - ✅ Updates when new feeds are added
   - ✅ "View all feeds" link works

5. **Upcoming Tasks Section**
   - ✅ Shows next feeding due time
   - ✅ Shows diaper check reminder
   - ✅ Shows recommended nap time

---

## 2. FEED TRACKING TESTS

### Test Cases:
1. **Add Feed - Manual Entry**
   - ✅ Open add feed form
   - ✅ Enter amount (test values: 45, 90, 135, 180 mL)
   - ✅ Select feed type (Breastmilk, Formula, Mixed)
   - ✅ Select method (Direct breast, Bottle, Tube)
   - ✅ Add optional notes
   - ✅ Save and verify in history
   - ✅ Verify timestamp is correct

2. **Quick Add Buttons**
   - ✅ Test all quick add buttons (30, 60, 90, 120, 150 mL)
   - ✅ Verify immediate addition to history
   - ✅ Verify "Quick log" note is added

3. **Statistics Verification**
   - ✅ Today's total updates correctly
   - ✅ Daily average calculates properly
   - ✅ Weekly average is accurate
   - ✅ Feed count increments correctly

4. **Feed History**
   - ✅ Groups by date correctly
   - ✅ Shows time, amount, type, and notes
   - ✅ Sorts by most recent first

5. **Delete Feed**
   - ✅ Delete button appears on hover
   - ✅ Deletion updates statistics immediately
   - ✅ Cannot retrieve deleted feed

### Edge Cases:
- Empty state displays correctly
- Maximum amount validation (9999 mL)
- Minimum amount validation (1 mL)
- Future timestamp prevention

---

## 3. DIAPER CHANGES TESTS

### Test Cases:
1. **Quick Log**
   - ✅ Quick log wet diaper
   - ✅ Quick log dirty diaper
   - ✅ Quick log both types
   - ✅ Verify timestamp auto-set to now

2. **Detailed Entry**
   - ✅ Open detailed form
   - ✅ Select diaper type
   - ✅ Add optional notes (rash, color, consistency)
   - ✅ Custom timestamp selection
   - ✅ Save and verify in history

3. **Statistics**
   - ✅ Today's count updates
   - ✅ Wet/dirty breakdown is accurate
   - ✅ Last change time displays correctly

4. **History Display**
   - ✅ Shows icon for type (wet/dirty/both)
   - ✅ Groups by date
   - ✅ Shows notes if present

5. **Delete Diaper Record**
   - ✅ Delete updates count
   - ✅ Statistics recalculate correctly

### Edge Cases:
- Multiple quick logs in succession
- Backdating entries
- Maximum notes length (500 chars)

---

## 4. SLEEP TRACKING TESTS

### Test Cases:
1. **Start Sleep Session**
   - ✅ Click "Start Sleep" button
   - ✅ Verify timer starts
   - ✅ Button changes to "End Sleep"
   - ✅ Session appears as "Active"

2. **End Sleep Session**
   - ✅ Click "End Sleep" button
   - ✅ Duration calculates correctly
   - ✅ Session moves to history
   - ✅ Statistics update

3. **Manual Sleep Entry**
   - ✅ Add past sleep session
   - ✅ Set start and end times
   - ✅ Duration auto-calculates
   - ✅ Add sleep quality notes

4. **Sleep Statistics**
   - ✅ Total sleep today
   - ✅ Average nap duration
   - ✅ Number of naps
   - ✅ Longest sleep session

5. **Sleep History**
   - ✅ Shows duration in hours/minutes
   - ✅ Groups by date
   - ✅ Shows sleep quality if noted

6. **Delete Sleep Record**
   - ✅ Cannot delete active session
   - ✅ Delete completed sessions
   - ✅ Statistics recalculate

### Edge Cases:
- Session crossing midnight
- Multiple active sessions prevention
- Negative duration prevention

---

## 5. GROWTH TRACKING TESTS

### Test Cases:
1. **Add Growth Measurement**
   - ✅ Open measurement form
   - ✅ Enter weight (kg) - test: 3.5, 4.2, 5.1
   - ✅ Enter height (cm) - test: 50, 55, 60
   - ✅ Enter head circumference (cm) - test: 35, 37, 39
   - ✅ Select measurement date
   - ✅ Add optional notes
   - ✅ Save and verify

2. **Unit Conversions**
   - ✅ Weight shows kg and lbs
   - ✅ Height shows cm and inches
   - ✅ Head circumference shows cm and inches
   - ✅ Conversions are accurate

3. **Growth Statistics**
   - ✅ Current measurements display
   - ✅ Growth since last measurement
   - ✅ Positive/negative changes shown correctly

4. **Growth Chart**
   - ✅ Chart displays for 2+ measurements
   - ✅ Weight trend line
   - ✅ Height trend line
   - ✅ Interactive hover shows values

5. **Measurement History**
   - ✅ Sorted by date (newest first)
   - ✅ Shows all three measurements
   - ✅ Displays doctor notes

6. **Delete Measurement**
   - ✅ Delete updates statistics
   - ✅ Chart updates immediately

### Edge Cases:
- Partial measurements (only weight)
- Same-day multiple measurements
- Out-of-range values validation

---

## 6. DAILY CHECKLIST TESTS

### Test Cases:
1. **Default Tasks**
   - ✅ Initial load shows 4 default daily tasks
   - ✅ Tasks marked as uncompleted on first load

2. **Add Custom Tasks**
   - ✅ Add daily recurring task
   - ✅ Add one-time task
   - ✅ Verify task appears in correct section
   - ✅ New tasks start unchecked

3. **Complete Tasks**
   - ✅ Check task updates progress percentage
   - ✅ Progress bar fills correctly
   - ✅ "X of Y tasks completed" updates
   - ✅ Completed tasks persist on refresh

4. **Delete Tasks**
   - ✅ Delete daily task
   - ✅ Delete one-time task
   - ✅ Progress recalculates
   - ✅ Cannot delete last daily task

5. **Reset Daily Tasks**
   - ✅ Reset button unchecks all daily tasks
   - ✅ One-time tasks remain unchanged
   - ✅ Progress resets to 0%

6. **Task Persistence**
   - ✅ Tasks persist across page refreshes
   - ✅ Completion state saves correctly

### Edge Cases:
- Maximum task name length (200 chars)
- Special characters in task names
- 100+ tasks performance

### Known Issues to Test:
- ❗ ID generation without decimals (previously used Math.random())
- ❗ Verify PATCH requests don't return 404

---

## 7. SHOPPING LIST TESTS

### Test Cases:
1. **Add Starter Items**
   - ✅ Click "Add Starter Items"
   - ✅ Verify 2 items added (diapers, wipes)
   - ✅ Items appear in Diapering category
   - ✅ Cannot add duplicates

2. **Add Custom Item**
   - ✅ Open add item form
   - ✅ Enter item name
   - ✅ Select category (8 categories)
   - ✅ Enter quantity (test: 1, 5, 10)
   - ✅ Enter price estimate (test: 0, 19.99, 150.00)
   - ✅ Add optional notes
   - ✅ Save and verify display

3. **Mark as Purchased**
   - ✅ Click checkbox to mark purchased
   - ✅ Item visual changes (strikethrough/fade)
   - ✅ Budget updates (purchased amount)
   - ✅ Remaining budget recalculates

4. **Budget Calculations**
   - ✅ Total estimate sums all items
   - ✅ Purchased total sums checked items
   - ✅ Remaining = Total - Purchased
   - ✅ All amounts show with $ and 2 decimals

5. **Category Organization**
   - ✅ Items group by category
   - ✅ Categories in alphabetical order
   - ✅ Empty categories don't display
   - ✅ Category headers show item count

6. **Delete Items**
   - ✅ Delete purchased item
   - ✅ Delete unpurchased item
   - ✅ Budget recalculates
   - ✅ Empty category disappears

### Edge Cases:
- $0 price items
- Very large quantities (999)
- Very high prices ($9999.99)
- Long item names (200 chars)

### Known Issues to Test:
- ❗ Quantity field saves correctly (not always showing as 1)
- ❗ Price/estimate field saves correctly (not always showing as $0.00)
- ❗ ID generation without decimals

---

## 8. DASHBOARD INTEGRATION TESTS

### Test Cases:
1. **Cross-Feature Updates**
   - ✅ Add feed → Dashboard stats update
   - ✅ Complete checklist → Dashboard shows progress
   - ✅ Add appointment → Upcoming tasks update

2. **Real-time Statistics**
   - ✅ All counters update without refresh
   - ✅ Time-based calculations (last feed) tick correctly

3. **Navigation Flow**
   - ✅ Navigate to feature → Add data → Return to dashboard
   - ✅ Data persists across navigation

---

## TEST EXECUTION MATRIX

| Feature | Priority | Frequency | Estimated Time |
|---------|----------|-----------|----------------|
| Dashboard | HIGH | Every build | 5 min |
| Feed Tracking | HIGH | Every build | 8 min |
| Diaper Changes | MEDIUM | Nightly | 5 min |
| Sleep Tracking | MEDIUM | Nightly | 6 min |
| Growth Tracking | LOW | Weekly | 5 min |
| Daily Checklist | HIGH | Every build | 7 min |
| Shopping List | MEDIUM | Nightly | 8 min |

**Total Regression Suite Time: ~44 minutes**

---

## SUCCESS CRITERIA

### Performance
- ✅ All pages load < 2 seconds
- ✅ API responses < 500ms
- ✅ No memory leaks after 30 min usage
- ✅ Smooth animations (60 fps)

### Functionality
- ✅ All CRUD operations work
- ✅ Data persists correctly
- ✅ Calculations are accurate
- ✅ Navigation is reliable

### Error Handling
- ✅ No console errors
- ✅ Graceful error messages
- ✅ Form validation works
- ✅ Network errors handled

### Accessibility
- ✅ Keyboard navigation works
- ✅ Screen reader compatible
- ✅ Color contrast passes WCAG AA
- ✅ Focus indicators visible

---

## AUTOMATED TEST COMMANDS

```bash
# Run all regression tests
npm run test:regression

# Run by feature
npm run test:regression -- --grep "Feed Tracking"
npm run test:regression -- --grep "Shopping List"
npm run test:regression -- --grep "Checklist"

# Run priority tests only
npm run test:regression:priority

# Run with visual comparison
npm run test:regression:visual

# Generate test report
npm run test:regression:report
```

---

## MANUAL TESTING CHECKLIST

For areas not covered by automation:

- [ ] Mobile responsive design (320px - 768px)
- [ ] Dark mode toggle and persistence
- [ ] Browser compatibility (Chrome, Firefox, Safari, Edge)
- [ ] Print functionality for reports
- [ ] Data export/import
- [ ] Network offline behavior
- [ ] Session timeout handling

---

## REPORTING

Test results should include:
1. Pass/Fail status for each test case
2. Execution time per feature
3. Screenshots of failures
4. Performance metrics
5. Coverage report
6. Trend analysis (comparing to previous runs)

## MAINTENANCE

- Review and update tests monthly
- Add new tests for new features
- Remove obsolete tests
- Update selectors when UI changes
- Monitor flaky tests and fix/remove