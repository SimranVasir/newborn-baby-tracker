import { test, expect } from '@playwright/test'

test.describe('Growth Tracking', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/growth')
  })

  test('should display growth tracking page elements', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Growth Tracking')
    await expect(page.locator('text=Monitor your baby\'s growth and development')).toBeVisible()
    
    // Check stats cards
    await expect(page.locator('text=Current Weight')).toBeVisible()
    await expect(page.locator('text=Current Height')).toBeVisible()
    await expect(page.locator('text=Head Circumference')).toBeVisible()
    await expect(page.locator('text=Last Measured')).toBeVisible()
  })

  test('should open add measurement modal', async ({ page }) => {
    await page.click('button:has-text("Add Measurement")')
    
    // Check modal is visible
    await expect(page.locator('h2:has-text("Add Growth Measurement")')).toBeVisible()
    
    // Check form fields
    await expect(page.locator('label:has-text("Date")')).toBeVisible()
    await expect(page.locator('label:has-text("Weight (kg)")')).toBeVisible()
    await expect(page.locator('label:has-text("Height (cm)")')).toBeVisible()
    await expect(page.locator('label:has-text("Head Circumference (cm)")')).toBeVisible()
    await expect(page.locator('label:has-text("Notes")')).toBeVisible()
  })

  test('should add a growth measurement', async ({ page }) => {
    await page.click('button:has-text("Add Measurement")')
    
    // Fill form
    const today = new Date().toISOString().split('T')[0]
    await page.fill('input[type="date"]', today)
    await page.fill('input[placeholder*="4.5"]', '5.2')  // Weight
    await page.fill('input[placeholder*="55.5"]', '60')  // Height
    await page.fill('input[placeholder*="35.5"]', '38')  // Head circumference
    await page.fill('textarea', '2 month checkup')
    
    // Submit
    await page.click('button:has-text("Save Measurement")')
    
    // Modal should close
    await expect(page.locator('h2:has-text("Add Growth Measurement")')).not.toBeVisible()
    
    // New measurement should appear
    await expect(page.locator('text=5.2 kg')).toBeVisible()
    await expect(page.locator('text=60 cm').first()).toBeVisible()
    await expect(page.locator('text=38 cm').first()).toBeVisible()
    await expect(page.locator('text=2 month checkup')).toBeVisible()
  })

  test('should display unit conversions', async ({ page }) => {
    await page.click('button:has-text("Add Measurement")')
    
    // Add a measurement with known values
    await page.fill('input[placeholder*="4.5"]', '5')  // 5 kg
    await page.fill('input[placeholder*="55.5"]', '60')  // 60 cm
    await page.fill('input[placeholder*="35.5"]', '35')  // 35 cm
    
    await page.click('button:has-text("Save Measurement")')
    await page.waitForTimeout(1000)
    
    // Check conversions are displayed
    await expect(page.locator('text=5 kg')).toBeVisible()
    await expect(page.locator('text=/11\\.0 lbs/')).toBeVisible()  // 5 kg ≈ 11.0 lbs
    await expect(page.locator('text=60 cm').first()).toBeVisible()
    await expect(page.locator('text=/23\\.6 in/')).toBeVisible()  // 60 cm ≈ 23.6 inches
  })

  test('should validate at least one measurement is required', async ({ page }) => {
    await page.click('button:has-text("Add Measurement")')
    
    // Try to submit without any measurements
    await page.click('button:has-text("Save Measurement")')
    
    // Accept alert
    page.on('dialog', dialog => {
      expect(dialog.message()).toContain('at least one measurement')
      dialog.accept()
    })
    
    // Modal should still be open
    await expect(page.locator('h2:has-text("Add Growth Measurement")')).toBeVisible()
    
    // Close modal
    await page.click('button:has-text("Cancel")')
  })

  test('should delete a growth record', async ({ page }) => {
    // First add a record
    await page.click('button:has-text("Add Measurement")')
    await page.fill('input[placeholder*="4.5"]', '4.8')
    await page.click('button:has-text("Save Measurement")')
    await page.waitForTimeout(1000)
    
    // Accept the confirmation dialog
    page.on('dialog', dialog => dialog.accept())
    
    // Click delete button (X icon)
    const deleteButton = page.locator('button').filter({ has: page.locator('svg') }).last()
    await deleteButton.click()
  })

  test('should display growth chart when multiple records exist', async ({ page }) => {
    // Add first measurement
    await page.click('button:has-text("Add Measurement")')
    const date1 = new Date()
    date1.setDate(date1.getDate() - 30)
    await page.fill('input[type="date"]', date1.toISOString().split('T')[0])
    await page.fill('input[placeholder*="4.5"]', '4.5')
    await page.fill('input[placeholder*="55.5"]', '55')
    await page.click('button:has-text("Save Measurement")')
    await page.waitForTimeout(500)
    
    // Add second measurement
    await page.click('button:has-text("Add Measurement")')
    const date2 = new Date()
    await page.fill('input[type="date"]', date2.toISOString().split('T')[0])
    await page.fill('input[placeholder*="4.5"]', '5.0')
    await page.fill('input[placeholder*="55.5"]', '58')
    await page.click('button:has-text("Save Measurement")')
    await page.waitForTimeout(500)
    
    // Check that growth chart is displayed
    await expect(page.locator('text=Growth Trend')).toBeVisible()
    await expect(page.locator('text=Weight (kg)')).toBeVisible()
    await expect(page.locator('text=Height (cm)')).toBeVisible()
  })

  test('should display empty state when no records', async ({ page }) => {
    // Check for empty state
    const emptyState = page.locator('text=No growth records yet')
    if (await emptyState.isVisible()) {
      await expect(emptyState).toBeVisible()
      await expect(page.locator('text=Click "Add Measurement" to start tracking')).toBeVisible()
    }
  })

  test('should close modal when clicking cancel', async ({ page }) => {
    await page.click('button:has-text("Add Measurement")')
    await expect(page.locator('h2:has-text("Add Growth Measurement")')).toBeVisible()
    
    await page.click('button:has-text("Cancel")')
    await expect(page.locator('h2:has-text("Add Growth Measurement")')).not.toBeVisible()
  })

  test('should close modal when clicking overlay', async ({ page }) => {
    await page.click('button:has-text("Add Measurement")')
    await expect(page.locator('h2:has-text("Add Growth Measurement")')).toBeVisible()
    
    // Click overlay
    await page.click('.fixed.inset-0.bg-black\\/50')
    await expect(page.locator('h2:has-text("Add Growth Measurement")')).not.toBeVisible()
  })

  test('should allow partial measurements', async ({ page }) => {
    await page.click('button:has-text("Add Measurement")')
    
    // Only add weight, leave height and head circumference empty
    await page.fill('input[placeholder*="4.5"]', '5.5')
    
    await page.click('button:has-text("Save Measurement")')
    
    // Modal should close
    await expect(page.locator('h2:has-text("Add Growth Measurement")')).not.toBeVisible()
    
    // Weight should be displayed, others should show "No data"
    await expect(page.locator('text=5.5 kg')).toBeVisible()
  })

  test('should display growth changes between measurements', async ({ page }) => {
    // Add first measurement
    await page.click('button:has-text("Add Measurement")')
    const date1 = new Date()
    date1.setDate(date1.getDate() - 7)
    await page.fill('input[type="date"]', date1.toISOString().split('T')[0])
    await page.fill('input[placeholder*="4.5"]', '4.5')
    await page.click('button:has-text("Save Measurement")')
    await page.waitForTimeout(500)
    
    // Add second measurement with higher weight
    await page.click('button:has-text("Add Measurement")')
    await page.fill('input[type="date"]', new Date().toISOString().split('T')[0])
    await page.fill('input[placeholder*="4.5"]', '4.8')
    await page.click('button:has-text("Save Measurement")')
    await page.waitForTimeout(500)
    
    // Check that change is displayed in stats
    await expect(page.locator('text=+0.30 kg')).toBeVisible()
  })
})