import { test, expect } from '@playwright/test'

test.describe('Feed Tracking', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the feeds page
    await page.goto('/feeds')
  })

  test('should display feed tracking page', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /feed tracking/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /add feed/i })).toBeVisible()
  })

  test('should add a new feed entry', async ({ page }) => {
    // Fill in the feed form
    await page.getByLabel(/amount \(ml\)/i).fill('120')
    await page.getByLabel(/feed type/i).selectOption('Formula')
    await page.getByLabel(/method/i).selectOption('Bottle')
    await page.getByLabel(/notes/i).fill('Test feed entry')
    
    // Submit the form
    await page.getByRole('button', { name: /add feed/i }).click()
    
    // Verify the feed was added
    await expect(page.getByText('120 ml')).toBeVisible()
    await expect(page.getByText('Formula')).toBeVisible()
    await expect(page.getByText('Test feed entry')).toBeVisible()
  })

  test('should use quick add buttons', async ({ page }) => {
    // Use the +30 ml button
    await page.getByRole('button', { name: /\+30 ml/i }).click()
    const amountInput = page.getByLabel(/amount \(ml\)/i)
    await expect(amountInput).toHaveValue('30')
    
    // Use it again to add more
    await page.getByRole('button', { name: /\+30 ml/i }).click()
    await expect(amountInput).toHaveValue('60')
    
    // Use the +60 ml button
    await page.getByRole('button', { name: /\+60 ml/i }).click()
    await expect(amountInput).toHaveValue('120')
  })

  test('should display today\'s summary', async ({ page }) => {
    // Add multiple feeds
    await page.getByLabel(/amount \(ml\)/i).fill('100')
    await page.getByRole('button', { name: /add feed/i }).click()
    
    await page.getByLabel(/amount \(ml\)/i).fill('120')
    await page.getByRole('button', { name: /add feed/i }).click()
    
    // Check today's summary
    await expect(page.getByText(/today's total: 220 ml/i)).toBeVisible()
    await expect(page.getByText(/feeds today: 2/i)).toBeVisible()
  })

  test('should delete a feed entry', async ({ page }) => {
    // Add a feed first
    await page.getByLabel(/amount \(ml\)/i).fill('150')
    await page.getByRole('button', { name: /add feed/i }).click()
    
    // Wait for the feed to appear
    await expect(page.getByText('150 ml')).toBeVisible()
    
    // Delete the feed
    await page.getByRole('button', { name: /delete/i }).first().click()
    
    // Confirm deletion if there's a confirmation dialog
    await page.getByRole('button', { name: /confirm/i }).click()
    
    // Verify the feed was deleted
    await expect(page.getByText('150 ml')).not.toBeVisible()
  })

  test('should group feeds by date', async ({ page }) => {
    // Add feeds (assuming we can manipulate dates in the form)
    await page.getByLabel(/amount \(ml\)/i).fill('100')
    await page.getByRole('button', { name: /add feed/i }).click()
    
    // Check for date grouping
    const todayDate = new Date().toLocaleDateString()
    await expect(page.getByText(todayDate)).toBeVisible()
  })

  test('should validate required fields', async ({ page }) => {
    // Try to submit without filling required fields
    await page.getByLabel(/amount \(ml\)/i).clear()
    await page.getByRole('button', { name: /add feed/i }).click()
    
    // Check for validation error
    await expect(page.getByText(/amount is required/i)).toBeVisible()
  })

  test('should handle offline mode', async ({ page, context }) => {
    // Go offline
    await context.setOffline(true)
    
    // Try to add a feed
    await page.getByLabel(/amount \(ml\)/i).fill('100')
    await page.getByRole('button', { name: /add feed/i }).click()
    
    // Should still work with local storage
    await expect(page.getByText('100 ml')).toBeVisible()
    
    // Go back online
    await context.setOffline(false)
    
    // Data should sync (implementation dependent)
    await page.reload()
    await expect(page.getByText('100 ml')).toBeVisible()
  })
})