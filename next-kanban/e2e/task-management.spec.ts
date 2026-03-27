import { test, expect } from '@playwright/test';

test.describe('Task Management E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.goto('/');

    // Create a test board
    await page.click('[data-testid="add-board-button"]');
    await page.fill('[data-testid="board-name-input"]', 'Task Test Board');
    await page.click('[data-testid="submit-board-button"]');
  });

  test('should create a new task', async ({ page }) => {
    // Click add task button
    await page.click('[data-testid="add-task-button"]');

    // Fill task details
    await page.fill('[data-testid="task-title-input"]', 'Test Task');
    await page.fill('[data-testid="task-description-input"]', 'Test Description');

    // Add subtasks
    await page.click('[data-testid="add-subtask-button"]');
    await page.fill('[data-testid="subtask-input-0"]', 'Subtask 1');

    // Submit
    await page.click('[data-testid="submit-task-button"]');

    // Verify task was created
    await expect(page.locator('text=Test Task')).toBeVisible();
    await expect(page.locator('text=1/1')).toBeVisible(); // Subtask count
  });

  test('should edit an existing task', async ({ page }) => {
    // Create task first
    await page.click('[data-testid="add-task-button"]');
    await page.fill('[data-testid="task-title-input"]', 'Original Task');
    await page.click('[data-testid="submit-task-button"]');

    // Click on task to view
    await page.click('text=Original Task');

    // Click edit
    await page.click('[data-testid="edit-task-button"]');

    // Update task
    await page.fill('[data-testid="task-title-input"]', 'Updated Task');
    await page.click('[data-testid="submit-task-button"]');

    // Verify update
    await expect(page.locator('text=Updated Task')).toBeVisible();
  });

  test('should delete a task', async ({ page }) => {
    // Create task first
    await page.click('[data-testid="add-task-button"]');
    await page.fill('[data-testid="task-title-input"]', 'Task to Delete');
    await page.click('[data-testid="submit-task-button"]');

    // Click on task
    await page.click('text=Task to Delete');

    // Click delete
    await page.click('[data-testid="delete-task-button"]');

    // Confirm deletion
    await page.click('[data-testid="confirm-delete-button"]');

    // Verify task was deleted
    await expect(page.locator('text=Task to Delete')).not.toBeVisible();
  });

  test('should toggle subtask completion', async ({ page }) => {
    // Create task with subtasks
    await page.click('[data-testid="add-task-button"]');
    await page.fill('[data-testid="task-title-input"]', 'Task with Subtasks');
    await page.click('[data-testid="add-subtask-button"]');
    await page.fill('[data-testid="subtask-input-0"]', 'Subtask 1');
    await page.click('[data-testid="submit-task-button"]');

    // View task
    await page.click('text=Task with Subtasks');

    // Toggle subtask
    await page.click('[data-testid="subtask-checkbox-0"]');

    // Verify completion status changed
    await expect(page.locator('text=1/1')).toBeVisible();
  });

  test('should change task status', async ({ page }) => {
    // Create task
    await page.click('[data-testid="add-task-button"]');
    await page.fill('[data-testid="task-title-input"]', 'Move Task');
    await page.click('[data-testid="submit-task-button"]');

    // Click on task
    await page.click('text=Move Task');

    // Change status to Doing
    await page.selectOption('[data-testid="task-status-select"]', 'Doing');
    await page.click('[data-testid="submit-task-button"]');

    // Verify task moved to different column
    await expect(page.locator('.column').filter({ hasText: 'Doing' })).toContainText('Move Task');
  });

  test('should add multiple subtasks', async ({ page }) => {
    await page.click('[data-testid="add-task-button"]');
    await page.fill('[data-testid="task-title-input"]', 'Complex Task');

    // Add multiple subtasks
    await page.click('[data-testid="add-subtask-button"]');
    await page.fill('[data-testid="subtask-input-0"]', 'Subtask 1');

    await page.click('[data-testid="add-subtask-button"]');
    await page.fill('[data-testid="subtask-input-1"]', 'Subtask 2');

    await page.click('[data-testid="add-subtask-button"]');
    await page.fill('[data-testid="subtask-input-2"]', 'Subtask 3');

    await page.click('[data-testid="submit-task-button"]');

    // Verify subtask count
    await expect(page.locator('text=0/3')).toBeVisible();
  });

  test('should delete subtask', async ({ page }) => {
    await page.click('[data-testid="add-task-button"]');
    await page.fill('[data-testid="task-title-input"]', 'Task');

    // Add subtask
    await page.click('[data-testid="add-subtask-button"]');
    await page.fill('[data-testid="subtask-input-0"]', 'Subtask 1');

    // Remove subtask
    await page.click('[data-testid="remove-subtask-button-0"]');

    await page.click('[data-testid="submit-task-button"]');

    // Verify no subtasks
    await expect(page.locator('text=0/0')).not.toBeVisible();
  });
});
