import { test, expect } from '@playwright/test'

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should display dashboard with all elements', async ({ page }) => {
    // Check main heading
    await expect(page.locator('h1')).toContainText(/Good (Morning|Afternoon|Evening)/)
    
    // Check date display
    const dateText = await page.locator('text=/Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday/').textContent()
    expect(dateText).toBeTruthy()

    // Check time display
    await expect(page.locator('text=/\\d{1,2}:\\d{2}:\\d{2}/')).toBeVisible()
  })

  test('should display quick action cards', async ({ page }) => {
    // Check all quick action cards are present
    await expect(page.locator('text=Log Feed')).toBeVisible()
    await expect(page.locator('text=Diaper Change')).toBeVisible()
    await expect(page.locator('text=Sleep')).toBeVisible()
    await expect(page.locator('text=Growth')).toBeVisible()
  })

  test('should navigate to feeds page when clicking Log Feed', async ({ page }) => {
    await page.click('text=Log Feed')
    await expect(page).toHaveURL('/feeds')
    await expect(page.locator('h1')).toContainText('Feed Tracking')
  })

  test('should navigate to diapers page when clicking Diaper Change', async ({ page }) => {
    await page.click('text=Diaper Change')
    await expect(page).toHaveURL('/diapers')
    await expect(page.locator('h1')).toContainText('Diaper Tracking')
  })

  test('should navigate to sleep page when clicking Sleep', async ({ page }) => {
    await page.click('text=Sleep')
    await expect(page).toHaveURL('/sleep')
    await expect(page.locator('h1')).toContainText('Sleep Tracking')
  })

  test('should navigate to growth page when clicking Growth', async ({ page }) => {
    await page.click('text=Growth')
    await expect(page).toHaveURL('/growth')
    await expect(page.locator('h1')).toContainText('Growth Tracking')
  })

  test('should display statistics cards', async ({ page }) => {
    // Check for stats cards
    await expect(page.locator('text=Today\'s Feeds')).toBeVisible()
    await expect(page.locator('text=Last Feed')).toBeVisible()
    await expect(page.locator('text=Daily Average')).toBeVisible()
    await expect(page.locator('text=Care Score')).toBeVisible()
  })

  test('should display recent activity sections', async ({ page }) => {
    await expect(page.locator('text=Recent Feeds')).toBeVisible()
    await expect(page.locator('text=Upcoming Tasks')).toBeVisible()
  })

  test('should display daily tip', async ({ page }) => {
    await expect(page.locator('text=Daily Tip')).toBeVisible()
    await expect(page.locator('text=/Remember to track feeding times/')).toBeVisible()
  })
})