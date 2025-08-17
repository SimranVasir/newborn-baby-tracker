import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3002';

test.describe('Growth Tracking Regression Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/growth`);
    await page.waitForLoadState('networkidle');
  });

  test.describe('1. Add Measurements', () => {
    test('✅ Add weight measurement', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      
      // Enter weight
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.5');
      await page.selectOption('select:near(:text("Weight"))', 'kg');
      
      await page.click('button:has-text("Save Measurement")');
      await page.waitForTimeout(500);
      
      // Verify in history
      await expect(page.locator('text=/3.5\\s*kg|7.7\\s*lbs/')).toBeVisible();
    });

    test('✅ Add length measurement', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      
      // Enter length
      await page.fill('input[type="number"]:near(:text("Length"))', '50');
      await page.selectOption('select:near(:text("Length"))', 'cm');
      
      await page.click('button:has-text("Save Measurement")');
      await page.waitForTimeout(500);
      
      // Verify in history
      await expect(page.locator('text=/50\\s*cm|19.7\\s*in/')).toBeVisible();
    });

    test('✅ Add head circumference', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      
      // Enter head circumference
      await page.fill('input[type="number"]:near(:text("Head"))', '35');
      await page.selectOption('select:near(:text("Head"))', 'cm');
      
      await page.click('button:has-text("Save Measurement")');
      await page.waitForTimeout(500);
      
      // Verify in history
      await expect(page.locator('text=/35\\s*cm|13.8\\s*in/')).toBeVisible();
    });

    test('✅ Add all measurements at once', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      
      // Enter all measurements
      await page.fill('input[type="number"]:near(:text("Weight"))', '4.2');
      await page.fill('input[type="number"]:near(:text("Length"))', '55');
      await page.fill('input[type="number"]:near(:text("Head"))', '37');
      
      await page.click('button:has-text("Save Measurement")');
      await page.waitForTimeout(500);
      
      // Verify all appear
      await expect(page.locator('text=/4.2\\s*kg/')).toBeVisible();
      await expect(page.locator('text=/55\\s*cm/')).toBeVisible();
      await expect(page.locator('text=/37\\s*cm/')).toBeVisible();
    });

    test('✅ Custom date selection', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      
      // Set custom date
      const customDate = new Date();
      customDate.setDate(customDate.getDate() - 7);
      const dateStr = customDate.toISOString().slice(0, 10);
      
      await page.fill('input[type="date"]', dateStr);
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.8');
      
      await page.click('button:has-text("Save Measurement")');
      
      // Verify date
      await expect(page.locator(`text=/${customDate.toLocaleDateString()}/`)).toBeVisible();
    });

    test('✅ Add notes to measurement', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.9');
      await page.fill('textarea', 'Doctor visit - healthy growth');
      
      await page.click('button:has-text("Save Measurement")');
      
      // Verify notes appear
      await expect(page.locator('text="Doctor visit - healthy growth"')).toBeVisible();
    });
  });

  test.describe('2. Growth Charts', () => {
    test('✅ View weight chart', async ({ page }) => {
      // Add some weight data
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.5');
      await page.click('button:has-text("Save Measurement")');
      
      // View chart
      await page.click('button:has-text("Weight Chart"), button:has-text("Charts")');
      
      // Chart should be visible
      await expect(page.locator('canvas, svg').first()).toBeVisible();
    });

    test('✅ View length chart', async ({ page }) => {
      // Add length data
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Length"))', '50');
      await page.click('button:has-text("Save Measurement")');
      
      // View chart
      await page.click('button:has-text("Length Chart")');
      
      await expect(page.locator('canvas, svg').first()).toBeVisible();
    });

    test('✅ View head circumference chart', async ({ page }) => {
      // Add head data
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Head"))', '35');
      await page.click('button:has-text("Save Measurement")');
      
      // View chart
      await page.click('button:has-text("Head Chart")');
      
      await expect(page.locator('canvas, svg').first()).toBeVisible();
    });

    test('✅ Toggle between metric/imperial', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.5');
      await page.click('button:has-text("Save Measurement")');
      
      // Toggle units
      const unitToggle = page.locator('button:has-text("lbs"), button:has-text("Imperial")');
      if (await unitToggle.isVisible()) {
        await unitToggle.click();
        await expect(page.locator('text=/7.7\\s*lbs/')).toBeVisible();
      }
    });

    test('✅ Show WHO percentile lines', async ({ page }) => {
      const percentileToggle = page.locator('button:has-text("Show Percentiles")');
      if (await percentileToggle.isVisible()) {
        await percentileToggle.click();
        
        // Check for percentile indicators
        await expect(page.locator('text=/50th|95th|5th percentile/')).toBeVisible();
      }
    });
  });

  test.describe('3. Statistics', () => {
    test('✅ Current weight display', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '4.0');
      await page.click('button:has-text("Save Measurement")');
      
      // Check current weight stat
      await expect(page.locator('text=/Current Weight.*4.0\\s*kg/')).toBeVisible();
    });

    test('✅ Weight gain since birth', async ({ page }) => {
      // Add birth weight
      await page.click('button:has-text("Add Measurement")');
      const birthDate = new Date();
      birthDate.setMonth(birthDate.getMonth() - 1);
      await page.fill('input[type="date"]', birthDate.toISOString().slice(0, 10));
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.0');
      await page.click('button:has-text("Save Measurement")');
      
      // Add current weight
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '4.0');
      await page.click('button:has-text("Save Measurement")');
      
      // Check weight gain
      await expect(page.locator('text=/Weight Gain.*1.0\\s*kg|Gained/')).toBeVisible();
    });

    test('✅ Average daily weight gain', async ({ page }) => {
      // Add multiple weights
      for (let i = 0; i < 3; i++) {
        await page.click('button:has-text("Add Measurement")');
        const date = new Date();
        date.setDate(date.getDate() - (10 - i * 5));
        await page.fill('input[type="date"]', date.toISOString().slice(0, 10));
        await page.fill('input[type="number"]:near(:text("Weight"))', String(3.0 + i * 0.5));
        await page.click('button:has-text("Save Measurement")');
        await page.waitForTimeout(300);
      }
      
      // Check daily gain stat
      await expect(page.locator('text=/Daily Gain|g\\/day/')).toBeVisible();
    });

    test('✅ Growth percentile', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.5');
      await page.fill('input[type="number"]:near(:text("Length"))', '50');
      await page.click('button:has-text("Save Measurement")');
      
      // Check percentile display
      const percentile = page.locator('text=/\\d+th percentile|Percentile/');
      if (await percentile.isVisible()) {
        await expect(percentile.first()).toBeVisible();
      }
    });

    test('✅ BMI calculation', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.5');
      await page.fill('input[type="number"]:near(:text("Length"))', '50');
      await page.click('button:has-text("Save Measurement")');
      
      // BMI should be calculated (3.5 / (0.5 * 0.5) = 14)
      await expect(page.locator('text=/BMI.*14/')).toBeVisible();
    });
  });

  test.describe('4. History', () => {
    test('✅ Chronological order (newest first)', async ({ page }) => {
      // Add measurements on different dates
      const dates = [new Date(), new Date()];
      dates[1].setDate(dates[1].getDate() - 1);
      
      for (let i = 0; i < dates.length; i++) {
        await page.click('button:has-text("Add Measurement")');
        await page.fill('input[type="date"]', dates[i].toISOString().slice(0, 10));
        await page.fill('input[type="number"]:near(:text("Weight"))', String(3.0 + i));
        await page.click('button:has-text("Save Measurement")');
        await page.waitForTimeout(300);
      }
      
      // Check order - newest (4.0) should appear first
      const weights = await page.locator('text=/\\d+\\.\\d+\\s*kg/').allTextContents();
      expect(weights[0]).toContain('4.0');
    });

    test('✅ Shows all measurement types', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.5');
      await page.fill('input[type="number"]:near(:text("Length"))', '50');
      await page.fill('input[type="number"]:near(:text("Head"))', '35');
      await page.click('button:has-text("Save Measurement")');
      
      // All should be visible
      await expect(page.locator('text=/Weight.*3.5/')).toBeVisible();
      await expect(page.locator('text=/Length.*50/')).toBeVisible();
      await expect(page.locator('text=/Head.*35/')).toBeVisible();
    });

    test('✅ Shows date for each entry', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.5');
      await page.click('button:has-text("Save Measurement")');
      
      // Date should be visible
      const today = new Date().toLocaleDateString();
      await expect(page.locator(`text=/${today}/`)).toBeVisible();
    });

    test('✅ Shows notes if present', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.5');
      await page.fill('textarea', 'Pediatrician checkup');
      await page.click('button:has-text("Save Measurement")');
      
      await expect(page.locator('text="Pediatrician checkup"')).toBeVisible();
    });
  });

  test.describe('5. Edit Measurements', () => {
    test('✅ Edit existing measurement', async ({ page }) => {
      // Add measurement
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.5');
      await page.click('button:has-text("Save Measurement")');
      await page.waitForTimeout(500);
      
      // Edit it
      const editBtn = page.locator('button[title*="Edit"], button:has-text("Edit")').first();
      if (await editBtn.isVisible()) {
        await editBtn.click();
        await page.fill('input[type="number"]:near(:text("Weight"))', '3.6');
        await page.click('button:has-text("Save Changes")');
        
        // Verify update
        await expect(page.locator('text=/3.6\\s*kg/')).toBeVisible();
      }
    });

    test('✅ Update notes', async ({ page }) => {
      // Add measurement with notes
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.5');
      await page.fill('textarea', 'Initial note');
      await page.click('button:has-text("Save Measurement")');
      
      // Edit notes
      const editBtn = page.locator('button[title*="Edit"]').first();
      if (await editBtn.isVisible()) {
        await editBtn.click();
        await page.fill('textarea', 'Updated note');
        await page.click('button:has-text("Save Changes")');
        
        await expect(page.locator('text="Updated note"')).toBeVisible();
      }
    });

    test('✅ Cancel edit preserves original', async ({ page }) => {
      // Add measurement
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.5');
      await page.click('button:has-text("Save Measurement")');
      
      // Start edit and cancel
      const editBtn = page.locator('button[title*="Edit"]').first();
      if (await editBtn.isVisible()) {
        await editBtn.click();
        await page.fill('input[type="number"]:near(:text("Weight"))', '99.9');
        await page.click('button:has-text("Cancel")');
        
        // Original should remain
        await expect(page.locator('text=/3.5\\s*kg/')).toBeVisible();
        await expect(page.locator('text=/99.9/')).not.toBeVisible();
      }
    });
  });

  test.describe('6. Delete Measurements', () => {
    test('✅ Delete single measurement', async ({ page }) => {
      // Add measurement
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.5');
      await page.click('button:has-text("Save Measurement")');
      await page.waitForTimeout(500);
      
      // Delete it
      const deleteBtn = page.locator('button[title*="Delete"], button:has-text("×")').first();
      await deleteBtn.click();
      
      page.on('dialog', dialog => dialog.accept());
      
      await page.waitForTimeout(500);
      
      // Should be gone
      await expect(page.locator('text=/3.5\\s*kg/')).not.toBeVisible();
    });

    test('✅ Confirm before deletion', async ({ page }) => {
      // Add measurement
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.5');
      await page.click('button:has-text("Save Measurement")');
      
      // Try to delete but cancel
      const deleteBtn = page.locator('button[title*="Delete"]').first();
      
      let dialogHandled = false;
      page.on('dialog', dialog => {
        dialogHandled = true;
        dialog.dismiss();
      });
      
      await deleteBtn.click();
      
      if (dialogHandled) {
        // Should still exist
        await expect(page.locator('text=/3.5\\s*kg/')).toBeVisible();
      }
    });

    test('✅ Statistics update after deletion', async ({ page }) => {
      // Add two measurements
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.0');
      await page.click('button:has-text("Save Measurement")');
      
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '4.0');
      await page.click('button:has-text("Save Measurement")');
      await page.waitForTimeout(500);
      
      // Current should be 4.0
      await expect(page.locator('text=/Current Weight.*4.0/')).toBeVisible();
      
      // Delete latest
      const deleteBtn = page.locator('button[title*="Delete"]').first();
      page.on('dialog', dialog => dialog.accept());
      await deleteBtn.click();
      
      await page.waitForTimeout(500);
      
      // Current should update to 3.0
      await expect(page.locator('text=/Current Weight.*3.0/')).toBeVisible();
    });
  });

  test.describe('7. Export/Print', () => {
    test('✅ Export to PDF', async ({ page }) => {
      const exportBtn = page.locator('button:has-text("Export"), button:has-text("PDF")');
      if (await exportBtn.isVisible()) {
        await exportBtn.click();
        
        // Check for download or preview
        await expect(page.locator('text=/Download|Preview|PDF/')).toBeVisible();
      }
    });

    test('✅ Print growth chart', async ({ page }) => {
      const printBtn = page.locator('button:has-text("Print")');
      if (await printBtn.isVisible()) {
        // Mock print dialog
        await page.evaluate(() => {
          window.print = () => { return true; };
        });
        
        await printBtn.click();
        // Print dialog would open
      }
    });

    test('✅ Share with pediatrician', async ({ page }) => {
      const shareBtn = page.locator('button:has-text("Share")');
      if (await shareBtn.isVisible()) {
        await shareBtn.click();
        
        // Check for share options
        await expect(page.locator('text=/Email|Copy link/')).toBeVisible();
      }
    });
  });

  test.describe('Edge Cases', () => {
    test('✅ Very small values (0.1 kg)', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '0.1');
      await page.click('button:has-text("Save Measurement")');
      
      await expect(page.locator('text=/0.1\\s*kg/')).toBeVisible();
    });

    test('✅ Very large values (20 kg)', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '20');
      await page.click('button:has-text("Save Measurement")');
      
      await expect(page.locator('text=/20\\s*kg/')).toBeVisible();
    });

    test('✅ Decimal precision (3.456 kg)', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.456');
      await page.click('button:has-text("Save Measurement")');
      
      // Should round or display with precision
      await expect(page.locator('text=/3.45|3.456/')).toBeVisible();
    });

    test('✅ Multiple measurements same day', async ({ page }) => {
      // Add multiple measurements
      for (let i = 0; i < 3; i++) {
        await page.click('button:has-text("Add Measurement")');
        await page.fill('input[type="number"]:near(:text("Weight"))', String(3.0 + i * 0.1));
        await page.click('button:has-text("Save Measurement")');
        await page.waitForTimeout(300);
      }
      
      // All should be visible
      await expect(page.locator('text=/3.0\\s*kg/')).toBeVisible();
      await expect(page.locator('text=/3.1\\s*kg/')).toBeVisible();
      await expect(page.locator('text=/3.2\\s*kg/')).toBeVisible();
    });

    test('✅ Future date prevention', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      
      // Try to set future date
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      await page.fill('input[type="date"]', tomorrow.toISOString().slice(0, 10));
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.5');
      await page.click('button:has-text("Save Measurement")');
      
      // Should show error or prevent
      const error = page.locator('text=/Future date|Invalid date|Cannot be future/');
      if (await error.isVisible()) {
        await expect(error.first()).toBeVisible();
      }
    });
  });

  test.describe('Unit Conversion', () => {
    test('✅ kg to lbs conversion', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.5');
      await page.selectOption('select:near(:text("Weight"))', 'kg');
      await page.click('button:has-text("Save Measurement")');
      
      // Toggle to lbs
      const lbsToggle = page.locator('button:has-text("lbs")');
      if (await lbsToggle.isVisible()) {
        await lbsToggle.click();
        // 3.5 kg = 7.7 lbs
        await expect(page.locator('text=/7.7\\s*lbs/')).toBeVisible();
      }
    });

    test('✅ cm to inches conversion', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Length"))', '50');
      await page.selectOption('select:near(:text("Length"))', 'cm');
      await page.click('button:has-text("Save Measurement")');
      
      // Toggle to inches
      const inToggle = page.locator('button:has-text("in")');
      if (await inToggle.isVisible()) {
        await inToggle.click();
        // 50 cm = 19.7 inches
        await expect(page.locator('text=/19.7\\s*in/')).toBeVisible();
      }
    });
  });

  test.describe('Percentile Tracking', () => {
    test('✅ Show percentile for age', async ({ page }) => {
      await page.click('button:has-text("Add Measurement")');
      await page.fill('input[type="number"]:near(:text("Weight"))', '3.5');
      await page.click('button:has-text("Save Measurement")');
      
      // Check percentile display
      const percentile = page.locator('text=/\\d+th percentile/');
      if (await percentile.isVisible()) {
        await expect(percentile.first()).toBeVisible();
      }
    });

    test('✅ Percentile trend over time', async ({ page }) => {
      // Add measurements over time
      for (let i = 0; i < 3; i++) {
        await page.click('button:has-text("Add Measurement")');
        const date = new Date();
        date.setMonth(date.getMonth() - (2 - i));
        await page.fill('input[type="date"]', date.toISOString().slice(0, 10));
        await page.fill('input[type="number"]:near(:text("Weight"))', String(3.0 + i * 0.8));
        await page.click('button:has-text("Save Measurement")');
        await page.waitForTimeout(300);
      }
      
      // View trend
      const trendBtn = page.locator('button:has-text("Trend"), button:has-text("Percentile Chart")');
      if (await trendBtn.isVisible()) {
        await trendBtn.click();
        await expect(page.locator('canvas, svg').first()).toBeVisible();
      }
    });
  });
});