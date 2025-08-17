import { test, expect } from '@playwright/test'

test.describe('Settings', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/settings')
  })

  test('should display settings page elements', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Settings')
    await expect(page.locator('text=Customize your baby tracking experience')).toBeVisible()
    
    // Check sections
    await expect(page.locator('text=Baby Information')).toBeVisible()
    await expect(page.locator('text=Reminders & Notifications')).toBeVisible()
    await expect(page.locator('text=Display Preferences')).toBeVisible()
    await expect(page.locator('text=Data Management')).toBeVisible()
    await expect(page.locator('text=About')).toBeVisible()
  })

  test('should update baby name', async ({ page }) => {
    const nameInput = page.locator('input[placeholder="Enter baby name"]')
    await nameInput.fill('Emma')
    
    // Save settings
    await page.click('button:has-text("Save Settings")')
    
    // Check saved message appears
    await expect(page.locator('text=Settings saved!')).toBeVisible()
    
    // Verify value persists
    await expect(nameInput).toHaveValue('Emma')
  })

  test('should update birth date', async ({ page }) => {
    const birthDate = '2024-01-15'
    await page.fill('input[type="date"]', birthDate)
    
    // Save settings
    await page.click('button:has-text("Save Settings")')
    
    // Check saved message
    await expect(page.locator('text=Settings saved!')).toBeVisible()
  })

  test('should toggle reminder settings', async ({ page }) => {
    // Toggle feeding reminders
    const feedingToggle = page.locator('text=Feeding Reminders').locator('..')
      .locator('button').first()
    await feedingToggle.click()
    
    // Toggle diaper reminders
    const diaperToggle = page.locator('text=Diaper Change Reminders').locator('..')
      .locator('button').first()
    await diaperToggle.click()
    
    // Toggle sleep reminders
    const sleepToggle = page.locator('text=Sleep Reminders').locator('..')
      .locator('button').first()
    await sleepToggle.click()
    
    // Save settings
    await page.click('button:has-text("Save Settings")')
    await expect(page.locator('text=Settings saved!')).toBeVisible()
  })

  test('should change reminder interval', async ({ page }) => {
    const intervalSelect = page.locator('select:near(:text("Reminder Interval"))')
    await intervalSelect.selectOption('4')
    
    // Verify selection
    await expect(intervalSelect).toHaveValue('4')
    
    // Save settings
    await page.click('button:has-text("Save Settings")')
    await expect(page.locator('text=Settings saved!')).toBeVisible()
  })

  test('should toggle notifications', async ({ page }) => {
    // Toggle push notifications
    const pushToggle = page.locator('text=Push Notifications').locator('..')
      .locator('button').first()
    await pushToggle.click()
    
    // Toggle sound alerts
    const soundToggle = page.locator('text=Sound Alerts').locator('..')
      .locator('button').first()
    await soundToggle.click()
    
    // Save settings
    await page.click('button:has-text("Save Settings")')
    await expect(page.locator('text=Settings saved!')).toBeVisible()
  })

  test('should change theme preference', async ({ page }) => {
    const themeSelect = page.locator('select:near(:text("Theme"))')
    
    // Test all theme options
    const themes = ['light', 'dark', 'system']
    for (const theme of themes) {
      await themeSelect.selectOption(theme)
      await expect(themeSelect).toHaveValue(theme)
    }
    
    // Save settings
    await page.click('button:has-text("Save Settings")')
    await expect(page.locator('text=Settings saved!')).toBeVisible()
  })

  test('should change language preference', async ({ page }) => {
    const languageSelect = page.locator('select:near(:text("Language"))')
    
    // Test language options
    const languages = ['en', 'es', 'fr', 'de']
    for (const lang of languages) {
      await languageSelect.selectOption(lang)
      await expect(languageSelect).toHaveValue(lang)
    }
    
    // Save settings
    await page.click('button:has-text("Save Settings")')
    await expect(page.locator('text=Settings saved!')).toBeVisible()
  })

  test('should change unit preferences', async ({ page }) => {
    // Change weight unit
    const weightSelect = page.locator('select:near(:text("Weight Unit"))')
    await weightSelect.selectOption('lbs')
    await expect(weightSelect).toHaveValue('lbs')
    
    // Change height unit
    const heightSelect = page.locator('select:near(:text("Height Unit"))')
    await heightSelect.selectOption('in')
    await expect(heightSelect).toHaveValue('in')
    
    // Change time format
    const timeSelect = page.locator('select:near(:text("Time Format"))')
    await timeSelect.selectOption('24h')
    await expect(timeSelect).toHaveValue('24h')
    
    // Save settings
    await page.click('button:has-text("Save Settings")')
    await expect(page.locator('text=Settings saved!')).toBeVisible()
  })

  test('should export data', async ({ page }) => {
    // Set up download promise before clicking
    const downloadPromise = page.waitForEvent('download')
    
    // Click export button
    await page.click('button:has-text("Export Data")')
    
    // Wait for download
    const download = await downloadPromise
    
    // Verify download filename contains expected pattern
    expect(download.suggestedFilename()).toMatch(/baby-tracker-export-\d{4}-\d{2}-\d{2}\.json/)
  })

  test('should display import data option', async ({ page }) => {
    // Check import section exists
    await expect(page.locator('text=Import Data')).toBeVisible()
    await expect(page.locator('text=Restore your data from a previously exported')).toBeVisible()
    
    // Check import button exists (it's a label wrapping file input)
    const importButton = page.locator('label:has-text("Import Data")')
    await expect(importButton).toBeVisible()
    
    // Verify file input exists
    const fileInput = page.locator('input[type="file"][accept=".json"]')
    await expect(fileInput).toBeHidden() // Hidden but exists
  })

  test('should display about section', async ({ page }) => {
    // Check about section content
    await expect(page.locator('text=Version:')).toBeVisible()
    await expect(page.locator('text=1.0.0')).toBeVisible()
    await expect(page.locator('text=Developer:')).toBeVisible()
    await expect(page.locator('text=BabyTracker Team')).toBeVisible()
    await expect(page.locator('text=This app is for educational purposes only')).toBeVisible()
  })

  test('should persist settings after save', async ({ page }) => {
    // Change multiple settings
    await page.fill('input[placeholder="Enter baby name"]', 'Oliver')
    
    const themeSelect = page.locator('select:near(:text("Theme"))')
    await themeSelect.selectOption('dark')
    
    const weightSelect = page.locator('select:near(:text("Weight Unit"))')
    await weightSelect.selectOption('lbs')
    
    // Save settings
    await page.click('button:has-text("Save Settings")')
    await expect(page.locator('text=Settings saved!')).toBeVisible()
    
    // Reload page
    await page.reload()
    
    // Verify settings persisted
    await expect(page.locator('input[placeholder="Enter baby name"]')).toHaveValue('Oliver')
    await expect(themeSelect).toHaveValue('dark')
    await expect(weightSelect).toHaveValue('lbs')
  })

  test('should display all setting sections with icons', async ({ page }) => {
    // Check each section has an icon
    const sections = [
      'Baby Information',
      'Reminders & Notifications',
      'Display Preferences',
      'Data Management',
      'About'
    ]
    
    for (const section of sections) {
      const sectionElement = page.locator(`text=${section}`).locator('..')
      // Check that the section has an icon (svg element)
      await expect(sectionElement.locator('svg')).toBeVisible()
    }
  })

  test('settings saved message should disappear after 3 seconds', async ({ page }) => {
    // Change a setting
    await page.fill('input[placeholder="Enter baby name"]', 'Test Baby')
    
    // Save settings
    await page.click('button:has-text("Save Settings")')
    
    // Check message appears
    await expect(page.locator('text=Settings saved!')).toBeVisible()
    
    // Wait 3.5 seconds
    await page.waitForTimeout(3500)
    
    // Check message disappeared
    await expect(page.locator('text=Settings saved!')).not.toBeVisible()
  })
})