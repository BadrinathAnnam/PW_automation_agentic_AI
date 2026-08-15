# OrangeHRMS Playwright Automation Framework

This project is a robust, maintainable, and scalable End-to-End (E2E) testing framework built with **Playwright** and **TypeScript** for the OrangeHRM application.

## 🚀 Features

- **Page Object Model (POM):** Architected for reusability and maintainability.
- **Resilient Locators:** Implements semantic locators (`getByRole`, `getByTestId`) following modern best practices.
- **AI-Assisted Development:** Includes an integrated `locator-agent` for rapid and robust locator generation.
- **Configurable:** Comprehensive environment management and configurable test suites.
- **TypeScript First:** Fully typed for better developer experience and type safety.

## 📁 Project Structure

- `.gemini/`: Contains project-specific configurations, agent definitions, and quality rules.
- `src/pagesObjects/`: Page Object models following the established POM architecture.
- `tests/`: Test specifications.
- `utils/`: API, DB, and test data helpers.

## ⚙️ Prerequisites

- Node.js (v18+)
- npm or yarn

## 🛠️ Setup

1. **Clone the repository:**
   ```bash
   git clone <your-repository-url>
   cd "Orange HRMS"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Install Playwright browsers:**
   ```bash
   npx playwright install
   ```

4. **Environment Configuration:**
   Copy the `.env.example` file (if present) or create a `.env` file in the root directory and configure the required variables:
   ```bash
   BASE_URL=https://opensource-demo.orangehrmlive.com
   ```

## 🧪 Running Tests

To run the full test suite:
```bash
npx playwright test
```

To run a specific test file:
```bash
npx playwright test tests/auth/login.spec.ts
```

To run tests with a UI for debugging:
```bash
npx playwright test --ui
```

## 🤖 Locator Agent

This project utilizes an AI-based `locator-agent` to help generate and maintain resilient locators.

- **Configuration:** `.gemini/Agents/locator-agent.md`
- **Usage:** Follow the internal guidelines when generating new locators for new pages to ensure consistency with existing POM patterns.

## 📜 Quality Rules

All contributors must adhere to the rules defined in `.gemini/qa-rules.md`.
- Always prefer `getByRole`, `getByTestId` etc.
- No hardcoded sleep/timeouts.
- Use path aliases (`@pages`, `@fixtures`, `@utils`) in imports.
