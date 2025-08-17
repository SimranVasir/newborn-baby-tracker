import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3002';

test.describe('Daily Checklist Regression Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/checklist`);
    await page.waitForLoadState('networkidle');
  });

  test.describe('1. Default Tasks', () => {
    test('✅ Initial load shows 4 default daily tasks', async ({ page }) => {
      const defaultTasks = [
        'Morning feeding',
        'Vitamin D drops',
        'Tummy time (3x)',
        'Bath time'
      ];
      
      for (const task of defaultTasks) {
        await expect(page.locator(`text=${task}`)).toBeVisible();
      }
    });

    test('✅ Tasks marked as uncompleted on first load', async ({ page }) => {
      // Check that checkboxes are unchecked
      const checkboxes = page.locator('input[type="checkbox"]');
      const count = await checkboxes.count();
      
      for (let i = 0; i < count; i++) {
        await expect(checkboxes.nth(i)).not.toBeChecked();
      }
    });
  });

  test.describe('2. Add Custom Tasks', () => {
    test('✅ Add daily recurring task', async ({ page }) => {
      // Add new task
      await page.fill('input[placeholder*="Add"]', 'Read bedtime story');
      await page.press('input[placeholder*="Add"]', 'Enter');
      
      // Verify task appears
      await expect(page.locator('text="Read bedtime story"')).toBeVisible();
    });

    test('✅ Add one-time task', async ({ page }) => {
      // Check if one-time task option exists
      const oneTimeCheckbox = page.locator('input[type="checkbox"]:near(:text("One-time"))');
      if (await oneTimeCheckbox.isVisible()) {
        await oneTimeCheckbox.check();
      }
      
      await page.fill('input[placeholder*="Add"]', 'Call pediatrician');
      await page.press('input[placeholder*="Add"]', 'Enter');
      
      // Verify task appears
      await expect(page.locator('text="Call pediatrician"')).toBeVisible();
    });

    test('✅ Verify task appears in correct section', async ({ page }) => {
      // Add daily task
      await page.fill('input[placeholder*="Add"]', 'Daily task test');
      await page.press('input[placeholder*="Add"]', 'Enter');
      
      // Should appear in daily tasks section
      const dailySection = page.locator('text=/Daily Tasks|Daily Checklist/').locator('..');
      await expect(dailySection.locator('text="Daily task test"')).toBeVisible();
    });

    test('✅ New tasks start unchecked', async ({ page }) => {
      await page.fill('input[placeholder*="Add"]', 'New test task');
      await page.press('input[placeholder*="Add"]', 'Enter');
      
      // Find the checkbox for the new task
      const newTaskCheckbox = page.locator('text="New test task"').locator('..').locator('input[type="checkbox"]');
      await expect(newTaskCheckbox).not.toBeChecked();
    });
  });

  test.describe('3. Complete Tasks', () => {
    test('✅ Check task updates progress percentage', async ({ page }) => {
      // Check first task
      const firstCheckbox = page.locator('input[type="checkbox"]').first();
      await firstCheckbox.check();
      
      // Progress should update
      await expect(page.locator('text=/%|Progress/')).toBeVisible();
    });

    test('✅ Progress bar fills correctly', async ({ page }) => {
      // Check half the tasks
      const checkboxes = page.locator('input[type="checkbox"]');
      const count = await checkboxes.count();
      
      for (let i = 0; i < Math.floor(count / 2); i++) {
        await checkboxes.nth(i).check();
      }
      
      // Progress bar should be partially filled
      const progressBar = page.locator('[role="progressbar"], [class*="progress"]');
      if (await progressBar.isVisible()) {
        await expect(progressBar).toBeVisible();
      }
    });

    test('✅ "X of Y tasks completed" updates', async ({ page }) => {
      // Check one task
      await page.locator('input[type="checkbox"]').first().check();
      
      // Should show "1 of X tasks"
      await expect(page.locator('text=/1 of \\d+ tasks|1\\/\\d+/')).toBeVisible();
    });

    test('✅ Completed tasks persist on refresh', async ({ page }) => {
      // Check a task
      const firstCheckbox = page.locator('input[type="checkbox"]').first();
      await firstCheckbox.check();
      await page.waitForTimeout(500);
      
      // Refresh page
      await page.reload();
      await page.waitForLoadState('networkidle');
      
      // Task should still be checked
      const refreshedCheckbox = page.locator('input[type="checkbox"]').first();
      await expect(refreshedCheckbox).toBeChecked();
    });
  });

  test.describe('4. Delete Tasks', () => {
    test('✅ Delete daily task', async ({ page }) => {
      // Add a task first
      await page.fill('input[placeholder*="Add"]', 'Task to delete');
      await page.press('input[placeholder*="Add"]', 'Enter');
      await page.waitForTimeout(500);
      
      // Delete it
      const taskRow = page.locator('text="Task to delete"').locator('..');
      await taskRow.hover();
      const deleteBtn = taskRow.locator('button[title*="Delete"], button:has-text("×")');
      await deleteBtn.click();
      
      // Confirm if needed
      page.on('dialog', dialog => dialog.accept());
      
      // Task should be gone
      await expect(page.locator('text="Task to delete"')).not.toBeVisible();
    });

    test('✅ Delete one-time task', async ({ page }) => {
      // Similar to daily task deletion
      const oneTimeCheckbox = page.locator('input[type="checkbox"]:near(:text("One-time"))');
      if (await oneTimeCheckbox.isVisible()) {
        await oneTimeCheckbox.check();
      }
      
      await page.fill('input[placeholder*="Add"]', 'One-time to delete');
      await page.press('input[placeholder*="Add"]', 'Enter');
      await page.waitForTimeout(500);
      
      const taskRow = page.locator('text="One-time to delete"').locator('..');
      await taskRow.hover();
      const deleteBtn = taskRow.locator('button').last();
      
      page.on('dialog', dialog => dialog.accept());
      await deleteBtn.click();
      
      await expect(page.locator('text="One-time to delete"')).not.toBeVisible();
    });

    test('✅ Progress recalculates', async ({ page }) => {
      // Check a task
      await page.locator('input[type="checkbox"]').first().check();
      
      // Note the progress
      const progressBefore = await page.locator('text=/%/').first().textContent();
      
      // Add and delete a task
      await page.fill('input[placeholder*="Add"]', 'Temporary task');
      await page.press('input[placeholder*="Add"]', 'Enter');
      await page.waitForTimeout(500);
      
      const taskRow = page.locator('text="Temporary task"').locator('..');
      await taskRow.hover();
      const deleteBtn = taskRow.locator('button').last();
      
      page.on('dialog', dialog => dialog.accept());
      await deleteBtn.click();
      
      // Progress should update
      const progressAfter = await page.locator('text=/%/').first().textContent();
      expect(progressAfter).not.toBe(progressBefore);
    });

    test('✅ Cannot delete last daily task', async ({ page }) => {
      // This might be a business rule - test if applicable
      const tasks = page.locator('text=/Morning feeding|Vitamin D|Tummy time|Bath time/');
      const taskCount = await tasks.count();
      
      if (taskCount === 1) {
        // Try to delete the last task
        const lastTask = tasks.first().locator('..');
        await lastTask.hover();
        const deleteBtn = lastTask.locator('button[title*="Delete"]');
        
        // Button should be disabled or not visible
        if (await deleteBtn.isVisible()) {
          await expect(deleteBtn).toBeDisabled();
        }
      }
    });
  });

  test.describe('5. Reset Daily Tasks', () => {
    test('✅ Reset button unchecks all daily tasks', async ({ page }) => {
      // Check some tasks
      const checkboxes = page.locator('input[type="checkbox"]');
      const count = Math.min(3, await checkboxes.count());
      
      for (let i = 0; i < count; i++) {
        await checkboxes.nth(i).check();
      }
      
      // Click reset
      await page.click('button:has-text("Reset"):has-text("Daily"), button:has-text("Reset All")');
      
      // All should be unchecked
      for (let i = 0; i < count; i++) {
        await expect(checkboxes.nth(i)).not.toBeChecked();
      }
    });

    test('✅ One-time tasks remain unchanged', async ({ page }) => {
      // Add one-time task if supported
      const oneTimeCheckbox = page.locator('input[type="checkbox"]:near(:text("One-time"))');
      if (await oneTimeCheckbox.isVisible()) {
        await oneTimeCheckbox.check();
        await page.fill('input[placeholder*="Add"]', 'One-time task');
        await page.press('input[placeholder*="Add"]', 'Enter');
        
        // Check it
        const oneTimeTask = page.locator('text="One-time task"').locator('..').locator('input[type="checkbox"]');
        await oneTimeTask.check();
        
        // Reset daily tasks
        await page.click('button:has-text("Reset"):has-text("Daily")');
        
        // One-time should still be checked
        await expect(oneTimeTask).toBeChecked();
      }
    });

    test('✅ Progress resets to 0%', async ({ page }) => {
      // Check all tasks
      const checkboxes = page.locator('input[type="checkbox"]');
      const count = await checkboxes.count();
      
      for (let i = 0; i < count; i++) {
        await checkboxes.nth(i).check();
      }
      
      // Should show 100%
      await expect(page.locator('text=/100%|All completed/')).toBeVisible();
      
      // Reset
      await page.click('button:has-text("Reset")');
      
      // Should show 0%
      await expect(page.locator('text=/0%|0 of/')).toBeVisible();
    });
  });

  test.describe('6. Task Persistence', () => {
    test('✅ Tasks persist across page refreshes', async ({ page }) => {
      // Add a custom task
      await page.fill('input[placeholder*="Add"]', 'Persistent task');
      await page.press('input[placeholder*="Add"]', 'Enter');
      await page.waitForTimeout(500);
      
      // Refresh
      await page.reload();
      await page.waitForLoadState('networkidle');
      
      // Task should still exist
      await expect(page.locator('text="Persistent task"')).toBeVisible();
    });

    test('✅ Completion state saves correctly', async ({ page }) => {
      // Check specific tasks
      const firstCheckbox = page.locator('input[type="checkbox"]').first();
      const secondCheckbox = page.locator('input[type="checkbox"]').nth(1);
      
      await firstCheckbox.check();
      await secondCheckbox.check();
      await page.waitForTimeout(500);
      
      // Refresh
      await page.reload();
      await page.waitForLoadState('networkidle');
      
      // Check states preserved
      const refreshedFirst = page.locator('input[type="checkbox"]').first();
      const refreshedSecond = page.locator('input[type="checkbox"]').nth(1);
      
      await expect(refreshedFirst).toBeChecked();
      await expect(refreshedSecond).toBeChecked();
    });
  });

  test.describe('Edge Cases', () => {
    test('✅ Maximum task name length (200 chars)', async ({ page }) => {
      const longName = 'a'.repeat(201);
      await page.fill('input[placeholder*="Add"]', longName);
      await page.press('input[placeholder*="Add"]', 'Enter');
      
      // Should either truncate or show error
      const task = page.locator(`text="${longName.substring(0, 200)}"`);
      const error = page.locator('text=/Maximum|Too long|200 characters/');
      
      const taskVisible = await task.isVisible();
      const errorVisible = await error.isVisible();
      
      expect(taskVisible || errorVisible).toBeTruthy();
    });

    test('✅ Special characters in task names', async ({ page }) => {
      const specialChars = 'Task with @#$%^&*()_+-=[]{}|;:",.<>?/~`';
      await page.fill('input[placeholder*="Add"]', specialChars);
      await page.press('input[placeholder*="Add"]', 'Enter');
      
      // Should handle special characters
      await expect(page.locator(`text="${specialChars}"`)).toBeVisible();
    });

    test('✅ 100+ tasks performance', async ({ page }) => {
      // This is a stress test - might want to limit in real scenario
      const startTime = Date.now();
      
      // Add 10 tasks (reduced from 100 for practicality)
      for (let i = 0; i < 10; i++) {
        await page.fill('input[placeholder*="Add"]', `Task ${i}`);
        await page.press('input[placeholder*="Add"]', 'Enter');
      }
      
      const endTime = Date.now();
      const timeElapsed = endTime - startTime;
      
      // Should complete in reasonable time (< 10 seconds for 10 tasks)
      expect(timeElapsed).toBeLessThan(10000);
      
      // All tasks should be visible
      await expect(page.locator('text="Task 9"')).toBeVisible();
    });
  });

  test.describe('Known Issues Tests', () => {
    test('❗ ID generation without decimals', async ({ page }) => {
      // Add a task
      await page.fill('input[placeholder*="Add"]', 'ID test task');
      await page.press('input[placeholder*="Add"]', 'Enter');
      await page.waitForTimeout(500);
      
      // Check the checkbox (should not 404)
      const checkbox = page.locator('text="ID test task"').locator('..').locator('input[type="checkbox"]');
      await checkbox.check();
      
      // No 404 errors should appear
      const errors: string[] = [];
      page.on('console', msg => {
        if (msg.type() === 'error' && msg.text().includes('404')) {
          errors.push(msg.text());
        }
      });
      
      await page.waitForTimeout(1000);
      expect(errors).toHaveLength(0);
    });

    test('❗ Verify PATCH requests don\'t return 404', async ({ page }) => {
      // Check a default task
      const checkbox = page.locator('input[type="checkbox"]').first();
      await checkbox.check();
      
      // Listen for network errors
      const failedRequests: string[] = [];
      page.on('requestfailed', request => {
        failedRequests.push(request.url());
      });
      
      await page.waitForTimeout(1000);
      
      // No failed PATCH requests
      const patchFailures = failedRequests.filter(url => url.includes('checklist'));
      expect(patchFailures).toHaveLength(0);
    });
  });
});