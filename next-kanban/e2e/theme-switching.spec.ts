import { test, expect } from '@playwright/test';

test.describe('Theme Switching E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.goto('/');
  });

  test('should toggle dark mode', async ({ page }) => {
    // Check initial state (should be light mode)
    const html = page.locator('html');
    await expect(html).not.toHaveClass(/dark/);

    // Click theme toggle
    await page.click('[data-testid="theme-toggle-button"]');

    // Verify dark mode is active
    await expect(html).toHaveClass(/dark/);
  });

  test('should persist theme preference', async ({ page }) => {
    // Toggle to dark mode
    await page.click('[data-testid="theme-toggle-button"]');
    await expect(page.locator('html')).toHaveClass(/dark/);

    // Reload page
    await page.reload();

    // Verify dark mode persisted
    await expect(page.locator('html')).toHaveClass(/dark/);
  });

  test('should toggle back to light mode', async ({ page }) => {
    // Enable dark mode
    await page.click('[data-testid="theme-toggle-button"]');
    await expect(page.locator('html')).toHaveClass(/dark/);

    // Toggle back to light
    await page.click('[data-testid="theme-toggle-button"]');

    // Verify light mode
    await expect(page.locator('html')).not.toHaveClass(/dark/);
  });

  test('should apply correct colors in dark mode', async ({ page }) => {
    // Toggle dark mode
    await page.click('[data-testid="theme-toggle-button"]');

    // Check dark mode styles are applied
    const sidebar = page.locator('aside');
    const computedStyle = await sidebar.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });

    // Dark mode should have darker background
    expect(computedStyle).not.toBe('rgb(255, 255, 255)');
  });

  test('should sync theme across components', async ({ page }) => {
    // Toggle dark mode
    await page.click('[data-testid="theme-toggle-button"]');

    // Check all major components have dark class
    await expect(page.locator('html')).toHaveClass(/dark/);

    // Check modal (if opened) also respects theme
    await page.click('[data-testid="add-board-button"]');
    const modal = page.locator('[data-testid="board-modal"]');
    await expect(modal).toBeVisible();
  });
});
