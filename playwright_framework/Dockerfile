# ==============================================================================
# Playwright Enterprise Test Runner Docker Image
# Microsoft Official Playwright Container with pre-installed browser binaries
# ==============================================================================
FROM mcr.microsoft.com/playwright:v1.49.0-jammy

WORKDIR /app

# Copy package manifests first for optimal layer caching
COPY package*.json ./

# Install project dependencies
RUN npm ci

# Copy entire test framework source code
COPY . .

# Default command runs full test suite with HTML report generation
CMD ["npx", "playwright", "test"]
