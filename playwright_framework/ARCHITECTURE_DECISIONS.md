# Architectural Decisions: OrangeHRMS Framework

This document outlines the rationale behind structural and workflow decisions made to ensure the scalability and maintainability of the OrangeHRMS testing framework.

## 1. Directory Structure & Utility Consolidation
- **Decision:** Consolidated all top-level `utils/` into `src/utils/` and enforced absolute path aliases (`@utils/`).
- **Rationale:** Eliminate fragile relative imports (`../../`) and create a single source of truth for framework utilities, aligning with project architectural guardrails.

## 2. Infrastructure Layer (`src/services/`)
- **Decision:** Introduced a `src/services/` directory for API and DB interactions.
- **Rationale:** Separation of concerns. Generic, stateless functions stay in `src/utils/`, while stateful infrastructure clients (DB/API) reside in `src/services/`, ensuring clear ownership and dependency management.

## 3. Data Factory Pattern (`src/factories/`)
- **Decision:** Adopted `@faker-js/faker` for dynamic data generation.
- **Rationale:** Eliminate test flakiness caused by static, hardcoded test data; ensure unique, reproducible scenarios for each test execution.

## 4. Agentic Workflow
- **Decision:** Separated agentic roles into two layers:
    - **Developer-Time Agents (`.gemini/Agents/`)**: Used by Gemini CLI for analysis and refactoring (e.g., `TestPlanAgent`).
    - **Test-Time Agents (`src/test-agents/`)**: Integrated into the test runtime for complex E2E orchestration (e.g., `AutomationGeneratorAgent`).
- **Rationale:** Prevent compilation issues by keeping build-time tooling separate from test-time runtime code while leveraging agent intelligence in both phases.

## 5. Autonomous POM Maintenance
- **Decision:** Empowered `AutomationGeneratorAgent` to autonomously inject missing methods into POMs and Page Actions.
- **Rationale:** Drastically reduce boilerplate maintenance time. The agent handles the structural integrity of the Page Object Model, allowing engineers to focus on scenario logic rather than repetitive locator/method wiring.
