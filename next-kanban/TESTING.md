# Testing Documentation

## Test Frameworks

This project uses:
- **Jest** + **React Testing Library** - Unit and component tests
- **Playwright** - E2E testing

## Test Structure

```
next-kanban/
├── __tests__/           # Component tests
│   ├── components/      # Component test files
│   ├── hooks/          # Hook test files
│   └── lib/            # Utility test files
├── e2e/                # E2E test files
│   ├── board-management.spec.ts
│   ├── task-management.spec.ts
│   ├── drag-drop.spec.ts
│   └── theme-switching.spec.ts
├── jest.config.ts      # Jest configuration
├── jest.setup.ts       # Test setup and mocks
└── playwright.config.ts # Playwright configuration
```

## Running Tests

### Unit and Component Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run tests in CI mode
npm run test:ci
```

### E2E Tests

```bash
# Run all E2E tests
npm run test:e2e

# Run E2E tests with UI
npm run test:e2e:ui

# Debug E2E tests
npm run test:e2e:debug

# View E2E test report
npm run test:e2e:report
```

### All Tests

```bash
npm run test:all
```

## Coverage Targets

| Category | Target |
|----------|--------|
| Critical paths | 100% |
| Business logic | 80%+ |
| Utilities | 70%+ |
| Overall | >70% |

## Test Categories

### 1. Unit Tests

**Location:** `hooks/__tests__/`, `lib/__tests__/`

**What to test:**
- Custom hooks (useLocalStorage, useBoards)
- Utility functions (cn)
- Pure functions

**Example:**
```typescript
describe('useLocalStorage', () => {
  it('should return initial value', () => {
    const { result } = renderHook(() => useLocalStorage('key', 'default'));
    expect(result.current[0]).toBe('default');
  });
});
```

### 2. Component Tests

**Location:** `components/**/__tests__/`

**What to test:**
- Rendering with props
- User interactions
- State changes
- Accessibility

**Example:**
```typescript
describe('Sidebar Component', () => {
  it('should render when open', () => {
    render(<Sidebar {...mockProps} />);
    expect(screen.getByText('Board 1')).toBeInTheDocument();
  });
});
```

### 3. Integration Tests

**Location:** `hooks/__tests__/*.integration.test.ts`

**What to test:**
- Full workflows
- Data flow between components
- CRUD operations
- State management

### 4. E2E Tests

**Location:** `e2e/`

**What to test:**
- Critical user flows
- Board management
- Task management
- Drag and drop
- Theme switching

**Example:**
```typescript
test('should create a new board', async ({ page }) => {
  await page.click('[data-testid="add-board-button"]');
  await page.fill('[data-testid="board-name-input"]', 'New Board');
  await page.click('[data-testid="submit-board-button"]');
  await expect(page.locator('text=New Board')).toBeVisible();
});
```

## Writing Tests

### AAA Pattern

All tests should follow the Arrange-Act-Assert pattern:

```typescript
it('should do something', () => {
  // Arrange: Set up test data
  const mockProps = { ... };

  // Act: Execute code
  render(<Component {...mockProps} />);

  // Assert: Verify outcome
  expect(screen.getByText('expected')).toBeInTheDocument();
});
```

### Test Naming

Use clear, descriptive names:

```typescript
✅ Good: 'should add task to board when form is submitted'
❌ Bad: 'test add'
```

### Testing Best Practices

1. **Test behavior, not implementation**
   ```typescript
   ✅ expect(button).toBeDisabled()
   ❌ expect(button.props.disabled).toBe(true)
   ```

2. **Use data-testid for E2E selectors**
   ```typescript
   <button data-testid="submit-button">Submit</button>
   ```

3. **Mock external dependencies**
   ```typescript
   vi.mock('../useLocalStorage');
   ```

4. **Clean up after tests**
   ```typescript
   afterEach(() => {
     vi.clearAllMocks();
   });
   ```

## Debugging Tests

### Jest Tests

```bash
# Run specific test file
npm test useLocalStorage.test.ts

# Run tests matching pattern
npm test -- --testNamePattern="should add"

# Debug with Node inspector
node --inspect-brk node_modules/.bin/jest --runInBand
```

### Playwright Tests

```bash
# Run in debug mode
npm run test:e2e:debug

# Run specific test
npx playwright test board-management.spec.ts

# Run with headed mode
npx playwright test --headed
```

## CI/CD Integration

Tests run automatically in CI:

```yaml
- npm run test:ci        # Unit/Integration tests
- npm run test:e2e       # E2E tests
```

## Coverage Reports

Coverage reports are generated in `coverage/` directory:

- `coverage/index.html` - Full coverage report
- `coverage/coverage-final.json` - JSON format
- `coverage/lcov.info` - LCOV format

View with:
```bash
open coverage/index.html
```

## Playwright Reports

E2E test reports are in `playwright-report/`:

```bash
npm run test:e2e:report
```

## Common Issues

### Tests failing with "Cannot find module"

**Solution:** Ensure all imports are mocked properly:
```typescript
vi.mock('@/components/ui/button', () => ({
  Button: ({ children, ...props }) => <button {...props}>{children}</button>
}));
```

### localStorage not defined

**Solution:** Already mocked in `jest.setup.ts`

### E2E tests timing out

**Solution:** Increase timeout or use `waitFor`:
```typescript
await waitFor(() => {
  expect(element).toBeVisible();
}, { timeout: 10000 });
```

## Test Checklist

Before submitting code:

- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] E2E tests pass
- [ ] Coverage >70%
- [ ] No console errors in tests
- [ ] Tests are isolated (no dependencies between tests)
- [ ] Tests follow AAA pattern
- [ ] Tests have clear, descriptive names

## Resources

- [Jest Documentation](https://jestjs.io/)
- [React Testing Library](https://testing-library.com/react)
- [Playwright Documentation](https://playwright.dev/)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
