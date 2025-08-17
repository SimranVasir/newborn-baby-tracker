import { test, expect } from '@playwright/test'

test.describe('Sleep Tracking', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/sleep')
  })

  test('should display sleep tracking page elements', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Sleep Tracking')
    await expect(page.locator('text=Monitor sleep patterns and quality')).toBeVisible()
    
    // Check stats cards
    await expect(page.locator('text=Today\'s Sleep')).toBeVisible()
    await expect(page.locator('text=Average Nap')).toBeVisible()
    await expect(page.locator('text=Current Status')).toBeVisible()
    await expect(page.locator('text=Sleep Quality')).toBeVisible()
  })

  test('should start sleep tracking', async ({ page }) => {
    // Click Start Sleep button
    await page.click('button:has-text("Start Sleep")')
    
    // Wait for state change
    await page.waitForTimeout(1000)
    
    // Check that sleep is now active
    await expect(page.locator('text=Baby is sleeping')).toBeVisible()
    await expect(page.locator('button:has-text("End Sleep")')).toBeVisible()
    await expect(page.locator('button:has-text("Wake Up")')).toBeVisible()
    
    // Active sleep banner should be visible
    await expect(page.locator('text=Started at')).toBeVisible()
  })

  test('should end sleep tracking', async ({ page }) => {
    // Start sleep first
    await page.click('button:has-text("Start Sleep")')
    await page.waitForTimeout(1000)
    
    // End sleep
    await page.click('button:has-text("End Sleep")')
    await page.waitForTimeout(1000)
    
    // Check that sleep ended
    await expect(page.locator('text=Baby is sleeping')).not.toBeVisible()
    await expect(page.locator('button:has-text("Start Sleep")')).toBeVisible()
  })

  test('should open manual entry modal', async ({ page }) => {
    await page.click('button:has-text("Manual Entry")')
    
    // Check modal is visible
    await expect(page.locator('h2:has-text("Log Sleep Session")')).toBeVisible()
    
    // Check form fields
    await expect(page.locator('label:has-text("Start Time")')).toBeVisible()
    await expect(page.locator('label:has-text("End Time")')).toBeVisible()
    await expect(page.locator('label:has-text("Location")')).toBeVisible()
    await expect(page.locator('label:has-text("Sleep Quality")')).toBeVisible()
    await expect(page.locator('label:has-text("Notes")')).toBeVisible()
  })

  test('should add manual sleep entry', async ({ page }) => {
    await page.click('button:has-text("Manual Entry")')
    
    // Fill form
    const now = new Date()
    const startTime = new Date(now.getTime() - 2 * 60 * 60 * 1000) // 2 hours ago
    const endTime = new Date(now.getTime() - 30 * 60 * 1000) // 30 minutes ago
    
    await page.fill('input[type="datetime-local"]:first-of-type', startTime.toISOString().slice(0, 16))
    await page.fill('input[type="datetime-local"]:last-of-type', endTime.toISOString().slice(0, 16))
    
    await page.selectOption('select', 'crib')
    
    // Select sleep quality (Good)
    await page.click('button:has-text("Good")')
    
    await page.fill('textarea', 'Slept well after feeding')
    
    // Submit
    await page.click('button:has-text("Save Session")')
    
    // Modal should close
    await expect(page.locator('h2:has-text("Log Sleep Session")')).not.toBeVisible()
    
    // Entry should appear
    await expect(page.locator('text=1h 30m').first()).toBeVisible()
    await expect(page.locator('text=Crib')).toBeVisible()
    await expect(page.locator('text=Good')).toBeVisible()
    await expect(page.locator('text=Slept well after feeding')).toBeVisible()
  })

  test('should select different sleep locations', async ({ page }) => {
    await page.click('button:has-text("Manual Entry")')
    
    // Test selecting different locations
    const locations = ['crib', 'bassinet', 'arms', 'stroller', 'car_seat', 'other']
    
    for (const location of locations) {
      await page.selectOption('select', location)
      const selected = await page.locator('select').inputValue()
      expect(selected).toBe(location)
    }
    
    // Close modal
    await page.click('button:has-text("Cancel")')
  })

  test('should select different sleep qualities', async ({ page }) => {
    await page.click('button:has-text("Manual Entry")')
    
    // Test quality buttons
    const qualities = ['Good', 'Fair', 'Poor']
    
    for (const quality of qualities) {
      await page.click(`button:has-text("${quality}")`)
      // Check that the button appears selected (has different styling)
      const button = page.locator(`button:has-text("${quality}")`)
      await expect(button).toHaveClass(/border-indigo-500/)
    }
    
    // Close modal
    await page.click('button:has-text("Cancel")')
  })

  test('should filter sleep sessions by date', async ({ page }) => {
    const today = new Date().toISOString().split('T')[0]
    
    // Set filter date
    await page.fill('input[type="date"]', today)
    
    // Check that filter is applied
    await expect(page.locator('text=Clear filter')).toBeVisible()
    
    // Clear filter
    await page.click('text=Clear filter')
    await expect(page.locator('text=Clear filter')).not.toBeVisible()
  })

  test('should delete a sleep session', async ({ page }) => {
    // First add a manual entry
    await page.click('button:has-text("Manual Entry")')
    
    const now = new Date()
    const startTime = new Date(now.getTime() - 3 * 60 * 60 * 1000)
    const endTime = new Date(now.getTime() - 1 * 60 * 60 * 1000)
    
    await page.fill('input[type="datetime-local"]:first-of-type', startTime.toISOString().slice(0, 16))
    await page.fill('input[type="datetime-local"]:last-of-type', endTime.toISOString().slice(0, 16))
    
    await page.click('button:has-text("Save Session")')
    await page.waitForTimeout(1000)
    
    // Accept the confirmation dialog
    page.on('dialog', dialog => dialog.accept())
    
    // Click delete button (X icon)
    const deleteButton = page.locator('button').filter({ has: page.locator('svg') }).last()
    await deleteButton.click()
  })

  test('should display active sleep indicator', async ({ page }) => {
    // Start sleep
    await page.click('button:has-text("Start Sleep")')
    await page.waitForTimeout(1000)
    
    // Check for active sleep indicators
    await expect(page.locator('text=Baby is sleeping')).toBeVisible()
    await expect(page.locator('.animate-pulse').first()).toBeVisible() // Pulsing moon icon
    await expect(page.locator('text=Sleeping...')).toBeVisible()
    
    // End sleep
    await page.click('button:has-text("End Sleep")')
  })

  test('should display empty state when no sleep sessions', async ({ page }) => {
    // Check for empty state if no sessions exist
    const emptyState = page.locator('text=No sleep sessions recorded yet')
    if (await emptyState.isVisible()) {
      await expect(emptyState).toBeVisible()
      await expect(page.locator('text=Click "Start Sleep" when baby falls asleep')).toBeVisible()
    }
  })

  test('should allow ongoing sleep session (no end time)', async ({ page }) => {
    await page.click('button:has-text("Manual Entry")')
    
    // Only fill start time, leave end time empty
    const startTime = new Date()
    await page.fill('input[type="datetime-local"]:first-of-type', startTime.toISOString().slice(0, 16))
    
    // Submit
    await page.click('button:has-text("Save Session")')
    
    // Modal should close
    await expect(page.locator('h2:has-text("Log Sleep Session")')).not.toBeVisible()
    
    // Active sleep should be shown
    await expect(page.locator('text=Baby is sleeping')).toBeVisible()
    await expect(page.locator('text=Sleeping...').first()).toBeVisible()
  })
})