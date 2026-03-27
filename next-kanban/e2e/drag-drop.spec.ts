import { test, expect } from '@playwright/test';

test.describe('Drag and Drop E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.goto('/');

    // Create test board
    await page.click('[data-testid="add-board-button"]');
    await page.fill('[data-testid="board-name-input"]', 'Drag Test Board');
    await page.click('[data-testid="submit-board-button"]');

    // Create test tasks
    await page.click('[data-testid="add-task-button"]');
    await page.fill('[data-testid="task-title-input"]', 'Task 1');
    await page.click('[data-testid="submit-task-button"]');

    await page.click('[data-testid="add-task-button"]');
    await page.fill('[data-testid="task-title-input"]', 'Task 2');
    await page.click('[data-testid="submit-task-button"]');
  });

  test('should reorder tasks within same column', async ({ page }) => {
    // Get initial task positions
    const task1 = page.locator('[data-testid="task-card"]').filter({ hasText: 'Task 1' });
    const task2 = page.locator('[data-testid="task-card"]').filter({ hasText: 'Task 2' });

    // Drag Task 1 below Task 2
    await task1.dragTo(task2);

    // Verify order changed
    const tasks = page.locator('[data-testid="task-card"]');
    await expect(tasks.nth(0)).toContainText('Task 2');
    await expect(tasks.nth(1)).toContainText('Task 1');
  });

  test('should move task to different column', async ({ page }) => {
    const task = page.locator('[data-testid="task-card"]').filter({ hasText: 'Task 1' });
    const doingColumn = page.locator('.column').filter({ hasText: 'Doing' });

    // Drag task to Doing column
    await task.dragTo(doingColumn);

    // Verify task moved
    await expect(doingColumn).toContainText('Task 1');
  });

  test('should update task status after drag and drop', async ({ page }) => {
    const task = page.locator('[data-testid="task-card"]').filter({ hasText: 'Task 1' });
    const doneColumn = page.locator('.column').filter({ hasText: 'Done' });

    // Drag to Done column
    await task.dragTo(doneColumn);

    // Click on task to view details
    await doneColumn.locator('text=Task 1').click();

    // Verify status changed to Done
    const statusSelect = page.locator('[data-testid="task-status-select"]');
    await expect(statusSelect).toHaveValue('Done');
  });

  test('should maintain subtask completion after move', async ({ page }) => {
    // Create task with subtasks
    await page.click('[data-testid="add-task-button"]');
    await page.fill('[data-testid="task-title-input"]', 'Task with Subtasks');
    await page.click('[data-testid="add-subtask-button"]');
    await page.fill('[data-testid="subtask-input-0"]', 'Subtask 1');
    await page.click('[data-testid="submit-task-button"]');

    // View and complete subtask
    await page.click('text=Task with Subtasks');
    await page.click('[data-testid="subtask-checkbox-0"]');
    await page.click('[data-testid="close-modal-button"]');

    // Drag task to different column
    const task = page.locator('[data-testid="task-card"]').filter({ hasText: 'Task with Subtasks' });
    const doingColumn = page.locator('.column').filter({ hasText: 'Doing' });

    await task.dragTo(doingColumn);

    // Verify subtask completion preserved
    await expect(doingColumn.locator('text=1/1')).toBeVisible();
  });

  test('should handle rapid drag and drop operations', async ({ page }) => {
    const task1 = page.locator('[data-testid="task-card"]').filter({ hasText: 'Task 1' });
    const task2 = page.locator('[data-testid="task-card"]').filter({ hasText: 'Task 2' });
    const doingColumn = page.locator('.column').filter({ hasText: 'Doing' });
    const doneColumn = page.locator('.column').filter({ hasText: 'Done' });

    // Move Task 1 to Doing
    await task1.dragTo(doingColumn);

    // Move Task 2 to Done
    await task2.dragTo(doneColumn);

    // Move Task 1 from Doing to Done
    const task1InDoing = doingColumn.locator('[data-testid="task-card"]').filter({ hasText: 'Task 1' });
    await task1InDoing.dragTo(doneColumn);

    // Verify both tasks in Done
    await expect(doneColumn).toContainText('Task 1');
    await expect(doneColumn).toContainText('Task 2');
  });
});
