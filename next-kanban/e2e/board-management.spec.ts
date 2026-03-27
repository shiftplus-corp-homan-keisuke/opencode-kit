import { test, expect } from '@playwright/test';

test.describe('Board Management E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Clear localStorage
    await page.evaluate(() => localStorage.clear());
    await page.goto('/');
  });

  test('should create a new board', async ({ page }) => {
    // Click add board button
    await page.click('[data-testid="add-board-button"]');

    // Fill board name
    await page.fill('[data-testid="board-name-input"]', 'E2E Test Board');

    // Submit form
    await page.click('[data-testid="submit-board-button"]');

    // Verify board was created
    await expect(page.locator('text=E2E Test Board')).toBeVisible();
  });

  test('should edit an existing board', async ({ page }) => {
    // Create board first
    await page.click('[data-testid="add-board-button"]');
    await page.fill('[data-testid="board-name-input"]', 'Original Board');
    await page.click('[data-testid="submit-board-button"]');

    // Click edit button
    await page.click('[data-testid="edit-board-button"]');

    // Update board name
    await page.fill('[data-testid="board-name-input"]', 'Updated Board');

    // Save changes
    await page.click('[data-testid="submit-board-button"]');

    // Verify board was updated
    await expect(page.locator('text=Updated Board')).toBeVisible();
    await expect(page.locator('text=Original Board')).not.toBeVisible();
  });

  test('should delete a board', async ({ page }) => {
    // Create board first
    await page.click('[data-testid="add-board-button"]');
    await page.fill('[data-testid="board-name-input"]', 'Board to Delete');
    await page.click('[data-testid="submit-board-button"]');

    // Click delete button
    await page.click('[data-testid="delete-board-button"]');

    // Confirm deletion in modal
    await page.click('[data-testid="confirm-delete-button"]');

    // Verify board was deleted
    await expect(page.locator('text=Board to Delete')).not.toBeVisible();
  });

  test('should switch between boards', async ({ page }) => {
    // Create first board
    await page.click('[data-testid="add-board-button"]');
    await page.fill('[data-testid="board-name-input"]', 'Board 1');
    await page.click('[data-testid="submit-board-button"]');

    // Create second board
    await page.click('[data-testid="add-board-button"]');
    await page.fill('[data-testid="board-name-input"]', 'Board 2');
    await page.click('[data-testid="submit-board-button"]');

    // Switch to Board 1
    await page.click('text=Board 1');
    await expect(page.locator('text=Board 1')).toBeVisible();

    // Switch to Board 2
    await page.click('text=Board 2');
    await expect(page.locator('text=Board 2')).toBeVisible();
  });

  test('should add custom columns to board', async ({ page }) => {
    await page.click('[data-testid="add-board-button"]');
    await page.fill('[data-testid="board-name-input"]', 'Custom Board');

    // Add new column
    await page.click('[data-testid="add-column-button"]');
    await page.fill('[data-testid="column-input-3"]', 'Review');

    // Submit
    await page.click('[data-testid="submit-board-button"]');

    // Verify board with custom columns
    await expect(page.locator('text=Review')).toBeVisible();
  });
});
