import { Page, Route, Request } from '@playwright/test';

export interface MockOptions {
  status?: number;
  headers?: Record<string, string>;
  delayMs?: number;
}

/**
 * Enterprise Network Mocking and API Resilience Utility.
 * Provides granular route interception, deterministic error simulation, and offline testing.
 */
export class MockService {
  private activeRoutes: Set<string | RegExp> = new Set();

  constructor(private page: Page) {}

  /**
   * Intercepts requests matching the pattern and responds with mock JSON data.
   */
  public async mockJson<T>(
    pattern: string | RegExp,
    responseData: T,
    options: MockOptions = {}
  ): Promise<void> {
    const { status = 200, headers = {}, delayMs = 0 } = options;
    this.activeRoutes.add(pattern);

    await this.page.route(pattern, async (route: Route) => {
      if (delayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }

      await route.fulfill({
        status,
        contentType: 'application/json',
        headers: {
          'Access-Control-Allow-Origin': '*',
          ...headers,
        },
        body: JSON.stringify(responseData),
      });
    });
  }

  /**
   * Simulates an HTTP error code (e.g., 500, 401, 403, 429) for testing UI error resilience.
   */
  public async mockError(
    pattern: string | RegExp,
    status: number = 500,
    errorMessage: string = 'Internal Server Error'
  ): Promise<void> {
    await this.mockJson(
      pattern,
      {
        error: true,
        statusCode: status,
        message: errorMessage,
        timestamp: new Date().toISOString(),
      },
      { status }
    );
  }

  /**
   * Simulates network latency / slow API responses to verify loading states & spinners.
   */
  public async mockDelay(pattern: string | RegExp, delayMs: number): Promise<void> {
    this.activeRoutes.add(pattern);
    await this.page.route(pattern, async (route: Route) => {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      await route.continue();
    });
  }

  /**
   * Simulates complete network disconnection / offline status for a specific route.
   */
  public async mockNetworkFailure(
    pattern: string | RegExp,
    errorCode: 'failed' | 'timedout' | 'connectionrefused' | 'accessdenied' = 'failed'
  ): Promise<void> {
    this.activeRoutes.add(pattern);
    await this.page.route(pattern, async (route: Route) => {
      await route.abort(errorCode);
    });
  }

  /**
   * Intercepts and spies on network requests without modifying the response.
   */
  public async spyOnRequest(
    pattern: string | RegExp,
    callback: (request: Request) => void
  ): Promise<void> {
    this.page.on('request', (request) => {
      const url = request.url();
      if (typeof pattern === 'string' ? url.includes(pattern) : pattern.test(url)) {
        callback(request);
      }
    });
  }

  /**
   * Removes all active mocked routes on the page.
   */
  public async unrouteAll(): Promise<void> {
    for (const pattern of this.activeRoutes) {
      await this.page.unroute(pattern);
    }
    this.activeRoutes.clear();
  }
}
