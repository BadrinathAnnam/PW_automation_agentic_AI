# Project Context: OrangeHRMS Testing Framework

This document captures business domain knowledge, external service integrations, and operational workflows essential for maintaining and testing the OrangeHRMS application.

## 1. Business Domain
- **Application:** OrangeHRMS (Enterprise Human Resource Management System).
- **Core Modules:** Login, Dashboard, Employee Management, Leave Management, Time Tracking.
- **Key Environments:**
  - Demo: `https://opensource-demo.orangehrmlive.com/` (Used for initial locator extraction).
  - Staging: `[PLACEHOLDER]`
  - Production: `[PLACEHOLDER]`

## 2. External Service Integrations
- **Database:** [PLACEHOLDER - e.g., MySQL / PostgreSQL details]
- **API Endpoints:** [PLACEHOLDER - Base URL and authentication strategy]
- **Gemini API:** Used for test analysis and code generation. Key requirement: `GEMINI_API_KEY` in `.env`.

## 3. Operational Workflows
- **CI/CD:**
  - GitHub Actions: `playwright.yml` (Regression suite, parallel sharding).
  - Jenkins: `Jenkinsfile` (Automated pipeline against various environments).
- **Test Data Management:** 
  - Dynamic generation using `@faker-js/faker` via `src/factories/`.
  - Static reference data in `src/utils/testData/` (if any).

## 4. Dependencies & Third-Party Tools
- **Automation:** Playwright (`@playwright/test`).
- **Data Generation:** `@faker-js/faker`.
- **AI/LLM:** `@google/genai` (For locator extraction and future agentic tasks).
