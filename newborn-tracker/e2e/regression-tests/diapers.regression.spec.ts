import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3002';

test.describe('Diaper Tracking Regression Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/diapers`);
    await page.waitForLoadState('networkidle');
  });

  test.describe('1. Quick Log', () => {
    test('✅ Quick log wet diaper', async ({ page }) => {
      await page.click('button:has-text("💧"):has-text("Wet")');
      await page.waitForTimeout(500);
      
      // Verify in history
      await expect(page.locator('text=/💧|pee diaper/')).toBeVisible();
      
      // Verify stats update
      await expect(page.locator('text=/wet/')).toBeVisible();
    });

    test('✅ Quick log dirty diaper', async ({ page }) => {
      await page.click('button:has-text("💩"):has-text("Dirty")');
      await page.waitForTimeout(500);
      
      // Verify in history
      await expect(page.locator('text=/💩|poop diaper/')).toBeVisible();
      
      // Verify stats update
      await expect(page.locator('text=/dirty/')).toBeVisible();
    });

    test('✅ Quick log both types', async ({ page }) => {
      await page.click('button:has-text("💧💩"):has-text("Both")');
      await page.waitForTimeout(500);
      
      // Verify in history
      await expect(page.locator('text=/💧💩|both diaper/')).toBeVisible();
    });

    test('✅ Verify timestamp auto-set to now', async ({ page }) => {
      await page.click('button:has-text("💧"):has-text("Wet")');
      
      // Check for current time (within last minute)
      const timePattern = /\d{1,2}:\d{2}\s*(AM|PM)/;
      await expect(page.locator('text=/\\d{1,2}:\\d{2}\\s*(AM|PM)/')).toBeVisible();
    });
  });

  test.describe('2. Detailed Entry', () => {
    test('✅ Open detailed form', async ({ page }) => {
      await page.click('button:has-text("Add Change")');
      await expect(page.locator('h2:has-text("Log Diaper Change")')).toBeVisible();
    });

    test('✅ Select diaper type', async ({ page }) => {
      await page.click('button:has-text("Add Change")');
      
      // Test each type
      const types = ['💧 Wet', '💩 Dirty', '💧💩 Both'];
      for (const type of types) {
        await page.click(`button:has-text("${type}")`);
        // Button should be selected/active
        await expect(page.locator(`button:has-text("${type}")`)).toHaveClass(/border-indigo-500|bg-indigo|selected|active/);
      }
    });

    test('✅ Add optional notes (rash, color, consistency)', async ({ page }) => {
      await page.click('button:has-text("Add Change")');
      await page.click('button:has-text("💩 Dirty")');
      
      // Check rash checkbox
      await page.check('input[type="checkbox"]:near(:text("rash"))');
      
      // Add notes
      await page.fill('textarea', 'Yellow color, normal consistency');
      
      await page.click('button:has-text("Save Change")');
      await page.waitForTimeout(500);
      
      // Verify notes appear
      await expect(page.locator('text="Yellow color, normal consistency"')).toBeVisible();
      await expect(page.locator('text=/Rash detected|rash/')).toBeVisible();
    });

    test('✅ Custom timestamp selection', async ({ page }) => {
      await page.click('button:has-text("Add Change")');
      
      // Set custom date/time
      const customDate = new Date();
      customDate.setHours(customDate.getHours() - 2);
      const dateStr = customDate.toISOString().slice(0, 16);
      
      await page.fill('input[type="datetime-local"]', dateStr);
      await page.click('button:has-text("💧 Wet")');
      await page.click('button:has-text("Save Change")');
      
      // Verify timestamp
      await expect(page.locator('text=/ago|AM|PM/')).toBeVisible();
    });

    test('✅ Save and verify in history', async ({ page }) => {
      await page.click('button:has-text("Add Change")');
      await page.click('button:has-text("💧💩 Both")');
      await page.fill('textarea', 'Test diaper change');
      await page.click('button:has-text("Save Change")');
      
      // Verify in history
      await expect(page.locator('text=/💧💩|both/')).toBeVisible();
      await expect(page.locator('text="Test diaper change"')).toBeVisible();
    });
  });

  test.describe('3. Statistics', () => {
    test('✅ Today\'s count updates', async ({ page }) => {
      // Add multiple diapers
      await page.click('button:has-text("💧"):has-text("Wet")');
      await page.waitForTimeout(500);
      await page.click('button:has-text("💩"):has-text("Dirty")');
      await page.waitForTimeout(500);
      
      // Check count
      await expect(page.locator('text=/2.*changes|Today\'s Changes.*2/')).toBeVisible();
    });

    test('✅ Wet/dirty breakdown is accurate', async ({ page }) => {
      // Add wet diapers
      await page.click('button:has-text("💧"):has-text("Wet")');
      await page.waitForTimeout(500);
      await page.click('button:has-text("💧"):has-text("Wet")');
      await page.waitForTimeout(500);
      
      // Add dirty diaper
      await page.click('button:has-text("💩"):has-text("Dirty")');
      await page.waitForTimeout(500);
      
      // Check breakdown
      await expect(page.locator('text=/2 wet.*1 dirty|wet: 2.*dirty: 1/')).toBeVisible();
    });

    test('✅ Last change time displays correctly', async ({ page }) => {
      await page.click('button:has-text("💧"):has-text("Wet")');
      await page.waitForTimeout(500);
      
      // Should show "just now" or "0 min ago"
      await expect(page.locator('text=/Last Change|min ago|just now/')).toBeVisible();
    });
  });

  test.describe('4. History Display', () => {
    test('✅ Shows icon for type (wet/dirty/both)', async ({ page }) => {
      // Add different types
      await page.click('button:has-text("💧"):has-text("Wet")');
      await page.waitForTimeout(500);
      await page.click('button:has-text("💩"):has-text("Dirty")');
      await page.waitForTimeout(500);
      await page.click('button:has-text("💧💩"):has-text("Both")');
      await page.waitForTimeout(500);
      
      // Check icons are visible
      await expect(page.locator('text=💧').first()).toBeVisible();
      await expect(page.locator('text=💩').first()).toBeVisible();
      await expect(page.locator('text=💧💩').first()).toBeVisible();
    });

    test('✅ Groups by date', async ({ page }) => {
      await page.click('button:has-text("💧"):has-text("Wet")');
      
      // Check for date header
      const today = new Date().toLocaleDateString();
      await expect(page.locator(`text=/${today}|Today/`)).toBeVisible();
    });

    test('✅ Shows notes if present', async ({ page }) => {
      await page.click('button:has-text("Add Change")');
      await page.click('button:has-text("💩 Dirty")');
      await page.fill('textarea', 'Green color, loose');
      await page.click('button:has-text("Save Change")');
      
      await expect(page.locator('text="Green color, loose"')).toBeVisible();
    });
  });

  test.describe('5. Delete Diaper Record', () => {
    test('✅ Delete updates count', async ({ page }) => {
      // Add two diapers
      await page.click('button:has-text("💧"):has-text("Wet")');
      await page.waitForTimeout(500);
      await page.click('button:has-text("💩"):has-text("Dirty")');
      await page.waitForTimeout(500);
      
      // Delete one
      const deleteBtn = page.locator('button[title*="Delete"], button:has-text("×")').first();
      await deleteBtn.click();
      
      // Handle confirmation
      page.on('dialog', dialog => dialog.accept());
      
      await page.waitForTimeout(500);
      
      // Count should decrease
      await expect(page.locator('text=/1.*change/')).toBeVisible();
    });

    test('✅ Statistics recalculate correctly', async ({ page }) => {
      // Add wet and dirty
      await page.click('button:has-text("💧"):has-text("Wet")');
      await page.waitForTimeout(500);
      await page.click('button:has-text("💩"):has-text("Dirty")');
      await page.waitForTimeout(500);
      
      // Should show 1 wet, 1 dirty
      await expect(page.locator('text=/1 wet.*1 dirty/')).toBeVisible();
      
      // Delete the wet one
      const wetEntry = page.locator('text=💧').first().locator('..');
      await wetEntry.hover();
      const deleteBtn = wetEntry.locator('button').last();
      
      page.on('dialog', dialog => dialog.accept());
      await deleteBtn.click();
      
      await page.waitForTimeout(500);
      
      // Should show 0 wet, 1 dirty
      await expect(page.locator('text=/0 wet.*1 dirty/')).toBeVisible();
    });
  });

  test.describe('Edge Cases', () => {
    test('✅ Multiple quick logs in succession', async ({ page }) => {
      // Rapid clicking
      for (let i = 0; i < 5; i++) {
        await page.click('button:has-text("💧"):has-text("Wet")');
        await page.waitForTimeout(200);
      }
      
      // Should have 5 entries
      await expect(page.locator('text=/5.*changes/')).toBeVisible();
    });

    test('✅ Backdating entries', async ({ page }) => {
      await page.click('button:has-text("Add Change")');
      
      // Set yesterday's date
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const dateStr = yesterday.toISOString().slice(0, 16);
      
      await page.fill('input[type="datetime-local"]', dateStr);
      await page.click('button:has-text("💩 Dirty")');
      await page.click('button:has-text("Save Change")');
      
      // Should appear in history with yesterday's date
      const yesterdayStr = yesterday.toLocaleDateString();
      await expect(page.locator(`text=/${yesterdayStr}/`)).toBeVisible();
    });

    test('✅ Maximum notes length (500 chars)', async ({ page }) => {
      await page.click('button:has-text("Add Change")');
      
      // Try to enter very long note
      const longNote = 'a'.repeat(501);
      await page.fill('textarea', longNote);
      
      // Should truncate or show error
      const textarea = page.locator('textarea');
      const value = await textarea.inputValue();
      expect(value.length).toBeLessThanOrEqual(500);
    });
  });

  test.describe('Date Filtering (Fixed)', () => {
    test('✅ Filter shows correct entries for selected date', async ({ page }) => {
      // Add diaper for today
      await page.click('button:has-text("💧"):has-text("Wet")');
      await page.waitForTimeout(500);
      
      // Set filter to today
      const today = new Date().toISOString().split('T')[0];
      await page.fill('input[type="date"]', today);
      
      // Entry should still be visible
      await expect(page.locator('text=/💧|pee/')).toBeVisible();
    });

    test('✅ Filter excludes entries from other dates', async ({ page }) => {
      // Add diaper for today
      await page.click('button:has-text("💧"):has-text("Wet")');
      await page.waitForTimeout(500);
      
      // Set filter to tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];
      
      await page.fill('input[type="date"]', tomorrowStr);
      
      // Should show no entries
      await expect(page.locator('text=/No diaper changes|No entries/')).toBeVisible();
    });

    test('✅ Clear filter shows all entries', async ({ page }) => {
      // Add diaper
      await page.click('button:has-text("💩"):has-text("Dirty")');
      
      // Apply filter
      const today = new Date().toISOString().split('T')[0];
      await page.fill('input[type="date"]', today);
      
      // Clear filter
      await page.click('button:has-text("Clear filter")');
      
      // Entry should be visible
      await expect(page.locator('text=/💩|poop/')).toBeVisible();
    });
  });

  test.describe('Known Issues Tests', () => {
    test('❗ ID generation without decimals', async ({ page }) => {
      // Add a diaper
      await page.click('button:has-text("💧"):has-text("Wet")');
      await page.waitForTimeout(500);
      
      // Check that checkbox works (previously failed with decimal IDs)
      const checkbox = page.locator('input[type="checkbox"]').first();
      if (await checkbox.isVisible()) {
        await checkbox.check();
        await expect(checkbox).toBeChecked();
      }
    });

    test('❗ Verify PATCH requests don\'t return 404', async ({ page }) => {
      // Add a diaper with checkbox
      await page.click('button:has-text("Add Change")');
      await page.click('button:has-text("💧 Wet")');
      await page.check('input[type="checkbox"]:near(:text("rash"))');
      await page.click('button:has-text("Save Change")');
      
      // No 404 errors should appear in console
      const errors: string[] = [];
      page.on('console', msg => {
        if (msg.type() === 'error' && msg.text().includes('404')) {
          errors.push(msg.text());
        }
      });
      
      await page.waitForTimeout(1000);
      expect(errors).toHaveLength(0);
    });
  });
});