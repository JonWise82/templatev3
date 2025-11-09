import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
  test('should display the welcome heading', async ({ page }, testInfo) => {
    await page.goto('/');

    const heading = page.locator('h1');
    await expect(heading).toContainText('Plan a Week of Meals Together');

    await testInfo.attach('home-page-welcome', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });

  test('should display the main description', async ({ page }, testInfo) => {
    await page.goto('/');

    const description = page.locator('p').first();
    await expect(description).toContainText('Keep your family');

    await testInfo.attach('home-page-description', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });
});
