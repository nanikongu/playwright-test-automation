# Playwright Test Automation Framework

A comprehensive test automation framework for Web UI and API testing using Playwright and TypeScript.

## Features

- **Page Object Model**: Structured approach to reduce code duplication and improve test maintenance
- **TypeScript Support**: Type-safety and better IDE support
- **Multi-environment Configuration**: Easily run tests against different environments (development, staging, production)
- **API Testing**: Built-in API client for testing backend services
- **Reporting**: Detailed test reports with screenshots, videos, and traces
- **Cross-browser Testing**: Run tests on Chromium, Firefox, and WebKit
- **Mobile Testing**: Emulate mobile devices for responsive testing
- **Custom Utilities**: Helper functions for common test operations
- **Linting and Formatting**: Ensure code quality with ESLint and Prettier

## Prerequisites

- Node.js (version 16.x or higher)
- npm (version 7.x or higher)

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/playwright-automation-framework.git
cd playwright-automation-framework
```

### 2. Install dependencies

```bash
npm install
```

### 3. Install Playwright browsers

```bash
npm run update-browsers
```

### 4. Set up your environment variables

Create environment-specific `.env` files:

- `.env` - Default environment settings
- `.env.development` - Development environment settings
- `.env.staging` - Staging environment settings
- `.env.production` - Production environment settings

See the sample `.env` file for required variables.

### 5. Run tests

```bash
# Run all tests
npm test

# Run UI tests only
npm run test:ui

# Run API tests only
npm run test:api

# Run end-to-end tests only
npm run test:e2e

# Run tests in headed mode (with browser visible)
npm run test:headed

# Run tests in debug mode
npm run test:debug
# npm run test:login
# Run tests in a specific browser
npm run test:chrome
npm run test:firefox
npm run test:safari

# Run tests in mobile mode
npm run test:mobile

# Run tests in a specific environment
npm run test:dev
npm run test:stage
npm run test:prod
```

## Project Structure

```
playwright-automation-framework/
├── config/                      # Configuration files
├── fixtures/                    # Test data
├── page-objects/                # Page objects for UI testing
├── tests/                       # Test files
│   ├── api/                     # API tests
│   ├── ui/                      # UI tests
│   └── e2e/                     # End-to-end tests
├── utils/                       # Utility functions
├── playwright.config.ts         # Playwright configuration
├── package.json                 # Project dependencies
└── tsconfig.json                # TypeScript configuration
```

## Reporting

After running tests, you can view the HTML report:

```bash
npm run report
```

The report includes:
- Test status (passed/failed)
- Test duration
- Screenshots of failed tests
- Videos of failed tests (if enabled)
- Traces for debugging (if enabled)

## CI/CD Integration

This framework can be easily integrated with CI/CD platforms like GitHub Actions, Jenkins, CircleCI, or Azure DevOps. Example GitHub Actions workflow:

```yaml
name: E2E Tests

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up Node.js
      uses: actions/setup-node@v3
      with:
        node-version: 16
    
    - name: Install dependencies
      run: npm ci
    
    - name: Install Playwright browsers
      run: npx playwright install --with-deps
    
    - name: Run tests
      run: npm test
    
    - name: Upload test results
      if: always()
      uses: actions/upload-artifact@v3
      with:
        name: playwright-report
        path: playwright-report/
```

## Extending the Framework

### Adding a new page object

1. Create a new file in `page-objects/pages/`
2. Extend the `BasePage` class
3. Implement page-specific methods and locators

Example:

```typescript
// page-objects/pages/my-new-page.ts
import { Page } from '@playwright/test';
import { BasePage } from '../base-page';

export class MyNewPage extends BasePage {
  // Locators
  private readonly myElement = '.my-element';
  
  constructor(page: Page) {
    super(page, '/my-page-path');
  }
  
  async myCustomAction() {
    await this.click(this.myElement);
    // Additional steps...
  }
}
```

### Adding a new test

1. Create a new test file in the appropriate directory (`tests/ui/`, `tests/api/`, or `tests/e2e/`)
2. Import the necessary page objects and utilities
3. Write your test using Playwright's test framework

Example:

```typescript
// tests/ui/my-new-test.spec.ts
import { test, expect } from '@playwright/test';
import { LoginPage } from '../../page-objects/pages/login-page';
import { MyNewPage } from '../../page-objects/pages/my-new-page';
import { Reporting } from '../../utils/reporting';

test.describe('My New Feature Tests', () => {
  test.beforeEach(({ page }, testInfo) => {
    Reporting.logTestStart(testInfo);
  });

  test('should perform my new action', async ({ page }) => {
    // Arrange
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.loginAsAdmin();
    
    // Act
    const myNewPage = new MyNewPage(page);
    await myNewPage.navigate();
    await myNewPage.myCustomAction();
    
    // Assert
    await expect(page.locator('.result')).toBeVisible();
    await expect(page.locator('.result')).toHaveText('Success');
  });
});
```

## Best Practices

1. **Keep tests independent**: Each test should be able to run in isolation
2. **Use descriptive test names**: Test names should clearly describe what they're testing
3. **Minimize waits**: Use Playwright's auto-waiting capabilities instead of explicit waits
4. **Handle flakiness**: Make tests resilient to timing issues and network delays
5. **Use the Page Object Model**: Encapsulate page interactions in page objects
6. **Keep locators in page objects**: Don't duplicate locators across tests
7. **Use appropriate assertions**: Use the right assertion for the check being performed
8. **Clean up after tests**: Reset application state between tests
9. **Use test data factories**: Create test data programmatically
10. **Log meaningful information**: Use the Reporting utility to log important steps

## Troubleshooting

### Common Issues

1. **Tests are flaky**:
   - Increase timeouts in the configuration
   - Add more robust waiting conditions
   - Use retry mechanisms for network requests

2. **Screenshots or videos are not generated**:
   - Check the `screenshots` and `video` settings in the configuration
   - Ensure the directories exist and are writable

3. **Tests pass locally but fail in CI**:
   - Ensure the CI environment has the necessary dependencies
   - Add debug output to diagnose issues
   - Consider using `--headed` mode temporarily to see what's happening

4. **Tests are slow**:
   - Run tests in parallel by adjusting the `workers` setting
   - Minimize the number of browser contexts and pages
   - Optimize test setup and teardown

## License

[MIT](LICENSE)