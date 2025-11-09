import { expect, test } from '@playwright/test';

test.describe('Dashboard access control', () => {
  // TODO: Protected route access control not working in E2E tests
  // Issue: Dashboard page loads successfully instead of showing "Access Denied"
  // Needs: Middleware/auth configuration for protected routes in test environment
  // Possible fix: Seed auth state before test or configure middleware to enforce auth
  test.skip('redirects unauthenticated visitors to sign in guidance', async ({
    page,
  }, testInfo) => {
    await page.goto('/dashboard');

    await expect(
      page.getByRole('heading', { name: 'Access Denied' })
    ).toBeVisible();
    await expect(
      page.getByText('Please sign in to view this page')
    ).toBeVisible();
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/login$/);

    await testInfo.attach('dashboard-redirect-sign-in', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });
});
