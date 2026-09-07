# Project Conventions & Architecture: OrangeHRMS

This file serves as the single source of truth for architectural standards, coding conventions, and team workflows for the OrangeHRMS testing framework.

## 1. Architectural Guardrails
*   **Page Object Model (POM):** Every UI layout must be modeled inside `src/pagesObjects/` extending `BasePage` (if applicable).
*   **Locator Storage:** All locators MUST be organized as class properties or methods within the corresponding page object class in `src/pagesObjects/`.
*   **No Manual Instantiation:** Never use `new LoginPage(page)` inside spec files. All page objects must be registered and accessed via our custom `src/fixtures/page.fixture.ts`.
*   **Path Aliases:** Always use TypeScript path mappings defined in `tsconfig.json` (`@pages/*`, `@fixtures/*`, `@utils/*`). Relative imports (`../../`) are banned.

## 2. Playwright Locating & Waiting Rules
*   **Locator Priority:** 
    1. `page.getByTestId(id)`
    2. `page.getByRole(role, options)`
    3. `page.getByLabel(text)`
    4. `page.getByPlaceholder(text)` / `page.getByText(text)`
*   **Forbidden:** Raw/absolute CSS or XPath selectors (e.g., `div > div > span:nth-child(2)`).
*   **No Static Sleep:** Using `page.waitForTimeout()` is strictly forbidden. Use Playwright’s auto-waiting assertions (e.g., `await expect(locator).toBeVisible()`).

## 3. Development Workflow
*   **Master Orchestration:** The `@AutonomousQAOrchestrator` acts as the single entry point to autonomously coordinate requirements validation, test plan synthesis, POM code generation, self-healing execution, traceability updates, and PR creation.
*   **Requirements Validation:** All new requirements must pass the `@RequirementValidatorAgent` before being processed by the `@TestPlanAgent`.
*   **Mandatory Test Plan Schema:** All test plans in `test-plans/` MUST strictly adhere to the 4-Part Schema (`1. Category & Tags`, `2. Pre-Conditions`, `3. Scenario (Gherkin)`, `4. Expected Outcome`). Running `node scripts/lint-test-plans.js` must pass with 0 errors.
*   **AI-Assisted Development:** Use the `locator-agent` for generating resilient locators. Always verify the agent's output against these quality rules.
*   **Pull Request & Release Gate:** All PRs/MRs must be validated and created via `@PullRequestAgent` ensuring pre-commit checks pass and traceability links are generated.
*   **Branching:** `feature/<module>-<feature-name>`, `fix/<module>-<bug-name>`, `chore/<task-name>`
*   **Commit Messages:** Conventional Commits format (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`)

## 4. Documentation & Maintenance
*   All new modules must be documented with brief JSDoc comments explaining purpose and key methods.
*   Update this `GEMINI.md` file whenever a new architectural pattern is adopted or an existing convention is changed.

## 5. Architectural Decisions
For the detailed rationale behind our structural decisions and workflow patterns, refer to [ARCHITECTURE_DECISIONS.md](./playwright_framework/ARCHITECTURE_DECISIONS.md).

## 6. Project Context
For business domain information, external integrations, and operational workflows, refer to [PROJECT_CONTEXT.md](./playwright_framework/PROJECT_CONTEXT.md).
