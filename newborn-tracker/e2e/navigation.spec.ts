import { test, expect } from '@playwright/test'

test.describe('Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should display navigation sidebar with all menu items', async ({ page }) => {
    // Check logo
    await expect(page.locator('text=BabyTracker')).toBeVisible()
    
    // Check all navigation items
    const navItems = [
      'Dashboard',
      'Feed Tracking',
      'Diaper Changes',
      'Sleep Tracking',
      'Growth',
      'Daily Checklist',
      'Shopping List',
      'Appointments',
      'Guides',
      'Settings'
    ]

    for (const item of navItems) {
      await expect(page.locator(`nav >> text=${item}`)).toBeVisible()
    }
  })

  test('should toggle dark mode', async ({ page }) => {
    // Find and click the theme toggle button (sun/moon icon)
    const themeToggle = page.locator('button').filter({ has: page.locator('svg') }).nth(1)
    
    // Get initial background color
    const initialBg = await page.evaluate(() => {
      return window.getComputedStyle(document.documentElement).backgroundColor
    })
    
    // Toggle theme
    await themeToggle.click()
    await page.waitForTimeout(500) // Wait for transition
    
    // Check that background changed
    const newBg = await page.evaluate(() => {
      return window.getComputedStyle(document.documentElement).backgroundColor
    })
    
    expect(initialBg).not.toBe(newBg)
  })

  test('should navigate through all pages using sidebar', async ({ page }) => {
    const routes = [
      { name: 'Feed Tracking', url: '/feeds', title: 'Feed Tracking' },
      { name: 'Diaper Changes', url: '/diapers', title: 'Diaper Tracking' },
      { name: 'Sleep Tracking', url: '/sleep', title: 'Sleep Tracking' },
      { name: 'Growth', url: '/growth', title: 'Growth Tracking' },
      { name: 'Settings', url: '/settings', title: 'Settings' }
    ]

    for (const route of routes) {
      await page.click(`nav >> text=${route.name}`)
      await expect(page).toHaveURL(route.url)
      await expect(page.locator('h1')).toContainText(route.title)
    }
  })

  test('should show active state for current page', async ({ page }) => {
    await page.goto('/feeds')
    
    // Check that Feed Tracking has active styling (gradient background)
    const feedNav = page.locator('nav >> text=Feed Tracking').locator('..')
    await expect(feedNav).toHaveClass(/from-purple-500/)
  })

  test('mobile menu should work correctly', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    
    // Initially sidebar should be hidden
    const sidebar = page.locator('nav').locator('..')
    await expect(sidebar).toHaveClass(/-translate-x-full/)
    
    // Click hamburger menu
    await page.click('button >> svg >> nth=0')
    
    // Sidebar should be visible
    await expect(sidebar).not.toHaveClass(/-translate-x-full/)
    
    // Click overlay to close
    await page.click('.bg-black\\/50')
    
    // Sidebar should be hidden again
    await expect(sidebar).toHaveClass(/-translate-x-full/)
  })

  test('should display footer text', async ({ page }) => {
    await expect(page.locator('text=For educational purposes only')).toBeVisible()
  })
})