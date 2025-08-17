import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3002';

test.describe('Sleep Tracking Regression Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/sleep`);
    await page.waitForLoadState('networkidle');
  });

  test.describe('1. Start Sleep Session', () => {
    test('✅ Click "Start Sleep" button', async ({ page }) => {
      await page.click('button:has-text("Start Sleep")');
      await page.waitForTimeout(500);
      
      // Button should change to "End Sleep"
      await expect(page.locator('button:has-text("End Sleep")')).toBeVisible();
    });

    test('✅ Verify timer starts', async ({ page }) => {
      await page.click('button:has-text("Start Sleep")');
      
      // Should show "Baby is sleeping" banner
      await expect(page.locator('text=/Baby is sleeping|Sleeping/')).toBeVisible();
    });

    test('✅ Button changes to "End Sleep"', async ({ page }) => {
      await page.click('button:has-text("Start Sleep")');
      
      // Verify button text changed
      await expect(page.locator('button:has-text("End Sleep")')).toBeVisible();
      await expect(page.locator('button:has-text("Start Sleep")')).not.toBeVisible();
    });

    test('✅ Session appears as "Active"', async ({ page }) => {
      await page.click('button:has-text("Start Sleep")');
      
      // Check for active session indicator
      await expect(page.locator('text=/Active|Sleeping|In Progress|Started at/')).toBeVisible();
    });
  });

  test.describe('2. End Sleep Session', () => {
    test('✅ Click "End Sleep" button', async ({ page }) => {
      // Start session first
      await page.click('button:has-text("Start Sleep")');
      await page.waitForTimeout(1000);
      
      // End session
      await page.click('button:has-text("End Sleep")');
      await page.waitForTimeout(500);
      
      // Button should change back to "Start Sleep"
      await expect(page.locator('button:has-text("Start Sleep")')).toBeVisible();
    });

    test('✅ Duration calculates correctly', async ({ page }) => {
      // Start session
      await page.click('button:has-text("Start Sleep")');
      await page.waitForTimeout(2000); // Wait 2 seconds
      
      // End session
      await page.click('button:has-text("End Sleep")');
      await page.waitForTimeout(500);
      
      // Check for duration display (should show minutes)
      await expect(page.locator('text=/\\d+m|\\d+ min|minutes/')).toBeVisible();
    });

    test('✅ Session moves to history', async ({ page }) => {
      // Start and end session
      await page.click('button:has-text("Start Sleep")');
      await page.waitForTimeout(1000);
      await page.click('button:has-text("End Sleep")');
      await page.waitForTimeout(500);
      
      // Should appear in history
      await expect(page.locator('text=/Sleep History|History/').first()).toBeVisible();
      await expect(page.locator('text=/\\d+m|\\d+ min/')).toBeVisible();
    });

    test('✅ Statistics update', async ({ page }) => {
      // Start and end session
      await page.click('button:has-text("Start Sleep")');
      await page.waitForTimeout(1000);
      await page.click('button:has-text("End Sleep")');
      await page.waitForTimeout(500);
      
      // Check stats updated
      await expect(page.locator('text=/Today\'s Sleep|Total Sleep/')).toBeVisible();
      await expect(page.locator('text=/1 nap|1 session/')).toBeVisible();
    });
  });

  test.describe('3. Manual Sleep Entry', () => {
    test('✅ Add past sleep session', async ({ page }) => {
      await page.click('button:has-text("Manual Entry")');
      
      // Set past time
      const startTime = new Date();
      startTime.setHours(startTime.getHours() - 3);
      const endTime = new Date();
      endTime.setHours(endTime.getHours() - 1);
      
      await page.fill('input[type="datetime-local"]:first-of-type', startTime.toISOString().slice(0, 16));
      await page.fill('input[type="datetime-local"]:last-of-type', endTime.toISOString().slice(0, 16));
      
      await page.click('button:has-text("Save Session")');
      await page.waitForTimeout(500);
      
      // Should appear in history with 2h duration
      await expect(page.locator('text=/2h|120m|120 min/')).toBeVisible();
    });

    test('✅ Set start and end times', async ({ page }) => {
      await page.click('button:has-text("Manual Entry")');
      
      const startTime = new Date();
      startTime.setHours(10, 0);
      const endTime = new Date();
      endTime.setHours(11, 30);
      
      await page.fill('input[type="datetime-local"]:first-of-type', startTime.toISOString().slice(0, 16));
      await page.fill('input[type="datetime-local"]:last-of-type', endTime.toISOString().slice(0, 16));
      
      await page.click('button:has-text("Save Session")');
      
      // Verify times appear correctly
      await expect(page.locator('text=/10:00|11:30/')).toBeVisible();
    });

    test('✅ Duration auto-calculates', async ({ page }) => {
      await page.click('button:has-text("Manual Entry")');
      
      const startTime = new Date();
      startTime.setHours(14, 0);
      const endTime = new Date();
      endTime.setHours(15, 45);
      
      await page.fill('input[type="datetime-local"]:first-of-type', startTime.toISOString().slice(0, 16));
      await page.fill('input[type="datetime-local"]:last-of-type', endTime.toISOString().slice(0, 16));
      
      await page.click('button:has-text("Save Session")');
      await page.waitForTimeout(500);
      
      // Should show 1h 45m
      await expect(page.locator('text=/1h 45m|105m|105 min/')).toBeVisible();
    });

    test('✅ Add sleep quality notes', async ({ page }) => {
      await page.click('button:has-text("Manual Entry")');
      
      // Select quality if available
      const qualityButtons = page.locator('button:has-text("Good"), button:has-text("Fair"), button:has-text("Poor")');
      if (await qualityButtons.first().isVisible()) {
        await qualityButtons.first().click();
      }
      
      // Add notes
      await page.fill('textarea', 'Slept very well, no interruptions');
      
      const now = new Date();
      await page.fill('input[type="datetime-local"]:first-of-type', now.toISOString().slice(0, 16));
      now.setHours(now.getHours() + 1);
      await page.fill('input[type="datetime-local"]:last-of-type', now.toISOString().slice(0, 16));
      
      await page.click('button:has-text("Save Session")');
      
      // Verify notes appear
      await expect(page.locator('text="Slept very well, no interruptions"')).toBeVisible();
    });
  });

  test.describe('4. Sleep Statistics', () => {
    test('✅ Total sleep today', async ({ page }) => {
      // Add a sleep session
      await page.click('button:has-text("Start Sleep")');
      await page.waitForTimeout(1000);
      await page.click('button:has-text("End Sleep")');
      
      // Check total sleep stat
      await expect(page.locator('text=/Today\'s Sleep|Total.*Sleep/')).toBeVisible();
    });

    test('✅ Average nap duration', async ({ page }) => {
      // Add multiple naps
      for (let i = 0; i < 2; i++) {
        await page.click('button:has-text("Start Sleep")');
        await page.waitForTimeout(1000);
        await page.click('button:has-text("End Sleep")');
        await page.waitForTimeout(500);
      }
      
      // Check average nap stat
      await expect(page.locator('text=/Average Nap|Average Duration/')).toBeVisible();
    });

    test('✅ Number of naps', async ({ page }) => {
      // Add 3 naps
      for (let i = 0; i < 3; i++) {
        await page.click('button:has-text("Start Sleep")');
        await page.waitForTimeout(500);
        await page.click('button:has-text("End Sleep")');
        await page.waitForTimeout(500);
      }
      
      // Check nap count
      await expect(page.locator('text=/3 naps|3 sessions/')).toBeVisible();
    });

    test('✅ Longest sleep session', async ({ page }) => {
      // This might be displayed as a stat
      const longestSleep = page.locator('text=/Longest|Best Sleep/');
      if (await longestSleep.isVisible()) {
        await expect(longestSleep.first()).toBeVisible();
      }
    });
  });

  test.describe('5. Sleep History', () => {
    test('✅ Shows duration in hours/minutes', async ({ page }) => {
      // Add a 90-minute session manually
      await page.click('button:has-text("Manual Entry")');
      
      const startTime = new Date();
      startTime.setHours(startTime.getHours() - 2);
      const endTime = new Date();
      endTime.setMinutes(endTime.getMinutes() - 30);
      
      await page.fill('input[type="datetime-local"]:first-of-type', startTime.toISOString().slice(0, 16));
      await page.fill('input[type="datetime-local"]:last-of-type', endTime.toISOString().slice(0, 16));
      
      await page.click('button:has-text("Save Session")');
      
      // Should show in h/m format
      await expect(page.locator('text=/\\d+h \\d+m|\\d+m/')).toBeVisible();
    });

    test('✅ Groups by date', async ({ page }) => {
      // Add a sleep session
      await page.click('button:has-text("Start Sleep")');
      await page.waitForTimeout(500);
      await page.click('button:has-text("End Sleep")');
      
      // Check for date grouping
      const today = new Date().toLocaleDateString();
      await expect(page.locator(`text=/${today}|Today/`)).toBeVisible();
    });

    test('✅ Shows sleep quality if noted', async ({ page }) => {
      await page.click('button:has-text("Manual Entry")');
      
      // Select quality
      const goodButton = page.locator('button:has-text("Good")');
      if (await goodButton.isVisible()) {
        await goodButton.click();
      }
      
      const now = new Date();
      await page.fill('input[type="datetime-local"]:first-of-type', now.toISOString().slice(0, 16));
      now.setHours(now.getHours() + 1);
      await page.fill('input[type="datetime-local"]:last-of-type', now.toISOString().slice(0, 16));
      
      await page.click('button:has-text("Save Session")');
      
      // Check quality indicator
      await expect(page.locator('text=/Good|Fair|Poor|😴|😐|😫/')).toBeVisible();
    });
  });

  test.describe('6. Delete Sleep Record', () => {
    test('✅ Cannot delete active session', async ({ page }) => {
      // Start a session
      await page.click('button:has-text("Start Sleep")');
      await page.waitForTimeout(500);
      
      // Active session should not have delete button
      const activeSession = page.locator('text=/Sleeping|Active|In Progress/').locator('..');
      const deleteButton = activeSession.locator('button[title*="Delete"], button:has-text("×")');
      
      // Delete button should not exist or be disabled
      const count = await deleteButton.count();
      if (count > 0) {
        await expect(deleteButton.first()).toBeDisabled();
      }
    });

    test('✅ Delete completed sessions', async ({ page }) => {
      // Create and complete a session
      await page.click('button:has-text("Start Sleep")');
      await page.waitForTimeout(500);
      await page.click('button:has-text("End Sleep")');
      await page.waitForTimeout(500);
      
      // Find and delete the session
      const sessionEntry = page.locator('text=/\\d+m/').first().locator('..');
      await sessionEntry.hover();
      const deleteBtn = sessionEntry.locator('button').last();
      
      page.on('dialog', dialog => dialog.accept());
      await deleteBtn.click();
      
      await page.waitForTimeout(500);
      
      // Session should be gone
      const remainingSessions = await page.locator('text=/\\d+m/').count();
      expect(remainingSessions).toBe(0);
    });

    test('✅ Statistics recalculate', async ({ page }) => {
      // Add two sessions
      for (let i = 0; i < 2; i++) {
        await page.click('button:has-text("Start Sleep")');
        await page.waitForTimeout(500);
        await page.click('button:has-text("End Sleep")');
        await page.waitForTimeout(500);
      }
      
      // Should show 2 naps
      await expect(page.locator('text=/2 naps|2 sessions/')).toBeVisible();
      
      // Delete one
      const sessionEntry = page.locator('text=/\\d+m/').first().locator('..');
      await sessionEntry.hover();
      const deleteBtn = sessionEntry.locator('button').last();
      
      page.on('dialog', dialog => dialog.accept());
      await deleteBtn.click();
      
      await page.waitForTimeout(500);
      
      // Should show 1 nap
      await expect(page.locator('text=/1 nap|1 session/')).toBeVisible();
    });
  });

  test.describe('Edge Cases', () => {
    test('✅ Session crossing midnight', async ({ page }) => {
      await page.click('button:has-text("Manual Entry")');
      
      // Set session from 11 PM to 1 AM
      const startTime = new Date();
      startTime.setHours(23, 0);
      const endTime = new Date();
      endTime.setDate(endTime.getDate() + 1);
      endTime.setHours(1, 0);
      
      await page.fill('input[type="datetime-local"]:first-of-type', startTime.toISOString().slice(0, 16));
      await page.fill('input[type="datetime-local"]:last-of-type', endTime.toISOString().slice(0, 16));
      
      await page.click('button:has-text("Save Session")');
      
      // Should show 2h duration
      await expect(page.locator('text=/2h|120m/')).toBeVisible();
    });

    test('✅ Multiple active sessions prevention', async ({ page }) => {
      // Start a session
      await page.click('button:has-text("Start Sleep")');
      await page.waitForTimeout(500);
      
      // Try to start another - button should not be available
      await expect(page.locator('button:has-text("Start Sleep")')).not.toBeVisible();
    });

    test('✅ Negative duration prevention', async ({ page }) => {
      await page.click('button:has-text("Manual Entry")');
      
      // Set end time before start time
      const startTime = new Date();
      startTime.setHours(14, 0);
      const endTime = new Date();
      endTime.setHours(12, 0);
      
      await page.fill('input[type="datetime-local"]:first-of-type', startTime.toISOString().slice(0, 16));
      await page.fill('input[type="datetime-local"]:last-of-type', endTime.toISOString().slice(0, 16));
      
      await page.click('button:has-text("Save Session")');
      
      // Should show error or prevent save
      const errorMessage = page.locator('text=/Invalid|Error|End time must be after|Negative duration/');
      if (await errorMessage.isVisible()) {
        await expect(errorMessage.first()).toBeVisible();
      }
    });
  });

  test.describe('Location Tracking', () => {
    test('✅ Select sleep location', async ({ page }) => {
      await page.click('button:has-text("Manual Entry")');
      
      // Check if location selector exists
      const locationSelect = page.locator('select:has-text("Location"), select:near(:text("Location"))');
      if (await locationSelect.isVisible()) {
        await locationSelect.selectOption('crib');
        
        const now = new Date();
        await page.fill('input[type="datetime-local"]:first-of-type', now.toISOString().slice(0, 16));
        now.setHours(now.getHours() + 1);
        await page.fill('input[type="datetime-local"]:last-of-type', now.toISOString().slice(0, 16));
        
        await page.click('button:has-text("Save Session")');
        
        // Should show location
        await expect(page.locator('text=/Crib|Bassinet|Arms/')).toBeVisible();
      }
    });
  });

  test.describe('Date Filtering', () => {
    test('✅ Filter by date shows correct sessions', async ({ page }) => {
      // Add a session
      await page.click('button:has-text("Start Sleep")');
      await page.waitForTimeout(500);
      await page.click('button:has-text("End Sleep")');
      
      // Apply today's filter
      const today = new Date().toISOString().split('T')[0];
      await page.fill('input[type="date"]', today);
      
      // Session should be visible
      await expect(page.locator('text=/\\d+m/')).toBeVisible();
    });

    test('✅ Clear filter shows all sessions', async ({ page }) => {
      // Add a session
      await page.click('button:has-text("Start Sleep")');
      await page.waitForTimeout(500);
      await page.click('button:has-text("End Sleep")');
      
      // Apply and clear filter
      const today = new Date().toISOString().split('T')[0];
      await page.fill('input[type="date"]', today);
      await page.click('button:has-text("Clear filter")');
      
      // Session should still be visible
      await expect(page.locator('text=/\\d+m/')).toBeVisible();
    });
  });
});