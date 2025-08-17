import { test, expect } from '@playwright/test'

const BASE_URL = process.env.BASE_URL || 'http://localhost:3002'
const BABY_ID = 'test-baby-id'

test.describe('Feed Tracking - Regression Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/feeds`)
    await page.waitForLoadState('networkidle')
  })

  test('should add feed with custom amount', async ({ page }) => {
    // Click Add Feed button
    await page.getByRole('button', { name: 'Add Feed' }).click()
    
    // Fill form
    await page.fill('input[name="amountMl"]', '85')
    await page.selectOption('select[name="feedType"]', 'Breastmilk')
    await page.selectOption('select[name="method"]', 'Bottle')
    await page.fill('textarea[name="notes"]', 'Test feed entry')
    
    // Submit
    await page.getByRole('button', { name: 'Save Feed' }).click()
    
    // Verify feed appears in history
    await expect(page.locator('text=85 mL')).toBeVisible()
    await expect(page.locator('text=Test feed entry')).toBeVisible()
    
    // Verify stats update
    const todayTotal = page.locator('text=Today\'s Total').locator('..')
    await expect(todayTotal).toContainText('85 mL')
  })

  test('should use quick add buttons', async ({ page }) => {
    const quickAmounts = ['30', '60', '90', '120', '150']
    
    for (const amount of quickAmounts) {
      await page.getByRole('button', { name: `${amount} mL` }).click()
      await page.waitForTimeout(500) // Wait for API call
      
      // Verify feed was added
      await expect(page.locator(`text=${amount} mL`).first()).toBeVisible()
    }
    
    // Verify total
    const expectedTotal = quickAmounts.reduce((sum, amt) => sum + parseInt(amt), 0)
    await expect(page.locator('text=Today\'s Total').locator('..')).toContainText(`${expectedTotal} mL`)
  })

  test('should delete feed record', async ({ page }) => {
    // Add a feed first
    await page.getByRole('button', { name: '60 mL' }).click()
    await page.waitForTimeout(500)
    
    // Delete the feed
    await page.locator('button[aria-label="Delete feed"]').first().click()
    
    // Confirm deletion if dialog appears
    page.on('dialog', dialog => dialog.accept())
    
    // Verify feed is removed
    await expect(page.locator('text=60 mL')).not.toBeVisible()
    await expect(page.locator('text=Today\'s Total').locator('..')).toContainText('0 mL')
  })

  test('should calculate daily average correctly', async ({ page }) => {
    // Add multiple feeds
    await page.getByRole('button', { name: '30 mL' }).click()
    await page.waitForTimeout(300)
    await page.getByRole('button', { name: '60 mL' }).click()
    await page.waitForTimeout(300)
    await page.getByRole('button', { name: '90 mL' }).click()
    await page.waitForTimeout(300)
    
    // Verify average calculation
    const average = (30 + 60 + 90) / 3
    await expect(page.locator('text=Daily Average').locator('..')).toContainText(`${average} mL`)
  })

  test('should display feed history grouped by date', async ({ page }) => {
    // Add a feed
    await page.getByRole('button', { name: '120 mL' }).click()
    await page.waitForTimeout(