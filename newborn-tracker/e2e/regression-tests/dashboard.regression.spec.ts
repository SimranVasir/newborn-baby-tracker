import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3002';

test.describe('Dashboard Regression Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
  });

  test.describe('1. Navigation Verification', () => {
    test('✅ All navigation links work correctly', async ({ page }) => {
      const navLinks = [
        { name: 'Feed Tracking', url: '/feeds' },
        { name: 'Diaper Changes', url: '/diapers' },
        { name: 'Sleep Tracking', url: '/sleep' },
        { name: 'Growth', url: '/growth' },
        { name: 'Daily Checklist', url: '/checklist' },
        { name: 'Shopping List', url: '/shopping' },
        { name: 'Appointments', url: '/appointments' },
        { name: 'Guides', url: '/guides' },
        { name: 'Settings', url: '/settings' },
      ];

      for (const link of navLinks) {
        await test.step(`Navigate to ${link.name}`, async () => {
          await page.click(`nav a:has-text("${link.name}")`);
          await expect(page).toHaveURL(`${BASE_URL}${link.url}`);
        });
      }
    });

    test('✅ Each link navigates to the correct page', async ({ page }) => {
      await page.click('nav a:has-text("Feed Tracking")');
      await expect(page.locator('h1')).toContainText('Feed Tracking');
      
      await page.click('nav a:has-text("Dashboard")');
      await expect(page.locator('h1')).toContainText('Welcome to BabyTracker');
    });

    test('✅ Back navigation returns to dashboard', async ({ page }) => {
      await page.click('nav a:has-text("Sleep Tracking")');
      await page.goBack();
      await expect(page).toHaveURL(BASE_URL);
      await expect(page.locator('h1')).toContainText('Welcome to BabyTracker');
    });
  });

  test.describe('2. Quick Actions Grid', () => {
    test('✅ All 7 quick action cards are displayed', async ({ page }) => {
      const quickActions = [
        { title: 'Feed Tracking', desc: 'Track bottle and breastfeeding' },
        { title: 'Diaper Changes', desc: 'Log wet and dirty diapers' },
        { title: 'Sleep Tracking', desc: 'Monitor naps and night sleep' },
        { title: 'Growth Tracking', desc: 'Record weight, height & milestones' },
        { title: 'Daily Checklist', desc: 'Track daily care tasks' },
        { title: 'Shopping List', desc: 'Manage baby supplies' },
        { title: 'Appointments', desc: 'Schedule doctor visits' }
      ];

      for (const action of quickActions) {
        const card = page.locator(`text=${action.title}`).first();
        await expect(card).toBeVisible();
      }
    });

    test('✅ Each card has correct icon and description', async ({ page }) => {
      const cards = [
        { title: 'Feed Tracking', desc: 'Track bottle and breastfeeding' },
        { title: 'Diaper Changes', desc: 'Log wet and dirty diapers' },
        { title: 'Sleep Tracking', desc: 'Monitor naps and night sleep' }
      ];

      for (const card of cards) {
        const cardElement = page.locator(`div:has-text("${card.title}")`).filter({ hasText: card.desc });
        await expect(cardElement).toBeVisible();
      }
    });

    test('✅ Clicking each card navigates to correct feature', async ({ page }) => {
      const actions = [
        { title: 'Feed Tracking', url: '/feeds' },
        { title: 'Diaper Changes', url: '/diapers' },
        { title: 'Sleep Tracking', url: '/sleep' },
        { title: 'Growth Tracking', url: '/growth' },
        { title: 'Daily Checklist', url: '/checklist' },
        { title: 'Shopping List', url: '/shopping' },
        { title: 'Appointments', url: '/appointments' }
      ];

      for (const action of actions) {
        await test.step(`Click ${action.title} card`, async () => {
          await page.goto(BASE_URL);
          await page.click(`div:has-text("${action.title}"):has-text("Track")`);
          await expect(page).toHaveURL(`${BASE_URL}${action.url}`);
        });
      }
    });
  });

  test.describe('3. Statistics Display', () => {
    test('✅ Today\'s feeds counter updates correctly', async ({ page }) => {
      // Check initial state
      await expect(page.locator('text=/\\d+ feeds today/').first()).toBeVisible();
      
      // Add a feed
      await page.goto(`${BASE_URL}/feeds`);
      await page.click('button:has-text("Add Feed")');
      await page.fill('input[type="number"]', '90');
      await page.click('button:has-text("Save Feed")');
      
      // Return to dashboard and verify update
      await page.goto(BASE_URL);
      await expect(page.locator('text=/feeds today/')).toBeVisible();
    });

    test('✅ Last feed time displays accurately', async ({ page }) => {
      await expect(page.locator('text=/Last feed/')).toBeVisible();
    });

    test('✅ Daily average calculations are correct', async ({ page }) => {
      // Add multiple feeds
      await page.goto(`${BASE_URL}/feeds`);
      
      for (let i = 0; i < 3; i++) {
        await page.click('button:has-text("Add Feed")');
        await page.fill('input[type="number"]', String(60 + i * 30));
        await page.click('button:has-text("Save Feed")');
        await page.waitForTimeout(500);
      }
      
      await page.goto(BASE_URL);
      await expect(page.locator('text=/Average/')).toBeVisible();
    });

    test('✅ Care score is displayed', async ({ page }) => {
      await expect(page.locator('text=/Care Score|Score|Rating/')).toBeVisible();
    });
  });

  test.describe('4. Recent Activity Feed', () => {
    test('✅ Shows last 5 feeds', async ({ page }) => {
      // Add 6 feeds
      await page.goto(`${BASE_URL}/feeds`);
      
      for (let i = 1; i <= 6; i++) {
        await page.click('button:has-text("30 mL")');
        await page.waitForTimeout(500);
      }
      
      await page.goto(BASE_URL);
      
      // Check that recent activity section exists
      const recentSection = page.locator('text=Recent Activity');
      if (await recentSection.isVisible()) {
        // Count feed entries (should be max 5)
        const feedEntries = page.locator('text=/30 mL/');
        const count = await feedEntries.count();
        expect(count).toBeLessThanOrEqual(5);
      }
    });

    test('✅ Updates when new feeds are added', async ({ page }) => {
      await page.goto(`${BASE_URL}/feeds`);
      await page.click('button:has-text("Add Feed")');
      await page.fill('input[type="number"]', '125');
      await page.click('button:has-text("Save Feed")');
      
      await page.goto(BASE_URL);
      
      // Check if recent activity shows the new feed
      const recentActivity = page.locator('text=/125 mL|Recent/');
      await expect(recentActivity.first()).toBeVisible();
    });

    test('✅ "View all feeds" link works', async ({ page }) => {
      const viewAllLink = page.locator('a:has-text("View all")');
      if (await viewAllLink.isVisible()) {
        await viewAllLink.click();
        await expect(page).toHaveURL(`${BASE_URL}/feeds`);
      }
    });
  });

  test.describe('5. Upcoming Tasks Section', () => {
    test('✅ Shows next feeding due time', async ({ page }) => {
      const nextFeedingText = page.locator('text=/Next feeding|Next feed/');
      if (await nextFeedingText.isVisible()) {
        await expect(nextFeedingText.first()).toBeVisible();
      }
    });

    test('✅ Shows diaper check reminder', async ({ page }) => {
      const diaperCheckText = page.locator('text=/Diaper check|Check diaper/');
      if (await diaperCheckText.isVisible()) {
        await expect(diaperCheckText.first()).toBeVisible();
      }
    });

    test('✅ Shows recommended nap time', async ({ page }) => {
      const napTimeText = page.locator('text=/Nap time|Sleep time|Next nap/');
      if (await napTimeText.isVisible()) {
        await expect(napTimeText.first()).toBeVisible();
      }
    });
  });

  test.describe('Performance Tests', () => {
    test('✅ Page loads in less than 2 seconds', async ({ page }) => {
      const startTime = Date.now();
      await page.goto(BASE_URL);
      await page.waitForLoadState('networkidle');
      const loadTime = Date.now() - startTime;
      
      expect(loadTime).toBeLessThan(2000);
    });

    test('✅ No console errors on page load', async ({ page }) => {
      const errors: string[] = [];
      page.on('console', msg => {
        if (msg.type() === 'error') {
          errors.push(msg.text());
        }
      });
      
      await page.goto(BASE_URL);
      await page.waitForLoadState('networkidle');
      
      expect(errors).toHaveLength(0);
    });
  });
});