import { test, expect } from '@playwright/test'

test.describe('Authentication', () => {
  test.describe('Protected Routes', () => {
    test('should redirect to login when accessing protected route while unauthenticated', async ({ page }) => {
      // Try to access the feeds page
      await page.goto('/feeds')
      
      // Should be redirected to login
      await expect(page).toHaveURL(/\/login/)
      await expect(page.locator('h2:has-text("Welcome back")')).toBeVisible()
    })

    test('should redirect to login with callback URL', async ({ page }) => {
      // Try to access the appointments page
      await page.goto('/appointments')
      
      // Should be redirected to login with callback URL
      await expect(page).toHaveURL(/\/login\?callbackUrl=%2Fappointments/)
    })

    test('should allow access to public routes', async ({ page }) => {
      // Login page should be accessible
      await page.goto('/login')
      await expect(page).toHaveURL('/login')
      await expect(page.locator('h2:has-text("Welcome back")')).toBeVisible()
      
      // Register page should be accessible
      await page.goto('/register')
      await expect(page).toHaveURL('/register')
      await expect(page.locator('h2:has-text("Create your account")')).toBeVisible()
      
      // Error page should be accessible
      await page.goto('/error')
      await expect(page).toHaveURL('/error')
      await expect(page.locator('h1:has-text("Authentication Error")')).toBeVisible()
    })
  })

  test.describe('Registration Flow', () => {
    test('should show validation errors for invalid input', async ({ page }) => {
      await page.goto('/register')
      
      // Try to submit empty form
      await page.click('button:has-text("Create account")')
      
      // Name field should be required
      const nameInput = page.locator('input[name="name"]')
      await expect(nameInput).toHaveAttribute('required', '')
      
      // Fill invalid data
      await nameInput.fill('Test User')
      await page.fill('input[name="email"]', 'invalid-email')
      await page.fill('input[name="password"]', '123') // Too short
      await page.fill('input[name="confirmPassword"]', '456') // Doesn't match
      
      await page.click('button:has-text("Create account")')
      
      // Should show password validation error
      await expect(page.locator('text=/Password must be at least 8 characters/')).toBeVisible()
    })

    test('should show error when passwords do not match', async ({ page }) => {
      await page.goto('/register')
      
      await page.fill('input[name="name"]', 'Test User')
      await page.fill('input[name="email"]', 'test@example.com')
      await page.fill('input[name="password"]', 'password123')
      await page.fill('input[name="confirmPassword"]', 'password456')
      
      await page.click('button:has-text("Create account")')
      
      await expect(page.locator('text=/Passwords do not match/')).toBeVisible()
    })

    test('should navigate between login and register', async ({ page }) => {
      await page.goto('/login')
      
      // Click on "Sign up" link
      await page.click('a:has-text("Sign up")')
      await expect(page).toHaveURL('/register')
      
      // Click on "Sign in" link
      await page.click('a:has-text("Sign in")')
      await expect(page).toHaveURL('/login')
    })
  })

  test.describe('Login Flow', () => {
    test('should show error for invalid credentials', async ({ page }) => {
      await page.goto('/login')
      
      await page.fill('input[name="email"]', 'nonexistent@example.com')
      await page.fill('input[name="password"]', 'wrongpassword')
      
      await page.click('button:has-text("Sign in")')
      
      // Should show error message
      await expect(page.locator('text=/Invalid email or password/')).toBeVisible()
    })

    test('should show OAuth buttons when enabled', async ({ page }) => {
      await page.goto('/login')
      
      // Check if OAuth section exists (when NEXT_PUBLIC_ENABLE_OAUTH is not 'false')
      const oauthSection = page.locator('text=/Or continue with/')
      const googleButton = page.locator('button:has-text("Google")')
      const githubButton = page.locator('button:has-text("GitHub")')
      
      // These will be visible unless explicitly disabled
      if (await oauthSection.isVisible()) {
        await expect(googleButton).toBeVisible()
        await expect(githubButton).toBeVisible()
      }
    })
  })

  test.describe('Navigation', () => {
    test('should show login/register buttons when not authenticated', async ({ page }) => {
      await page.goto('/')
      
      // Should show Sign In and Get Started buttons
      const signInButton = page.locator('a:has-text("Sign In")').first()
      const getStartedButton = page.locator('a:has-text("Get Started")').first()
      
      await expect(signInButton).toBeVisible()
      await expect(getStartedButton).toBeVisible()
    })

    test('should navigate to login page when clicking Sign In', async ({ page }) => {
      await page.goto('/')
      
      await page.click('a:has-text("Sign In")')
      await expect(page).toHaveURL('/login')
    })

    test('should navigate to register page when clicking Get Started', async ({ page }) => {
      await page.goto('/')
      
      await page.click('a:has-text("Get Started")')
      await expect(page).toHaveURL('/register')
    })
  })

  test.describe('Error Pages', () => {
    test('should display error page with appropriate message', async ({ page }) => {
      await page.goto('/error?error=CredentialsSignin')
      
      await expect(page.locator('h1:has-text("Authentication Error")')).toBeVisible()
      await expect(page.locator('text=/Invalid email or password/')).toBeVisible()
      await expect(page.locator('text=/Error code:.*CredentialsSignin/')).toBeVisible()
    })

    test('should display verify request page', async ({ page }) => {
      await page.goto('/verify-request')
      
      await expect(page.locator('h1:has-text("Check Your Email")')).toBeVisible()
      await expect(page.locator('text=/A sign-in link has been sent/')).toBeVisible()
    })
  })
})

test.describe('Authenticated User Flow', () => {
  // These tests would require setting up authentication
  // For now, they're placeholders showing the expected behavior
  
  test.skip('should redirect authenticated user from login to home', async ({ page }) => {
    // This would require mocking authentication or using a test user
    // await authenticateUser(page)
    // await page.goto('/login')
    // await expect(page).toHaveURL('/')
  })

  test.skip('should show user info in navigation when authenticated', async ({ page }) => {
    // This would require mocking authentication
    // await authenticateUser(page)
    // await page.goto('/')
    // await expect(page.locator('text=/test@example.com/')).toBeVisible()
    // await expect(page.locator('button:has-text("Sign Out")')).toBeVisible()
  })

  test.skip('should allow access to protected routes when authenticated', async ({ page }) => {
    // This would require mocking authentication
    // await authenticateUser(page)
    // await page.goto('/feeds')
    // await expect(page).toHaveURL('/feeds')
    // await expect(page.locator('h1:has-text("Feed Tracking")')).toBeVisible()
  })

  test.skip('should sign out and redirect to login', async ({ page }) => {
    // This would require mocking authentication
    // await authenticateUser(page)
    // await page.goto('/')
    // await page.click('button:has-text("Sign Out")')
    // await expect(page).toHaveURL('/login')
  })
})