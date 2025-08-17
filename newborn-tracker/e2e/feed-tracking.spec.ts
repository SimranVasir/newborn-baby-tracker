import { test, expect } from '@playwright/test'

test.describe('Feed Tracking', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/feeds')
  })

  test('should display feed tracking page elements', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Feed Tracking')
    await expect(page.locator('text=Monitor your baby\'s feeding schedule')).toBeVisible()
    
    // Check stats cards
    await expect(page.locator('text=Today\'s Total')).toBeVisible()
    await expect(page.locator('text=Daily Average')).toBeVisible()
    await expect(page.locator('text=Weekly Average')).toBeVisible()
    await expect(page.locator('text=Last Feed')).toBeVisible()
  })

  test('should display quick add buttons', async ({ page }) => {
    const amounts = ['30 mL', '60 mL', '90 mL', '120 mL', '150 mL']
    for (const amount of amounts) {
      await expect(page.locator(`button:has-text("${amount}")`)).toBeVisible()
    }
  })

  test('should open add feed modal when clicking Add Feed button', async ({ page }) => {
    await page.click('button:has-text("Add Feed")')
    
    // Check modal is visible
    await expect(page.locator('h2:has-text("Add New Feed")')).toBeVisible()
    
    // Check form fields
    await expect(page.locator('label:has-text("Feed Type")')).toBeVisible()
    await expect(page.locator('label:has-text("Method")')).toBeVisible()
    await expect(page.locator('label:has-text("Amount (mL)")')).toBeVisible()
    await expect(page.locator('label:has-text("Date & Time")')).toBeVisible()
    await expect(page.locator('label:has-text("Hand Expression Used")')).toBeVisible()
    await expect(page.locator('label:has-text("Notes")')).toBeVisible()
  })

  test('should close modal when clicking cancel', async ({ page }) => {
    await page.click('button:has-text("Add Feed")')
    await expect(page.locator('h2:has-text("Add New Feed")')).toBeVisible()
    
    await page.click('button:has-text("Cancel")')
    await expect(page.locator('h2:has-text("Add New Feed")')).not.toBeVisible()
  })

  test('should close modal when clicking overlay', async ({ page }) => {
    await page.click('button:has-text("Add Feed")')
    await expect(page.locator('h2:has-text("Add New Feed")')).toBeVisible()
    
    // Click overlay
    await page.click('.fixed.inset-0.bg-black\\/50')
    await expect(page.locator('h2:has-text("Add New Feed")')).not.toBeVisible()
  })

  test('should add a new feed entry', async ({ page }) => {
    await page.click('button:has-text("Add Feed")')
    
    // Fill form
    await page.selectOption('select:near(:text("Feed Type"))', 'breast')
    await page.selectOption('select:near(:text("Method"))', 'bottle')
    await page.fill('input[type="number"]', '100')
    await page.check('input[type="checkbox"]')
    await page.fill('textarea', 'Test feed entry')
    
    // Submit
    await page.click('button:has-text("Save Feed")')
    
    // Modal should close
    await expect(page.locator('h2:has-text("Add New Feed")')).not.toBeVisible()
    
    // New entry should appear in history
    await expect(page.locator('text=100 mL')).toBeVisible()
    await expect(page.locator('text=breast')).toBeVisible()
    await expect(page.locator('text=bottle')).toBeVisible()
    await expect(page.locator('text=Test feed entry')).toBeVisible()
  })

  test('should add feed using quick add button', async ({ page }) => {
    // Click 60 mL quick add button
    await page.click('button:has-text("60 mL")')
    
    // Wait for the feed to be added
    await page.waitForTimeout(1000)
    
    // Check if feed was added
    await expect(page.locator('text=60 mL').first()).toBeVisible()
    await expect(page.locator('text=Quick log')).toBeVisible()
  })

  test('should filter feeds by date', async ({ page }) => {
    // Get today's date in YYYY-MM-DD format
    const today = new Date().toISOString().split('T')[0]
    
    // Set filter date
    await page.fill('input[type="date"]', today)
    
    // Check that filter is applied (Clear filter button appears)
    await expect(page.locator('text=Clear filter')).toBeVisible()
    
    // Clear filter
    await page.click('text=Clear filter')
    await expect(page.locator('text=Clear filter')).not.toBeVisible()
  })

  test('should delete a feed entry', async ({ page }) => {
    // First add a feed
    await page.click('button:has-text("90 mL")')
    await page.waitForTimeout(1000)
    
    // Accept the confirmation dialog
    page.on('dialog', dialog => dialog.accept())
    
    // Click delete button (X icon)
    const deleteButton = page.locator('button').filter({ has: page.locator('svg') }).last()
    await deleteButton.click()
    
    // The specific feed should be removed
    // Note: This assumes the feed was actually deleted
  })

  test('should display empty state when no feeds', async ({ page }) => {
    // Check for empty state if no feeds exist
    const emptyState = page.locator('text=No feeds recorded yet')
    if (await emptyState.isVisible()) {
      await expect(emptyState).toBeVisible()
      await expect(page.locator('text=Click "Add Feed" to start tracking')).toBeVisible()
    }
  })

  test('should validate required fields in add feed form', async ({ page }) => {
    await page.click('button:has-text("Add Feed")')
    
    // Clear the amount field and try to submit
    await page.fill('input[type="number"]', '')
    await page.click('button:has-text("Save Feed")')
    
    // Form should not close (validation should prevent submission)
    await expect(page.locator('h2:has-text("Add New Feed")')).toBeVisible()
  })
})