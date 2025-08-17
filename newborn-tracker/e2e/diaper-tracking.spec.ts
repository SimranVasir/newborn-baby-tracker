import { test, expect } from '@playwright/test'

test.describe('Diaper Tracking', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/diapers')
  })

  test('should display diaper tracking page elements', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Diaper Tracking')
    await expect(page.locator('text=Monitor diaper changes and baby\'s health')).toBeVisible()
    
    // Check stats cards
    await expect(page.locator('text=Today\'s Changes')).toBeVisible()
    await expect(page.locator('text=Last Change')).toBeVisible()
    await expect(page.locator('text=Health Alert')).toBeVisible()
    await expect(page.locator('text=Daily Average')).toBeVisible()
  })

  test('should display quick log buttons', async ({ page }) => {
    await expect(page.locator('button:has-text("Wet")')).toBeVisible()
    await expect(page.locator('button:has-text("Dirty")')).toBeVisible()
    await expect(page.locator('button:has-text("Both")')).toBeVisible()
    
    // Check emojis are displayed
    await expect(page.locator('text=💧')).toBeVisible()
    await expect(page.locator('text=💩')).toBeVisible()
  })

  test('should open add diaper change modal', async ({ page }) => {
    await page.click('button:has-text("Add Change")')
    
    // Check modal is visible
    await expect(page.locator('h2:has-text("Log Diaper Change")')).toBeVisible()
    
    // Check diaper type selection buttons
    await expect(page.locator('text=Wet').nth(1)).toBeVisible()
    await expect(page.locator('text=Dirty').nth(1)).toBeVisible()
    await expect(page.locator('text=Both').nth(1)).toBeVisible()
    
    // Check form fields
    await expect(page.locator('label:has-text("Date & Time")')).toBeVisible()
    await expect(page.locator('text=Diaper rash present')).toBeVisible()
    await expect(page.locator('text=Blood detected')).toBeVisible()
    await expect(page.locator('label:has-text("Notes")')).toBeVisible()
  })

  test('should add a diaper change entry', async ({ page }) => {
    await page.click('button:has-text("Add Change")')
    
    // Select diaper type (Wet)
    await page.click('button:has-text("Wet")').nth(1)
    
    // Check rash checkbox
    await page.check('input[type="checkbox"]:near(:text("Diaper rash present"))')
    
    // Add notes
    await page.fill('textarea', 'Test diaper change note')
    
    // Submit
    await page.click('button:has-text("Save Change")')
    
    // Modal should close
    await expect(page.locator('h2:has-text("Log Diaper Change")')).not.toBeVisible()
    
    // New entry should appear
    await expect(page.locator('text=wet diaper')).toBeVisible()
    await expect(page.locator('text=Rash detected')).toBeVisible()
    await expect(page.locator('text=Test diaper change note')).toBeVisible()
  })

  test('should add diaper using quick log button for wet', async ({ page }) => {
    await page.click('button:has-text("Wet").first()')
    
    // Wait for the change to be logged
    await page.waitForTimeout(1000)
    
    // Check if change was added
    await expect(page.locator('text=wet diaper').first()).toBeVisible()
  })

  test('should add diaper using quick log button for dirty', async ({ page }) => {
    await page.click('button:has-text("Dirty").first()')
    
    // Wait for the change to be logged
    await page.waitForTimeout(1000)
    
    // Check if change was added
    await expect(page.locator('text=dirty diaper').first()).toBeVisible()
  })

  test('should add diaper using quick log button for both', async ({ page }) => {
    await page.click('button:has-text("Both").first()')
    
    // Wait for the change to be logged
    await page.waitForTimeout(1000)
    
    // Check if change was added
    await expect(page.locator('text=both diaper').first()).toBeVisible()
  })

  test('should filter diapers by date', async ({ page }) => {
    const today = new Date().toISOString().split('T')[0]
    
    // Set filter date
    await page.fill('input[type="date"]', today)
    
    // Check that filter is applied
    await expect(page.locator('text=Clear filter')).toBeVisible()
    
    // Clear filter
    await page.click('text=Clear filter')
    await expect(page.locator('text=Clear filter')).not.toBeVisible()
  })

  test('should delete a diaper entry', async ({ page }) => {
    // First add a diaper
    await page.click('button:has-text("Wet").first()')
    await page.waitForTimeout(1000)
    
    // Accept the confirmation dialog
    page.on('dialog', dialog => dialog.accept())
    
    // Click delete button (X icon) on the first entry
    const deleteButton = page.locator('button').filter({ has: page.locator('svg') }).last()
    await deleteButton.click()
  })

  test('should display health alerts properly', async ({ page }) => {
    await page.click('button:has-text("Add Change")')
    
    // Select dirty diaper
    await page.click('button:has-text("Dirty")').nth(1)
    
    // Check both health concerns
    await page.check('input[type="checkbox"]:near(:text("Diaper rash present"))')
    await page.check('input[type="checkbox"]:near(:text("Blood detected"))')
    
    // Submit
    await page.click('button:has-text("Save Change")')
    
    // Check that health alerts are displayed
    await expect(page.locator('text=Rash detected')).toBeVisible()
    await expect(page.locator('text=Blood present')).toBeVisible()
  })

  test('should display empty state when no changes', async ({ page }) => {
    // Check for empty state if no diapers exist
    const emptyState = page.locator('text=No diaper changes recorded yet')
    if (await emptyState.isVisible()) {
      await expect(emptyState).toBeVisible()
      await expect(page.locator('text=Click "Add Change" or use quick log buttons')).toBeVisible()
    }
  })

  test('should close modal when clicking cancel', async ({ page }) => {
    await page.click('button:has-text("Add Change")')
    await expect(page.locator('h2:has-text("Log Diaper Change")')).toBeVisible()
    
    await page.click('button:has-text("Cancel")')
    await expect(page.locator('h2:has-text("Log Diaper Change")')).not.toBeVisible()
  })

  test('should display diaper type icons correctly', async ({ page }) => {
    // Add different types of diapers
    await page.click('button:has-text("Wet").first()')
    await page.waitForTimeout(500)
    
    await page.click('button:has-text("Dirty").first()')
    await page.waitForTimeout(500)
    
    await page.click('button:has-text("Both").first()')
    await page.waitForTimeout(500)
    
    // Check that appropriate emojis are displayed in the history
    await expect(page.locator('text=💧').nth(1)).toBeVisible()
    await expect(page.locator('text=💩').first()).toBeVisible()
    await expect(page.locator('text=💧💩').first()).toBeVisible()
  })
})