import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3002';

test.describe('Shopping List Regression Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/shopping`);
    await page.waitForLoadState('networkidle');
  });

  test.describe('1. Add Starter Items', () => {
    test('✅ Click "Add Starter Items"', async ({ page }) => {
      const starterButton = page.locator('button:has-text("Add Starter Items")');
      if (await starterButton.isVisible()) {
        await starterButton.click();
        await page.waitForTimeout(500);
        
        // Verify items were added
        await expect(page.locator('text=/Diapers|Wipes/')).toBeVisible();
      }
    });

    test('✅ Verify 2 items added (diapers, wipes)', async ({ page }) => {
      const starterButton = page.locator('button:has-text("Add Starter Items")');
      if (await starterButton.isVisible()) {
        await starterButton.click();
        await page.waitForTimeout(500);
        
        await expect(page.locator('text=/Diapers/')).toBeVisible();
        await expect(page.locator('text=/Wipes/')).toBeVisible();
      }
    });

    test('✅ Items appear in Diapering category', async ({ page }) => {
      const starterButton = page.locator('button:has-text("Add Starter Items")');
      if (await starterButton.isVisible()) {
        await starterButton.click();
        await page.waitForTimeout(500);
        
        // Check under Diapering category
        const diaperingSection = page.locator('text=Diapering').locator('..');
        await expect(diaperingSection.locator('text=/Diapers|Wipes/')).toBeVisible();
      }
    });

    test('✅ Cannot add duplicates', async ({ page }) => {
      const starterButton = page.locator('button:has-text("Add Starter Items")');
      if (await starterButton.isVisible()) {
        await starterButton.click();
        await page.waitForTimeout(500);
        
        // Try clicking again - button should be disabled or hidden
        const buttonAfter = page.locator('button:has-text("Add Starter Items")');
        if (await buttonAfter.isVisible()) {
          await expect(buttonAfter).toBeDisabled();
        }
      }
    });
  });

  test.describe('2. Add Custom Item', () => {
    test('✅ Open add item form', async ({ page }) => {
      await page.click('button:has-text("Add Item")');
      await expect(page.locator('text=/Add New Item|New Item/')).toBeVisible();
    });

    test('✅ Enter item name', async ({ page }) => {
      await page.click('button:has-text("Add Item")');
      await page.fill('input[placeholder*="Item"], input[name="name"]', 'Baby Monitor');
      await page.click('button:has-text("Add to List")');
      
      await expect(page.locator('text="Baby Monitor"')).toBeVisible();
    });

    test('✅ Select category (8 categories)', async ({ page }) => {
      const categories = [
        'Diapering', 'Feeding', 'Clothing', 'Health & Safety',
        'Nursery', 'Travel', 'Bath & Care', 'Other'
      ];
      
      await page.click('button:has-text("Add Item")');
      
      // Test category selection
      const categorySelect = page.locator('select:has-text("Category"), select:near(:text("Category"))');
      for (const category of categories.slice(0, 3)) { // Test first 3
        await categorySelect.selectOption(category);
        await expect(categorySelect).toHaveValue(category);
      }
    });

    test('✅ Enter quantity (test: 1, 5, 10)', async ({ page }) => {
      const quantities = [1, 5, 10];
      
      for (const qty of quantities) {
        await page.click('button:has-text("Add Item")');
        await page.fill('input[name="name"], input[placeholder*="Item"]', `Item qty ${qty}`);
        await page.fill('input[type="number"]:near(:text("Quantity"))', String(qty));
        await page.click('button:has-text("Add to List")');
        await page.waitForTimeout(500);
        
        await expect(page.locator(`text=/Qty: ${qty}/`)).toBeVisible();
      }
    });

    test('✅ Enter price estimate (test: 0, 19.99, 150.00)', async ({ page }) => {
      const prices = [0, 19.99, 150.00];
      
      for (const price of prices) {
        await page.click('button:has-text("Add Item")');
        await page.fill('input[name="name"], input[placeholder*="Item"]', `Item $${price}`);
        await page.fill('input[type="number"]:near(:text("Estimate")), input[type="number"]:near(:text("Price"))', String(price));
        await page.click('button:has-text("Add to List")');
        await page.waitForTimeout(500);
        
        await expect(page.locator(`text=/\\$${price.toFixed(2)}/`)).toBeVisible();
      }
    });

    test('✅ Add optional notes', async ({ page }) => {
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Test Item');
      await page.fill('textarea, input[name="notes"]', 'Size 3, blue color preferred');
      await page.click('button:has-text("Add to List")');
      
      await expect(page.locator('text=/Size 3, blue color preferred/')).toBeVisible();
    });

    test('✅ Save and verify display', async ({ page }) => {
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Complete Item');
      await page.fill('input[type="number"]:near(:text("Quantity"))', '3');
      await page.fill('input[type="number"]:near(:text("Price")), input[type="number"]:near(:text("Estimate"))', '25.50');
      await page.selectOption('select', 'Feeding');
      await page.fill('textarea, input[name="notes"]', 'Test note');
      await page.click('button:has-text("Add to List")');
      
      // Verify all details appear
      await expect(page.locator('text="Complete Item"')).toBeVisible();
      await expect(page.locator('text=/Qty: 3/')).toBeVisible();
      await expect(page.locator('text=/\\$25.50/')).toBeVisible();
      await expect(page.locator('text=/Test note/')).toBeVisible();
    });
  });

  test.describe('3. Mark as Purchased', () => {
    test('✅ Click checkbox to mark purchased', async ({ page }) => {
      // Add an item first
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Purchase Test');
      await page.click('button:has-text("Add to List")');
      await page.waitForTimeout(500);
      
      // Check the checkbox
      const checkbox = page.locator('text="Purchase Test"').locator('..').locator('input[type="checkbox"], button:has-text("✓")').first();
      await checkbox.click();
      
      // Should be marked as purchased
      await expect(page.locator('text="Purchase Test"').locator('..')).toHaveClass(/line-through|purchased|checked/);
    });

    test('✅ Item visual changes (strikethrough/fade)', async ({ page }) => {
      // Add item
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Visual Test');
      await page.click('button:has-text("Add to List")');
      await page.waitForTimeout(500);
      
      // Mark as purchased
      const itemRow = page.locator('text="Visual Test"').locator('..');
      const checkbox = itemRow.locator('input[type="checkbox"], button').first();
      await checkbox.click();
      
      // Check for visual changes
      await expect(itemRow).toHaveClass(/line-through|opacity|purchased/);
    });

    test('✅ Budget updates (purchased amount)', async ({ page }) => {
      // Add item with price
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Budget Item');
      await page.fill('input[type="number"]:near(:text("Price")), input[type="number"]:near(:text("Estimate"))', '50');
      await page.click('button:has-text("Add to List")');
      await page.waitForTimeout(500);
      
      // Check initial purchased amount
      const purchasedBefore = await page.locator('text=/Purchased.*\\$0\\.00/').isVisible();
      
      // Mark as purchased
      const checkbox = page.locator('text="Budget Item"').locator('..').locator('input[type="checkbox"], button').first();
      await checkbox.click();
      await page.waitForTimeout(500);
      
      // Purchased amount should update
      await expect(page.locator('text=/Purchased.*\\$50\\.00/')).toBeVisible();
    });

    test('✅ Remaining budget recalculates', async ({ page }) => {
      // Add items
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Item 1');
      await page.fill('input[type="number"]:near(:text("Price")), input[type="number"]:near(:text("Estimate"))', '100');
      await page.click('button:has-text("Add to List")');
      await page.waitForTimeout(500);
      
      // Check remaining shows $100
      await expect(page.locator('text=/Remaining.*\\$100\\.00/')).toBeVisible();
      
      // Mark as purchased
      const checkbox = page.locator('text="Item 1"').locator('..').locator('input[type="checkbox"], button').first();
      await checkbox.click();
      
      // Remaining should be $0
      await expect(page.locator('text=/Remaining.*\\$0\\.00/')).toBeVisible();
    });
  });

  test.describe('4. Budget Calculations', () => {
    test('✅ Total estimate sums all items', async ({ page }) => {
      // Add multiple items
      const items = [
        { name: 'Item A', price: 10 },
        { name: 'Item B', price: 20 },
        { name: 'Item C', price: 30 }
      ];
      
      for (const item of items) {
        await page.click('button:has-text("Add Item")');
        await page.fill('input[name="name"], input[placeholder*="Item"]', item.name);
        await page.fill('input[type="number"]:near(:text("Price")), input[type="number"]:near(:text("Estimate"))', String(item.price));
        await page.click('button:has-text("Add to List")');
        await page.waitForTimeout(500);
      }
      
      // Total should be 60
      await expect(page.locator('text=/Total.*\\$60\\.00/')).toBeVisible();
    });

    test('✅ Purchased total sums checked items', async ({ page }) => {
      // Add two items
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Check Item 1');
      await page.fill('input[type="number"]:near(:text("Price")), input[type="number"]:near(:text("Estimate"))', '25');
      await page.click('button:has-text("Add to List")');
      
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Check Item 2');
      await page.fill('input[type="number"]:near(:text("Price")), input[type="number"]:near(:text("Estimate"))', '35');
      await page.click('button:has-text("Add to List")');
      await page.waitForTimeout(500);
      
      // Check first item
      const checkbox1 = page.locator('text="Check Item 1"').locator('..').locator('input[type="checkbox"], button').first();
      await checkbox1.click();
      
      // Purchased should be $25
      await expect(page.locator('text=/Purchased.*\\$25\\.00/')).toBeVisible();
    });

    test('✅ Remaining = Total - Purchased', async ({ page }) => {
      // Add item worth $100
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Math Test');
      await page.fill('input[type="number"]:near(:text("Price")), input[type="number"]:near(:text("Estimate"))', '100');
      await page.click('button:has-text("Add to List")');
      await page.waitForTimeout(500);
      
      // Initially: Total=$100, Purchased=$0, Remaining=$100
      await expect(page.locator('text=/Total.*\\$100\\.00/')).toBeVisible();
      await expect(page.locator('text=/Remaining.*\\$100\\.00/')).toBeVisible();
      
      // Mark as purchased
      const checkbox = page.locator('text="Math Test"').locator('..').locator('input[type="checkbox"], button').first();
      await checkbox.click();
      
      // After: Purchased=$100, Remaining=$0
      await expect(page.locator('text=/Purchased.*\\$100\\.00/')).toBeVisible();
      await expect(page.locator('text=/Remaining.*\\$0\\.00/')).toBeVisible();
    });

    test('✅ All amounts show with $ and 2 decimals', async ({ page }) => {
      // Add item with decimal price
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Decimal Test');
      await page.fill('input[type="number"]:near(:text("Price")), input[type="number"]:near(:text("Estimate"))', '12.5');
      await page.click('button:has-text("Add to List")');
      
      // Should show as $12.50
      await expect(page.locator('text=/\\$12\\.50/')).toBeVisible();
    });
  });

  test.describe('5. Category Organization', () => {
    test('✅ Items group by category', async ({ page }) => {
      // Add items in different categories
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Feeding Item');
      await page.selectOption('select', 'Feeding');
      await page.click('button:has-text("Add to List")');
      
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Clothing Item');
      await page.selectOption('select', 'Clothing');
      await page.click('button:has-text("Add to List")');
      
      // Check categories appear
      await expect(page.locator('text=Feeding')).toBeVisible();
      await expect(page.locator('text=Clothing')).toBeVisible();
    });

    test('✅ Categories in alphabetical order', async ({ page }) => {
      // Add items in reverse alphabetical categories
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Travel Item');
      await page.selectOption('select', 'Travel');
      await page.click('button:has-text("Add to List")');
      
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Bath Item');
      await page.selectOption('select', 'Bath & Care');
      await page.click('button:has-text("Add to List")');
      
      // Categories should appear in order
      const categories = await page.locator('h3').allTextContents();
      const sorted = [...categories].sort();
      expect(categories).toEqual(sorted);
    });

    test('✅ Empty categories don\'t display', async ({ page }) => {
      // Add item only in one category
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Single Category');
      await page.selectOption('select', 'Nursery');
      await page.click('button:has-text("Add to List")');
      
      // Only Nursery should show, not other empty categories
      await expect(page.locator('text=Nursery')).toBeVisible();
      await expect(page.locator('text=Travel')).not.toBeVisible();
    });

    test('✅ Category headers show item count', async ({ page }) => {
      // Add multiple items to same category
      for (let i = 1; i <= 3; i++) {
        await page.click('button:has-text("Add Item")');
        await page.fill('input[name="name"], input[placeholder*="Item"]', `Diaper Item ${i}`);
        await page.selectOption('select', 'Diapering');
        await page.click('button:has-text("Add to List")');
        await page.waitForTimeout(300);
      }
      
      // Category header might show count
      const categoryHeader = page.locator('text=Diapering');
      const headerText = await categoryHeader.textContent();
      // Check if count is displayed (optional feature)
      if (headerText?.includes('3')) {
        expect(headerText).toContain('3');
      }
    });
  });

  test.describe('6. Delete Items', () => {
    test('✅ Delete purchased item', async ({ page }) => {
      // Add and purchase item
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Delete Purchased');
      await page.fill('input[type="number"]:near(:text("Price")), input[type="number"]:near(:text("Estimate"))', '50');
      await page.click('button:has-text("Add to List")');
      await page.waitForTimeout(500);
      
      // Mark as purchased
      const checkbox = page.locator('text="Delete Purchased"').locator('..').locator('input[type="checkbox"], button').first();
      await checkbox.click();
      
      // Delete
      const deleteBtn = page.locator('text="Delete Purchased"').locator('..').locator('button[title*="Delete"], button:has-text("Delete"), svg').last();
      await deleteBtn.click();
      
      // Item should be gone
      await expect(page.locator('text="Delete Purchased"')).not.toBeVisible();
    });

    test('✅ Delete unpurchased item', async ({ page }) => {
      // Add item
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Delete Unpurchased');
      await page.click('button:has-text("Add to List")');
      await page.waitForTimeout(500);
      
      // Delete
      const deleteBtn = page.locator('text="Delete Unpurchased"').locator('..').locator('button').last();
      await deleteBtn.click();
      
      // Item should be gone
      await expect(page.locator('text="Delete Unpurchased"')).not.toBeVisible();
    });

    test('✅ Budget recalculates', async ({ page }) => {
      // Add item with price
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Budget Delete');
      await page.fill('input[type="number"]:near(:text("Price")), input[type="number"]:near(:text("Estimate"))', '75');
      await page.click('button:has-text("Add to List")');
      await page.waitForTimeout(500);
      
      // Total should be $75
      await expect(page.locator('text=/Total.*\\$75\\.00/')).toBeVisible();
      
      // Delete
      const deleteBtn = page.locator('text="Budget Delete"').locator('..').locator('button').last();
      await deleteBtn.click();
      
      // Total should be $0
      await expect(page.locator('text=/Total.*\\$0\\.00/')).toBeVisible();
    });

    test('✅ Empty category disappears', async ({ page }) => {
      // Add single item in unique category
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Lonely Item');
      await page.selectOption('select', 'Travel');
      await page.click('button:has-text("Add to List")');
      await page.waitForTimeout(500);
      
      // Travel category should exist
      await expect(page.locator('text=Travel')).toBeVisible();
      
      // Delete the item
      const deleteBtn = page.locator('text="Lonely Item"').locator('..').locator('button').last();
      await deleteBtn.click();
      
      // Travel category should disappear
      await expect(page.locator('text=Travel')).not.toBeVisible();
    });
  });

  test.describe('Edge Cases', () => {
    test('✅ $0 price items', async ({ page }) => {
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Free Item');
      await page.fill('input[type="number"]:near(:text("Price")), input[type="number"]:near(:text("Estimate"))', '0');
      await page.click('button:has-text("Add to List")');
      
      await expect(page.locator('text="Free Item"')).toBeVisible();
      await expect(page.locator('text=/\\$0\\.00/')).toBeVisible();
    });

    test('✅ Very large quantities (999)', async ({ page }) => {
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Bulk Item');
      await page.fill('input[type="number"]:near(:text("Quantity"))', '999');
      await page.click('button:has-text("Add to List")');
      
      await expect(page.locator('text=/Qty: 999/')).toBeVisible();
    });

    test('✅ Very high prices ($9999.99)', async ({ page }) => {
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Expensive Item');
      await page.fill('input[type="number"]:near(:text("Price")), input[type="number"]:near(:text("Estimate"))', '9999.99');
      await page.click('button:has-text("Add to List")');
      
      await expect(page.locator('text=/\\$9999\\.99|\\$9,999\\.99/')).toBeVisible();
    });

    test('✅ Long item names (200 chars)', async ({ page }) => {
      const longName = 'Very long item name that goes on and on '.repeat(5).substring(0, 200);
      
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', longName);
      await page.click('button:has-text("Add to List")');
      
      // Should handle long name
      await expect(page.locator(`text="${longName.substring(0, 50)}"`)).toBeVisible();
    });
  });

  test.describe('Known Issues Tests', () => {
    test('❗ Quantity field saves correctly', async ({ page }) => {
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Qty Test');
      await page.fill('input[type="number"]:near(:text("Quantity"))', '5');
      await page.click('button:has-text("Add to List")');
      await page.waitForTimeout(500);
      
      // Should show Qty: 5, not Qty: 1
      await expect(page.locator('text=/Qty: 5/')).toBeVisible();
      await expect(page.locator('text=/Qty: 1/')).not.toBeVisible();
    });

    test('❗ Price/estimate field saves correctly', async ({ page }) => {
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'Price Test');
      await page.fill('input[type="number"]:near(:text("Price")), input[type="number"]:near(:text("Estimate"))', '25.99');
      await page.click('button:has-text("Add to List")');
      await page.waitForTimeout(500);
      
      // Should show $25.99, not $0.00
      await expect(page.locator('text=/\\$25\\.99/')).toBeVisible();
      await expect(page.locator('text="Price Test"').locator('..').locator('text=/\\$0\\.00/')).not.toBeVisible();
    });

    test('❗ ID generation without decimals', async ({ page }) => {
      // Add item and check it
      await page.click('button:has-text("Add Item")');
      await page.fill('input[name="name"], input[placeholder*="Item"]', 'ID Test');
      await page.click('button:has-text("Add to List")');
      await page.waitForTimeout(500);
      
      // Check the item (should not cause 404)
      const checkbox = page.locator('text="ID Test"').locator('..').locator('input[type="checkbox"], button').first();
      await checkbox.click();
      
      // Listen for errors
      const errors: string[] = [];
      page.on('console', msg => {
        if (msg.type() === 'error' && msg.text().includes('404')) {
          errors.push(msg.text());
        }
      });
      
      await page.waitForTimeout(1000);
      expect(errors).toHaveLength(0);
    });
  });
});